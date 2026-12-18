import Dexie, { type EntityTable } from 'dexie';
import type { CollectionSlug, IndexingStatus, ScreenshotRecord } from '../types/screenshot';

/**
 * TRACK 4 — Local Database (IndexedDB via Dexie)
 * Stores compressed WebP blobs, OCR text, 512-d CLIP embeddings, hashes & collections locally.
 * Zero cloud storage — 100% on-device.
 */
export class SnapRecallDB extends Dexie {
  screenshots!: EntityTable<ScreenshotRecord, 'id'>;

  constructor() {
    super('SnapRecallDB');
    this.version(1).stores({
      screenshots: 'id, &sha256, filename, capturedAt, dhash, status, isFavorite, *collections',
    });
  }
}

export const db = new SnapRecallDB();

export interface StorageStats {
  total: number;
  indexed: number;
  pending: number;
  failed: number;
  favorites: number;
  estimatedBytes: number;
}

export async function getScreenshotBySha256(sha256: string): Promise<ScreenshotRecord | undefined> {
  return db.screenshots.where('sha256').equals(sha256).first();
}

export async function addScreenshotRecord(record: ScreenshotRecord): Promise<string> {
  return db.screenshots.add(record);
}

export async function updateIndexedScreenshot(
  id: string,
  payload: {
    ocrText: string;
    embedding?: Float32Array;
    collections: CollectionSlug[];
    status?: IndexingStatus;
  }
): Promise<void> {
  await db.screenshots.update(id, {
    ocrText: payload.ocrText,
    embedding: payload.embedding,
    collections: payload.collections,
    status: payload.status ?? 'indexed',
    indexedAt: Date.now(),
  });
}

export async function markScreenshotFailed(id: string): Promise<void> {
  await db.screenshots.update(id, {
    status: 'failed',
    indexedAt: Date.now(),
  });
}

export async function getAllScreenshots(): Promise<ScreenshotRecord[]> {
  return db.screenshots.orderBy('capturedAt').reverse().toArray();
}

export async function getPendingScreenshots(): Promise<ScreenshotRecord[]> {
  return db.screenshots.where('status').equals('pending').toArray();
}

export async function toggleFavorite(id: string): Promise<0 | 1> {
  const existing = await db.screenshots.get(id);
  if (!existing) return 0;
  const nextValue: 0 | 1 = existing.isFavorite === 1 ? 0 : 1;
  await db.screenshots.update(id, { isFavorite: nextValue });
  return nextValue;
}

export async function updateScreenshotCollections(
  id: string,
  collections: CollectionSlug[]
): Promise<void> {
  await db.screenshots.update(id, { collections });
}

export async function deleteScreenshotsByIds(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await db.screenshots.bulkDelete(ids);
}

export async function clearAllScreenshots(): Promise<void> {
  await db.screenshots.clear();
}

export async function getStorageStats(): Promise<StorageStats> {
  const all = await db.screenshots.toArray();
  let indexed = 0;
  let pending = 0;
  let failed = 0;
  let favorites = 0;
  let estimatedBytes = 0;

  for (const item of all) {
    if (item.status === 'indexed') indexed++;
    else if (item.status === 'pending') pending++;
    else if (item.status === 'failed') failed++;
    if (item.isFavorite === 1) favorites++;

    const thumbSize = item.thumbBlob?.size ?? 0;
    const displaySize = item.displayBlob?.size ?? 0;
    const embeddingSize = item.embedding ? item.embedding.byteLength : 0;
    const ocrSize = (item.ocrText?.length ?? 0) * 2;
    estimatedBytes += thumbSize + displaySize + embeddingSize + ocrSize;
  }

  return {
    total: all.length,
    indexed,
    pending,
    failed,
    favorites,
    estimatedBytes,
  };
}
