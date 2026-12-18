/**
 * Optional HD AI Scan (Gemini Flash Vision OCR)
 * - Default SnapRecall mode remains 100% On-Device (Tesseract.js + CLIP).
 * - When the user explicitly enables HD AI Scan or clicks "HD Scan" in Lightbox,
 *   this extracts ~99-100% accurate, cleanly formatted text (including tiny logos,
 *   colored banners, multi-column tables, and Urdu/Roman Urdu).
 * - Uses VITE_GEMINI_API_KEY (or optional user-saved key in localStorage).
 */

const LOCAL_KEY_STORAGE = 'snaprecall_gemini_api_key';

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'] as const;

const OCR_PROMPT = [
  'You are an ultra-accurate OCR engine.',
  'Extract ALL visible text from this screenshot with 100% accuracy — including tiny table rows, app/brand names next to icons (e.g. ChatGPT, Gemini, DeepSeek), white text on colored banners, numbers, URLs, and any Urdu or Roman Urdu text.',
  'Format the output cleanly with natural headings, readable rows/columns, and line breaks.',
  'Return ONLY the extracted text. Do NOT add explanations, intro text, or markdown code fences.',
].join(' ');

export function getGeminiApiKey(): string {
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  if (envKey) return envKey;
  try {
    return window.localStorage.getItem(LOCAL_KEY_STORAGE)?.trim() ?? '';
  } catch {
    return '';
  }
}

export function setCustomGeminiApiKey(key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      window.localStorage.setItem(LOCAL_KEY_STORAGE, trimmed);
    } else {
      window.localStorage.removeItem(LOCAL_KEY_STORAGE);
    }
  } catch {
    // Ignore storage errors
  }
}

export function isHdScanConfigured(): boolean {
  return getGeminiApiKey().length > 0;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const idx = result.indexOf(',');
      if (idx >= 0) resolve(result.slice(idx + 1));
      else reject(new Error('Failed to encode image for HD Scan'));
    };
    reader.onerror = () => reject(new Error('Failed to read image blob'));
    reader.readAsDataURL(blob);
  });
}

export async function runGeminiHdOcr(imageBlob: Blob): Promise<string> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      'HD AI Scan key not configured. Add VITE_GEMINI_API_KEY in Vercel/.env.local or paste your free Google AI Studio key.'
    );
  }

  const base64Data = await blobToBase64(imageBlob);
  const mimeType = imageBlob.type || 'image/webp';

  let lastError = 'HD AI Scan failed';

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: OCR_PROMPT },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: 4096,
        },
      }),
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = (await res.json()) as { error?: { message?: string } };
        if (errJson?.error?.message) detail = errJson.error.message;
      } catch {
        // Ignore JSON parse error
      }
      lastError = detail;
      // Try fallback model on 404/model-unavailable
      if (res.status === 404) continue;
      throw new Error(detail);
    }

    const json = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text =
      json.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('\n')
        .replace(/^```[\w-]*\n?/i, '')
        .replace(/\n?```$/i, '')
        .trim() ?? '';

    if (text) return text;
    lastError = 'No text returned by HD AI Scan';
  }

  throw new Error(lastError);
}
