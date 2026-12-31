import React, { useState } from 'react';
import { FileText, RefreshCcw, CheckCircle2, XCircle, Play, ArrowRight } from 'lucide-react';
import { DPPS } from '../../data/seed';
import { DppSet, VaultTab } from '../../types';
import { useApp } from '../../store';
import { Badge, Button, Card, Modal, SegmentedTabs } from '../../components/ui/Primitives';
import { MathText } from '../../utils/math';
import { cn } from '../../utils/cn';

export const DppsView: React.FC<{ onSelectTab: (tab: VaultTab) => void }> = ({ onSelectTab }) => {
  const { state, completeDpp, pendingMistakeCount, playClick, pushToast } = useApp();
  const [activeDpp, setActiveDpp] = useState<DppSet | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; maxScore: number; correct: number; wrong: number; skipped: number } | null>(null);

  const openRunner = (dpp: DppSet) => {
    playClick();
    setActiveDpp(dpp);
    setAnswers({});
    setResult(null);
  };

  const handleGrade = () => {
    if (!activeDpp) return;
    const res = completeDpp(activeDpp.id, activeDpp.title, activeDpp.questions, answers);
    setResult(res);
    playClick('success');
    pushToast(
      res.wrong + res.skipped > 0
        ? `Graded ${res.score}/${res.maxScore}! ${res.wrong + res.skipped} items sent to Revision Vault.`
        : `Perfect ${res.score}/${res.maxScore}! +${35 + res.correct * 8} XP.`,
      'success'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          tabs={[
            { id: 'dpps', label: 'DPP', icon: <FileText className="w-4 h-4" /> },
            { id: 'revision', label: 'Revision', count: pendingMistakeCount || undefined, icon: <RefreshCcw className="w-4 h-4" /> },
          ]}
          value="dpps"
          onChange={(tab) => onSelectTab(tab as VaultTab)}
        />
        <span className="text-xs font-semibold text-text-muted">{DPPS.length} Daily Practice Sets</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DPPS.map((dpp) => {
          const done = state.dppProgress[dpp.id];
          return (
            <Card key={dpp.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    tone={
                      dpp.difficulty === 'Foundation'
                        ? 'success'
                        : dpp.difficulty === 'Board Trap'
                        ? 'gold'
                        : 'danger'
                    }
                  >
                    {dpp.difficulty}
                  </Badge>
                  <span className="text-xs text-text-muted">{dpp.estMinutes} min</span>
                </div>
                <h2 className="text-base font-extrabold text-text">{dpp.title}</h2>
                <p className="text-xs text-text-muted">
                  {dpp.subject} · {dpp.chapter} · {dpp.questions.length} Questions
                </p>
              </div>

              <div className="space-y-2">
                {done && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-success">
                    <CheckCircle2 className="w-4 h-4" /> Last score: {done.score}/{done.maxScore}
                  </div>
                )}
                <Button variant={done ? 'secondary' : 'primary'} size="sm" className="w-full" onClick={() => openRunner(dpp)}>
                  <Play className="w-3.5 h-3.5" /> {done ? 'Re-Attempt DPP' : 'Solve DPP'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(activeDpp)}
        onClose={() => setActiveDpp(null)}
        title={activeDpp?.title}
        subtitle={activeDpp ? `${activeDpp.chapter} · Instant Auto-Grading & Mistake Logging` : ''}
        size="xl"
      >
        {activeDpp && (
          <div className="p-5 space-y-5">
            {result && (
              <div className="rounded-2xl border border-success/40 bg-[var(--success-soft)] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold text-text">
                    Score: {result.score} / {result.maxScore}
                  </div>
                  <div className="text-xs text-text-muted">
                    {result.correct} Correct · {result.wrong} Wrong · {result.skipped} Skipped
                  </div>
                </div>
                {result.wrong + result.skipped > 0 && (
                  <Button
                    size="sm"
                    variant="gold"
                    onClick={() => {
                      setActiveDpp(null);
                      onSelectTab('revision');
                    }}
                  >
                    Fix in Revision Vault <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            )}

            <div className="space-y-4">
              {activeDpp.questions.map((q, idx) => {
                const val = answers[q.id] || '';
                const submitted = Boolean(result);
                return (
                  <div key={q.id} className="rounded-2xl border border-border bg-surface p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-text-muted">
                      <span>Q{idx + 1} · {q.kind.toUpperCase()}</span>
                      <span>{q.marks} Marks</span>
                    </div>
                    <MathText text={q.promptBn} className="block text-sm font-medium text-text" />
                    <MathText text={q.promptEn} className="block text-xs sm:text-sm text-text-muted" />

                    {q.kind === 'mcq' && q.options && (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const selected = val === opt.id;
                          const isOk = submitted && opt.id === q.correctOption;
                          const isBad = submitted && selected && opt.id !== q.correctOption;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={submitted}
                              onClick={() => {
                                playClick();
                                setAnswers((p) => ({ ...p, [q.id]: opt.id }));
                              }}
                              className={cn(
                                'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs sm:text-sm cursor-pointer disabled:cursor-default',
                                isOk
                                  ? 'border-success bg-[var(--success-soft)]'
                                  : isBad
                                  ? 'border-danger bg-[var(--danger-soft)]'
                                  : selected
                                  ? 'border-accent bg-[var(--accent-soft)]'
                                  : 'border-border bg-bg/50'
                              )}
                            >
                              <span className="font-bold text-gold">{opt.id}.</span>
                              <MathText text={opt.textEn} className="flex-1" />
                              {isOk && <CheckCircle2 className="w-4 h-4 text-success shrink-0" />}
                              {isBad && <XCircle className="w-4 h-4 text-danger shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {q.kind === 'numerical' && (
                      <input
                        type="number"
                        step="any"
                        disabled={submitted}
                        value={val}
                        onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                        placeholder="Type numerical answer..."
                        className="w-full max-w-xs rounded-xl border border-border-input bg-bg px-3 py-2 text-sm font-mono text-text"
                      />
                    )}

                    {submitted && (
                      <div className="rounded-xl border border-accent/25 bg-[var(--accent-soft)]/40 p-3 text-xs space-y-1">
                        <div className="font-bold text-success">
                          Answer: {q.kind === 'mcq' ? q.correctOption : q.correctNumeric}
                        </div>
                        <MathText text={q.solutionEn} className="block text-text" />
                        <MathText text={q.solutionBn} className="block text-text-muted" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!result && (
              <div className="flex justify-end">
                <Button variant="gold" onClick={handleGrade}>
                  Submit &amp; Auto-Grade
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
