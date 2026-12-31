import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Flame,
  FileText,
  Target,
  PlaySquare,
  BarChart3,
  CheckCircle2,
  LogOut,
  User,
  Download,
  Upload,
  ShieldCheck,
} from 'lucide-react';
import { ThemeId, VaultTab } from '../../types';
import { useApp } from '../../store';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { ReportCardModal } from '../../components/layout/ReportCardModal';
import { createBackupPayload, parseBackupPayload } from '../../services/storage';
import { cn } from '../../utils/cn';

const THEMES: { id: ThemeId; name: string; swatch: string }[] = [
  { id: 'obsidian', name: 'Obsidian', swatch: 'bg-[#4f46e5]' },
  { id: 'nebula', name: 'Nebula', swatch: 'bg-[#9333ea]' },
  { id: 'cyber', name: 'Cyber', swatch: 'bg-[#0e7490]' },
  { id: 'daylight', name: 'Daylight', swatch: 'bg-amber-500' },
];

export const ProfileView: React.FC<{ onSelectTab: (tab: VaultTab) => void }> = ({ onSelectTab }) => {
  const { state, currentUser, setTheme, replaceAllState, logout, playClick, pushToast } = useApp();
  const navigate = useNavigate();
  const [reportOpen, setReportOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const dppsCompleted = Object.keys(state.dppProgress).length;
  const testsAttempted = Object.values(state.attempts).filter((a) => a.submittedAt).length;
  const lecturesDone = Object.values(state.lectureProgress).filter((l) => l.completed).length;

  const isFree = (currentUser?.tier || 'free') === 'free';

  const handleExportBackup = () => {
    try {
      const payload = createBackupPayload(state);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const safeId = (currentUser?.id || 'student').replace(/[^a-zA-Z0-9_-]/g, '');
      const a = document.createElement('a');
      a.href = url;
      a.download = `OXYVERSE-backup-${safeId}-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      playClick('success');
      pushToast('Progress backup (.json) downloaded safely.', 'success');
    } catch {
      pushToast('Could not generate backup file on this device.', 'danger');
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      pushToast('Backup file exceeds 5 MB limit.', 'danger');
      return;
    }
    try {
      const text = await file.text();
      const result = parseBackupPayload(text);
      if (!result.ok || !result.data) {
        playClick('warn');
        pushToast(result.error || 'Backup validation failed.', 'danger');
        return;
      }
      replaceAllState(result.data);
      const restoredTests = Object.values(result.data.attempts).filter((a) => a.submittedAt).length;
      playClick('success');
      pushToast(
        `Backup restored! ${result.data.xp} XP, ${restoredTests} test(s), ${result.data.mistakes.length} mistake item(s).`,
        'success'
      );
    } catch {
      pushToast('Failed to read backup file.', 'danger');
    }
  };

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className={cn('space-y-5', reportOpen && 'no-print')}>
      {/* Hero Banner Card */}
      <Card className="p-0 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-[#4f46e5] via-purple-600 to-gold/60" />
        <div className="px-5 pb-6 -mt-10 flex flex-col items-center text-center">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-surface bg-accent text-on-accent text-3xl font-extrabold shadow-lg">
              {(currentUser?.name || 'S')[0].toUpperCase()}
            </div>
            <span className="absolute bottom-1 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-success text-[#052216] border-2 border-surface">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-text">{currentUser?.name || 'Demo Scholar'}</h1>
            {/* Fixed bug from original portal: free cohorts clearly display "Free Access" */}
            <Badge tone={isFree ? 'success' : 'gold'}>
              {isFree ? 'Free Access' : 'Mentorship Active'}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-text-muted">
            Roll No: <strong className="text-text font-mono">{currentUser?.id || 'OXY1001'}</strong> · Batch:{' '}
            <strong className="text-text">{currentUser?.batchName || 'MADHYAMIK 2027 FREE'}</strong>
          </p>

          <div className="mt-5 grid w-full grid-cols-2 gap-3 text-left">
            {[
              { icon: <Flame className="w-5 h-5 text-amber-400" />, val: `${state.streakDays} ${state.streakDays === 1 ? 'Day' : 'Days'}`, label: 'Daily Study Streak' },
              { icon: <FileText className="w-5 h-5 text-success" />, val: `${dppsCompleted} Sets`, label: 'DPPs Completed' },
              { icon: <Target className="w-5 h-5 text-accent-hover" />, val: `${testsAttempted} Tests`, label: 'Tests Attempted' },
              { icon: <PlaySquare className="w-5 h-5 text-cyan-400" />, val: `${lecturesDone} Classes`, label: 'Classroom Lectures' },
            ].map((k) => (
              <div key={k.label} className="flex items-center gap-3 rounded-2xl border border-border bg-bg/60 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-raised shrink-0">
                  {k.icon}
                </div>
                <div>
                  <div className="text-base font-extrabold text-text">{k.val}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted">{k.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Student Profile Info */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-text">
            <User className="w-4 h-4 text-accent-hover" /> Student Profile
          </h2>
          <Badge tone="muted">Verified</Badge>
        </div>
        <div className="divide-y divide-border text-sm">
          {[
            ['Student Name', currentUser?.name || 'Demo Scholar'],
            ['Roll Number / ID', currentUser?.id || 'OXY1001'],
            ['Enrolled Batch', currentUser?.batchName || 'MADHYAMIK 2027 FREE'],
            ['Access Status', isFree ? 'Free Access (Active)' : 'Mentorship Active'],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2.5 gap-3">
              <span className="text-text-muted">{k}</span>
              <span className={cn('font-bold text-right', k === 'Access Status' ? 'text-success' : 'text-text')}>
                {v}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Report Card & Themes */}
      <Card className="space-y-5">
        <h2 className="flex items-center gap-2 text-sm font-bold text-text">
          <BarChart3 className="w-4 h-4 text-gold" /> Report &amp; Actions
        </h2>

        <Button variant="secondary" size="lg" className="w-full" onClick={() => setReportOpen(true)}>
          <BarChart3 className="w-4 h-4 text-gold" /> View / Print Digital Report Card
        </Button>

        {/* Zero-Data-Loss Student Backup */}
        <div className="rounded-2xl border border-border bg-bg/50 p-4 space-y-3 reading-card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-text">
                <ShieldCheck className="w-4 h-4 text-success" /> Progress Backup &amp; Restore
              </div>
              <p className="text-[11px] text-text-muted mt-0.5">
                Export your XP, streak, test attempts, flashcards, and Mistake Vault as a validated <code className="font-mono">.json</code> file before switching phones or clearing cache.
              </p>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportBackup} className="w-full">
              <Download className="w-4 h-4 text-gold" /> Export Backup (.json)
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
            >
              <Upload className="w-4 h-4 text-accent-hover" /> Restore from Backup
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              aria-label="Restore progress from JSON backup"
              className="hidden"
              onChange={handleRestoreFile}
            />
          </div>
        </div>

        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-2">
            Portal Theme
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {THEMES.map((t) => {
              const active = state.settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setTheme(t.id);
                    pushToast(`Theme switched to ${t.name}`, 'info');
                  }}
                  className={cn(
                    'flex items-center justify-center gap-2 rounded-xl border py-2.5 px-3 text-xs font-bold cursor-pointer transition-all',
                    active
                      ? 'border-gold bg-[var(--gold-soft)] text-gold'
                      : 'border-border bg-bg/60 text-text hover:border-border-input'
                  )}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${t.swatch}`} />
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        <Button
          variant="danger"
          size="md"
          className="w-full"
          onClick={() => {
            playClick();
            logout();
            navigate('/');
          }}
        >
          <LogOut className="w-4 h-4" /> Sign Out from Portal
        </Button>
      </Card>
      </div>

      <ReportCardModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onOpenRevision={(tab) => onSelectTab(tab)}
      />
    </div>
  );
};
