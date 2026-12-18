import Dexie, { type EntityTable } from 'dexie';
import type { ScreenshotRecord } from '../types/screenshot';

/**
 * TRACK 4 — Local Database (IndexedDB via Dexie)
 * Stores compressed WebP blobs, OCR text, 512-d CLIP embeddings, hashes & collections locally.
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
