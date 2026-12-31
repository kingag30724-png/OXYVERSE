import React, { useMemo } from 'react';
import {
  PlaySquare,
  FileText,
  RefreshCcw,
  Layers,
  GitFork,
  Timer,
  Trophy,
  Target,
  BookOpen,
  Calendar,
  Sparkles,
  Flame,
  CheckCircle2,
  ArrowRight,
  User,
} from 'lucide-react';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { DPPS, FLASH_CARDS, LECTURES, TEST_PAPERS } from '../../data/seed';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { cn } from '../../utils/cn';

export const CockpitView: React.FC<{
  onSelectTab: (tab: VaultTab) => void;
  onLaunchCbt: (testId: string) => void;
}> = ({ onSelectTab, onLaunchCbt }) => {
  const { state, currentUser, pendingMistakeCount, playClick } = useApp();

  const firstName = (currentUser?.name || 'Scholar').split(' ')[0];
  const liveCbt = TEST_PAPERS.find((t) => t.mode === 'cbt')!;

  const nextLecture = LECTURES.find((l) => !state.lectureProgress[l.id]?.completed) || LECTURES[0];
  const nextDpp = DPPS.find((d) => !state.dppProgress[d.id]) || DPPS[0];

  const completedLectures = Object.values(state.lectureProgress).filter((l) => l.completed).length;
  const completedDpps = Object.keys(state.dppProgress).length;
  const masteredCards = Object.values(state.flashcardProgress).filter((f) => f.mastered).length;
  const totalMistakes = state.mistakes.length;
  const resolvedMistakes = state.mistakes.filter((m) => m.resolved).length;
  const recoveryPct = totalMistakes > 0 ? Math.round((resolvedMistakes / totalMistakes) * 100) : 100;

  const chapterMastery = useMemo(() => {
    const chap: Record<string, { label: string; score: number; total: number }> = {
      Mathematics: { label: 'Mathematics', score: 0, total: 0 },
      'Physical Science': { label: 'Physical Science', score: 0, total: 0 },
    };
    LECTURES.forEach((l) => {
      if (chap[l.subject]) {
        chap[l.subject].total += 1;
        if (state.lectureProgress[l.id]?.completed) chap[l.subject].score += 1;
      }
    });
    DPPS.forEach((d) => {
      if (chap[d.subject]) {
        chap[d.subject].total += 1;
        if (state.dppProgress[d.id]) chap[d.subject].score += 1;
      }
    });
    FLASH_CARDS.forEach((f) => {
      if (chap[f.subject]) {
        chap[f.subject].total += 1;
        if (state.flashcardProgress[f.id]?.mastered) chap[f.subject].score += 1;
      }
    });
    return Object.values(chap).map((c) => ({
      ...c,
      pct: c.total ? Math.round((c.score / c.total) * 100) : 0,
    }));
  }, [state.lectureProgress, state.dppProgress, state.flashcardProgress]);

  const planSteps = [
    {
      step: '01',
      title: 'Learn 1 Concept',
      subtitle: nextLecture.title,
      done: Boolean(state.lectureProgress[nextLecture.id]?.completed),
      cta: 'Open Lesson',
      action: () => onSelectTab('lectures'),
      icon: <PlaySquare className="w-4 h-4" />,
      tone: 'accent' as const,
    },
    {
      step: '02',
      title: 'Complete 1 Short DPP',
      subtitle: `${nextDpp.title} · ${nextDpp.estMinutes} min`,
      done: Boolean(state.dppProgress[nextDpp.id]),
      cta: 'Solve DPP',
      action: () => onSelectTab('dpps'),
      icon: <FileText className="w-4 h-4" />,
      tone: 'success' as const,
    },
    {
      step: '03',
      title: 'Clear Mistake Vault',
      subtitle:
        pendingMistakeCount > 0
          ? `${pendingMistakeCount} due item${pendingMistakeCount > 1 ? 's' : ''} ready for spaced retry`
          : 'Vault is clear! Attempt a mock test to stress-test recall.',
      done: totalMistakes > 0 && pendingMistakeCount === 0,
      cta: pendingMistakeCount > 0 ? 'Retry Now' : 'Open Tests',
      action: () => onSelectTab(pendingMistakeCount > 0 ? 'revision' : 'tests'),
      icon: <RefreshCcw className="w-4 h-4" />,
      tone: 'gold' as const,
    },
  ];

  const studyGroups: {
    group: string;
    desc: string;
    items: { id: VaultTab; label: string; hint: string; icon: React.ReactNode; chip: string }[];
  }[] = [
    {
      group: 'Learn',
      desc: 'Visual classes & sheets',
      items: [
        { id: 'lectures', label: 'Classes', hint: `${completedLectures}/${LECTURES.length}`, icon: <PlaySquare className="w-4 h-4 text-indigo-400" />, chip: 'bg-indigo-500/12' },
        { id: 'library', label: 'Formula PDFs', hint: '10 sheets', icon: <BookOpen className="w-4 h-4 text-gold" />, chip: 'bg-[var(--gold-soft)]' },
        { id: 'planner', label: 'Planner', hint: 'Roadmap', icon: <Calendar className="w-4 h-4 text-sky-400" />, chip: 'bg-sky-500/12' },
      ],
    },
    {
      group: 'Practice',
      desc: 'Timed drills & mocks',
      items: [
        { id: 'dpps', label: 'DPPs', hint: `${completedDpps}/${DPPS.length}`, icon: <FileText className="w-4 h-4 text-success" />, chip: 'bg-[var(--success-soft)]' },
        { id: 'tests', label: 'Tests & CBT', hint: `${TEST_PAPERS.length} papers`, icon: <Target className="w-4 h-4 text-rose-400" />, chip: 'bg-rose-500/12' },
      ],
    },
    {
      group: 'Revise',
      desc: 'Long-term memory',
      items: [
        { id: 'revision', label: 'Mistake Vault', hint: `${pendingMistakeCount} due`, icon: <RefreshCcw className="w-4 h-4 text-cyan-400" />, chip: 'bg-cyan-500/12' },
        { id: 'flashcards', label: 'Flash Cards', hint: `${masteredCards}/${FLASH_CARDS.length}`, icon: <Layers className="w-4 h-4 text-amber-400" />, chip: 'bg-amber-500/12' },
        { id: 'mindmaps', label: 'Mind Maps', hint: 'Visual map', icon: <GitFork className="w-4 h-4 text-violet-400" />, chip: 'bg-violet-500/12' },
      ],
    },
    {
      group: 'Tools',
      desc: 'Focus & support',
      items: [
        { id: 'focus', label: 'Focus Lounge', hint: 'Pomodoro', icon: <Timer className="w-4 h-4 text-emerald-400" />, chip: 'bg-emerald-500/12' },
        { id: 'copilot', label: 'Math Copilot', hint: 'Offline', icon: <Sparkles className="w-4 h-4 text-gold" />, chip: 'bg-[var(--gold-soft)]' },
        { id: 'leaderboard', label: 'Consistency', hint: 'Effort & XP', icon: <Trophy className="w-4 h-4 text-purple-400" />, chip: 'bg-purple-500/12' },
        { id: 'profile', label: 'Profile', hint: 'Backup', icon: <User className="w-4 h-4 text-text-muted" />, chip: 'bg-surface-raised' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Calm Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">Calm Study Desk</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text mt-0.5">
            Ready to study, {firstName}?
          </h1>
        </div>
        <Button size="sm" variant="gold" onClick={() => onLaunchCbt(liveCbt.id)}>
          <Target className="w-3.5 h-3.5" /> Live CBT Mock
        </Button>
      </div>

      {/* Today's 3-Step Plan Hero Card */}
      <section className="rounded-3xl border border-border bg-surface p-4 sm:p-6 shadow-[var(--card-shadow)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-text">Today’s 3-Step Plan</h2>
            <p className="text-xs text-text-muted">One calm sequence — finish these 3 before anything else.</p>
          </div>
          <Badge tone="success">
            {planSteps.filter((s) => s.done).length}/3 Done Today
          </Badge>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {planSteps.map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => {
                playClick();
                s.action();
              }}
              className={cn(
                'text-left rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer hover:border-border-input',
                s.done ? 'border-success/35 bg-[var(--success-soft)]/45' : 'border-border bg-bg/55'
              )}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold">
                    {s.icon} Step {s.step}
                  </span>
                  {s.done && <CheckCircle2 className="w-4 h-4 text-success shrink-0" />}
                </div>
                <div className="text-sm font-extrabold text-text">{s.title}</div>
                <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">{s.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-hover">
                {s.cta} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Low-Anxiety Personal Progress Strip */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-gold shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Personal Streak</div>
            <div className="text-xl font-extrabold text-text">
              {state.streakDays} {state.streakDays === 1 ? 'Day' : 'Days'}
            </div>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--success-soft)] text-success shrink-0">
            <RefreshCcw className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-text-muted">
              <span>Vault Recovery</span>
              <span className="text-success">{recoveryPct}%</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-surface-raised overflow-hidden">
              <div className="h-full bg-success transition-all" style={{ width: `${recoveryPct}%` }} />
            </div>
            <div className="mt-1 text-[10px] text-text-muted">
              {totalMistakes === 0 ? 'No errors yet — ready to test' : `${resolvedMistakes}/${totalMistakes} resolved`}
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-text-muted">Chapter Mastery</div>
          {chapterMastery.map((cm) => (
            <div key={cm.label} className="space-y-0.5">
              <div className="flex justify-between text-[11px] font-semibold">
                <span className="text-text truncate">{cm.label}</span>
                <span className="text-text-muted">{cm.pct}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-raised overflow-hidden">
                <div className="h-full bg-accent transition-all" style={{ width: `${cm.pct}%` }} />
              </div>
            </div>
          ))}
        </Card>
      </section>

      {/* Grouped Calm Module Directory */}
      <section className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          {studyGroups.map((g) => (
            <Card key={g.group} className="p-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-text">{g.group}</h2>
                <span className="text-[11px] text-text-muted">{g.desc}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {g.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      onSelectTab(item.id);
                    }}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-bg/50 px-3 py-2.5 text-left hover:border-border-input transition-all cursor-pointer"
                  >
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${item.chip}`}>
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-text">{item.label}</span>
                      <span className="block truncate text-[10px] text-text-muted">{item.hint}</span>
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};
