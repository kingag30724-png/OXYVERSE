# Architecture Plan: Clean-Room Student Portal & CBT Vault

## 1. Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Build & Dev | Vite + React 19 + TypeScript | Fast HMR, strict types, tiny SPA bundle, zero backend setup |
| Package Manager | `pnpm` | Workspace & global rule default, fast disk-efficient installs |
| Styling | Tailwind CSS v4 + CSS custom properties | Exact 4-theme token switching (`Obsidian`, `Nebula`, `Cyber`, `Daylight`) with zero runtime CSS overhead |
| Routing | HashRouter (`react-router-dom`) | Preserves exact `#dashboard` / `#tests` / `/cbt/:id` deep-linking on static hosts & subpaths |
| Icons | `lucide-react` | Open-source MIT icon set, crisp stroke consistency across dark/light themes |
| Math Rendering | `katex` (bundled CSS + fonts) | Fast synchronous inline/display LaTeX rendering for algebra, trigonometry, physics & chemistry |
| Audio | Native Web Audio API synthesizer | Zero external audio files — generates tactile UI clicks, gentle rain (filtered pink noise), white noise & 10 Hz alpha binaural beats |
| State & Storage | React Context + `localStorage` repository layer (debounced JSON snapshots) + IndexedDB helper ready | Clean repository abstraction (`src/data/store.ts`) so swapping in Supabase/FastAPI/Firestore later only replaces one layer |
| PWA | `manifest.webmanifest` + lightweight `sw.js` app-shell cache + install prompt hook | Native mobile installability matching the audited portal |

## 2. State / Data Collections (Repository Schema)

All collections live under a single versioned key (`app_state_v1`) with schema migration support:

1. `auth`: current `userId`, `users[]` (supports free instant signup, login by Student ID + PIN, profile editing, logout).
2. `settings`: `theme` (`obsidian` | `nebula` | `cyber` | `daylight`), `soundFx` (`boolean`), `language` (`en` | `bn`), `pwaDismissed`.
3. `attempts`: `TestAttempt[]` — keyed by `id`, persists `startedAt`, `expiresAt` (timestamp-based so refreshing NEVER resets time!), `responses`, `questionStatus`, `focusEvents`, `awaySeconds`, `score`, `chapterStats`.
4. `mistakes`: `MistakeRecord[]` — auto-populated when submitting a DPP, Board Test, or CBT exam. Tracks `round` (`1 | 2 | 3`), `outcome` (`wrong | skipped`), `resolved`, `resolvedAt`.
5. `flashcardProgress`: map of `cardId -> { leitnerBox: 1..5, mastered: boolean, lastReviewed }`.
6. `lectureProgress`: map of `lectureId -> { progressPct, completed, bookmarkedNotes[] }`.
7. `dppProgress`: map of `dppId -> { completedAt, score, maxScore, answers }`.
8. `focusSessions`: `FocusSession[]` — Pomodoro sprints, soundscape used, minutes, XP awarded.
9. `gamification`: `xp`, `streakDays`, `lastActiveDate`, `unlockedBadges[]`.
10. `doubts` / `applications` / `issueReports`: persisted locally with clear confirmation receipts.
11. `notifications`: `readIds[]`, `releases[]`, `academic[]`.

## 3. Application Routes & Views

### Public Academy Routes
- `/` — Landing Page (Hero, live mock preview card, featured batches, pillars, CTA)
- `/features` — Student Vault feature suite + 3-step onboarding
- `/free-madhyamik` — Free instant signup → creates Student ID + logs in → `/dashboard#tests`
- `/programs` — Filterable batches (`All`, `Free Access`, `Class 8–10`, `Class 11–12`, `JEE / WBJEE`)
- `/formula-sheets` — Printable Formula PDF Vault with preview modal & print-to-PDF export
- `/doubts` — Anonymous bilingual Doubt & Suggestion Box (1500-char counter + honeypot)
- `/apply` — Mentorship batch application (`?target=` prefill)
- `/channels` — Community resources + Accordion FAQ
- `/privacy` — Privacy & Session Integrity Policy
- `/login` — Student ID + PIN login (preserves `?next=` redirect)

### Authenticated Student Vault (`/dashboard`, hash-synced tabs)
- `#cockpit` — Greeting, 6 quick tiles, Upcoming Events carousel, Continue Learning carousel
- `#lectures` — Video Classroom with embedded visual lesson player & synchronized notes + QR/code solution lookup
- `#dpps` — DPP Practice Arena with inline auto-graded problem runner (`[DPP | Revision]` switcher)
- `#revision` — AI Mistake & Revision Vault (`Pending Retry` / `Resolved Mastery`, 3-round spaced practice)
- `#tests` — Tests Hub (`Board Tests` w/ Unit filter + `View PDF` preview, `Live CBT` cards)
- `#planner` — Academic & Exam Planner (`Lecture Planner` / `Test Planner`)
- `#flashcards` — 3D Leitner Formula Flash Cards (EN/বাংলা toggle, chapter dropdown + chips, keyboard arrows + Space flip)
- `#mindmaps` — Interactive SVG Mind Maps Canvas (pan/zoom, `Active Recall` mode, breadcrumb, `Concept Deep Dive` inspector drawer)
- `#focus` — Deep Work Focus Lounge (25m/50m/custom Pomodoro + rain/alpha/white noise Web Audio synth + XP log)
- `#leaderboard` — Leaderboard & XP Arena (podium, streaks, tier badges, real user rank updates with XP)
- `#library` — Resource Library (formula sheets, study planner, saved notes)
- `#copilot` — Math Copilot (AI-style conceptual hints, step-by-step LaTeX derivations & formula lookup)
- `#profile` — Student Profile, 4 KPI cards, Report Card trigger, 4-theme selector, Sign Out

### Fullscreen Exam Routes & Global Overlays
- `/cbt/:id` — NTA-style Live CBT Exam Engine (pre-lobby anti-cheat fullscreen gate, persistent countdown, section tabs, Mark for Review, Clear Response, Palette drawer with 4-state counters, focus/connectivity monitor, auto-submit timer, rich results & bilingual solutions)
- Board Test Modal — Hybrid Sec-A (MCQ + Numerical) + Sec-B/C (Subjective notebook proofs w/ self-check rubric & solution reveal)
- Digital Report Card Modal — Global Accuracy, Tests Analyzed, Round 1/2/3+ recovery bars, Recommended Focus Areas with clickable Wrong/Skipped retry sets
- Global Spotlight Search (`Ctrl/Cmd+K`) — Dynamic view count + instant jump across views, tests, formulas, lectures & DPPs
- Notifications Popover — `Releases` / `Academic` tabs + read badges + deep-link navigation
- QR/Code Video Solution Lookup Modal — Enter/scan a DPP or sheet code (e.g., `ALG-01`, `PHY-02`, `TRG-03`) for step-by-step walkthroughs

## 4. Parts That Bite & Safeguards

1. **Reload-proof timers:** Store `expiresAt = Date.now() + durationMs` on start, tick from `expiresAt - Date.now()` so background throttling or refresh never resets exam or Pomodoro time.
2. **Focus/anti-cheat integrity:** Listen to `visibilitychange`, `blur`, `fullscreenchange`, `online`/`offline`. Show non-blocking warning toast + increment integrity counter; pause cleanly when user exits intentionally, auto-submit after 3 cumulative minutes away in strict CBT mode.
3. **Zero runtime crashes:** Defensive null checks in Mind Map node lookup, KaTeX `throwOnError: false`, ErrorBoundary wrapping the router.
4. **Mobile + Desktop ergonomics:** 5-tab fixed bottom nav below `lg` breakpoint; crisp fixed left sidebar rail on `lg+`. `100dvh` safe-area padding for mobile WebView/PWA.
5. **Contrast across 4 themes:** All 4 themes (`Obsidian`, `Nebula`, `Cyber`, `Daylight`) validated against WCAG 2.2 AA via `contrast.py`.

## 5. Build Order

1. Project scaffold (`pnpm` + Vite + React + TS + Tailwind v4 + `lucide-react` + `katex` + `react-router-dom`) + theme tokens + Audio engine + `store.ts` + clean original seed dataset (bilingual EN + বাংলা).
2. Core primitives + ErrorBoundary + MathText + Layout shells (Public Header/Footer + Vault Sidebar/BottomBar/Header/Search/Notifications).
3. All Public routes (`S01–S10`) including Formula PDF printable preview & Free Signup → Student ID generation.
4. All Core Vault modules (`S11–S23`, `Math Copilot`, `QR Video Lookup`).
5. Hybrid Board Test Runner (`S26`) + NTA Live CBT Engine (`S27`) with anti-cheat monitor & instant solution/mistake pipeline.
6. PWA manifest/service worker, TypeScript check, production build (`pnpm build`), and live browser QA verification across desktop + mobile + all 4 themes!
