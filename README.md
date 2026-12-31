# OXYVERSE × OXYCHEM — Student Portal & CBT Vault

![Version](https://img.shields.io/badge/version-v1.0.0-4f46e5?style=flat-square)
![Stack](https://img.shields.io/badge/stack-React%2019%20%7C%20Vite%20%7C%20Tailwind%20v4-0e7490?style=flat-square)
![License](https://img.shields.io/badge/repo-private-f5b83d?style=flat-square)

Full-featured Visual Mathematics & Science Academy portal built with **React 19 + Vite + TypeScript + Tailwind CSS v4** (`pnpm`, KaTeX bundled offline, Web Audio API, PWA-ready, `localStorage` persistence).

## Quick Start

```bash
pnpm install
pnpm dev
```

## Scripts

```bash
pnpm typecheck   # TypeScript verification
pnpm build       # Production build into dist/
pnpm preview     # Serve dist/ locally
```

## Demo Login

- **Student ID:** `OXY1001`
- **PIN:** `1234`

Or click **Try Instant Demo**, or register a fresh Student ID via **Join Free Batch Now** (`/#/free-madhyamik`).

## Key Modules

- **Public Academy Site:** Landing page, Features, Instant Free Signup, Filterable Batches, 10 Printable Formula Sheets, Anonymous Bilingual Doubt Box (`বাংলা` / `English`), Mentorship Application, Channels & FAQ, Privacy Policy, Login Vault.
- **Student Vault (`/dashboard`):** Study Cockpit, Video Classroom, DPP Practice Arena, AI Mistake Vault (3-round spaced recovery), Tests Hub, Academic & Exam Planner, 3D Bilingual Leitner Flash Cards, Interactive SVG Mind Maps, Deep Work Focus Lounge (Pomodoro + Web Audio rain/alpha/white noise), Leaderboard & XP Arena, Resource Library, Offline Math Copilot, Profile & Digital Report Card, Spotlight Search (`⌘K`), Notifications, and QR Code Video Solution Lookup.
- **Exam Runners:** Hybrid Board Test Runner (Sec-A MCQ/Numerical + Sec-B/C proofs) and Strict NTA-Style Live CBT Engine (`/cbt/:id`) with fullscreen gate, persistent timer, 4-state palette, focus/offline integrity tracking, and chapter-wise analytics.

## Official Brand Assets (Unmodified)

- `public/logos/oxyverse-logo.jpg` — OXYVERSE primary wordmark (`1280×427`)
- `public/logos/oxychem-logo.jpg` — OXYCHEM Chemistry & Science companion mark (`1254×1254`)

## Versioning & Releases

See [CHANGELOG.md](./CHANGELOG.md) and [RELEASING.md](./RELEASING.md) for SemVer workflow (`v1.0.0` → `v1.0.1` → `v1.1.0` → `v2.0.0`).
Pre-packaged ready builds (`OXYVERSE-Portal-Ready.zip`) are attached to each [GitHub Release](../../releases).

## Blueprint Documentation

- `replica/recon.md` — full screen, flow & data-model recon map
- `replica/features.csv` — feature parity matrix (`100.0 / 100` counted parity)
- `replica/architecture.md` — stack, repository schema & safeguards
- `replica/design/tokens.json` — 4 WCAG 2.2 AA-verified themes (`Obsidian`, `Nebula`, `Cyber`, `Daylight`)
