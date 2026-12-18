import type { CollectionSlug, DuplicateCluster, ScreenshotRecord } from '../types/screenshot';

/**
 * TRACK 5 — Smart Intelligence (Auto-Collections + Duplicate Clustering)
 */
export const COLLECTION_PROMPTS: Record<CollectionSlug, string> = {
  'ui-design': 'dark mode web dashboard user interface design mockup buttons charts',
  'receipts-payments': 'mobile payment transaction receipt invoice bank transfer confirmation',
  'code-errors': 'programming source code editor terminal console stack trace error message',
  'events-deadlines': 'hackathon event announcement poster registration deadline date flyer',
  'chats-social': 'mobile chat messaging conversation whatsapp discord social media post',
  'notes-docs': 'presentation slide document article study notes textbook page',
};

export function classifyScreenshot(_embedding: Float32Array, _ocrText: string): CollectionSlug[] {
  // TODO (Track 5): Combine zero-shot CLIP cosine scores + OCR regex boosters
  return [];
}

export function findDuplicateClusters(_screenshots: ScreenshotRecord[]): DuplicateCluster[] {
  // TODO (Track 5): Group exact (sha256) + perceptual (dHash Hamming <= 8) + semantic (CLIP >= 0.95)
  return [];
}
