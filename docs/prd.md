# Product Requirements Document (PRD): SnapRecall (Hackathon v1 Final)

> **Tagline:** Google Photos for Screenshots — 100% On-Device Visual & Text Semantic Search (Zero Cloud, Zero Server, Runs on Every Device).

---

## 1. Problem Statement & Product Vision

People take hundreds of screenshots every month—dark-mode UI inspirations, JazzCash/EasyPaisa payment receipts, JavaScript console errors, hackathon posters, and chat snippets—but can never find them when needed because OS galleries only store useless filenames like `Screenshot_20261215.png`.

**SnapRecall v1** is a **100% on-device Web App & Installable PWA** that turns any device (Windows, Mac, Android, iPhone) into an intelligent, private screenshot search engine. All AI models (**CLIP + OCR**), vector embeddings, and search indices run **strictly on the user's own device** with **zero backend servers and zero cloud uploads**.

---

## 2. Target Queries & Core Scenarios

| Scenario | User Query (Natural / Code-Mixed) | Expected Top Result |
| :--- | :--- | :--- |
| **Visual / Aesthetic Search** | *"Wo black dashboard design with green buttons"* | Dark-mode analytics dashboard UI with green CTA buttons |
| **Financial Receipt Search** | *"JazzCash payment 2500"* | Mobile payment receipt showing JazzCash & Rs. 2,500 |
| **Developer Error Search** | *"JavaScript wala error"* | Dark VS Code / Browser Console screenshot with JS `TypeError` |
| **Event / Poster Search** | *"Hackathon registration deadline"* | Event announcement poster showing registration last date |

---

## 3. Scope — Hackathon v1 (Locked)

### 3.1 P0 Features (Must-Have MVP)

1. **Universal On-Device Screenshot Import (`galleryAdapter.ts`)**
   - Works identically across **Windows, Mac, Android, and iPhone**:
     - **Select Screenshots** (native OS multi-photo gallery picker).
     - **Select Folder** (desktop folder picker) & **Drag-and-Drop**.
   - **Zero Cloud Upload:** Files are read strictly in-memory inside the user's browser; compressed display thumbnails + lightweight AI indices are stored locally in the user's own **IndexedDB**.
   - **Incremental Deduplication on Add:** Already-added files (matched via `SHA-256` hash) are skipped instantly.
   - **Built-in Demo Pack Button ("Try Demo Screenshots"):** 1-click button that loads a realistic set of sample screenshots (dark dashboard with green buttons, JazzCash 2500 receipt, JS console error, hackathon deadline poster, and duplicates) so hackathon judges can test immediately even on a fresh phone/laptop!

2. **On-Device AI Indexing Pipeline (Web Worker)**
   - **Local CLIP Image Embeddings:** `Xenova/clip-vit-base-patch32` (quantized `q8`) running in-browser via WebGPU / WASM.
   - **Local OCR with Dark-Mode Auto-Invert:** `Tesseract.js` (`eng_fast`) paired with a 5ms HTML5 Canvas preprocessor that automatically detects dark-mode screenshots, inverts colors, boosts contrast, and upscales text for high accuracy on dark terminals and code editors.
   - **Serial 1-by-1 Background Queue:** Prevents mobile RAM crashes while keeping the UI responsive at 60 FPS with a live indexing progress bar.

3. **Hybrid Search Engine (Visual + Fuzzy OCR + Roman Urdu Support)**
   - **Roman Urdu / Code-Mixed Query Cleaner:** Strips common filler words (`wo`, `wala`, `wali`, `ka`, `ki`, `ke`, `dikhao`, `mein`) before querying.
   - **Dual On-Device Retrieval:**
     - **CLIP Vector Cosine Search** over stored 512-d `Float32Array` embeddings.
     - **Fuzzy BM25 OCR Full-Text Search** (handles small OCR typos like `JazzCesh` or `25O0`).
   - **Reciprocal Rank Fusion (RRF):** Adaptive weighting that boosts OCR when numbers/exact tokens match and relies smoothly on CLIP for pure visual queries.
   - **Mode Pills & Explainability:** Switch between `Hybrid`, `Visual (CLIP)`, and `Text (OCR)`, with match badges (`Visual 91%`, `OCR: "JazzCash... 2500"`).

4. **Google Photos-Style Screenshot Timeline**
   - Chronological grouping: **Today**, **Yesterday**, **This Week**, **Month & Year**.
   - Responsive masonry/justified photo grid preserving aspect ratios.
   - Quick hover/tap actions: Favorite, Copy OCR Text, Delete.

5. **Interactive Lightbox Viewer**
   - Full-size screenshot preview with keyboard navigation (`←`, `→`, `Esc`).
   - **One-Click Copy OCR Text** panel + search term highlighting.
   - Auto-assigned Collection badges + **"Find Visually Similar"** strip.

6. **Automatic Collections (Smart Albums)**
   - Zero-shot CLIP classification + OCR keyword boosting automatically organizes screenshots into:
     - `UI & Design`
     - `Receipts & Payments`
     - `Code & Errors`
     - `Events & Deadlines`
     - `Chats & Social`
     - `Notes & Documents`

7. **Duplicate & Near-Duplicate Detection Studio**
   - Detects **Exact Duplicates** (`SHA-256`) and **Near-Duplicates** (`dHash` Hamming distance $\le 8$ or CLIP cosine $\ge 0.95$).
   - Side-by-side comparison studio with 1-click **"Keep Best & Clean Duplicates"**.

8. **Installable PWA & Offline Support**
   - Full `manifest.json` + Service Worker caching.
   - Installable on Android, iOS ("Add to Home Screen"), Windows, and Mac.
   - Works **100% offline** once AI models are cached after first launch.

---

### 3.2 Out of Scope for v1 (Planned v2 Modular Expansions)

Designed cleanly behind `galleryAdapter.ts` so they can be added later with **zero rewrite** of UI or AI:
- **v2.1 Desktop Direct Folder Sync:** Plugging Chrome `showDirectoryPicker()` into `galleryAdapter.ts` for zero-copy live folder syncing.
- **v2.2 Native Android `.apk` (Capacitor):** Wrapping the exact `dist/` build via `npx cap add android` + `READ_MEDIA_IMAGES` permission for automatic background `DCIM/Screenshots` scanning.
- **v2.3 Cloud Backup / Cross-Device Sync** (optional encrypted sync).

---

## 4. Non-Functional Requirements

| Requirement | Target |
| :--- | :--- |
| **Privacy / Server Cost** | 100% client-side; 0 bytes uploaded; \$0 backend server cost |
| **Search Speed (1,000 imgs)** | $< 30\text{ ms}$ for Hybrid Vector + Fuzzy OCR + RRF (after CLIP text encode) |
| **CLIP Text Query Encode** | $50\text{–}250\text{ ms}$ on-device (WebGPU / WASM) |
| **Indexing Throughput** | $\sim 1.5\text{–}3.0\text{ sec/image}$ (serial background Web Worker, non-blocking UI) |
| **Cross-Device Support** | Windows, macOS, Android, iOS (all modern browsers) |
| **Accessibility** | Keyboard navigation (`/` to search, `Esc` to close), WCAG AA contrast |
