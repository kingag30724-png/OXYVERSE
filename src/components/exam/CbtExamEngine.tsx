import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ShieldAlert,
  Maximize2,
  LayoutGrid,
  X,
  Flag,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Wifi,
  WifiOff,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { TEST_PAPERS } from '../../data/seed';
import { useApp } from '../../store';
import { PaletteStatus } from '../../types';
import { BrandLogo, OxyChemBadge } from '../BrandLogo';
import { BridgeText, LangModeSwitch } from '../ui/BridgeText';
import { formatCountdown } from '../../utils/format';
import { Button, Badge } from '../ui/Primitives';
import { cn } from '../../utils/cn';

const AUTO_SUBMIT_AWAY_SEC = 180; // 3-minute away grace window per privacy/rules audit
const MOBILE_SAFE_GRACE_MS = 10_000; // 10-second grace on touch/mobile for accidental banner swipes

export const CbtExamEngine: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    state,
    currentUser,
    startOrResumeTest,
    updateTestResponse,
    updateTestStatus,
    recordFocusEvent,
    submitTest,
    reportIssue,
    setLanguage,
    playClick,
    pushToast,
  } = useApp();

  const lang = state.settings.language;

  const paper = useMemo(
    () => TEST_PAPERS.find((p) => p.id === id) || TEST_PAPERS.find((p) => p.mode === 'cbt')!,
    [id]
  );

  const [entered, setEntered] = useState(false);
  const [attemptId, setAttemptId] = useState('');
  const [qIdx, setQIdx] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagText, setFlagText] = useState('');
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [isMobileSafe, setIsMobileSafe] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
      : false
  );
  const hiddenAtRef = useRef<number | null>(null);
  const mobileGraceRef = useRef<number | null>(null);
  const attemptRef = useRef(attemptId ? state.attempts[attemptId] : undefined);

  const attempt = attemptId ? state.attempts[attemptId] : undefined;
  attemptRef.current = attempt;
  const submitted = Boolean(attempt?.submittedAt);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const sync = () => setIsMobileSafe(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Resume existing live attempt if user reloads
  useEffect(() => {
    const existingId = state.activeTestTimers[paper.id];
    if (existingId && state.attempts[existingId] && !state.attempts[existingId].submittedAt) {
      setAttemptId(existingId);
      setEntered(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper.id]);

  // Timer tick (timestamp-based so screen-lock & refresh never reset or drift time)
  useEffect(() => {
    if (!entered || !attempt || submitted) return;
    const syncNow = () => setNow(Date.now());
    syncNow();
    const t = window.setInterval(syncNow, 1000);
    window.addEventListener('pageshow', syncNow);
    window.addEventListener('focus', syncNow);
    document.addEventListener('visibilitychange', syncNow);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('pageshow', syncNow);
      window.removeEventListener('focus', syncNow);
      document.removeEventListener('visibilitychange', syncNow);
    };
  }, [entered, attempt, submitted]);

  const remainingMs = attempt ? Math.max(0, attempt.expiresAt - now) : paper.durationMin * 60 * 1000;

  useEffect(() => {
    if (entered && attempt && !submitted && remainingMs === 0) {
      submitTest(attempt.id);
      playClick('chime');
      pushToast('Timer reached 00:00 — Exam auto-submitted.', 'warning');
    }
  }, [entered, attempt, submitted, remainingMs, submitTest, playClick, pushToast]);

  // Integrity & connectivity monitor (matches /privacy disclosure; Mobile Safe Mode uses 10s grace)
  useEffect(() => {
    if (!entered || !attempt || submitted) return;
    const attId = attempt.id;

    const clearGrace = () => {
      if (mobileGraceRef.current !== null) {
        window.clearTimeout(mobileGraceRef.current);
        mobileGraceRef.current = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        hiddenAtRef.current = Date.now();
        if (isMobileSafe) {
          clearGrace();
          mobileGraceRef.current = window.setTimeout(() => {
            mobileGraceRef.current = null;
            if (document.hidden) {
              recordFocusEvent(attId, { type: 'tab_switch', timestamp: new Date().toISOString() });
            }
          }, MOBILE_SAFE_GRACE_MS);
        } else {
          recordFocusEvent(attId, { type: 'tab_switch', timestamp: new Date().toISOString() });
        }
      } else if (hiddenAtRef.current) {
        const delta = Math.round((Date.now() - hiddenAtRef.current) / 1000);
        hiddenAtRef.current = null;
        const returnedWithinGrace = mobileGraceRef.current !== null;
        clearGrace();

        if (isMobileSafe && returnedWithinGrace && delta < 10) {
          pushToast('Mobile Safe Mode: quick glance detected — no strike logged.', 'info');
          return;
        }

        recordFocusEvent(attId, { type: 'blur', timestamp: new Date().toISOString() }, delta);
        playClick('warn');
        pushToast(`Tab switch recorded (+${delta}s away). Stay on the exam screen!`, 'warning');
        const currentAway = attemptRef.current?.awaySeconds ?? attempt.awaySeconds;
        if (currentAway + delta >= AUTO_SUBMIT_AWAY_SEC) {
          submitTest(attId);
          pushToast('Away for over 3 minutes — exam auto-submitted.', 'danger');
        }
      }
    };

    const onFs = () => {
      if (!document.fullscreenElement && !isMobileSafe) {
        recordFocusEvent(attId, { type: 'fullscreen_exit', timestamp: new Date().toISOString() });
      }
    };
    const onOffline = () => {
      setIsOnline(false);
      recordFocusEvent(attId, { type: 'offline', timestamp: new Date().toISOString() });
    };
    const onOnline = () => {
      setIsOnline(true);
      recordFocusEvent(attId, { type: 'online', timestamp: new Date().toISOString() });
    };

    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('fullscreenchange', onFs);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      clearGrace();
      document.removeEventListener('visibilitychange', onVisibility);
      document.removeEventListener('fullscreenchange', onFs);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [entered, attempt, submitted, isMobileSafe, recordFocusEvent, playClick, pushToast, submitTest]);

  const handleEnterExam = async () => {
    playClick('success');
    const att = startOrResumeTest(paper);
    setAttemptId(att.id);
    setEntered(true);
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in embedded WebViews — continue gracefully
    }
  };

  const exitFullscreenSafe = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => undefined);
    }
  };

  const currentQ = paper.questions[qIdx];

  const paletteCounts = useMemo(() => {
    const counts = { answered: 0, unanswered: 0, review: 0, unvisited: 0 };
    if (!attempt) return counts;
    paper.questions.forEach((q) => {
      const st = attempt.statusMap[q.id] || 'unvisited';
      counts[st]++;
    });
    return counts;
  }, [attempt, paper.questions]);

  const jumpToQuestion = (index: number) => {
    setQIdx(index);
    setPaletteOpen(false);
    if (attempt && !submitted) {
      const target = paper.questions[index];
      if ((attempt.statusMap[target.id] || 'unvisited') === 'unvisited') {
        updateTestStatus(attempt.id, target.id, 'unanswered');
      }
    }
  };

  const handleSaveAndNext = () => {
    if (!attempt) return;
    playClick();
    const val = (attempt.responses[currentQ.id] || '').trim();
    updateTestStatus(attempt.id, currentQ.id, val ? 'answered' : 'unanswered');
    if (qIdx < paper.questions.length - 1) {
      jumpToQuestion(qIdx + 1);
    } else {
      setConfirmSubmit(true);
    }
  };

  const handleMarkReview = () => {
    if (!attempt) return;
    playClick();
    updateTestStatus(attempt.id, currentQ.id, 'review');
    if (qIdx < paper.questions.length - 1) jumpToQuestion(qIdx + 1);
  };

  const handleClearResponse = () => {
    if (!attempt) return;
    playClick();
    updateTestResponse(attempt.id, currentQ.id, '', 'unanswered');
  };

  const handleFinalSubmit = () => {
    if (!attempt) return;
    submitTest(attempt.id);
    setConfirmSubmit(false);
    setPaletteOpen(false);
    exitFullscreenSafe();
    playClick('chime');
    pushToast('CBT submitted! Wrong/skipped problems logged to your AI Mistake Vault.', 'success');
  };

  // Pre-Lobby Anti-Cheat Gate
  if (!entered || !attempt) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-bg text-text p-4">
        <div className="max-w-lg w-full text-center space-y-6">
          <div className="flex justify-center">
            <BrandLogo size="hero" showTagline={false} />
          </div>
          <div className="flex justify-center">
            <OxyChemBadge size="xs" label="OXYCHEM" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#818cf8] via-accent-hover to-gold">
              {paper.title}
            </h1>
            <p className="mt-2 text-sm text-text-muted">
              {paper.durationMin} Mins · {paper.questions.length} Questions · {paper.totalMarks} Marks · Strict Timer Active
            </p>
          </div>

          <div className="rounded-2xl border border-danger/35 bg-[var(--danger-soft)] p-5 text-left space-y-2.5 reading-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-danger">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {isMobileSafe ? 'Mobile Exam Safe Mode Active' : 'NTA Anti-Cheat Rules'}
              </div>
              {isMobileSafe && (
                <Badge tone="success">
                  <Smartphone className="w-3 h-3" /> 10s Grace
                </Badge>
              )}
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-text/90">
              {isMobileSafe ? (
                <>
                  <li>Android notifications or quick swipe-downs have a <strong>10-second grace window</strong> before any strike is logged.</li>
                  <li>Your timer uses exact wall-clock timestamps — screen lock or refresh will <strong>not</strong> reset or drift time.</li>
                  <li>Use the thumb-friendly bottom-sheet <strong>Palette</strong> to jump between questions quickly.</li>
                  <li>Leaving the exam screen for more than <strong>3 minutes</strong> triggers auto-submit.</li>
                </>
              ) : (
                <>
                  <li>The exam launches in <strong>Strict Full-Screen Mode</strong> where supported.</li>
                  <li>Do not exit full screen, switch tabs, or minimize the browser.</li>
                  <li>The timer runs strictly in the background — refreshing will <strong>not</strong> reset time.</li>
                  <li>Leaving the exam screen for more than <strong>3 minutes</strong> triggers auto-submit.</li>
                </>
              )}
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button variant="primary" size="lg" onClick={handleEnterExam} className="w-full sm:w-auto">
              <Maximize2 className="w-4 h-4" />
              {isMobileSafe ? 'Start CBT Exam (Safe Mode)' : 'Enter Full Screen & Start'}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/dashboard#tests')}
              className="w-full sm:w-auto"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Tests
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Post-submit analytics & bilingual solutions view
  if (submitted) {
    return (
      <div className="min-h-[100dvh] bg-bg text-text p-4 sm:p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Badge tone="success">CBT Completed</Badge>
              <h1 className="text-xl sm:text-2xl font-extrabold text-text mt-1">{paper.title}</h1>
              <p className="text-xs text-text-muted mt-0.5">
                Candidate: {currentUser?.name || 'Student'} · Focus Events: {attempt.focusEvents.length} · Away: {attempt.awaySeconds}s
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard#revision')}>
                <RotateCcw className="w-4 h-4" /> Open Mistake Vault
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/dashboard#tests')}>
                Back to Tests
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-border bg-surface p-4 text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Score</div>
              <div className="mt-1 text-3xl font-extrabold text-gold">
                {attempt.score}/{attempt.maxScore}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4 text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Accuracy</div>
              <div className="mt-1 text-3xl font-extrabold text-accent-hover">{attempt.accuracyPct}%</div>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4 text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Correct / Wrong</div>
              <div className="mt-1 text-3xl font-extrabold text-text">
                <span className="text-success">{attempt.correctCount}</span>
                <span className="text-text-muted text-xl"> / </span>
                <span className="text-danger">{attempt.wrongCount}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4 text-center">
              <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Skipped</div>
              <div className="mt-1 text-3xl font-extrabold text-warning">{attempt.skippedCount}</div>
            </div>
          </div>

          {attempt.chapterStats && attempt.chapterStats.length > 0 && (
            <div className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <h2 className="text-sm font-bold text-text">Chapter-Wise Accuracy Breakdown</h2>
              <div className="space-y-2.5">
                {attempt.chapterStats.map((ch) => {
                  const total = ch.correct + ch.wrong + ch.skipped;
                  const pct = total ? Math.round((ch.correct / total) * 100) : 0;
                  return (
                    <div key={ch.chapter} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-text">{ch.chapter}</span>
                        <span className="text-text-muted">
                          <span className="text-success">{ch.correct}✓</span> ·{' '}
                          <span className="text-danger">{ch.wrong}✗</span> ·{' '}
                          <span className="text-warning">{ch.skipped} skipped</span> ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-raised overflow-hidden">
                        <div className="h-full bg-success transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-text">Detailed Bilingual Solutions</h2>
              <LangModeSwitch value={lang} onChange={setLanguage} compact />
            </div>
            {paper.questions.map((q, idx) => {
              const userVal = (attempt.responses[q.id] || '').trim();
              const isCorrect =
                q.kind === 'mcq'
                  ? userVal.toUpperCase() === q.correctOption
                  : q.kind === 'numerical' && userVal !== ''
                  ? Math.abs(Number(userVal) - (q.correctNumeric || 0)) <= (q.numericTolerance ?? 0.05)
                  : false;
              const isSkipped = userVal === '';

              return (
                <div key={q.id} className="rounded-2xl border border-border bg-surface p-4 sm:p-5 space-y-2.5 reading-card">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-text-muted">Q{idx + 1}</span>
                      <Badge tone={isSkipped ? 'warning' : isCorrect ? 'success' : 'danger'}>
                        {isSkipped ? 'Skipped' : isCorrect ? 'Correct' : 'Wrong'}
                      </Badge>
                      <Badge tone="muted">{q.chapter}</Badge>
                    </div>
                    <span className="text-xs text-text-muted">
                      Your answer: <strong className="text-text">{userVal || '—'}</strong> · Correct:{' '}
                      <strong className="text-success">
                        {q.kind === 'mcq' ? q.correctOption : q.correctNumeric}
                      </strong>
                    </span>
                  </div>
                  <BridgeText
                    textBn={q.promptBn}
                    textEn={q.promptEn}
                    lang={lang}
                    className="block text-sm text-text font-medium"
                  />
                  <div className="rounded-xl border border-accent/25 bg-[var(--accent-soft)]/40 p-3 space-y-1 text-xs sm:text-sm">
                    <BridgeText
                      textBn={q.solutionBn}
                      textEn={q.solutionEn}
                      lang={lang}
                      className="block text-text"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const PalettePanel = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h3 className="text-sm font-bold text-text">Question Palette</h3>
          <p className="text-[11px] text-text-muted">Tap number to jump</p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="gold" onClick={() => setConfirmSubmit(true)}>
            Submit
          </Button>
          <button
            type="button"
            onClick={() => setPaletteOpen(false)}
            aria-label="Close Palette"
            className="lg:hidden rounded-lg p-1 text-text-muted hover:text-text cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-b border-border p-3 text-[11px] font-semibold">
        <div className="flex items-center gap-1.5 text-success">
          <span className="h-3 w-3 rounded bg-success inline-block" /> Answered ({paletteCounts.answered})
        </div>
        <div className="flex items-center gap-1.5 text-danger">
          <span className="h-3 w-3 rounded bg-danger inline-block" /> Not Answered ({paletteCounts.unanswered})
        </div>
        <div className="flex items-center gap-1.5 text-accent-hover">
          <span className="h-3 w-3 rounded bg-accent inline-block" /> Marked Review ({paletteCounts.review})
        </div>
        <div className="flex items-center gap-1.5 text-text-muted">
          <span className="h-3 w-3 rounded bg-surface-raised border border-border inline-block" /> Not Visited ({paletteCounts.unvisited})
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {paper.sections.map((sec) => {
          const items = paper.questions
            .map((q, globalIdx) => ({ q, globalIdx }))
            .filter((x) => x.q.section === sec.id);
          return (
            <div key={sec.id}>
              <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2">
                {sec.label}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {items.map(({ q, globalIdx }) => {
                  const st: PaletteStatus = attempt.statusMap[q.id] || 'unvisited';
                  const active = globalIdx === qIdx;
                  const colors: Record<PaletteStatus, string> = {
                    answered: 'bg-success text-[#062218] border-success',
                    unanswered: 'bg-danger/85 text-white border-danger',
                    review: 'bg-accent text-white border-accent',
                    unvisited: 'bg-surface-raised text-text-muted border-border',
                  };
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => jumpToQuestion(globalIdx)}
                      className={cn(
                        'h-10 rounded-lg border text-xs font-bold cursor-pointer transition-transform active:scale-95',
                        colors[st],
                        active && 'ring-2 ring-gold ring-offset-2 ring-offset-surface'
                      )}
                    >
                      {globalIdx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const selectedVal = attempt.responses[currentQ.id] || '';

  return (
    <div className="fixed inset-0 flex flex-col bg-bg text-text overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-5 py-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size="sm" showTagline={false} />
          <span className="hidden sm:inline truncate text-xs text-text-muted max-w-xs">{paper.title}</span>
        </div>

        <div className="flex items-center gap-2">
          {isMobileSafe && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-success/40 bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-success">
              <Smartphone className="w-3 h-3" /> Safe Mode
            </span>
          )}
          <LangModeSwitch value={lang} onChange={setLanguage} compact className="hidden md:inline-flex" />
          <span
            className={cn(
              'hidden sm:inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold',
              isOnline ? 'border-success/40 text-success' : 'border-warning/40 text-warning'
            )}
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isOnline ? 'Live' : 'Offline'}
          </span>

          <div
            className={cn(
              'rounded-full border px-3 py-1 font-mono text-xs sm:text-sm font-extrabold',
              remainingMs < 5 * 60 * 1000
                ? 'border-danger/50 bg-[var(--danger-soft)] text-danger animate-pulse'
                : 'border-gold/40 bg-[var(--gold-soft)] text-gold'
            )}
          >
            {formatCountdown(remainingMs, true)}
          </div>

          <Button
            size="sm"
            variant="secondary"
            className="lg:hidden"
            onClick={() => setPaletteOpen(true)}
          >
            <LayoutGrid className="w-4 h-4" /> Palette
          </Button>
        </div>
      </header>

      {/* Section bar */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-bg/90 px-3 sm:px-5 py-2 shrink-0 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5">
          {paper.sections.map((sec) => {
            const active = currentQ.section === sec.id;
            const firstIdx = paper.questions.findIndex((q) => q.section === sec.id);
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  playClick();
                  jumpToQuestion(firstIdx >= 0 ? firstIdx : 0);
                }}
                className={cn(
                  'rounded-lg border px-3 py-1 text-xs font-bold cursor-pointer whitespace-nowrap',
                  active
                    ? 'border-accent bg-[var(--accent-soft)] text-text'
                    : 'border-border bg-surface text-text-muted hover:text-text'
                )}
              >
                {sec.label}
              </button>
            );
          })}
        </div>
        {attempt.focusEvents.length > 0 && (
          <span className="text-[11px] font-semibold text-warning whitespace-nowrap">
            Integrity Alerts: {attempt.focusEvents.length}
          </span>
        )}
      </div>

      {/* Exam split layout */}
      <div className="flex-1 flex min-h-0">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-5">
            <div className="mx-auto max-w-3xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-text-muted">
                  <span className="text-text text-sm">Q {qIdx + 1}</span>
                  <span>|</span>
                  <span>{currentQ.section}</span>
                  <span>|</span>
                  <span className="uppercase">{currentQ.kind}</span>
                  <Badge tone="gold">+{currentQ.marks}{currentQ.negativeMarks ? ` / −${currentQ.negativeMarks}` : ''}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <LangModeSwitch value={lang} onChange={setLanguage} compact className="md:hidden" />
                  <button
                    type="button"
                    onClick={() => setFlagOpen(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs text-text-muted hover:text-warning cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" /> Report
                  </button>
                </div>
              </div>

              {currentQ.diagramSvg && (
                <div
                  className="rounded-2xl border border-border bg-surface p-4 text-text reading-card"
                  dangerouslySetInnerHTML={{ __html: currentQ.diagramSvg }}
                />
              )}

              <div className="space-y-2.5 rounded-2xl border border-border bg-surface/60 p-4 sm:p-5 reading-card">
                <BridgeText
                  textBn={currentQ.promptBn}
                  textEn={currentQ.promptEn}
                  lang={lang}
                  className="block text-base sm:text-lg font-medium text-text leading-relaxed"
                />
              </div>

              {currentQ.kind === 'mcq' && currentQ.options && (
                <div className="space-y-2.5 pt-1">
                  {currentQ.options.map((opt) => {
                    const selected = selectedVal === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          playClick();
                          updateTestResponse(attempt.id, currentQ.id, opt.id, 'answered');
                        }}
                        className={cn(
                          'flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left text-sm sm:text-base transition-all cursor-pointer reading-card',
                          selected
                            ? 'border-accent bg-[var(--accent-soft)] text-text shadow-xs'
                            : 'border-border bg-surface hover:border-border-input text-text'
                        )}
                      >
                        <span
                          className={cn(
                            'flex h-8 w-8 items-center justify-center rounded-full border text-xs font-extrabold shrink-0',
                            selected ? 'border-accent bg-accent text-on-accent' : 'border-border text-text-muted'
                          )}
                        >
                          {opt.id}
                        </span>
                        <div className="flex-1">
                          <BridgeText
                            textBn={opt.textBn}
                            textEn={opt.textEn}
                            lang={lang}
                            className="block"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.kind === 'numerical' && (
                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-muted">
                    Enter Numerical Value
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={selectedVal}
                    onChange={(e) => updateTestResponse(attempt.id, currentQ.id, e.target.value)}
                    placeholder="e.g. 12 or 3.6"
                    className="w-full max-w-xs rounded-xl border border-border-input bg-surface px-4 py-3 text-base font-mono text-text placeholder:text-text-muted"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Action bar */}
          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-3 sm:px-6 py-3 pb-safe shrink-0">
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" onClick={handleMarkReview}>
                Mark for Review
              </Button>
              <Button size="sm" variant="ghost" onClick={handleClearResponse}>
                Clear Response
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={qIdx === 0}
                onClick={() => jumpToQuestion(Math.max(0, qIdx - 1))}
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </Button>
              <Button size="sm" variant="gold" onClick={handleSaveAndNext}>
                {qIdx === paper.questions.length - 1 ? 'Review & Submit' : 'Save & Next'}
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </footer>
        </div>

        {/* Desktop persistent Palette */}
        <aside className="hidden lg:flex lg:w-72 flex-col border-l border-border bg-surface shrink-0">
          <PalettePanel />
        </aside>
      </div>

      {/* Mobile Palette bottom sheet */}
      {paletteOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px]" onClick={() => setPaletteOpen(false)} />
          <aside
            role="dialog"
            aria-label="Question Palette"
            className="absolute inset-x-0 bottom-0 flex max-h-[78dvh] flex-col rounded-t-3xl border-t border-border bg-surface shadow-2xl pb-safe"
          >
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <span className="h-1.5 w-12 rounded-full bg-border-input/60" aria-hidden="true" />
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <PalettePanel />
            </div>
          </aside>
        </div>
      )}

      {/* Submit confirmation */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 space-y-4">
            <h3 className="text-lg font-bold text-text">Submit CBT Exam?</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-border bg-bg p-3">
                <span className="text-text-muted block">Answered</span>
                <strong className="text-lg text-success">{paletteCounts.answered}</strong>
              </div>
              <div className="rounded-xl border border-border bg-bg p-3">
                <span className="text-text-muted block">Not Answered</span>
                <strong className="text-lg text-danger">{paletteCounts.unanswered + paletteCounts.unvisited}</strong>
              </div>
              <div className="rounded-xl border border-border bg-bg p-3">
                <span className="text-text-muted block">Marked Review</span>
                <strong className="text-lg text-accent-hover">{paletteCounts.review}</strong>
              </div>
              <div className="rounded-xl border border-border bg-bg p-3">
                <span className="text-text-muted block">Time Left</span>
                <strong className="text-lg text-gold font-mono">{formatCountdown(remainingMs)}</strong>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="secondary" onClick={() => setConfirmSubmit(false)}>
                Keep Solving
              </Button>
              <Button size="sm" variant="gold" onClick={handleFinalSubmit}>
                Confirm Submit
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Report Issue Dialog */}
      {flagOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="text-sm font-bold text-text">Report Issue (Q{qIdx + 1})</h3>
            <textarea
              value={flagText}
              onChange={(e) => setFlagText(e.target.value)}
              rows={3}
              placeholder="Explain what looks wrong..."
              className="w-full rounded-xl border border-border-input bg-bg p-3 text-sm text-text placeholder:text-text-muted"
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setFlagOpen(false)}>Cancel</Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  reportIssue(paper.id, currentQ.id, flagText);
                  pushToast('Issue reported locally. Thanks!', 'success');
                  setFlagOpen(false);
                  setFlagText('');
                }}
              >
                Submit
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
