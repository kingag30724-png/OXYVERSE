import React, { useMemo, useState } from 'react';
import {
  Trophy,
  Flame,
  Award,
  Sparkles,
  Target,
  Layers,
  Timer,
  RefreshCcw,
  HeartHandshake,
  CheckCircle2,
  CalendarDays,
} from 'lucide-react';
import { ACHIEVEMENT_BADGES, PEER_LEADERBOARD } from '../../data/seed';
import { useApp } from '../../store';
import { getLevelInfo } from '../../utils/format';
import { Badge, Button, Card, SegmentedTabs } from '../../components/ui/Primitives';
import { cn } from '../../utils/cn';

const ICON_MAP: Record<string, React.ReactNode> = {
  sparkles: <Sparkles className="w-4 h-4 text-gold" />,
  target: <Target className="w-4 h-4 text-accent-hover" />,
  layers: <Layers className="w-4 h-4 text-cyan-400" />,
  timer: <Timer className="w-4 h-4 text-success" />,
  refresh: <RefreshCcw className="w-4 h-4 text-rose-400" />,
  flame: <Flame className="w-4 h-4 text-amber-400" />,
};

export const LeaderboardView: React.FC = () => {
  const { state, currentUser, playClick } = useApp();
  const [tab, setTab] = useState<'consistency' | 'arena'>('consistency');
  const lvl = getLevelInfo(state.xp);

  const submittedAttempts = Object.values(state.attempts).filter((a) => a.submittedAt);
  const myAccuracy = submittedAttempts.length
    ? Math.round(submittedAttempts.reduce((s, a) => s + (a.accuracyPct || 0), 0) / submittedAttempts.length)
    : 0;

  const masteredCards = Object.values(state.flashcardProgress).filter((f) => f.mastered).length;
  const focusMinutes = state.focusSessions.reduce((s, f) => s + f.durationMin, 0);
  const resolvedMistakes = state.mistakes.filter((m) => m.resolved).length;
  const recoveryRate = state.mistakes.length
    ? Math.round((resolvedMistakes / state.mistakes.length) * 100)
    : 100;

  const weeklyEffort = useMemo(() => {
    const days: { key: string; label: string; actions: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ key, label, actions: 0 });
    }
    const map = new Map(days.map((d) => [d.key, d]));
    const bump = (isoOrMs: string | number | undefined) => {
      if (!isoOrMs) return;
      const key = new Date(isoOrMs).toISOString().slice(0, 10);
      const entry = map.get(key);
      if (entry) entry.actions += 1;
    };
    submittedAttempts.forEach((a) => bump(a.submittedAt));
    Object.values(state.dppProgress).forEach((d) => bump(d.completedAt));
    state.focusSessions.forEach((f) => bump(f.completedAt));
    Object.values(state.flashcardProgress).forEach((f) => bump(f.updatedAt));
    if (state.lastActiveDate) {
      const entry = map.get(state.lastActiveDate);
      if (entry && entry.actions === 0) entry.actions = 1;
    }
    return days;
  }, [submittedAttempts, state.dppProgress, state.focusSessions, state.flashcardProgress, state.lastActiveDate]);

  const maxDailyActions = Math.max(2, ...weeklyEffort.map((d) => d.actions));
  const activeDaysThisWeek = weeklyEffort.filter((d) => d.actions > 0).length;

  const rankings = useMemo(() => {
    const me = {
      id: 'me',
      name: `${currentUser?.name || 'You'} (You)`,
      batch: currentUser?.batchName || 'MADHYAMIK 2027 FREE',
      xp: state.xp,
      streak: state.streakDays,
      accuracy: myAccuracy,
      isMe: true,
    };
    return [...PEER_LEADERBOARD.map((p) => ({ ...p, isMe: false })), me].sort((a, b) => b.xp - a.xp);
  }, [currentUser, state.xp, state.streakDays, myAccuracy]);

  const unlocked = new Set<string>(['b-welcome']);
  if (submittedAttempts.length >= 1) unlocked.add('b-cbt');
  if (Object.values(state.flashcardProgress).filter((f) => f.mastered).length >= 3) unlocked.add('b-cards');
  if (state.focusSessions.length >= 1) unlocked.add('b-focus');
  if (state.mistakes.some((m) => m.resolved)) unlocked.add('b-fix');
  if (state.streakDays >= 3) unlocked.add('b-streak');

  const podium = rankings.slice(0, 3);
  const myRank = rankings.findIndex((r) => r.isMe) + 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge tone={tab === 'consistency' ? 'success' : 'gold'}>
            {tab === 'consistency' ? 'CALM PROGRESS' : 'OPT-IN ARENA'}
          </Badge>
          <h1 className="text-2xl font-extrabold text-text mt-1.5">
            {tab === 'consistency' ? 'Weekly Consistency & Effort' : 'Leaderboard & XP Arena'}
          </h1>
          <p className="text-sm text-text-muted">
            {tab === 'consistency'
              ? 'Compete with yesterday’s self. Every small step counts — no rank pressure.'
              : 'Optional peer standings powered locally by your real XP, streaks, tests, and focus sprints.'}
          </p>
        </div>
        <SegmentedTabs
          tabs={[
            { id: 'consistency', label: 'Consistency', icon: <CalendarDays className="w-4 h-4" /> },
            { id: 'arena', label: 'XP Arena', icon: <Trophy className="w-4 h-4" /> },
          ]}
          value={tab}
          onChange={(next) => {
            playClick();
            setTab(next);
          }}
        />
      </div>

      {/* Level Progress Card */}
      <Card className="space-y-2.5 reading-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gold">Level {lvl.level}</span>
            <h2 className="text-lg font-extrabold text-text">{lvl.title}</h2>
          </div>
          <span className="text-xs font-semibold text-text-muted">
            {lvl.currentLevelXp} / {lvl.nextLevelXp} XP to next tier
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-surface-raised overflow-hidden">
          <div className="h-full bg-gradient-to-r from-accent to-gold transition-all" style={{ width: `${lvl.progressPct}%` }} />
        </div>
      </Card>

      {tab === 'consistency' ? (
        <>
          {/* Encouraging Zero-Anxiety Banner */}
          <Card className="border-success/35 bg-[var(--success-soft)]/50 flex flex-wrap items-center justify-between gap-4 reading-card">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-success shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-sm sm:text-base font-extrabold text-text">
                  {activeDaysThisWeek >= 4
                    ? `Strong rhythm — ${activeDaysThisWeek}/7 active days this week!`
                    : 'Start calm, stay consistent — Day 1 effort matters most.'}
                </h2>
                <p className="text-xs text-text-muted">
                  Top rankers aren’t faster on Day 1 — they return daily, fix one mistake at a time, and build trust in their own steps.
                </p>
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setTab('arena')}>
              View Optional XP Arena →
            </Button>
          </Card>

          {/* Effort KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: <Flame className="w-5 h-5 text-amber-400" />, label: 'Study Streak', value: `${state.streakDays}d`, note: `${activeDaysThisWeek}/7 days active` },
              { icon: <Timer className="w-5 h-5 text-success" />, label: 'Focus Time', value: `${focusMinutes}m`, note: `${state.focusSessions.length} sprint(s)` },
              { icon: <CheckCircle2 className="w-5 h-5 text-accent-hover" />, label: 'Practice Effort', value: `${Object.keys(state.dppProgress).length + masteredCards}`, note: `${Object.keys(state.dppProgress).length} DPPs · ${masteredCards} cards` },
              { icon: <RefreshCcw className="w-5 h-5 text-gold" />, label: 'Vault Recovery', value: `${recoveryRate}%`, note: `${resolvedMistakes}/${state.mistakes.length || 0} cleared` },
            ].map((stat) => (
              <Card key={stat.label} className="space-y-1.5 p-4 reading-card">
                <div className="flex items-center gap-2">
                  {stat.icon}
                  <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">{stat.label}</span>
                </div>
                <div className="text-2xl font-extrabold text-text">{stat.value}</div>
                <div className="text-[11px] text-text-muted">{stat.note}</div>
              </Card>
            ))}
          </div>

          {/* 7-Day Activity Rhythm */}
          <Card className="space-y-4 reading-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-text flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-gold" /> Last 7 Days Study Rhythm
              </h2>
              <span className="text-[11px] text-text-muted">Recorded locally from tests, DPPs, cards &amp; focus sprints</span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
              {weeklyEffort.map((day) => {
                const heightPct = day.actions > 0 ? Math.max(18, Math.round((day.actions / maxDailyActions) * 100)) : 8;
                return (
                  <div key={day.key} className="flex flex-col items-center justify-end gap-1.5 h-full">
                    <span className="text-[10px] font-bold text-text-muted">{day.actions}</span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end rounded-xl bg-surface-raised/70 p-0.5">
                      <div
                        className={cn(
                          'w-full rounded-lg transition-all',
                          day.actions > 0 ? 'bg-gradient-to-t from-accent to-gold' : 'bg-border/60'
                        )}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-text-muted">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-[var(--gold-soft)] px-4 py-3">
            <span className="text-xs font-semibold text-text">
              Comparing against demo cohort peers — toggle back to <strong>Consistency</strong> anytime.
            </span>
            <div className="text-right shrink-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-gold">Your Rank</div>
              <div className="text-lg font-extrabold text-text">#{myRank} · {state.xp} XP</div>
            </div>
          </div>

          {/* Top 3 Podium */}
          <div className="grid gap-3 sm:grid-cols-3">
            {podium.map((p, idx) => (
              <Card
                key={p.id}
                className={cn(
                  'text-center space-y-2',
                  idx === 0 && 'border-gold/60 bg-[var(--gold-soft)]/30',
                  p.isMe && 'ring-2 ring-accent'
                )}
              >
                <div className="text-2xl">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}</div>
                <div className="text-sm font-extrabold text-text truncate">{p.name}</div>
                <div className="text-lg font-extrabold text-gold">{p.xp} XP</div>
                <div className="flex justify-center gap-3 text-[11px] text-text-muted">
                  <span>🔥 {p.streak}d</span>
                  <span>🎯 {p.accuracy}%</span>
                </div>
              </Card>
            ))}
          </div>

          {/* Full Table */}
          <Card className="p-0 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-5 py-3 text-sm font-bold text-text">
              <Trophy className="w-4 h-4 text-gold" /> Batch Standings
            </div>
            <div className="divide-y divide-border">
              {rankings.map((r, idx) => (
                <div
                  key={r.id}
                  className={cn(
                    'flex items-center justify-between gap-3 px-5 py-3 text-sm',
                    r.isMe && 'bg-[var(--accent-soft)]'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 font-mono text-xs font-bold text-text-muted">#{idx + 1}</span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-text">{r.name}</div>
                      <div className="text-[11px] text-text-muted">{r.batch}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 shrink-0 text-xs font-semibold">
                    <span className="hidden sm:inline text-text-muted">🔥 {r.streak}d</span>
                    <span className="hidden sm:inline text-text-muted">{r.accuracy}%</span>
                    <span className="text-gold font-extrabold">{r.xp} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      {/* Achievement Badges */}
      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-text">
          <Award className="w-5 h-5 text-gold" /> Tier &amp; Achievement Badges
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENT_BADGES.map((b) => {
            const earned = unlocked.has(b.id);
            return (
              <div
                key={b.id}
                className={cn(
                  'rounded-2xl border p-4 flex items-center gap-3',
                  earned ? 'border-gold/40 bg-surface' : 'border-border bg-surface/50 opacity-55'
                )}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-raised shrink-0">
                  {ICON_MAP[b.icon]}
                </div>
                <div>
                  <div className="text-sm font-bold text-text">{b.label}</div>
                  <div className="text-xs text-text-muted">{b.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
