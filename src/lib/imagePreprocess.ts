/**
 * TRACK 2 — Image Preprocessing Utilities
 * - SHA-256 hash (Web Crypto API)
 * - 64-bit dHash perceptual hash (9x8 grayscale canvas)
 * - WebP thumbnailer (400px thumb + 1440px display)
 * - 5ms Dark-Mode Auto-Invert Canvas for high-accuracy OCR on dark UI/terminals
 */
export async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// TODO (Track 2): Implement computeDHash(), generateWebPBlobs(), preprocessForDarkModeOcr()
