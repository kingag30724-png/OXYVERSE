import React, { useMemo } from 'react';
import { ShieldCheck, Target, Lightbulb, ArrowRight } from 'lucide-react';
import { Modal, Button } from '../ui/Primitives';
import { useApp } from '../../store';
import { VaultTab } from '../../types';

export const ReportCardModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onOpenRevision: (tab: VaultTab) => void;
}> = ({ open, onClose, onOpenRevision }) => {
  const { state, playClick } = useApp();

  const stats = useMemo(() => {
    const submitted = Object.values(state.attempts).filter((a) => a.submittedAt);
    const totalCorrect = submitted.reduce((sum, a) => sum + (a.correctCount || 0), 0);
    const totalWrong = submitted.reduce((sum, a) => sum + (a.wrongCount || 0), 0);
    const globalAccuracy =
      totalCorrect + totalWrong > 0 ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100) : 0;

    const byRound = (r: 1 | 2 | 3) => {
      const group = state.mistakes.filter((m) => (r === 3 ? m.round >= 3 : m.round === r));
      const resolved = group.filter((m) => m.resolved).length;
      const pct = group.length > 0 ? Math.round((resolved / group.length) * 100) : 0;
      return { total: group.length, resolved, pct };
    };

    const chapMap: Record<string, { chapter: string; wrong: number; skipped: number }> = {};
    state.mistakes
      .filter((m) => !m.resolved)
      .forEach((m) => {
        if (!chapMap[m.chapter]) chapMap[m.chapter] = { chapter: m.chapter, wrong: 0, skipped: 0 };
        if (m.outcome === 'wrong') chapMap[m.chapter].wrong++;
        else chapMap[m.chapter].skipped++;
      });

    return {
      testsAnalyzed: submitted.length,
      globalAccuracy,
      r1: byRound(1),
      r2: byRound(2),
      r3: byRound(3),
      focusAreas: Object.values(chapMap).sort((a, b) => b.wrong + b.skipped - (a.wrong + a.skipped)),
    };
  }, [state.attempts, state.mistakes]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Performance Diagnostics"
      subtitle="My Report Card · Analyze your progress and clear your weaknesses."
      size="lg"
    >
      <div className="p-5 space-y-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-surface p-5 text-center">
            <div className="text-[11px] font-bold tracking-wider uppercase text-text-muted">Global Accuracy</div>
            <div className="mt-2 text-3xl sm:text-4xl font-extrabold text-gold">{stats.globalAccuracy}%</div>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 text-center">
            <div className="text-[11px] font-bold tracking-wider uppercase text-text-muted">Tests Analyzed</div>
            <div className="mt-2 text-3xl sm:text-4xl font-extrabold text-accent-hover">{stats.testsAnalyzed}</div>
          </div>
        </div>

        <section>
          <h3 className="text-sm font-bold text-text mb-3">Recovery Rates (3-Round Spaced Mastery)</h3>
          <div className="space-y-3">
            {[
              { label: 'Round 1', data: stats.r1, color: 'bg-accent' },
              { label: 'Round 2', data: stats.r2, color: 'bg-gold' },
              { label: 'Round 3+', data: stats.r3, color: 'bg-success' },
            ].map((row) => (
              <div key={row.label} className="rounded-xl border border-border bg-surface p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-text">{row.label}</span>
                  <span className="text-gold">{row.data.pct}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-raised">
                  <div className={`h-full ${row.color} transition-all`} style={{ width: `${row.data.pct}%` }} />
                </div>
                <div className="mt-1.5 text-right text-[11px] text-text-muted">
                  {row.data.resolved}/{row.data.total} Resolved
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="flex items-center gap-2 text-sm font-bold text-text mb-2.5">
            <Target className="w-4 h-4 text-gold" /> Recommended Focus Areas
          </h3>
          <div className="mb-3 flex items-start gap-2 rounded-xl border border-accent/30 bg-[var(--accent-soft)] p-3 text-xs text-text">
            <Lightbulb className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <span>Tap a Wrong or Skipped badge below to open the AI Mistake Vault and clear your backlog.</span>
          </div>

          {stats.focusAreas.length === 0 ? (
            <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-success/40 bg-[var(--success-soft)] px-4 py-6 text-sm font-medium text-success">
              <ShieldCheck className="w-5 h-5" />
              No active weaknesses found. You are fully optimized!
            </div>
          ) : (
            <div className="space-y-2">
              {stats.focusAreas.map((area) => (
                <div
                  key={area.chapter}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3.5"
                >
                  <span className="text-sm font-semibold text-text">{area.chapter}</span>
                  <div className="flex items-center gap-2">
                    {area.wrong > 0 && (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          playClick();
                          onClose();
                          onOpenRevision('revision');
                        }}
                      >
                        Wrong ({area.wrong}) <ArrowRight className="w-3 h-3" />
                      </Button>
                    )}
                    {area.skipped > 0 && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          playClick();
                          onClose();
                          onOpenRevision('revision');
                        }}
                      >
                        Skipped ({area.skipped})
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Modal>
  );
};
