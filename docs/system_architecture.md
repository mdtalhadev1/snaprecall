# System Architecture: SnapRecall (100% On-Device PWA)

> **Core Architecture Principle:** **Zero Backend Server. Zero Cloud Database.** Everything — AI inference (CLIP + OCR), vector similarity search, full-text OCR search, duplicate detection, auto-collections, and storage — executes **100% inside the user's own browser/device**.

---

## 1. High-Level On-Device Architecture

```mermaid
flowchart TB
    subgraph Device["User's Device (Windows / Mac / Android / iOS — 100% Local)"]
        subgraph MainThread["Main UI Thread (Vite + React + TypeScript + Tailwind)"]
            Adapter["Modular Gallery Adapter\n(v1: Photo/Folder Picker + Drag-Drop\n+ Demo Pack | v2: Folder API / Capacitor APK)"]
            UI["Google Photos-Style UI\nTimeline, Search Bar, Lightbox,\nCollections, Duplicate Studio"]
            SearchEngine["On-Device Hybrid Search Engine\nRoman Urdu Cleaner + Cosine Vector\n+ Fuzzy BM25 + RRF"]
            DupEngine["Duplicate Cluster Engine\nSHA-256 + dHash + CLIP Cosine"]
        end

        subgraph Worker["Dedicated AI Web Worker (Non-Blocking Background Thread)"]
            Preproc["5ms Canvas Preprocessor\n• WebP Thumbnailer (400px)\n• dHash (64-bit) & SHA-256\n• Dark-Mode Auto-Invert for OCR"]
            CLIP["Transformers.js v3\nCLIP ViT-B/32 (q8 ONNX)\nWebGPU -> WASM Fallback"]
            OCR["Tesseract.js v5\n(eng_fast ONNX/WASM)"]
            Tagger["Zero-Shot Auto-Collection Tagger\n(Pre-encoded CLIP Prompts + OCR Rules)"]
        end

        subgraph LocalStorage["Browser Persistent Storage (User-End Only)"]
            IDB[("IndexedDB (Dexie.js)\n• screenshots (blobs + meta + ocr)\n• vectors (512-d Float32Array)\n• collections & duplicates")]
            ModelCache[("Browser Cache API\nCached CLIP & OCR Models\n(1-Time Download -> Offline Forever)")]
        end
    end

    Adapter -->|"Raw File Objects\n(0 Cloud Upload)"| Preproc
    Preproc --> CLIP
    Preproc --> OCR
    CLIP & OCR --> Tagger
    Tagger --> IDB
    CLIP <--> ModelCache
    OCR <--> ModelCache

    UI <--> SearchEngine
    SearchEngine <--> IDB
    SearchEngine -->|"Text Query -> 512-d Vector"| CLIP
    UI <--> DupEngine
    DupEngine <--> IDB
```

---

## 2. Modular `galleryAdapter.ts` (Built for v2 Expansion)

All screenshot ingestion passes through a single clean interface so **v2 expansions require zero changes to UI, AI, or Search**:

```ts
export interface GalleryImageInput {
  file: File;
  sourceName: string;
  capturedAt: number; // file.lastModified
}

export interface GalleryAdapter {
  pickPhotos(): Promise<GalleryImageInput[]>;   // v1: Universal (iOS/Android/Desktop)
  pickFolder(): Promise<GalleryImageInput[]>;   // v1: Desktop webkitdirectory
  loadDemoPack(): Promise<GalleryImageInput[]>; // v1: Built-in Judge Demo Screenshots
  // v2 Hooks (Zero UI/AI rewrite required later):
  // connectLiveFolder?(): Promise<GalleryImageInput[]>; // Chrome showDirectoryPicker
  // syncNativeAndroidGallery?(): Promise<GalleryImageInput[]>; // Capacitor READ_MEDIA_IMAGES
}
```

---

## 3. On-Device AI Indexing Pipeline (Serial Queue for Mobile Safety)

```mermaid
flowchart LR
    A["User Selects Screenshots\n(or Drops Files / Demo Pack)"] --> B["Compute SHA-256 Hash"]
    B --> C{"Already in\nIndexedDB?"}
    C -- Yes --> D["Skip Immediately\n(Notify Duplicate Ignored)"]
    C -- No --> E["Generate Compressed\nWebP Display Thumb\n+ Compute 64-bit dHash"]
    E --> F["Save Preview to IndexedDB\n(Instant Timeline Appearance!)"]
    F --> G["Serial AI Web Worker Queue\n(1 Image at a Time -> Safe RAM)"]

    subgraph WorkerStep["Inside AI Web Worker"]
        direction TB
        W1["CLIP Vision Encoder\n-> 512-d L2-Normalized Float32Array"]
        W2["Canvas Dark-Mode Check\n(If Avg Luminance < 110:\nInvert + Contrast + 1.5x Upscale)"]
        W2 --> W3["Tesseract.js (eng_fast)\n-> Extracted OCR Text"]
        W1 & W3 --> W4["Zero-Shot CLIP + OCR Rules\n-> Auto-Collection Tags"]
    end

    G --> W1 & W2
    W4 --> H["Update IndexedDB Record\n(status: indexed)"]
    H --> I["Re-run Lightweight\nNear-Duplicate Check"]
```

---

## 4. Hybrid Search Pipeline (Visual + Fuzzy OCR + RRF)

```mermaid
flowchart TD
    Q["User Search Query\ne.g. 'Wo black dashboard design with green buttons'\nor 'JazzCash payment 2500'"] --> N["1. Roman Urdu Stopword Cleaner\nRemove: wo, wala, wali, ka, ki, ke, dikhao, mujhe, wala"]
    N --> D["2. Query Intent Analyzer\nDetect numbers / error keywords / exact terms"]

    N --> V1["3A. CLIP Text Encoder (Web Worker)\n-> 512-d Query Vector (~80-200ms)"]
    V1 --> V2["In-Memory Vector Scan\nDot product across Float32Arrays\n(5,000 vectors in < 3ms!)"]

    N --> T1["3B. Fuzzy BM25 OCR Engine\nTokenize + Prefix Match +\nLevenshtein Distance <= 1\n(Handles OCR typos like 'JazzCesh')"]
    T1 --> T2["Ranked OCR Matches\n+ Highlighted Snippet"]

    V2 & T2 --> RRF["4. Reciprocal Rank Fusion (RRF)\nAdaptive Weighting"]
    D --> RRF
    RRF --> Filter["5. Filter by Mode (Hybrid/Visual/Text)\n& Active Collection"]
    Filter --> Out["6. Instant Ranked Results\nwith Match Badges ('Visual 92%' / 'OCR Match')"]
```

### Adaptive RRF Scoring Formula
$$\text{Score}(d) = w_{\text{clip}} \cdot \frac{1}{60 + R_{\text{clip}}(d)} + w_{\text{ocr}} \cdot \frac{1}{60 + R_{\text{ocr}}(d)}$$

- **Visual-Only Query** (0 OCR matches, e.g., *"black dashboard design with green buttons"*): Ranked cleanly by CLIP cosine similarity (threshold filtered so irrelevant images don't clutter results).
- **Exact Text / Numeric Query** (e.g., *"JazzCash payment 2500"*): OCR hit boosts $w_{\text{ocr}} = 0.72$, $w_{\text{clip}} = 0.28$, placing the exact receipt at #1.
- **Hybrid Query** (e.g., *"JavaScript wala error"*, *"Hackathon registration deadline"*): Balanced $w_{\text{clip}} = 0.50$, $w_{\text{ocr}} = 0.50$, combining layout understanding + exact text.

---

## 5. Automatic Collections & Duplicate Detection

### Automatic Collections (Zero-Shot CLIP + OCR Boost)
At startup, the worker pre-computes 6 normalized CLIP category text vectors (cached in memory):
1. **UI & Design:** *"dark mode web dashboard user interface design mockup buttons charts"*
2. **Receipts & Payments:** *"mobile payment transaction receipt invoice bank transfer confirmation"* (+ OCR boost: `jazzcash`, `easypaisa`, `sadapay`, `nayapay`, `rs`, `pkr`, `paid`, `tid`, `receipt`, `invoice`)
3. **Code & Errors:** *"programming source code editor terminal console stack trace error message"* (+ OCR boost: `typeerror`, `syntaxerror`, `referenceerror`, `uncaught`, `exception`, `console`, `localhost`, `javascript`, `const`, `function`)
4. **Events & Deadlines:** *"hackathon event announcement poster registration deadline date flyer"* (+ OCR boost: `hackathon`, `deadline`, `register`, `registration`, `submission`, `last date`, `apply`)
5. **Chats & Social:** *"mobile chat messaging conversation whatsapp discord social media post"*
6. **Notes & Documents:** *"presentation slide document article study notes textbook page"*

### Duplicate & Near-Duplicate Detection
1. **Exact Match:** Identical `SHA-256` hash (100% exact).
2. **Perceptual Near-Duplicate:** 64-bit `dHash` Hamming distance $\le 8$ (catches identical screenshots with different taskbar clocks or re-compression).
3. **Semantic Near-Duplicate:** CLIP vector cosine similarity $\ge 0.95$ with similar aspect ratio (catches slight scrolling or minor crops).
