import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addScreenshotRecord,
  getAllScreenshots,
  getScreenshotBySha256,
  markScreenshotFailed,
  updateIndexedScreenshot,
} from '../db/db';
import { isHdScanConfigured, runGeminiHdOcr } from '../lib/geminiOcr';
import { preprocessForOcr, preprocessImageFile } from '../lib/imagePreprocess';
import type {
  AIModelProgress,
  CollectionSlug,
  GalleryImageInput,
  ScreenshotRecord,
} from '../types/screenshot';

export interface IndexingProgress {
  active: boolean;
  completed: number;
  total: number;
  currentFilename: string;
  skippedDuplicates: number;
}

interface PendingJob {
  id: string;
  filename: string;
  imageBlob: Blob;
  ocrBlob: Blob;
}

/**
 * TRACK 3 — React Hook Managing the On-Device AI Web Worker & Serial Indexing Queue
 * Processes screenshots strictly 1-by-1 so mobile RAM stays safe and UI stays 60 FPS.
 */
const HD_OCR_PREF_KEY = 'snaprecall_hd_ocr_enabled';

export function useAIEngine() {
  const [hdOcrEnabled, setHdOcrEnabledState] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(HD_OCR_PREF_KEY) === '1';
    } catch {
      return false;
    }
  });
  const hdOcrRef = useRef(hdOcrEnabled);
  hdOcrRef.current = hdOcrEnabled;

  const setHdOcrEnabled = useCallback((enabled: boolean) => {
    setHdOcrEnabledState(enabled);
    hdOcrRef.current = enabled;
    try {
      window.localStorage.setItem(HD_OCR_PREF_KEY, enabled ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const workerRef = useRef<Worker | null>(null);
  const queueRef = useRef<PendingJob[]>([]);
  const processingRef = useRef(false);
  const textResolversRef = useRef<Map<string, (vec: Float32Array | null) => void>>(new Map());
  const indexResolversRef = useRef<
    Map<
      string,
      {
        resolve: (data: {
          ocrText: string;
          embedding?: Float32Array;
          collections: CollectionSlug[];
        }) => void;
        reject: (err: Error) => void;
      }
    >
  >(new Map());

  const [modelProgress, setModelProgress] = useState<AIModelProgress>({
    stage: 'idle',
    clipProgress: 0,
    ocrReady: false,
    device: 'unknown',
  });

  const [indexing, setIndexing] = useState<IndexingProgress>({
    active: false,
    completed: 0,
    total: 0,
    currentFilename: '',
    skippedDuplicates: 0,
  });

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;

    const worker = new Worker(new URL('../workers/ai.worker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent) => {
      const msg = event.data;
      if (!msg?.type) return;

      if (msg.type === 'MODEL_PROGRESS') {
        setModelProgress(msg.payload as AIModelProgress);
      } else if (msg.type === 'ENCODE_TEXT_RESULT') {
        const resolver = textResolversRef.current.get(msg.requestId);
        if (resolver) {
          textResolversRef.current.delete(msg.requestId);
          resolver(msg.embedding ?? null);
        }
      } else if (msg.type === 'INDEX_IMAGE_RESULT') {
        const pending = indexResolversRef.current.get(msg.id);
        if (pending) {
          indexResolversRef.current.delete(msg.id);
          pending.resolve({
            ocrText: msg.ocrText ?? '',
            embedding: msg.embedding,
            collections: msg.collections ?? [],
          });
        }
      } else if (msg.type === 'INDEX_IMAGE_ERROR') {
        const pending = indexResolversRef.current.get(msg.id);
        if (pending) {
          indexResolversRef.current.delete(msg.id);
          pending.reject(new Error(msg.error || 'Indexing error'));
        }
      }
    };

    workerRef.current = worker;
    return worker;
  }, []);

  const initModels = useCallback(() => {
    const worker = ensureWorker();
    worker.postMessage({ type: 'INIT_MODELS' });
  }, [ensureWorker]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const drainQueue = useCallback(async () => {
    if (processingRef.current) return;
    processingRef.current = true;

    const worker = ensureWorker();

    while (queueRef.current.length > 0) {
      const job = queueRef.current.shift()!;
      setIndexing((prev) => ({
        ...prev,
        active: true,
        currentFilename: job.filename,
      }));

      try {
        const result = await new Promise<{
          ocrText: string;
          embedding?: Float32Array;
          collections: CollectionSlug[];
        }>((resolve, reject) => {
          indexResolversRef.current.set(job.id, { resolve, reject });
          worker.postMessage({
            type: 'INDEX_IMAGE',
            id: job.id,
            imageBlob: job.imageBlob,
            ocrBlob: job.ocrBlob,
          });
        });

        let finalOcrText = result.ocrText;

        // If user opted in to HD AI Scan and a key is available, upgrade OCR with ~100% formatted Vision OCR
        if (hdOcrRef.current && isHdScanConfigured()) {
          try {
            const hdText = await runGeminiHdOcr(job.imageBlob);
            if (hdText) finalOcrText = hdText;
          } catch {
            // Silently keep offline Tesseract OCR result if offline or rate-limited
          }
        }

        await updateIndexedScreenshot(job.id, {
          ocrText: finalOcrText,
          embedding: result.embedding,
          collections: result.collections,
          status: 'indexed',
        });
      } catch {
        await markScreenshotFailed(job.id);
      }

      setIndexing((prev) => ({
        ...prev,
        completed: prev.completed + 1,
      }));
    }

    processingRef.current = false;
    setIndexing((prev) => ({
      ...prev,
      active: false,
      currentFilename: '',
    }));
  }, [ensureWorker]);

  /**
   * Ingests selected/dropped/demo images:
   * 1. Preprocesses & deduplicates by SHA-256
   * 2. Immediately writes preview thumbnail to IndexedDB (instant Timeline display!)
   * 3. Queues serial 1-by-1 CLIP + Dark-Mode OCR extraction in the AI Web Worker
   */
  const ingestFiles = useCallback(
    async (inputs: GalleryImageInput[]): Promise<{ added: number; skipped: number }> => {
      if (inputs.length === 0) return { added: 0, skipped: 0 };

      initModels();

      let added = 0;
      let skipped = 0;
      const newJobs: PendingJob[] = [];

      for (const item of inputs) {
        try {
          const pre = await preprocessImageFile(item.file);
          const existing = await getScreenshotBySha256(pre.sha256);
          if (existing) {
            skipped++;
            continue;
          }

          const id = crypto.randomUUID();
          const record: ScreenshotRecord = {
            id,
            sha256: pre.sha256,
            filename: item.file.name,
            capturedAt: item.capturedAt,
            width: pre.width,
            height: pre.height,
            fileSize: item.file.size,
            thumbBlob: pre.thumbBlob,
            displayBlob: pre.displayBlob,
            dhash: pre.dhash,
            dominantColor: pre.dominantColor,
            ocrText: '',
            collections: [],
            status: 'pending',
            isFavorite: 0,
          };

          await addScreenshotRecord(record);
          added++;

          newJobs.push({
            id,
            filename: item.file.name,
            imageBlob: pre.displayBlob,
            ocrBlob: pre.ocrBlob,
          });
        } catch {
          skipped++;
        }
      }

      if (newJobs.length > 0) {
        queueRef.current.push(...newJobs);
        setIndexing((prev) => ({
          active: true,
          completed: prev.active ? prev.completed : 0,
          total: (prev.active ? prev.total : 0) + newJobs.length,
          currentFilename: newJobs[0].filename,
          skippedDuplicates: skipped,
        }));
        void drainQueue();
      } else if (skipped > 0) {
        setIndexing((prev) => ({
          ...prev,
          skippedDuplicates: skipped,
        }));
      }

      return { added, skipped };
    },
    [drainQueue, initModels]
  );

  const encodeText = useCallback(
    (text: string): Promise<Float32Array | null> => {
      if (modelProgress.stage !== 'ready') return Promise.resolve(null);
      const worker = ensureWorker();
      const requestId = crypto.randomUUID();

      return new Promise((resolve) => {
        textResolversRef.current.set(requestId, resolve);
        worker.postMessage({ type: 'ENCODE_TEXT', requestId, text });
      });
    },
    [ensureWorker, modelProgress.stage]
  );

  const reindexAll = useCallback(async () => {
    const all = await getAllScreenshots();
    if (all.length === 0) return;

    initModels();
    const jobs: PendingJob[] = [];

    for (const item of all) {
      try {
        const bitmap = await createImageBitmap(item.displayBlob);
        try {
          const ocrBlob = await preprocessForOcr(bitmap);
          jobs.push({
            id: item.id,
            filename: item.filename,
            imageBlob: item.displayBlob,
            ocrBlob,
          });
        } finally {
          bitmap.close();
        }
      } catch {
        // Skip corrupted blob
      }
    }

    if (jobs.length > 0) {
      queueRef.current.push(...jobs);
      setIndexing({
        active: true,
        completed: 0,
        total: jobs.length,
        currentFilename: jobs[0].filename,
        skippedDuplicates: 0,
      });
      void drainQueue();
    }
  }, [drainQueue, initModels]);

  const reindexSingle = useCallback(
    async (item: ScreenshotRecord) => {
      initModels();
      try {
        const bitmap = await createImageBitmap(item.displayBlob);
        let ocrBlob: Blob;
        try {
          ocrBlob = await preprocessForOcr(bitmap);
        } finally {
          bitmap.close();
        }

        queueRef.current.unshift({
          id: item.id,
          filename: item.filename,
          imageBlob: item.displayBlob,
          ocrBlob,
        });
        setIndexing((prev) => ({
          active: true,
          completed: prev.active ? prev.completed : 0,
          total: (prev.active ? prev.total : 0) + 1,
          currentFilename: item.filename,
          skippedDuplicates: 0,
        }));
        void drainQueue();
      } catch {
        // Ignore corrupted blob
      }
    },
    [drainQueue, initModels]
  );

  const hdScanSingle = useCallback(async (item: ScreenshotRecord): Promise<string> => {
    const hdText = await runGeminiHdOcr(item.displayBlob);
    await updateIndexedScreenshot(item.id, {
      ocrText: hdText,
      embedding: item.embedding,
      collections: item.collections,
      status: 'indexed',
    });
    return hdText;
  }, []);

  return {
    modelProgress,
    indexing,
    hdOcrEnabled,
    setHdOcrEnabled,
    initModels,
    ingestFiles,
    reindexAll,
    reindexSingle,
    hdScanSingle,
    encodeText,
  };
}
