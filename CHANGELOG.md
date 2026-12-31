# Changelog

All notable changes to **OXYVERSE** will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) (`MAJOR.MINOR.PATCH` — e.g. `v1.0.0` → `v1.0.1` patch, `v1.1.0` new feature, `v2.0.0` breaking update).

## [Unreleased]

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
