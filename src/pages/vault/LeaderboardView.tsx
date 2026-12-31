import React, { useMemo } from 'react';
import { Trophy, Flame, Award, Sparkles, Target, Layers, Timer, RefreshCcw } from 'lucide-react';
import { ACHIEVEMENT_BADGES, PEER_LEADERBOARD } from '../../data/seed';
import { useApp } from '../../store';
import { getLevelInfo } from '../../utils/format';
import { Badge, Card } from '../../components/ui/Primitives';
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
  const { state, currentUser } = useApp();
  const lvl = getLevelInfo(state.xp);

  const submittedAttempts = Object.values(state.attempts).filter((a) => a.submittedAt);
  const myAccuracy = submittedAttempts.length
    ? Math.round(submittedAttempts.reduce((s, a) => s + (a.accuracyPct || 0), 0) / submittedAttempts.length)
    : 0;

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
          <Badge tone="success">LIVE ARENA</Badge>
          <h1 className="text-2xl font-extrabold text-text mt-1.5">Leaderboard &amp; XP Arena</h1>
          <p className="text-sm text-text-muted">
            Demo batch standings powered locally by your real XP, streaks, tests, and focus sprints.
          </p>
        </div>
        <div className="rounded-xl border border-gold/40 bg-[var(--gold-soft)] px-4 py-2 text-right">
          <div className="text-[10px] font-bold uppercase tracking-wider text-gold">Your Rank</div>
          <div className="text-xl font-extrabold text-text">#{myRank} · {state.xp} XP</div>
        </div>
      </div>

      {/* Level Progress Card */}
      <Card className="space-y-2.5">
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
