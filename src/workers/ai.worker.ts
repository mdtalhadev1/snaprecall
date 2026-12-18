/**
 * TRACK 3 — Dedicated AI Web Worker (Off-Main-Thread)
 * Runs:
 * 1. @huggingface/transformers — Xenova/clip-vit-base-patch32 (q8, WebGPU -> WASM)
 * 2. tesseract.js — eng_fast OCR on Dark-Mode preprocessed images
 *
 * Streams model download progress and processes images serially (1-by-1) for mobile RAM safety.
 */

self.onmessage = async (event: MessageEvent) => {
  const { type } = event.data ?? {};
  // TODO (Track 3): Handle 'INIT_MODELS', 'INDEX_IMAGE', and 'ENCODE_TEXT' messages
  self.postMessage({ type: 'ACK', received: type });
};
