import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Headphones, Volume2, Flame, Clock } from 'lucide-react';
import { useApp } from '../../store';
import { ambientEngine, SoundscapeType } from '../../utils/audio';
import { formatCountdown } from '../../utils/format';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { cn } from '../../utils/cn';

const PRESETS = [
  { min: 25, label: '25m Deep Sprint' },
  { min: 50, label: '50m Marathon' },
  { min: 5, label: '5m Rest Break' },
];

const SOUNDS: { id: SoundscapeType; label: string; desc: string }[] = [
  { id: 'none', label: 'Silence', desc: 'Pure quiet focus' },
  { id: 'rain', label: 'Gentle Rain', desc: 'Warm pink-noise rainfall' },
  { id: 'alpha', label: 'Alpha 10 Hz', desc: 'Binaural focus waves' },
  { id: 'white', label: 'White Noise', desc: 'Consistent background mask' },
];

export const FocusLoungeView: React.FC = () => {
  const { state, logFocusSession, playClick, pushToast } = useApp();
  const [durationMin, setDurationMin] = useState(25);
  const [remainingMs, setRemainingMs] = useState(25 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [sound, setSound] = useState<SoundscapeType>('none');
  const [volume, setVolume] = useState(0.28);

  useEffect(() => {
    return () => {
      ambientEngine.stop();
    };
  }, []);

  useEffect(() => {
    if (!running || !endAt) return;
    const id = window.setInterval(() => {
      const rem = Math.max(0, endAt - Date.now());
      setRemainingMs(rem);
      if (rem === 0) {
        setRunning(false);
        setEndAt(null);
        ambientEngine.stop();
        playClick('chime');
        logFocusSession(durationMin, sound);
        pushToast(`Sprint finished! Logged ${durationMin}m & earned XP.`, 'success');
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [running, endAt, durationMin, sound, logFocusSession, playClick, pushToast]);

  const selectPreset = (min: number) => {
    playClick();
    setRunning(false);
    setEndAt(null);
    setDurationMin(min);
    setRemainingMs(min * 60 * 1000);
  };

  const toggleRun = () => {
    playClick();
    if (running) {
      setRunning(false);
      setEndAt(null);
      ambientEngine.stop();
    } else {
      const nextEnd = Date.now() + remainingMs;
      setEndAt(nextEnd);
      setRunning(true);
      if (sound !== 'none') ambientEngine.start(sound, volume);
    }
  };

  const changeSound = (type: SoundscapeType) => {
    playClick();
    setSound(type);
    if (running) ambientEngine.start(type, volume);
    else if (type === 'none') ambientEngine.stop();
  };

  const totalFocusMins = state.focusSessions.reduce((s, f) => s + f.durationMin, 0);
  const pct = Math.min(100, Math.round(((durationMin * 60 * 1000 - remainingMs) / (durationMin * 60 * 1000)) * 100));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge tone="success">LIVE • WEB AUDIO SYNTH</Badge>
          <h1 className="text-2xl font-extrabold text-text mt-1.5">Focus Study Lounge</h1>
          <p className="text-sm text-text-muted">
            Deep-work Pomodoro sprints paired with real-time synthesized ambient soundscapes.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-1 text-gold">
            <Clock className="w-4 h-4" /> {totalFocusMins}m Logged
          </span>
          <span className="inline-flex items-center gap-1 text-success">
            <Flame className="w-4 h-4" /> {state.focusSessions.length} Sprints
          </span>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7 flex flex-col items-center justify-center p-8 space-y-6">
          <div className="flex flex-wrap justify-center gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.min}
                type="button"
                onClick={() => selectPreset(p.min)}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer',
                  durationMin === p.min
                    ? 'border-gold bg-[var(--gold-soft)] text-gold'
                    : 'border-border bg-bg text-text-muted hover:text-text'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Circular Progress Ring */}
          <div className="relative flex h-56 w-56 items-center justify-center">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" stroke="var(--surface-raised)" strokeWidth="8" fill="none" />
              <circle
                cx="60"
                cy="60"
                r="52"
                stroke="#f5b83d"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - pct / 100)}`}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-4xl font-mono font-extrabold text-text">
                {formatCountdown(remainingMs)}
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mt-1">
                {running ? 'Deep Focus Active' : 'Ready'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="gold" size="lg" onClick={toggleRun}>
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              {running ? 'Pause Sprint' : 'Start Focus'}
            </Button>
            <Button variant="secondary" size="lg" onClick={() => selectPreset(durationMin)}>
              <RotateCcw className="w-4 h-4" /> Reset
            </Button>
          </div>
        </Card>

        <Card className="lg:col-span-5 space-y-5">
          <div className="flex items-center gap-2 text-sm font-bold text-text">
            <Headphones className="w-4 h-4 text-gold" /> Binaural Soundscapes
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {SOUNDS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => changeSound(s.id)}
                className={cn(
                  'rounded-xl border p-3 text-left transition-all cursor-pointer',
                  sound === s.id
                    ? 'border-accent bg-[var(--accent-soft)] text-text'
                    : 'border-border bg-bg/60 text-text-muted hover:text-text'
                )}
              >
                <div className="text-xs font-bold text-text">{s.label}</div>
                <div className="text-[11px] text-text-muted mt-0.5">{s.desc}</div>
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" /> Ambient Volume
              </span>
              <span className="font-mono">{Math.round(volume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.7}
              step={0.01}
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                ambientEngine.setVolume(v);
              }}
              className="w-full accent-indigo-500"
            />
          </div>

          <div className="pt-3 border-t border-border space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-text-muted">Recent Sprints</div>
            {state.focusSessions.length === 0 ? (
              <p className="text-xs text-text-muted">Complete your first sprint to earn XP &amp; unlock the Deep Worker badge.</p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {state.focusSessions.slice(0, 5).map((f) => (
                  <div key={f.id} className="flex items-center justify-between rounded-lg bg-bg/60 px-3 py-2 text-xs">
                    <span className="text-text font-medium">{f.durationMin}m · {f.soundscape}</span>
                    <span className="font-bold text-gold">+{f.xpEarned} XP</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
