import type { ScreenshotRecord, SearchMode, SearchResult } from '../types/screenshot';

/**
 * TRACK 4 — On-Device Hybrid Search Engine
 * 1. Roman Urdu stopword cleaner ('wo', 'wala', 'ka', 'ki', 'dikhao')
 * 2. CLIP 512-d Float32Array cosine similarity
 * 3. Fuzzy BM25 OCR search (handles typos like 'JazzCesh' / '25O0')
 * 4. Adaptive Reciprocal Rank Fusion (RRF)
 */
const ROMAN_URDU_STOPWORDS = new Set([
  'wo',
  'woh',
  'wala',
  'wali',
  'walay',
  'ka',
  'ki',
  'ke',
  'ko',
  'mein',
  'main',
  'me',
  'dikhao',
  'dikha',
  'mujhe',
  'mujhy',
  'mera',
  'meri',
  'tha',
  'thi',
  'hai',
  'hain',
]);

export function cleanQuery(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0 && !ROMAN_URDU_STOPWORDS.has(token))
    .join(' ');
}

export function hybridSearch(
  _query: string,
  _screenshots: ScreenshotRecord[],
  _queryEmbedding: Float32Array | null,
  _mode: SearchMode = 'hybrid'
): SearchResult[] {
  // TODO (Track 4): Implement CLIP cosine + Fuzzy BM25 + Adaptive RRF
  return [];
}
