# SnapRecall — 7-Track Team Collaboration & Git Guide

To avoid merge conflicts across a **3-person hackathon team**, the app is split into **7 clean, independent modular tracks**. Each teammate picks 2–3 tracks and works on their own branch!

---

## The 7 Modular Tracks (Zero Merge Conflicts)

| Track | Module | Owned Files / Folders | Suggested Branch |
| :--- | :--- | :--- | :--- |
| **Track 1** | **Three.js 3D Landing Page** | `src/components/landing/**` | `feat/landing-3d` |
| **Track 2** | **Gallery Ingestion, Preprocessing & Demo Pack** | `src/lib/galleryAdapter.ts`, `src/lib/imagePreprocess.ts`, `src/lib/demoGenerator.ts` | `feat/ingestion-preprocess` |
| **Track 3** | **Local AI Web Worker (CLIP + Dark-Mode OCR)** | `src/workers/ai.worker.ts`, `src/hooks/useAIEngine.ts` | `feat/ai-worker` |
| **Track 4** | **IndexedDB & Hybrid Search Engine (RRF + Roman Urdu)** | `src/db/db.ts`, `src/lib/searchEngine.ts`, `src/hooks/useSearch.ts` | `feat/search-db` |
| **Track 5** | **Auto-Collections & Duplicate Detection Engine** | `src/lib/intelligence.ts` | `feat/smart-intelligence` |
| **Track 6** | **Core App UI (Timeline, Search Bar & Lightbox)** | `src/components/layout/**`, `src/components/timeline/**`, `src/components/lightbox/**`, `src/App.tsx` | `feat/core-ui` |
| **Track 7** | **Studios (Collections + Duplicates), PWA & QA Polish** | `src/components/collections/**`, `src/components/duplicates/**`, `public/icons/**` | `feat/studios-pwa` |

> **Golden Rule:** `src/types/screenshot.ts` is the **shared contract**. Never break existing field names without telling the team first!

---

## Suggested 3-Friend Split

- **Member A (AI & Ingestion):** Track 2 + Track 3
- **Member B (Search, DB & Smart Intelligence):** Track 4 + Track 5
- **Member C (3D Landing, Core UI & Studios):** Track 1 + Track 6 + Track 7

*(If anyone finishes early, they can pick up any remaining track cleanly!)*

---

## Daily Git Workflow (For All 3 Friends)

### First Time Setup (After Repo Owner Pushes `main`)
```bash
git clone https://github.com/<owner-username>/snaprecall.git
cd snaprecall
npm install
npm run dev
```

### Working on Your Track
```bash
# Always start from latest main
git checkout main
git pull origin main

# Create your track branch
git checkout -b feat/search-db

# ... write code & test with `npm run dev` and `npm run typecheck` ...

# Commit and push your branch
git add .
git commit -m "feat(search): implement hybrid RRF and Roman Urdu cleaner"
git push -u origin feat/search-db
```

Then open a **Pull Request (PR)** on GitHub → merge into `main` → everyone runs `git pull origin main`!

> **Never commit `node_modules/`!** It is ignored via `.gitignore`. Only commit `package.json` and `package-lock.json` if you add a new package.
