# Changelog

All notable changes to **OXYVERSE** will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) (`MAJOR.MINOR.PATCH` — e.g. `v1.0.0` → `v1.0.1` patch, `v1.1.0` new feature, `v2.0.0` breaking update).

## [Unreleased]

## [1.1.0] - 2026-12-31

### Added
- **Phase 1 — Performance & Brand Lockup:** Route-, vault-view-, exam-runner-, and modal-level `React.lazy` code splitting with `Skeleton` fallbacks, Vite `manualChunks` (`vendor-react`, `vendor-router`, `vendor-katex`, `vendor-icons`) cutting entry JS ~86% (`841 kB` → `120 kB`), `VITE_BASE` override (`./` default), and theme-aware `<BrandLogo />` frames.
- **Phase 2 — Calm Mobile-First Study Desk & Typography:** Added **"Today's 3-Step Plan"** hero card, Streak / Vault Recovery / Chapter Mastery strip, grouped Learn / Practice / Revise / Tools cards, mobile icon-only search button (`⌘K` desktop-only), `Hind Siliguri` Bengali font pairing with inline KaTeX optical alignment, and warm low-glare **Daylight** paper theme (`#FAF9F6` / `#F7F6F2`).
- **Phase 3 — Pedagogy & Exam Runners:** Added **Bridge Mode** (`বাংলা + English` NEET/JEE keyword pills) across exams, Flash Cards, Mind Maps, and Revision Vault; **Step-Marking Self-Grading Rubric** (Sec B/C) with partial score rollup & one-tap Mistake Vault send; **Mobile Exam Safe Mode** in CBT Engine (10s `visibilitychange` grace window + `pageshow`/`focus` timestamp timer re-sync + bottom-sheet Question Palette); and low-anxiety **Weekly Consistency** default tab with opt-in **XP Arena**.
- **Phase 4 — Data Safety & WhatsApp Doubt Bridge:** Added pluggable `StorageAdapter` (`src/services/storage/`), validated **Export / Restore `.json` Backup**, **Print / Save PDF Report Card** (`@media print` + branded print header), and one-tap **Teacher WhatsApp (`+91 76996 02561`)** button on Doubts, Channels, and Apply (plus optional `VITE_DOUBT_WEBHOOK_URL` and `.env.example`).
- **Phase 5 — 100% Offline Syllabus-Grounded Local Intelligence Engine (`src/services/localAI/`):** Pure TypeScript BM25 + fuzzy Banglish/Bengali/English search & composer (`10.36 kB` gzipped) auto-indexing 120 items from `src/data/seed.ts`. Includes Concept & Formula cards, 3-level Socratic Hint Ladder, 5-item Mini-Drill, 3-step Local Mistake Pattern Coach, mandatory clickable source citations, and zero-hallucination refusal fallback with `?q=` Doubt Box pre-fill. Zero external AI APIs or API keys.

### Fixed
- Rendered inline `**bold**` formatting cleanly inside `MathText` (removing literal asterisks across Copilot, Hint Ladders, and solutions).

## [1.0.0] - 2026-12-31

### Added
- **Full Public Academy Portal:** Landing page, Features overview, Instant Free Signup (`/free-madhyamik`), Filterable Batches (`/programs`), 10 Printable Formula Sheets (`/formula-sheets`), Anonymous Bilingual Doubt Box (`/doubts`), Mentorship Application (`/apply`), Channels & FAQ (`/channels`), Privacy & Session Integrity Policy (`/privacy`), and Login Vault (`/login` with Demo Scholar `OXY1001` / `1234`).
- **Complete Student Vault (`/dashboard`):**
  - Study Cockpit (`#cockpit`), Video Classroom (`#lectures` with synchronized notes & visual boards), DPP Practice Arena (`#dpps`), AI Mistake / Revision Vault (`#revision` with 3-round spaced recovery), Tests Hub (`#tests`), Academic & Exam Planner (`#planner`), 3D Bilingual Leitner Flash Cards (`#flashcards`), Interactive SVG Mind Maps (`#mindmaps`), Deep Work Focus Lounge (`#focus` with Web Audio rain / 10 Hz alpha / white noise), Leaderboard & XP Arena (`#leaderboard`), Resource Library (`#library`), Offline Math Copilot (`#copilot` with quadratic step solver), Profile (`#profile`), Digital Report Card diagnostics modal, Spotlight Search (`⌘K`), Notifications popover, and QR Code Video Solution lookup.
- **Exam Engines:**
  - Hybrid **Board Test Runner** (Sec-A auto-graded MCQ + Numerical, Sec-B/C subjective notebook proofs, persistent countdown timer, `Report Issue`, printable paper preview).
  - Strict **NTA-Style Live CBT Engine** (`/cbt/:id` — fullscreen pre-lobby, reload-proof timer, 4-state `Palette` drawer, `Mark for Review`, `Clear Response`, `Save & Next`, focus/tab-switch/offline integrity logging, 3-minute away auto-submit, and chapter-wise analytics).
- **Theming & Brand Assets:**
  - 4 WCAG 2.2 AA-verified themes (`Obsidian`, `Nebula`, `Cyber`, `Daylight`) + Tactile Audio toggle.
  - Integrated unmodified official `OXYVERSE` (`1280×427`) and `OXYCHEM` (`1254×1254`) logos with crisp dark/light framing and eager loading.
- **PWA & Automation:**
  - Relative `./` Vite base config, PWA manifest, network-first HTML service worker (`oxyverse-shell-v3`) with automatic localhost cache reset.
  - GitHub Actions CI (`ci.yml`) and GitHub Pages deployment (`deploy.yml`) workflows.
