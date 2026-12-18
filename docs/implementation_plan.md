# Implementation Plan: SnapRecall (Final Hackathon v1)

> **Locked Architecture:** **100% On-Device Web App + Installable PWA** (`Vite + React + TypeScript + Tailwind CSS` — Zero Backend Server, Zero Cloud Upload, Modular `galleryAdapter.ts` ready for v2 Desktop Folder API & Capacitor Android `.apk`).

---

## 1. Locked Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **App Framework** | **Vite + React 19 + TypeScript** | Fast builds, native ES module Web Workers, clean static `dist/` (Vercel + Capacitor ready) |
| **Styling & Icons** | **Tailwind CSS v4 + Lucide Icons** | Crisp Google Photos-inspired Dark/Light UI, mobile-responsive bottom nav + desktop sidebar |
| **Visual Embeddings** | **`@huggingface/transformers` (v3)** | Local **CLIP (`Xenova/clip-vit-base-patch32`, `q8`)** running on WebGPU with WASM fallback |
| **OCR Engine** | **`tesseract.js` (v5, `eng_fast`)** | Local in-browser OCR + **5ms Canvas Dark-Mode Auto-Invert & Contrast Preprocessor** |
| **Local Database** | **IndexedDB via `dexie`** | Persists compressed WebP images, OCR text, 512-d `Float32Array` vectors, hashes, collections |
| **Hybrid Search** | **Custom On-Device Engine (`searchEngine.ts`)** | Roman Urdu stopword cleaner + Cosine Vector Similarity + Fuzzy BM25 OCR + Adaptive RRF |
| **Duplicate Engine** | **Web Crypto `SHA-256` + Canvas `dHash` + CLIP** | Exact + near-duplicate clustering & side-by-side cleanup |
| **PWA** | **`vite-plugin-pwa`** | `manifest.json`, installable on Android/iOS/Desktop, offline app shell & model cache |
| **QA & Audits** | **Chrome DevTools Plugin (MCP)** | Visual desktop/mobile checks, LCP, memory leak checks (`ObjectURL`), console/worker debugging |

---

## 2. IndexedDB Schema (`SnapRecallDB` via Dexie)

### Table: `screenshots`
| Field | Type | Indexed? | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | `string` (UUID) | Primary Key | Unique screenshot ID |
| `sha256` | `string` | Unique Index | Instant exact duplicate prevention on import |
| `filename` | `string` | Indexed | Original file name |
| `capturedAt` | `number` | Indexed | Timestamp (`file.lastModified`) for Timeline grouping |
| `indexedAt` | `number` | — | When AI indexing finished |
| `width`, `height` | `number` | — | Preserves aspect ratio in masonry grid & resolution compare |
| `fileSize` | `number` | — | Original bytes (for Duplicate Studio "Keep Best") |
| `thumbBlob` | `Blob` (WebP ~400px) | — | Fast grid rendering (~15–25 KB) |
| `displayBlob` | `Blob` (WebP ~1440px) | — | Crisp Lightbox display (~80–150 KB) |
| `dhash` | `string` (16-char hex) | Indexed | 64-bit perceptual hash for near-duplicate detection |
| `dominantColor` | `string` (hex) | — | Visual swatch in Lightbox |
| `ocrText` | `string` | — | Extracted OCR text (full, searchable via Fuzzy BM25) |
| `embedding` | `Float32Array` (512) | — | L2-normalized CLIP image vector |
| `collections` | `string[]` | MultiEntry Index | Auto-assigned smart collections (e.g., `["receipts", "ui"]`) |
| `status` | `'pending' \| 'indexed' \| 'failed'` | Indexed | Live progress tracking |
| `isFavorite` | `number` (0 or 1) | Indexed | Favorites filter |

---

## 3. Project Directory Structure

Created at `E:\scratch\snaprecall`:

```text
snaprecall/
├── public/
│   ├── manifest.webmanifest      # PWA install metadata & icons
│   └── icons/                    # PWA app icons (192x192, 512x512)
├── src/
│   ├── main.tsx
│   ├── App.tsx                   # Main shell: Sidebar / Mobile Bottom Nav, Router Views
│   ├── types/
│   │   └── screenshot.ts         # Shared TypeScript models
│   ├── db/
│   │   └── db.ts                 # Dexie IndexedDB schema & CRUD helpers
│   ├── workers/
│   │   └── ai.worker.ts          # Dedicated Web Worker: CLIP Vision/Text + Tesseract OCR + Auto-Tagging
│   ├── lib/
│   │   ├── galleryAdapter.ts     # Modular ingestion (Photo Picker, Folder Picker, Drag-Drop, Demo Pack)
│   │   ├── imagePreprocess.ts    # WebP thumbnailer, SHA-256, 64-bit dHash, Dark-Mode Auto-Invert Canvas
│   │   ├── searchEngine.ts       # Roman Urdu cleaner + Cosine Vector + Fuzzy BM25 + Adaptive RRF
│   │   ├── duplicates.ts         # Exact (SHA-256) + Near-Duplicate (dHash Hamming + CLIP Cosine) clustering
│   │   ├── collections.ts        # Zero-shot CLIP category prompts + OCR regex rules
│   │   └── demoGenerator.ts      # Generates realistic crisp test screenshots (Dashboard, JazzCash, JS Error, Hackathon, Duplicates)
│   ├── hooks/
│   │   ├── useAIEngine.ts        # Worker lifecycle, model download progress, serial indexing queue
│   │   ├── useScreenshots.ts     # Reactive Dexie live queries + safe ObjectURL lifecycle
│   │   └── useSearch.ts          # Debounced hybrid search state
│   └── components/
│       ├── layout/               # Sidebar, MobileNav, TopSearchBar, ModelStatusBanner
│       ├── timeline/             # TimelineView, DateGroup, ScreenshotCard, EmptyOnboarding
│       ├── lightbox/             # LightboxModal, OcrCopyPanel, SimilarStrip
│       ├── collections/          # CollectionsView, CollectionCard
│       └── duplicates/           # DuplicateStudio, ClusterCard
├── index.html
├── vite.config.ts                # Vite + Tailwind + PWA + Worker config
├── package.json
└── README.md
```

---

## 4. 7-Track Modular Team Partition (Zero Merge Conflicts)

| Track | Module | Owned Files / Folders |
| :--- | :--- | :--- |
| **Track 1** | **Three.js 3D Landing Page** *(unmounts WebGL on entering app)* | `src/components/landing/**` |
| **Track 2** | **Gallery Ingestion, Preprocessing & Demo Pack** | `src/lib/galleryAdapter.ts`, `src/lib/imagePreprocess.ts`, `src/lib/demoGenerator.ts` |
| **Track 3** | **Local AI Web Worker (CLIP + Dark-Mode OCR)** | `src/workers/ai.worker.ts`, `src/hooks/useAIEngine.ts` |
| **Track 4** | **IndexedDB & Hybrid Search Engine (RRF + Roman Urdu)** | `src/db/db.ts`, `src/lib/searchEngine.ts`, `src/hooks/useSearch.ts` |
| **Track 5** | **Auto-Collections & Duplicate Detection Engine** | `src/lib/intelligence.ts` |
| **Track 6** | **Core App UI (Timeline, Search Bar & Lightbox)** | `src/components/layout/**`, `src/components/timeline/**`, `src/components/lightbox/**`, `src/App.tsx` |
| **Track 7** | **Studios (Collections + Duplicates), PWA & QA Polish** | `src/components/collections/**`, `src/components/duplicates/**`, `public/icons/**` |

## 5. Phased Build Schedule (Hackathon Execution)

### Phase 1: Project Scaffold, Database & Preprocessing Core
- Initialize Vite + React + TypeScript + Tailwind + PWA in `E:\scratch\snaprecall`.
- Install `@huggingface/transformers`, `tesseract.js`, `dexie`, `dexie-react-hooks`, `lucide-react`, `vite-plugin-pwa`.
- Implement `db.ts` (Dexie IndexedDB), `imagePreprocess.ts` (WebP thumbs, SHA-256, 64-bit `dHash`, **Dark-Mode Auto-Invert Canvas**), and modular `galleryAdapter.ts`.

### Phase 2: Dedicated AI Web Worker (CLIP + OCR + Auto-Collections)
- Build `ai.worker.ts` running `Xenova/clip-vit-base-patch32` (`q8`) + `Tesseract.js` (`eng_fast`) off the main thread.
- Stream real-time model download progress (`0% -> 100%`) and serial 1-by-1 image indexing status to the UI.
- Implement Zero-Shot CLIP prompt caching + OCR keyword rules in `collections.ts`.

### Phase 3: On-Device Hybrid Search & Duplicate Detection Engine
- Implement `searchEngine.ts`: Roman Urdu stopword cleaner, CLIP text embedding query, fast `Float32Array` dot-product search, Fuzzy BM25 OCR search with snippet highlighting, and adaptive RRF merging.
- Implement `duplicates.ts`: exact + perceptual (`dHash`) + semantic (CLIP cosine $\ge 0.95$) clustering + "Keep Best" recommendations.
- Build `demoGenerator.ts` to programmatically render 10+ crisp, ultra-realistic test screenshots (dark dashboard with green buttons, JazzCash Rs. 2,500 receipt, dark VS Code JavaScript TypeError, Hackathon Registration Deadline poster, WhatsApp chat, lecture notes, + intentional near-duplicates) for 1-click live demo testing!

### Phase 4: Google Photos-Style Responsive Web UI (Desktop + Mobile PWA)
- Build sleek Dark/Light UI with **Top Hybrid Search Bar** (mode pills: `Hybrid` / `Visual` / `Text`, instant example query chips), **Left Sidebar** (desktop) + **Bottom Navigation** (mobile), and **Model & Indexing Progress Pill**.
- Build **Chronological Screenshot Timeline** (Today / Yesterday / Month) with search match badges (`Visual 91%`, `OCR Match`) and highlighted snippets.
- Build **Lightbox Viewer** (full image, **1-Click Copy OCR Text**, Collection pills, **Visually Similar** strip, Favorite/Delete).
- Build **Auto-Collections Gallery** and **Duplicate Cleanup Studio**.

### Phase 5: End-to-End Verification with Chrome DevTools Plugin
- Start dev/preview server and inspect live in **Chrome DevTools**:
  - Click **"Load Demo Screenshots"** and verify CLIP + Dark-Mode OCR + Auto-Collections + Duplicates all complete with zero console errors.
  - Run all **4 real benchmark queries** (*"Wo black dashboard design with green buttons"*, *"JazzCash payment 2500"*, *"JavaScript wala error"*, *"Hackathon registration deadline"*) and confirm #1 accuracy!
  - Verify responsive Mobile & Desktop layouts, `ObjectURL` memory hygiene, and PWA manifest validity.

---

## 5. Ready to Build?

Review the finalized docs (including `app_flow_and_limitations.md`). Click **Proceed** (or say **"Start"**) to begin **Phase 1** development!
