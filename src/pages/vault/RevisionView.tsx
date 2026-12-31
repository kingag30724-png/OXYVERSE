import React, { useState } from 'react';
import { Activity, CheckCircle2, Clock, FileText, Play, RefreshCcw } from 'lucide-react';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { Badge, Button, Card, SegmentedTabs } from '../../components/ui/Primitives';
import { MathText } from '../../utils/math';
import { cn } from '../../utils/cn';

export const RevisionView: React.FC<{ onSelectTab: (tab: VaultTab) => void }> = ({ onSelectTab }) => {
  const { state, retryMistake, pendingMistakeCount, playClick, pushToast } = useApp();
  const [started, setStarted] = useState(state.mistakes.length > 0);
  const [subTab, setSubTab] = useState<'pending' | 'resolved'>('pending');
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const pending = state.mistakes.filter((m) => !m.resolved);
  const resolved = state.mistakes.filter((m) => m.resolved);
  const shown = subTab === 'pending' ? pending : resolved;

  const handleCheck = (mistakeId: string) => {
    const val = (drafts[mistakeId] || '').trim();
    if (!val) return pushToast('Enter or select an answer first.', 'warning');
    const res = retryMistake(mistakeId, val);
    if (res.correct) {
      playClick('success');
      pushToast('Correct! Promoted to next spaced revision round (+20 XP).', 'success');
    } else {
      playClick('warn');
      pushToast('Not quite — reset to Round 1. Review the solution hint!', 'warning');
    }
    setDrafts((p) => {
      const next = { ...p };
      delete next[mistakeId];
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          tabs={[
            { id: 'dpps', label: 'DPP', icon: <FileText className="w-4 h-4" /> },
            { id: 'revision', label: 'Revision', count: pendingMistakeCount || undefined, icon: <RefreshCcw className="w-4 h-4" /> },
          ]}
          value="revision"
          onChange={(tab) => onSelectTab(tab as VaultTab)}
        />
      </div>

      {!started ? (
        <div className="rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-indigo-950/50 p-10 sm:p-14 text-center space-y-5 shadow-[var(--card-shadow)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-500/10 text-cyan-400">
            <Activity className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text">The Revision Vault</h1>
          <p className="mx-auto max-w-md text-sm text-text-muted leading-relaxed">
            Every time you miss or skip a question in a DPP, Board Test, or CBT, it is logged here across 3 spaced mastery rounds until solved cleanly.
          </p>
          <button
            type="button"
            onClick={() => {
              playClick();
              setStarted(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 hover:bg-cyan-300 px-7 py-3 text-sm font-bold text-[#052028] shadow-lg shadow-cyan-500/30 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Start Revision
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 border-b border-border">
            <button
              type="button"
              onClick={() => setSubTab('pending')}
              className={cn(
                'flex items-center justify-center gap-2 py-3 text-sm font-bold border-b-2 cursor-pointer transition-colors',
                subTab === 'pending' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-text-muted hover:text-text'
              )}
            >
              <Clock className="w-4 h-4" /> Pending Retry ({pending.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('resolved')}
              className={cn(
                'flex items-center justify-center gap-2 py-3 text-sm font-bold border-b-2 cursor-pointer transition-colors',
                subTab === 'resolved' ? 'border-success text-success' : 'border-transparent text-text-muted hover:text-text'
              )}
            >
              <CheckCircle2 className="w-4 h-4" /> Resolved Mastery ({resolved.length})
            </button>
          </div>

          {shown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-success/40 bg-[var(--success-soft)] px-6 py-10 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-success mx-auto" />
              <p className="text-sm font-semibold text-success">
                {subTab === 'pending'
                  ? 'Your Revision Vault is empty! You have no pending weaknesses to fix.'
                  : 'Complete Round 3 retries to move mistakes into Resolved Mastery.'}
              </p>
              {subTab === 'pending' && (
                <div className="pt-2">
                  <Button size="sm" variant="secondary" onClick={() => onSelectTab('dpps')}>
                    Solve a DPP to Practice
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {shown.map((mk) => (
                <Card key={mk.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={mk.resolved ? 'success' : 'gold'}>
                        {mk.resolved ? 'Mastered' : `Round ${mk.round} / 3`}
                      </Badge>
                      <Badge tone={mk.outcome === 'wrong' ? 'danger' : 'warning'}>
                        {mk.outcome}
                      </Badge>
                      <Badge tone="muted">{mk.chapter}</Badge>
                    </div>
                    <span className="text-[11px] text-text-muted">{mk.sourceTitle}</span>
                  </div>

                  <MathText text={mk.question.promptBn} className="block text-sm font-medium text-text" />
                  <MathText text={mk.question.promptEn} className="block text-xs sm:text-sm text-text-muted" />

                  {!mk.resolved && (
                    <div className="space-y-2.5 pt-1">
                      {mk.question.kind === 'mcq' && mk.question.options ? (
                        <div className="grid sm:grid-cols-2 gap-2">
                          {mk.question.options.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setDrafts((p) => ({ ...p, [mk.id]: opt.id }))}
                              className={cn(
                                'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs sm:text-sm cursor-pointer',
                                drafts[mk.id] === opt.id
                                  ? 'border-accent bg-[var(--accent-soft)]'
                                  : 'border-border bg-bg/50'
                              )}
                            >
                              <span className="font-bold text-gold">{opt.id}.</span>
                              <MathText text={opt.textEn} />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <input
                          type="number"
                          step="any"
                          value={drafts[mk.id] || ''}
                          onChange={(e) => setDrafts((p) => ({ ...p, [mk.id]: e.target.value }))}
                          placeholder="Enter numerical answer..."
                          className="w-full max-w-xs rounded-xl border border-border-input bg-bg px-3 py-2 text-sm font-mono text-text"
                        />
                      )}
                      <Button size="sm" variant="gold" onClick={() => handleCheck(mk.id)}>
                        Verify &amp; Promote Round
                      </Button>
                    </div>
                  )}

                  {mk.resolved && (
                    <div className="rounded-xl border border-success/30 bg-[var(--success-soft)] p-3 text-xs text-text">
                      <MathText text={mk.question.solutionEn} />
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
