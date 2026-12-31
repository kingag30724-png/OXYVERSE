import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { VaultTab } from '../../types';
import { DPPS, FLASH_CARDS, FORMULA_SHEETS, LECTURES, TEST_PAPERS } from '../../data/seed';
import { useApp } from '../../store';

export interface SearchViewItem {
  id: VaultTab;
  icon: string;
  label: string;
  subtitle: string;
  badge: string;
}

export const VAULT_VIEWS: SearchViewItem[] = [
  { id: 'cockpit', icon: '⚡', label: 'Study Hub', subtitle: 'Dashboard, live pulse, and quick study metrics', badge: 'HOME' },
  { id: 'lectures', icon: '🎬', label: 'Video Classroom', subtitle: 'Curated visual lectures & synchronized notes', badge: 'CLASSES' },
  { id: 'dpps', icon: '✍️', label: 'DPP Practice Arena', subtitle: 'Daily problem sets with instant auto-grading', badge: 'DPP' },
  { id: 'tests', icon: '🎯', label: 'Tests & NTA CBT Hall', subtitle: 'Hybrid Board Mocks & full timed CBT exams', badge: 'CBT' },
  { id: 'planner', icon: '🗓️', label: 'Academic & Exam Planner', subtitle: 'Lecture roadmaps & test timetables', badge: 'PLANNER' },
  { id: 'revision', icon: '🔁', label: 'AI Mistake Vault & Doctor', subtitle: '3-round spaced recovery for weak problems', badge: 'PRACTICE' },
  { id: 'flashcards', icon: '📖', label: 'Formula Vault (3D)', subtitle: 'Bilingual Leitner flashcards & trap tips', badge: '3D' },
  { id: 'mindmaps', icon: '🧠', label: 'Mind Maps Canvas', subtitle: 'Interactive pan/zoom concept graph & deep dive', badge: 'CANVAS' },
  { id: 'focus', icon: '⏱️', label: 'Focus Study Lounge', subtitle: 'Pomodoro sprints & Web Audio soundscapes', badge: 'FOCUS' },
  { id: 'leaderboard', icon: '🏆', label: 'Leaderboard & XP', subtitle: 'Batch podium, streaks & tier badges', badge: 'RANKING' },
  { id: 'copilot', icon: '🤖', label: 'OxyVerse Math Copilot', subtitle: 'Hints, quadratic solver & LaTeX derivations', badge: 'AI' },
  { id: 'library', icon: '📚', label: 'Academic Resource Library', subtitle: 'Printable formula sheets & study routine', badge: 'LIBRARY' },
  { id: 'profile', icon: '👤', label: 'Profile & Report Card', subtitle: 'KPI stats, themes & performance diagnostics', badge: 'ACCOUNT' },
];

export const SpotlightSearch: React.FC<{
  open: boolean;
  onClose: () => void;
  onSelectTab: (tab: VaultTab) => void;
  onLaunchCbt: (testId: string) => void;
}> = ({ open, onClose, onSelectTab, onLaunchCbt }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { playClick } = useApp();

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const viewMatches = useMemo(
    () =>
      VAULT_VIEWS.filter(
        (v) =>
          !q ||
          v.label.toLowerCase().includes(q) ||
          v.subtitle.toLowerCase().includes(q) ||
          v.badge.toLowerCase().includes(q)
      ),
    [q]
  );

  const entityMatches = useMemo(() => {
    if (!q) return [];
    const results: { key: string; icon: string; title: string; meta: string; badge: string; action: () => void }[] = [];

    TEST_PAPERS.forEach((t) => {
      if (t.title.toLowerCase().includes(q) || t.unitLabel.toLowerCase().includes(q)) {
        results.push({
          key: `test-${t.id}`,
          icon: t.mode === 'cbt' ? '🎯' : '📝',
          title: t.title,
          meta: `${t.mode === 'cbt' ? 'Live CBT' : 'Board Mock'} · ${t.durationMin} mins`,
          badge: t.mode.toUpperCase(),
          action: () => (t.mode === 'cbt' ? onLaunchCbt(t.id) : onSelectTab('tests')),
        });
      }
    });
    LECTURES.forEach((l) => {
      if (l.title.toLowerCase().includes(q) || l.chapter.toLowerCase().includes(q)) {
        results.push({
          key: `lec-${l.id}`,
          icon: '🎬',
          title: l.title,
          meta: `${l.chapter} · ${l.durationMin} mins`,
          badge: 'LECTURE',
          action: () => onSelectTab('lectures'),
        });
      }
    });
    DPPS.forEach((d) => {
      if (d.title.toLowerCase().includes(q) || d.chapter.toLowerCase().includes(q)) {
        results.push({
          key: `dpp-${d.id}`,
          icon: '✍️',
          title: d.title,
          meta: `${d.chapter} · ${d.questions.length} Qs`,
          badge: 'DPP',
          action: () => onSelectTab('dpps'),
        });
      }
    });
    FORMULA_SHEETS.forEach((s) => {
      if (s.title.toLowerCase().includes(q) || s.summary.toLowerCase().includes(q)) {
        results.push({
          key: `sheet-${s.id}`,
          icon: '📄',
          title: s.title,
          meta: `${s.pages} Pages · ${s.sizeKb} KB`,
          badge: 'PDF',
          action: () => onSelectTab('library'),
        });
      }
    });
    FLASH_CARDS.forEach((c) => {
      if (
        c.titleEn.toLowerCase().includes(q) ||
        c.chapterEn.toLowerCase().includes(q) ||
        c.titleBn.toLowerCase().includes(q)
      ) {
        results.push({
          key: `fc-${c.id}`,
          icon: '🃏',
          title: c.titleEn,
          meta: c.chapterEn,
          badge: 'CARD',
          action: () => onSelectTab('flashcards'),
        });
      }
    });
    return results.slice(0, 12);
  }, [q, onLaunchCbt, onSelectTab]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-8 pt-12 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Global Portal Search"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="w-5 h-5 text-gold shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lectures, DPPs, CBT exams, formulas..."
            className="flex-1 bg-transparent text-sm sm:text-base text-text placeholder:text-text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg border border-border p-1 text-text-muted hover:text-text cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[68dvh] overflow-y-auto p-3 space-y-4">
          {entityMatches.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-2 pb-1.5 text-[11px] font-bold tracking-wider uppercase text-text-muted">
                <span>Matching Content</span>
                <span>{entityMatches.length} Results</span>
              </div>
              <div className="space-y-1">
                {entityMatches.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      playClick();
                      item.action();
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface-raised cursor-pointer"
                  >
                    <span className="text-lg shrink-0">{item.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-text">{item.title}</div>
                      <div className="truncate text-xs text-text-muted">{item.meta}</div>
                    </div>
                    <span className="rounded-md border border-border bg-bg px-2 py-0.5 text-[10px] font-bold text-text-muted">
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            {/* Fixed dynamic count (original hardcoded "9 APP VIEWS" while showing 11!) */}
            <div className="flex items-center justify-between px-2 pb-1.5 text-[11px] font-bold tracking-wider uppercase text-text-muted">
              <span>Quick Navigation</span>
              <span>{viewMatches.length} App Views</span>
            </div>
            {viewMatches.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-text-muted">
                No views matched “{query}”. Try “CBT”, “Algebra”, “Focus”, or “Formula”.
              </p>
            ) : (
              <div className="space-y-1">
                {viewMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playClick();
                      onSelectTab(item.id);
                      onClose();
                    }}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface-raised cursor-pointer"
                  >
                    <span className="text-lg shrink-0">{item.icon}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-text">{item.label}</div>
                      <div className="truncate text-xs text-text-muted">{item.subtitle}</div>
                    </div>
                    <span className="rounded-md border border-border bg-bg px-2 py-0.5 text-[10px] font-bold text-text-muted group-hover:border-accent/50 group-hover:text-text">
                      {item.badge}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border bg-bg/60 px-4 py-2 text-[11px] text-text-muted">
          <span className="inline-flex items-center gap-1">
            Tap any result to jump <ArrowRight className="w-3 h-3" />
          </span>
          <span className="font-semibold text-gold">OXYVERSE Engine</span>
        </div>
      </div>
    </div>
  );
};
