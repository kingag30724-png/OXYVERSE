import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Flag,
  X,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  PenTool,
  Send,
  RefreshCcw,
} from 'lucide-react';
import { Question, TestAttempt, TestPaper } from '../../types';
import { useApp } from '../../store';
import { MathText } from '../../utils/math';
import { BridgeText, LangModeSwitch } from '../ui/BridgeText';
import { formatCountdown } from '../../utils/format';
import { Button, Badge } from '../ui/Primitives';
import { cn } from '../../utils/cn';

interface RubricStep {
  id: string;
  label: string;
  marks: number;
}

function getRubricSteps(totalMarks: number): RubricStep[] {
  if (totalMarks <= 2) {
    return [
      { id: 'formula', label: 'Formula / Law stated', marks: 1 },
      { id: 'final', label: 'Calculation + Final Answer', marks: 1 },
    ];
  }
  if (totalMarks === 3) {
    return [
      { id: 'given', label: 'Given / Diagram setup', marks: 0.5 },
      { id: 'formula', label: 'Correct Formula / Theorem', marks: 1 },
      { id: 'logic', label: 'Calculation / Logic steps', marks: 1 },
      { id: 'final', label: 'Final Answer + Unit', marks: 0.5 },
    ];
  }
  const logicMarks = Math.max(1, totalMarks - 2.5);
  return [
    { id: 'given', label: 'Given / Diagram setup', marks: 0.5 },
    { id: 'formula', label: 'Correct Formula / Theorem', marks: 1 },
    { id: 'logic', label: 'Calculation / Proof logic', marks: logicMarks },
    { id: 'final', label: 'Final Answer + Unit', marks: 1 },
  ];
}

interface BoardTestRunnerProps {
  paper: TestPaper;
  onClose: () => void;
}

export const BoardTestRunner: React.FC<BoardTestRunnerProps> = ({ paper, onClose }) => {
  const {
    state,
    setLanguage,
    startOrResumeTest,
    updateTestResponse,
    submitTest,
    toggleRubricStep,
    addMistakeFromRubric,
    reportIssue,
    playClick,
    pushToast,
  } = useApp();

  const lang = state.settings.language;
  const [attemptId, setAttemptId] = useState<string>('');
  const [sectionIdx, setSectionIdx] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [flaggingQ, setFlaggingQ] = useState<string | null>(null);
  const [flagNote, setFlagNote] = useState('');
  const [sentVaultIds, setSentVaultIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const att = startOrResumeTest(paper);
    setAttemptId(att.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paper.id]);

  const attempt: TestAttempt | undefined = attemptId ? state.attempts[attemptId] : undefined;

  useEffect(() => {
    if (!attempt || attempt.submittedAt) return;
    const syncNow = () => setNow(Date.now());
    const id = window.setInterval(syncNow, 1000);
    window.addEventListener('pageshow', syncNow);
    document.addEventListener('visibilitychange', syncNow);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pageshow', syncNow);
      document.removeEventListener('visibilitychange', syncNow);
    };
  }, [attempt]);

  const remainingMs = attempt ? Math.max(0, attempt.expiresAt - now) : paper.durationMin * 60 * 1000;

  useEffect(() => {
    if (attempt && !attempt.submittedAt && remainingMs === 0) {
      submitTest(attempt.id);
      pushToast('Time is up — Board test auto-submitted!', 'warning');
    }
  }, [attempt, remainingMs, submitTest, pushToast]);

  const activeSection = paper.sections[sectionIdx] || paper.sections[0];
  const sectionQuestions = useMemo(
    () => paper.questions.filter((q) => q.section === activeSection.id),
    [paper.questions, activeSection.id]
  );

  // Calculate self-graded partial rubric score across all subjective questions
  const subjectiveSummary = useMemo(() => {
    let earned = 0;
    let total = 0;
    if (!attempt) return { earned, total };
    paper.questions.forEach((q) => {
      if (q.kind !== 'subjective') return;
      const steps = getRubricSteps(q.marks);
      total += q.marks;
      const checks = attempt.rubricChecks?.[q.id] || {};
      steps.forEach((st) => {
        if (checks[st.id]) earned += st.marks;
      });
    });
    return { earned: Math.round(earned * 10) / 10, total };
  }, [attempt, paper.questions]);

  if (!attempt) return null;
  const submitted = Boolean(attempt.submittedAt);

  const handleFlagSubmit = () => {
    if (!flaggingQ) return;
    reportIssue(paper.id, flaggingQ, flagNote);
    pushToast('Issue flagged for faculty review. Thank you!', 'success');
    setFlaggingQ(null);
    setFlagNote('');
  };

  const handleSendToVault = (q: Question) => {
    addMistakeFromRubric('board', paper.title, q);
    setSentVaultIds((p) => ({ ...p, [q.id]: true }));
    playClick('success');
    pushToast(`Sent "${q.chapter}" proof to Mistake Vault for spaced review!`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg text-text">
      {/* Top sticky bar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-3 sm:px-5 py-2.5 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-danger/35 bg-[var(--danger-soft)] px-3 py-1 font-mono text-xs font-bold text-danger shrink-0">
            <Clock className="w-3.5 h-3.5" />
            {submitted ? 'SUBMITTED' : formatCountdown(remainingMs)}
          </div>
          {paper.sections.map((sec, idx) => {
            const count = paper.questions.filter((q) => q.section === sec.id).length;
            const active = idx === sectionIdx;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  playClick();
                  setSectionIdx(idx);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors',
                  active
                    ? 'border-accent bg-[var(--accent-soft)] text-text'
                    : 'border-border bg-bg text-text-muted hover:text-text'
                )}
              >
                <span>{sec.label}</span>
                <span className="rounded-full bg-surface-raised px-1.5 text-[10px] font-bold">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <LangModeSwitch value={lang} onChange={setLanguage} compact className="hidden sm:inline-flex" />
          {!submitted && (
            <Button
              size="sm"
              variant="gold"
              onClick={() => {
                playClick('success');
                submitTest(attempt.id);
                pushToast('Board test graded! Use Step-Marking Rubric on Sec B/C.', 'success');
              }}
            >
              <Send className="w-3.5 h-3.5" /> Submit
            </Button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close test runner"
            className="rounded-lg border border-border p-1.5 text-text-muted hover:text-text cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main scroll area */}
      <div className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-5">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:hidden">
            <LangModeSwitch value={lang} onChange={setLanguage} compact />
          </div>

          {submitted && (
            <div className="rounded-2xl border border-success/35 bg-[var(--success-soft)] p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-text-muted font-bold">Auto Score (Sec A)</div>
                <div className="text-2xl font-extrabold text-text mt-1">
                  {attempt.score}/{attempt.maxScore}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-text-muted font-bold">Self-Graded (B/C)</div>
                <div className="text-2xl font-extrabold text-gold mt-1">
                  {subjectiveSummary.earned}/{subjectiveSummary.total}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-text-muted font-bold">Accuracy</div>
                <div className="text-2xl font-extrabold text-success mt-1">{attempt.accuracyPct}%</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-text-muted font-bold">Logged to Vault</div>
                <div className="text-2xl font-extrabold text-danger mt-1">
                  {(attempt.wrongCount || 0) + (attempt.skippedCount || 0)}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-text-muted">
            <span className="font-semibold text-text">{paper.title}</span>
            <span>{activeSection.kindHint}</span>
          </div>

          {sectionQuestions.map((q, idx) => {
            const val = attempt.responses[q.id] || '';
            const steps = getRubricSteps(q.marks);
            const checks = attempt.rubricChecks?.[q.id] || {};
            const stepEarned = steps.reduce((sum, s) => sum + (checks[s.id] ? s.marks : 0), 0);
            const allChecked = steps.every((s) => checks[s.id]);

            return (
              <div key={q.id} className="reading-card rounded-2xl border bg-surface p-4 sm:p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold tracking-wider uppercase text-text-muted">
                      Q {idx + 1}
                    </span>
                    <Badge tone="muted">{q.chapter}</Badge>
                    <Badge tone="accent">{q.marks} Marks</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFlaggingQ(q.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-medium text-text-muted hover:text-warning cursor-pointer"
                    aria-label="Report Issue"
                  >
                    <Flag className="w-3 h-3" /> Report
                  </button>
                </div>

                {q.diagramSvg && (
                  <div
                    className="rounded-xl border border-border bg-bg/60 p-3 text-text"
                    dangerouslySetInnerHTML={{ __html: q.diagramSvg }}
                  />
                )}

                <BridgeText
                  textBn={q.promptBn}
                  textEn={q.promptEn}
                  lang={lang}
                  className="block text-sm sm:text-base font-medium text-text"
                />
                {lang !== 'en' && (
                  <MathText text={q.promptEn} className="block text-xs sm:text-sm text-text-muted leading-relaxed" />
                )}

                {q.kind === 'mcq' && q.options && (
                  <div className="space-y-2 pt-1">
                    {q.options.map((opt) => {
                      const selected = val === opt.id;
                      const isCorrect = submitted && opt.id === q.correctOption;
                      const isWrong = submitted && selected && opt.id !== q.correctOption;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={submitted}
                          onClick={() => {
                            playClick();
                            updateTestResponse(attempt.id, q.id, opt.id);
                          }}
                          className={cn(
                            'flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all cursor-pointer disabled:cursor-default',
                            isCorrect
                              ? 'border-success bg-[var(--success-soft)] text-text'
                              : isWrong
                              ? 'border-danger bg-[var(--danger-soft)] text-text'
                              : selected
                              ? 'border-accent bg-[var(--accent-soft)] text-text'
                              : 'border-border bg-bg/40 hover:border-border-input text-text'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold shrink-0',
                              selected ? 'border-accent bg-accent text-on-accent' : 'border-border text-text-muted'
                            )}
                          >
                            {opt.id}
                          </span>
                          <MathText text={opt.textEn} className="flex-1" />
                          {isCorrect && <CheckCircle2 className="w-4 h-4 text-success shrink-0" />}
                          {isWrong && <XCircle className="w-4 h-4 text-danger shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.kind === 'numerical' && (
                  <div className="pt-1 space-y-2">
                    <input
                      type="number"
                      step="any"
                      disabled={submitted}
                      value={val}
                      onChange={(e) => updateTestResponse(attempt.id, q.id, e.target.value)}
                      placeholder="Type numerical answer..."
                      className="w-full max-w-xs rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm font-mono text-text placeholder:text-text-muted disabled:opacity-80"
                    />
                    {submitted && (
                      <div className="text-xs font-semibold text-success">
                        Correct value: {q.correctNumeric}
                      </div>
                    )}
                  </div>
                )}

                {q.kind === 'subjective' && (
                  <div className="rounded-xl border border-dashed border-border bg-bg/50 px-3.5 py-3 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-text-muted font-medium">
                      <PenTool className="w-3.5 h-3.5 text-gold shrink-0" />
                      Solve in notebook — submit to unlock the Step-Marking Rubric &amp; model solution.
                    </div>

                    {submitted && (
                      <div className="space-y-2.5 pt-2 border-t border-border/70">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
                            Step-Marking Self-Grading Rubric
                          </span>
                          <Badge tone={allChecked ? 'success' : stepEarned > 0 ? 'gold' : 'muted'}>
                            Partial Score: {stepEarned} / {q.marks}m
                          </Badge>
                        </div>

                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {steps.map((st) => {
                            const checked = Boolean(checks[st.id]);
                            return (
                              <label
                                key={st.id}
                                className={cn(
                                  'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs cursor-pointer transition-colors',
                                  checked
                                    ? 'border-success/50 bg-[var(--success-soft)] text-text'
                                    : 'border-border bg-surface text-text-muted hover:text-text'
                                )}
                              >
                                <span className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => {
                                      playClick();
                                      toggleRubricStep(attempt.id, q.id, st.id);
                                    }}
                                    className="accent-emerald-500 h-4 w-4 shrink-0"
                                  />
                                  <span className="font-medium">{st.label}</span>
                                </span>
                                <span className="font-mono font-bold text-gold shrink-0">+{st.marks}m</span>
                              </label>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-text-muted">
                            Missed any step? Log it to your Mistake Vault for spaced review.
                          </span>
                          <Button
                            size="sm"
                            variant={sentVaultIds[q.id] ? 'secondary' : 'danger'}
                            disabled={sentVaultIds[q.id]}
                            onClick={() => handleSendToVault(q)}
                          >
                            <RefreshCcw className="w-3.5 h-3.5" />
                            {sentVaultIds[q.id] ? 'Added to Vault ✓' : 'Send Weak Step to Mistake Vault'}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {submitted && (
                  <div className="rounded-xl border border-accent/25 bg-[var(--accent-soft)]/50 p-3.5 space-y-2 text-xs sm:text-sm">
                    <div className="font-bold text-gold uppercase text-[10px] tracking-wider">Model Solution</div>
                    <BridgeText textBn={q.solutionBn} textEn={q.solutionEn} lang={lang} className="block text-text" />
                    {lang !== 'en' && <MathText text={q.solutionEn} className="block text-text-muted text-xs" />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination footer */}
      <footer className="flex items-center justify-between border-t border-border bg-surface px-4 py-3 shrink-0 pb-safe">
        <Button
          size="sm"
          variant="secondary"
          disabled={sectionIdx === 0}
          onClick={() => setSectionIdx((i) => Math.max(0, i - 1))}
        >
          <ChevronLeft className="w-4 h-4" /> Prev
        </Button>
        <span className="text-xs font-bold text-text-muted">
          {sectionIdx + 1} / {paper.sections.length}
        </span>
        {sectionIdx < paper.sections.length - 1 ? (
          <Button
            size="sm"
            variant="primary"
            onClick={() => setSectionIdx((i) => Math.min(paper.sections.length - 1, i + 1))}
          >
            Next <ChevronRight className="w-4 h-4" />
          </Button>
        ) : !submitted ? (
          <Button
            size="sm"
            variant="gold"
            onClick={() => {
              playClick('success');
              submitTest(attempt.id);
              pushToast('Board test graded! Use Step-Marking Rubric on Sec B/C.', 'success');
            }}
          >
            Submit Paper
          </Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={onClose}>
            Done
          </Button>
        )}
      </footer>

      {flaggingQ && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 space-y-3">
            <h3 className="text-sm font-bold text-text">Report Question Issue</h3>
            <textarea
              value={flagNote}
              onChange={(e) => setFlagNote(e.target.value)}
              placeholder="Describe any typo, sign issue, or unclear translation..."
              rows={3}
              className="w-full rounded-xl border border-border-input bg-bg p-3 text-sm text-text placeholder:text-text-muted"
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setFlaggingQ(null)}>Cancel</Button>
              <Button size="sm" variant="primary" onClick={handleFlagSubmit}>Send Report</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
