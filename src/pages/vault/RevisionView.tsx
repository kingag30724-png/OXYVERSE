import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, CheckCircle2, Clock, Cpu, FileText, Play, RefreshCcw, Sparkles } from 'lucide-react';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { Badge, Button, Card, SegmentedTabs } from '../../components/ui/Primitives';
import { BridgeText, LangModeSwitch } from '../../components/ui/BridgeText';
import { buildMistakeRecoveryPlan } from '../../services/localAI';
import { cn } from '../../utils/cn';

export const RevisionView: React.FC<{ onSelectTab: (tab: VaultTab) => void }> = ({ onSelectTab }) => {
  const { state, setLanguage, retryMistake, pendingMistakeCount, playClick, pushToast } = useApp();
  const navigate = useNavigate();
  const lang = state.settings.language;
  const [started, setStarted] = useState(state.mistakes.length > 0);
  const [subTab, setSubTab] = useState<'pending' | 'resolved'>('pending');
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const recoveryPlan = useMemo(
    () => buildMistakeRecoveryPlan({ mistakes: state.mistakes }),
    [state.mistakes]
  );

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
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="muted">
            <Cpu className="w-3 h-3 text-accent-hover" /> Offline Heuristic Engine
          </Badge>
          <LangModeSwitch value={lang} onChange={setLanguage} compact />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface/70 px-3.5 py-2.5 text-[11px] sm:text-xs text-text-muted flex items-start gap-2 reading-card">
        <Cpu className="w-4 h-4 text-accent-hover shrink-0 mt-0.5" />
        <span>
          <strong className="text-text">100% Offline • Local Syllabus Engine:</strong> Spaced repetition (3-round retry), mistake-pattern coaching, and answer verification run strictly locally with zero external AI calls.
        </span>
      </div>

      {pending.length > 0 && (
        <Card className="space-y-3 border-gold/35 bg-[var(--gold-soft)]/20 reading-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-text">
              <Sparkles className="w-4 h-4 text-gold" />
              {lang === 'en' ? 'Local Mistake Pattern Coach' : 'লোকাল মিস্টেক কোচ (৩-ধাপের প্ল্যান)'}
            </div>
            <Button size="sm" variant="secondary" onClick={() => onSelectTab('copilot')}>
              Ask Copilot for Drill →
            </Button>
          </div>
          <BridgeText
            textBn={recoveryPlan.summaryBn}
            textEn={recoveryPlan.summaryEn}
            lang={lang}
            className="block text-xs text-text-muted leading-relaxed"
          />
          <div className="grid gap-2 sm:grid-cols-3">
            {recoveryPlan.recoverySteps.map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => navigate(s.targetRoute)}
                className="rounded-xl border border-border bg-surface p-3 text-left space-y-1 hover:border-gold transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-gold">
                  Step {s.step} · {s.targetLabel}
                </div>
                <div className="text-xs font-bold text-text">
                  {lang === 'en' ? s.titleEn : s.titleBn}
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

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

                  <BridgeText
                    textBn={mk.question.promptBn}
                    textEn={mk.question.promptEn}
                    lang={lang}
                    className="block text-sm font-medium text-text"
                  />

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
                                'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs sm:text-sm cursor-pointer reading-card',
                                drafts[mk.id] === opt.id
                                  ? 'border-accent bg-[var(--accent-soft)]'
                                  : 'border-border bg-bg/50'
                              )}
                            >
                              <span className="font-bold text-gold">{opt.id}.</span>
                              <BridgeText textBn={opt.textBn} textEn={opt.textEn} lang={lang} />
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
                      <BridgeText textBn={mk.question.solutionBn} textEn={mk.question.solutionEn} lang={lang} />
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
