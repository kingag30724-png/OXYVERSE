import React, { useRef } from 'react';
import {
  LayoutGrid,
  RefreshCcw,
  Layers,
  GitFork,
  Timer,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Calendar,
  PlayCircle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { DPPS, LECTURES, TEST_PAPERS } from '../../data/seed';
import { Badge, Button } from '../../components/ui/Primitives';

export const CockpitView: React.FC<{
  onSelectTab: (tab: VaultTab) => void;
  onLaunchCbt: (testId: string) => void;
}> = ({ onSelectTab, onLaunchCbt }) => {
  const { state, currentUser, pendingMistakeCount, playClick } = useApp();
  const eventsRef = useRef<HTMLDivElement>(null);
  const learnRef = useRef<HTMLDivElement>(null);

  const firstName = (currentUser?.name || 'Scholar').split(' ')[0];
  const liveCbt = TEST_PAPERS.find((t) => t.mode === 'cbt')!;
  const completedLectures = Object.values(state.lectureProgress).filter((l) => l.completed).length;
  const completedDpps = Object.keys(state.dppProgress).length;

  const tiles: { id: VaultTab; label: string; icon: React.ReactNode; bg: string }[] = [
    { id: 'cockpit', label: 'Dashboard', icon: <LayoutGrid className="w-5 h-5 text-white" />, bg: 'bg-indigo-500 shadow-indigo-500/30' },
    { id: 'revision', label: 'Revision', icon: <RefreshCcw className="w-5 h-5 text-white" />, bg: 'bg-sky-500 shadow-sky-500/30' },
    { id: 'flashcards', label: 'Flash Cards', icon: <Layers className="w-5 h-5 text-white" />, bg: 'bg-amber-500 shadow-amber-500/30' },
    { id: 'mindmaps', label: 'Mind Maps', icon: <GitFork className="w-5 h-5 text-white" />, bg: 'bg-violet-500 shadow-violet-500/30' },
    { id: 'focus', label: 'Focus', icon: <Timer className="w-5 h-5 text-white" />, bg: 'bg-emerald-500 shadow-emerald-500/30' },
    { id: 'leaderboard', label: 'Rank', icon: <Trophy className="w-5 h-5 text-white" />, bg: 'bg-purple-500 shadow-purple-500/30' },
  ];

  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>, dir: number) => {
    ref.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text">
          Welcome,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a5b4fc] to-purple-400">
            {firstName}!
          </span>
        </h1>
        <Button size="sm" variant="secondary" onClick={() => onSelectTab('copilot')}>
          <Sparkles className="w-3.5 h-3.5 text-gold" /> Math Copilot AI
        </Button>
      </div>

      {/* 6 Quick Action Tiles */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              playClick();
              onSelectTab(t.id);
            }}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-surface py-4 px-2 hover:border-border-input hover:-translate-y-0.5 transition-all cursor-pointer shadow-[var(--card-shadow)]"
          >
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl shadow-lg ${t.bg}`}>
              {t.icon}
            </div>
            <span className="text-xs font-semibold text-text">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Upcoming Events Carousel */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-text">
            <Calendar className="w-5 h-5 text-sky-400" /> Upcoming Events
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-label="Previous event"
              onClick={() => scrollRow(eventsRef, -1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next event"
              onClick={() => scrollRow(eventsRef, 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={eventsRef} className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
          {/* Card 1: Live Mock Test */}
          <div className="min-w-[300px] sm:min-w-[360px] flex-1 snap-start rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-4 border-t-2 border-t-rose-500">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Badge tone="danger">LIVE MOCK TEST</Badge>
                <span className="text-xs text-text-muted font-medium">{liveCbt.durationMin} Mins</span>
              </div>
              <h3 className="text-base font-extrabold text-text leading-snug">{liveCbt.title}</h3>
              <p className="text-xs text-text-muted">
                Open now inside your batch • Instant analytics &amp; bilingual solutions after submit.
              </p>
            </div>
            <Button variant="gold" className="w-full" onClick={() => onLaunchCbt(liveCbt.id)}>
              Attempt Mock Paper <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Card 2: Doubt & Mistake Clinic */}
          <div className="min-w-[300px] sm:min-w-[360px] flex-1 snap-start rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-4 border-t-2 border-t-indigo-500">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Badge tone="accent">DOUBT CLINIC</Badge>
                <span className="text-xs text-text-muted font-medium">
                  {pendingMistakeCount} Pending
                </span>
              </div>
              <h3 className="text-base font-extrabold text-text">AI Mistake Notebook</h3>
              <p className="text-xs text-text-muted">
                Review tricky DPP questions, error logs &amp; clear your 3-round spaced revision backlog.
              </p>
            </div>
            <Button variant="secondary" className="w-full" onClick={() => onSelectTab('revision')}>
              Open Mistake Notebook
            </Button>
          </div>

          {/* Card 3: Formula Drill */}
          <div className="min-w-[300px] sm:min-w-[360px] flex-1 snap-start rounded-2xl border border-border bg-surface p-5 flex flex-col justify-between gap-4 border-t-2 border-t-gold">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Badge tone="gold">FORMULA DRILL • DECK</Badge>
                <Badge tone="success">Live</Badge>
              </div>
              <h3 className="text-base font-extrabold text-text">Interactive 3D Flash Cards</h3>
              <p className="text-xs text-text-muted">
                Leitner spaced repetition deck for speed, theorems, and bilingual chapter recall.
              </p>
            </div>
            <Button variant="secondary" className="w-full" onClick={() => onSelectTab('flashcards')}>
              Open Formula Deck
            </Button>
          </div>
        </div>
      </section>

      {/* Continue Learning Carousel */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-text">
            <PlayCircle className="w-5 h-5 text-accent-hover" /> Continue Learning
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-label="Previous card"
              onClick={() => scrollRow(learnRef, -1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next card"
              onClick={() => scrollRow(learnRef, 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={learnRef} className="grid gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onSelectTab('lectures')}
            className="text-left rounded-2xl border border-border bg-surface p-5 space-y-3 hover:border-border-input cursor-pointer border-t-2 border-t-indigo-500"
          >
            <div className="flex items-center justify-between">
              <Badge tone="accent">LECTURE</Badge>
              <span className="text-xs text-text-muted">Classroom</span>
            </div>
            <h3 className="text-sm font-bold text-text">{LECTURES[0].title}</h3>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-text-muted">
                <span>{completedLectures}/{LECTURES.length} Completed</span>
                <span>{Math.round((completedLectures / LECTURES.length) * 100)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-raised overflow-hidden">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${Math.round((completedLectures / LECTURES.length) * 100)}%` }}
                />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('dpps')}
            className="text-left rounded-2xl border border-border bg-surface p-5 space-y-3 hover:border-border-input cursor-pointer border-t-2 border-t-success"
          >
            <div className="flex items-center justify-between">
              <Badge tone="success">DPP</Badge>
              <span className="text-xs text-text-muted">Problem Set</span>
            </div>
            <h3 className="text-sm font-bold text-text">{DPPS[0].title}</h3>
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-text-muted">
                <span>{completedDpps}/{DPPS.length} Solved</span>
                <span>{Math.round((completedDpps / DPPS.length) * 100)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-raised overflow-hidden">
                <div
                  className="h-full bg-success transition-all"
                  style={{ width: `${Math.round((completedDpps / DPPS.length) * 100)}%` }}
                />
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onLaunchCbt(liveCbt.id)}
            className="text-left rounded-2xl border border-border bg-surface p-5 space-y-3 hover:border-border-input cursor-pointer border-t-2 border-t-gold"
          >
            <div className="flex items-center justify-between">
              <Badge tone="gold">NTA CBT</Badge>
              <Badge tone="success">Live</Badge>
            </div>
            <h3 className="text-sm font-bold text-text">{liveCbt.title}</h3>
            <div className="flex items-center justify-between text-xs text-text-muted pt-1">
              <span>Format: Timed Mock</span>
              <span className="font-bold text-gold">Launch Exam →</span>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
