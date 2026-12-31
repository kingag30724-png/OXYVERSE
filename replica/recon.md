# Recon map: Ganit Kendra Student Portal (Web / PWA)

- **Scope:** Full Portal — Public Academy Landing, Free Instant Signup & Login, Formula PDF Vault, Anonymous Doubt Box, Complete Student Vault (Study Cockpit, Classes, DPPs, Tests, Planner, Revision Vault, 3D Flash Cards, Mind Maps Canvas, Focus Lounge, Leaderboard & XP, Resource Library, Profile, Report Card, Global Search, Notifications, Hybrid Board Test Runner, Full NTA-Style CBT Engine, Math Copilot & QR Code Lookup).
- **For:** Custom-branded clean-room rebuild in React + Vite + Tailwind (`pnpm`, PWA-ready, `localStorage`/`IndexedDB` persistence).
- **Date:** 2026-12-31

> Clean-room note: All findings come solely from public pages and the user's own authenticated browser session. No private JS bundles were copied, no private endpoints are reused, and no proprietary question banks, logos, or copy will be shipped.

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | Landing page | `https://ganitkendra.pythonanywhere.com/` | Hero, live mock test card, featured batches, value pillars, theme toggle, drawer |
| 2 | Vault features | `https://ganitkendra.pythonanywhere.com/features` | Lists 6 core Student Vault modules + 3-step onboarding |
| 3 | Free enrollment | `https://ganitkendra.pythonanywhere.com/free-madhyamik` | Instant 10-second free signup (Name, Phone, 4–6 digit PIN) |
| 4 | Active batches | `https://ganitkendra.pythonanywhere.com/programs` | Catalog with 5 filter chips (`All`, `Free Access`, `Class 8–10`, `Class 11–12`, `JEE / WBJEE`) |
| 5 | Formula PDFs | `https://ganitkendra.pythonanywhere.com/formula-sheets` | 10 print-ready 2-page PDF cards with preview, download, and test CTA |
| 6 | Doubt box | `https://ganitkendra.pythonanywhere.com/doubts` | Anonymous bilingual (`বাংলা`/`English`) doubt form, honeypot, 1500-char counter |
| 7 | Apply form | `https://ganitkendra.pythonanywhere.com/apply` | Mentorship cohort application with `?target=` prefill |
| 8 | Channels & FAQ | `https://ganitkendra.pythonanywhere.com/channels` | Community links + accordion FAQ (notes PWA installability) |
| 9 | Privacy policy | `https://ganitkendra.pythonanywhere.com/privacy` | Reveals focus/tab-switch integrity events + online/offline connectivity tracking |
| 10 | Login page | `https://ganitkendra.pythonanywhere.com/login` | Student ID (`GK1001`/`FREE1001`) + Password/PIN with visibility toggle |
| 11 | Logged-in Vault | `https://ganitkendra.pythonanywhere.com/dashboard` (+ hashes) | `#cockpit`, `#lectures`, `#dpps`, `#revision`, `#tests`, `#planner`, `#flashcards`, `#mindmaps`, `#focus`, `#leaderboard`, `#library`, `#profile` |
| 12 | CBT Exam Engine | `https://ganitkendra.pythonanywhere.com/cbt/20` | Strict fullscreen anti-cheat lobby + NTA-style CBT exam UI |

## Core loop

Discover free mock tests/formula sheets → create a Student ID in 10 seconds → take timed bilingual CBT & board mock tests (with anti-cheat focus monitoring and persistent timer) → review solutions and log every wrong/skipped problem into the 3-round AI Mistake/Revision Vault → reinforce weak chapters with 3D Leitner Flash Cards, Mind Maps, DPPs, and Focus Lounge sprints → track recovery on the Digital Report Card and XP Leaderboard.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Academy Home | `/` | Marketing & free-batch conversion | Sticky nav, dark/light toggle, hero, live mock test card, featured batch cards, 3 value pillars, CTA, footer, mobile drawer | filled, mobile |
| S02 | Vault Features | `/features` | Explain Student Vault capabilities | 6 feature cards (CBTs, Mistake Vault, AI Copilot, 3D Flashcards/Mindmaps, QR Solutions, Focus Lounge), 3-step onboarding | filled |
| S03 | Free Instant Signup | `/free-madhyamik` | 10-second free batch pass | Badges, live test preview banner, form (Full Name, Phone, 4–6 digit PIN), Login & Doubt Box links | default |
| S04 | Active Batches | `/programs` | Browse & filter cohorts | 5 filter chips, batch cards (FREE vs MENTORSHIP, class tag, CTA) | filled, filtered |
| S05 | Formula PDF Vault | `/formula-sheets` | Download/preview formula sheets | 10 PDF cards with preview thumbnail, page/size meta, bullet highlights, Download, Preview, Solve Mock Test CTA | filled |
| S06 | Anonymous Doubt Box | `/doubts` | Login-free student doubt intake | EN/বাংলা toggle, honeypot field, optional nickname, Class/Subject/Type selects, 1500-char textarea with counter | default, bilingual |
| S07 | Mentorship Apply | `/apply?target=...` | Apply for guided batches | Target prefill banner, Full Name, Phone, Target Year/Exam, submit confirmation | default |
| S08 | Channels & FAQ | `/channels` | Social links + common questions | 4 community cards, 4 accordion FAQ items | collapsed |
| S09 | Privacy & Integrity | `/privacy` | Explain data & exam monitoring | 4 policy sections (integrity focus events + connectivity status) | filled |
| S10 | Login Vault | `/login` | Authenticate Student ID + PIN | Brand card, Student ID input, Password/PIN with eye toggle, Enter Vault CTA, signup/apply links | default, redirect-with-hash |
| S11 | Study Cockpit | `/dashboard#cockpit` | Central student hub | Install PWA banner, top bar (Search, Streak, Light/Dark, Notifications, Avatar), greeting, 6 quick-action tiles, Upcoming Events carousel, Continue Learning carousel, bottom 5-tab bar | filled, partial empty (0 lectures/DPPs) |
| S12 | Video Classroom | `/dashboard#lectures` | Recorded & live lectures | Lecture list cards with progress, notes viewer, chapter filters (live state showed empty) | empty |
| S13 | DPP Practice Arena | `/dashboard#dpps` | Daily Practice Problems | `[DPP | Revision]` pill switcher, DPP list, auto-grading runner (live state showed empty) | empty |
| S14 | AI Revision Vault | `/dashboard#revision` | Spaced retry of mistakes | Intro card (`Start Revision`), `Pending Retry` / `Resolved Mastery` tabs, targeted practice generator | intro, empty |
| S15 | Tests Hub | `/dashboard#tests` | Board Tests + Live CBTs | `[Board Tests | Live CBT]` sub-tabs, Unit/Chapter select dropdown, test count pill, test cards (`Start Test`, `View PDF`, `Start CBT Exam`) | filled |
| S16 | Academic Planner | `/dashboard#planner` | Course & exam timetables | `[Lecture Planner | Test Planner]` tabs, calendar/roadmap schedule cards (live state showed empty) | empty |
| S17 | 3D Formula Flash Cards | `/dashboard#flashcards` | Leitner spaced recall | EN/বাংলা toggle, All Chapters dropdown + horizontal chapter chips, 3D flip card (`< prev`, `1 / N`, `next >`), warning/rule note, `Mastered` button | filled, bilingual |
| S18 | Mind Maps Canvas | `/dashboard#mindmaps` | Interactive concept graph | Dot-grid pan/zoom canvas, Chapter select, breadcrumb (`Overview / All Branches`), `Active Recall` toggle, Fullscreen, `+/-/fit` controls, `Concept Deep Dive` inspector drawer | broken/loading-stuck in original |
| S19 | Focus Study Lounge | `/dashboard#focus` | Deep-work Pomodoro + audio | 25m/50m sprints, break timer, rain/alpha/white noise soundscapes, focus streak & XP logging | coming-soon in original |
| S20 | Leaderboard & XP | `/dashboard#leaderboard` | Gamified batch rankings | Batch standings podium, daily practice streaks, tier/level badges (`Apprentice` → `Master`) | coming-soon in original |
| S21 | Resource Library | `/dashboard#library` | Enrolled PDFs & materials | Downloadable formula sheets, study planners, saved handouts | empty in original |
| S22 | Student Profile | `/dashboard#profile` | Identity, stats & theme | Verified avatar, Student ID, Batch, Status badge, 4 KPI tiles (Streak, DPPs, Tests, Lectures), Report Card trigger, 4 theme selector (`Obsidian`, `Nebula`, `Cyber`, `Daylight`), Sign Out | filled (free-batch bug: shows "Tuition Overdue") |
| S23 | Digital Report Card | Modal from S22 | Performance diagnostics | Global Accuracy %, Tests Analyzed, Recovery Rates (Round 1, 2, 3+ with `X/Y Resolved`), Recommended Focus Areas with Wrong/Skipped retry triggers | empty, modal |
| S24 | Spotlight Search | Modal from header | Instant command palette | Search input, Quick Navigation list of 11 app views + live filtering across lectures/DPPs/tests/formulas | filled, modal |
| S25 | Notifications Popover | Popover from header | Releases & academic alerts | `Releases` / `Academic` tabs, Push status button, clickable deep-link cards | filled, push-unsupported |
| S26 | Board Test Runner | Modal from S15 | Hybrid MCQ + Numerical + Subjective | Sticky countdown timer, section tabs (`Sec - A`, `Sec - B`, `Sec - C`), `Choose Section`, bilingual EN+বাংলা KaTeX question cards, `Report Issue` flag, numerical input, subjective notebook prompts, Prev/Next pagination | filled, timer persists across reload |
| S27 | NTA Live CBT Engine | `/cbt/:id` | Strict timed CBT exam | Pre-lobby anti-cheat fullscreen gate, live `HH:MM:SS` timer, section tabs, `Q X | Sec A | MCQ`, `Report Issue`, options A–D, `Mark for Review`, `Clear Response`, `Previous`/`Save & Next`, `Palette` drawer (4-state counters + section grid + `Submit`) | pre-lobby, active |
| S28 | Sidebar Menu Drawer | Drawer from `Menu` tab | Full navigation & preferences | Batch pill, grouped nav (`Core Learning`, `Mastery & Study Tools`, `Competition & Growth`, `Account & Identity`), 4-theme icon strip, `Sound FX` tactile audio toggle, mini profile footer (Level + XP) | open |

## Flows

```
F01 Instant Free Onboarding
    S01 -> S03 (fill Name, Phone, PIN) -> generated Student ID -> S11
    happy path clicks: 4 (plus 3 inputs)
    edge: duplicate phone, invalid PIN length, returning user jumps to S10

F02 Take Live NTA-Style CBT Exam
    S11 (or S15 Live CBT tab) -> S27 Pre-Lobby -> Enter Full Screen -> Answer Qs -> Palette jump -> Submit -> Results + Solutions -> wrong/skipped pushed to S14
    happy path clicks: 3 to launch + 1/question + 2 to submit
    edge: fullscreen denied/exited, tab switch / blur warning, 3-min away auto-submit, page reload resumes exact remaining time, offline indicator

F03 Take Hybrid Board Mock Test
    S15 Board Tests -> filter Unit/Chapter -> Start Test -> S26 (Sec-A MCQ/Numerical, Sec-B/C Notebook prompts) -> Submit -> Score + Step Solutions + Self-grade subjective -> S14
    happy path clicks: 3 to launch
    edge: switching sections preserves inputs, reload resumes countdown timer, report issue saves local feedback

F04 Mistake Vault Recovery (3-Round Spaced Repetition)
    S14 Intro (or S23 Report Card Recommended Focus badge) -> Pending Retry -> solve question -> correct promotes Round 1 -> Round 2 -> Round 3+ -> Resolved Mastery
    happy path clicks: 3
    edge: wrong answer resets/stays in current round, empty state when 0 mistakes

F05 Formula Mastery (3D Flash Cards + Mind Maps)
    S11 -> S17 Flash Cards -> toggle EN/বাংলা -> filter chapter -> flip card -> mark Mastered (+XP) -> S18 Mind Maps -> zoom/pan -> toggle Active Recall -> inspect Concept Deep Dive
    happy path clicks: 4
    edge: chapter with 0 cards, pan/zoom bounds, fullscreen exit

F06 Focus Sprint & XP Gain
    S11 -> S19 Focus Lounge -> choose 25m/50m/custom -> enable ambient rain/alpha/white noise -> complete sprint -> log study hours + streak + XP -> S20 Leaderboard updates
    happy path clicks: 3
    edge: Web Audio autoplay unlock on user click, pause/resume/reset, tab visibility timer accuracy via Date.now() delta

F07 Spotlight Search & Deep-Link Jump
    Any S11–S22 -> S24 Search -> type query -> select view or matching test/formula/lecture -> jump straight to target
    happy path clicks: 2 (or Ctrl/Cmd+K)
    edge: zero matches empty state

F08 Anonymous Doubt Submission
    S01/S03 -> S06 -> toggle বাংলা/English -> pick Class/Subject/Type -> enter text (<=1500 chars) -> submit confirmation
    happy path clicks: 3
    edge: honeypot filled (silently ignore), empty message, >1500 chars blocked

F09 Theme & Tactile Audio Customization
    S28 Menu or S22 Profile -> choose Obsidian / Nebula / Cyber / Daylight -> toggle Sound FX -> persisted to localStorage across reloads
    happy path clicks: 2
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Button | primary, secondary, ghost, danger, gold-cta | default, hover, active, focus-visible, disabled, loading | all |
| TopHeader (Public) | fixed/translucent | light/dark, mobile drawer closed/open | S01, S02, S04, S05, S08, S09 |
| VaultHeader | search, streak pill, theme toggle, notif bell + dot, avatar | default, popover open | S11–S22 |
| BottomTabBar | 5 items (`Study`, `Classes`, `Practice`, `Tests`, `Menu`) | active pill, inactive, mobile-only (desktop shows left sidebar) | S11–S22 |
| SidebarDrawer | mobile slide-over + desktop fixed rail | expanded, badge counters, active highlight | S11–S22, S28 |
| QuickTile | 6 icon tiles with pastel glowing icon chips | default, hover, active | S11 |
| HorizontalCarousel | arrows + pagination dots | start, mid, end, swipe | S11 |
| SegmentedTabs | 2-tab pill switcher (`Board/Live`, `DPP/Revision`, `Lecture/Test`, `Pending/Resolved`, `Releases/Academic`) | active, inactive | S13, S14, S15, S16, S25 |
| FilterChips | scrollable chip strip | active, inactive | S04, S17 |
| TestCard | board mock (with View PDF icon btn), live CBT (glow CTA) | live, attempted, completed | S11, S15 |
| FormulaCard3D | front/back flip card with rotateY CSS 3D | front, back, mastered | S17 |
| MindMapCanvas | interactive SVG node-edge pan/zoom + dot grid | overview, branch focus, active recall hidden labels, node selected | S18 |
| PaletteGrid | 4-state buttons (`answered`, `unanswered`, `review`, `unvisited`) | active Q ring, section header | S27 |
| Modal / Drawer | centered dialog, fullscreen exam, bottom/side inspector | open, closing, Escape close | S23, S24, S26, S27 |
| Toast / Banner | PWA install banner, anti-cheat warning banner, connectivity chip | info, warning, success, error | all |
| MathText | KaTeX inline `$...$` & block `$$...$$` renderer | rendered, graceful fallback | S14, S17, S18, S26, S27 |

## Inferred data model

```
UserProfile     id (e.g. STD1001 / FREE1001), name, phone, pin_hash, role (student),
                batch_id, status (free | active | pending | overdue), xp, level,
                streak_days, last_active_date, theme (obsidian|nebula|cyber|daylight),
                sound_fx (bool), language (en|bn), created_at
                evidence: S03, S10, S22, S28 | confidence: high

Batch           id, name, tier (free|mentorship), class_level, exam_tag,
                description, features[]
                evidence: S01, S04 | confidence: high

Lecture         id, batch_id, subject, chapter, title, duration_min,
                video_url (demo/embed), notes_md, progress_pct, completed
                evidence: S11, S12, S24 | confidence: medium

DPP             id, batch_id, subject, chapter, title, difficulty,
                questions[], completed_at, score, accuracy
                evidence: S11, S13, S24 | confidence: medium

TestPaper       id, batch_id, mode (board|cbt), unit_label, title, date,
                duration_min, positive_mark, negative_mark, sections[]
                (sections contain MCQ, numerical, or subjective questions with EN+BN text, LaTeX, diagram_svg, solution_md, video_code)
                evidence: S15, S26, S27 | confidence: high

TestAttempt     id, user_id, test_id, mode, started_at, expires_at,
                submitted_at, responses (map q_id -> value),
                status_map (answered|unanswered|review|unvisited),
                focus_events[] (tab_switch|blur|fullscreen_exit|offline),
                away_seconds, score, max_score, accuracy_pct,
                chapter_stats[]
                evidence: S09, S23, S26, S27 | confidence: high

MistakeRecord   id, user_id, question_id, source_type (dpp|board|cbt),
                source_title, chapter, outcome (wrong|skipped),
                round (1|2|3), resolved (bool), last_attempt_at, next_due_at
                evidence: S14, S23 | confidence: high

FlashCard       id, chapter_en, chapter_bn, title_en, title_bn,
                prompt_en, prompt_bn, answer_en, answer_bn,
                tip_en, tip_bn, mastered (bool), leitner_box (1..5), next_review
                evidence: S17 | confidence: high

MindMap         id, chapter_en, chapter_bn, nodes[] (id, parent, label_en, label_bn,
                summary_en, summary_bn, formulas[], trap_note, x, y)
                evidence: S18 | confidence: medium

FormulaSheet    id, title, tag, pages, size_kb, summary, bullets[],
                content_sections[] (rendered cleanly & downloadable as print-ready HTML/PDF)
                evidence: S05, S21 | confidence: high

FocusSession    id, user_id, duration_min, mode (25m|50m|custom),
                soundscape (none|rain|alpha|white), completed_at, xp_earned
                evidence: S19 | confidence: medium

PlannerItem     id, batch_id, type (lecture|test), date, subject, title, status
                evidence: S16 | confidence: medium

DoubtSubmission id, nickname, class_level, subject, kind, message, lang, created_at
                evidence: S06 | confidence: high

Application     id, full_name, phone, target_exam, created_at, status (pending)
                evidence: S07 | confidence: high

IssueReport     id, user_id, test_id, question_id, note, created_at
                evidence: S26, S27 | confidence: high

Notification    id, category (releases|academic), title, body, date, target_hash, read
                evidence: S25 | confidence: high
```

## Issues found in original (fix in our rebuild)

1. **`mindmap_canvas.js:25088` throws uncaught Promise `TypeError` every ~500ms** (`109+` console errors), leaving the Mind Maps chapter dropdown stuck on `"Loading chapters..."`. We will build a pure React SVG pan/zoom Mind Map with zero runtime errors.
2. **Free-batch student displays `"Tuition Overdue"` badge** on `/dashboard#profile`. We will render `"Free Access"` cleanly for free cohorts.
3. **Spotlight Search header shows `"9 APP VIEWS"`** while listing 11 navigation items. We will compute the count dynamically.
4. **Focus Lounge & Leaderboard are `"SOON"` stubs** inside the live portal despite being marketed on `/features`. We will ship fully working versions of both.
5. **Math Copilot (AI) & QR-Scan Video Solutions** are marketed on `/features` but absent from the dashboard nav — we will add both as interactive Vault tools (local step-by-step solver/hint engine + QR/code video solution lookup modal).

## Feature matrix

See `features.csv`. Must: 27, should: 10, could: 5, skip: 4.

## Out of scope (cannot or should not be cloned)

- Original academy's proprietary logos, copyrighted question banks, PDF binaries, and real YouTube/WhatsApp/Telegram community accounts (replaced with clean-room original sample content & generated printable formula sheets).
- Server-hosted multi-user database, SMS/WhatsApp OTP delivery, and real-time third-party LLM inference keys (we provide a clean service layer with local persistence + offline demo data so any backend/API can be wired in later).
- Live Web Push server (we support browser Notification API when permitted, plus in-app notifications).

## Size

Screens: 28 (public + authenticated + exam runners + modals). Flows: 9. Entities: 16.
Hard parts: (1) Persistent NTA-style CBT exam engine with anti-cheat focus monitoring & section palette, (2) Bilingual EN+বাংলা KaTeX rendering across flashcards, tests, mind maps & printable formula sheets, (3) Interactive SVG pan/zoom Mind Maps + 3D Leitner Flash Cards + Web Audio binaural soundscape synthesizer.
Size: **M** (well-scoped modular React SPA).
