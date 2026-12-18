# SnapRecall — Google Photos for Screenshots

> **100% On-Device Visual (CLIP) + OCR Hybrid Search for Your Screenshots.**
> Zero cloud uploads. Zero backend server. Installable PWA with an interactive Three.js 3D landing experience.

---

## Why SnapRecall?

We take hundreds of screenshots — dark-mode UI inspirations, JazzCash/EasyPaisa payment receipts, JavaScript console errors, hackathon deadlines — and can never find them when we actually need them.

With **SnapRecall**, just search naturally (even in **Roman Urdu + English**):
- *"Wo black dashboard design with green buttons"* → **CLIP Visual Search**
- *"JazzCash payment 2500"* → **Fuzzy OCR Search**
- *"JavaScript wala error"* → **Hybrid (CLIP + Dark-Mode Auto-Invert OCR)**
- *"Hackathon registration deadline"* → **Hybrid (OCR + Poster Layout)**

---

## Key Features

- **100% On-Device AI (Zero Cloud):** Runs **CLIP (`Xenova/clip-vit-base-patch32`)** and **Tesseract.js OCR** inside a dedicated Web Worker on the user's own device.
- **Dark-Mode Auto-Invert OCR:** Automatically detects dark-mode screenshots (VS Code, terminals, black dashboards) and inverts/enhances them before OCR for ~85–92% accuracy.
- **Hybrid Search (RRF):** Combines 512-d CLIP vector cosine similarity + Fuzzy BM25 OCR + Roman Urdu stopword cleaning via Reciprocal Rank Fusion.
- **Automatic Collections:** Zero-shot CLIP + OCR keyword rules auto-group screenshots into *UI & Design*, *Receipts & Payments*, *Code & Errors*, *Events & Deadlines*, *Chats & Social*, and *Notes & Docs*.
- **Duplicate & Near-Duplicate Studio:** Detects exact (`SHA-256`) and near-duplicates (`dHash` + CLIP cosine $\ge 0.95$) with 1-click cleanup.
- **Google Photos-Style Timeline & Lightbox:** Chronological date grouping + 1-click Copy OCR Text + Visually Similar search.
- **Interactive Three.js 3D Landing Page:** Unmounts WebGL cleanly when entering the app so AI WebGPU/RAM stays fast.
- **Installable Offline PWA:** Works on Windows, Mac, Android, and iOS — offline forever once models cache.

---

## Quick Start (Local Development)

> **Prerequisite:** Install [Node.js LTS (v20+)](https://nodejs.org/).

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/snaprecall.git
cd snaprecall

# 2. Install dependencies (node_modules is intentionally NOT committed!)
npm install

# 3. Start local dev server
npm run dev
```

Open `http://localhost:5173` in Chrome/Edge.

---

## Project Documentation

- [Product Requirements Document (PRD)](./docs/prd.md)
- [System Architecture & ML Engineering](./docs/system_architecture.md)
- [App Flow, How It Works & Honest Limitations](./docs/app_flow_and_limitations.md)
- [Hackathon Implementation Plan](./docs/implementation_plan.md)
- [7-Track Team Collaboration & Git Guide](./TEAM_GUIDE.md)

---

## Tech Stack

`Vite` · `React 18` · `TypeScript` · `Tailwind CSS v4` · `Three.js (@react-three/fiber)` · `Transformers.js (CLIP)` · `Tesseract.js (OCR)` · `Dexie (IndexedDB)` · `Vite PWA`
