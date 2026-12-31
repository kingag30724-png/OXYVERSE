import React, { Suspense, lazy, useMemo, useState } from 'react';
import { ClipboardList, Monitor, Filter, Eye, Play, Calendar, Clock } from 'lucide-react';
import { TEST_PAPERS } from '../../data/seed';
import { TestPaper } from '../../types';
import { useApp } from '../../store';
import { Badge, Button, Card, SegmentedTabs } from '../../components/ui/Primitives';
import { FullPageSkeleton } from '../../components/ui/Skeleton';
import { formatShortDate } from '../../utils/format';
import { OxyChemBadge } from '../../components/BrandLogo';

const BoardTestRunner = lazy(() =>
  import('../../components/exam/BoardTestRunner').then((m) => ({ default: m.BoardTestRunner }))
);
const PrintableSheetModal = lazy(() =>
  import('../../components/layout/PrintableSheetModal').then((m) => ({ default: m.PrintableSheetModal }))
);

export const TestsView: React.FC<{ onLaunchCbt: (testId: string) => void }> = ({ onLaunchCbt }) => {
  const { state, playClick } = useApp();
  const [subTab, setSubTab] = useState<'board' | 'cbt'>('board');
  const [unitFilter, setUnitFilter] = useState('__ALL__');
  const [activeBoard, setActiveBoard] = useState<TestPaper | null>(null);
  const [previewPaper, setPreviewPaper] = useState<TestPaper | null>(null);

  const boardPapers = useMemo(() => TEST_PAPERS.filter((t) => t.mode === 'board'), []);
  const cbtPapers = useMemo(() => TEST_PAPERS.filter((t) => t.mode === 'cbt'), []);

  const units = useMemo(() => {
    const counts: Record<string, number> = {};
    boardPapers.forEach((p) => {
      counts[p.unitLabel] = (counts[p.unitLabel] || 0) + 1;
    });
    return Object.entries(counts);
  }, [boardPapers]);

  const filteredBoard = boardPapers.filter((p) => unitFilter === '__ALL__' || p.unitLabel === unitFilter);

  const lastAttemptFor = (testId: string) =>
    Object.values(state.attempts)
      .filter((a) => a.testId === testId && a.submittedAt)
      .sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0))[0];

  return (
    <div className="space-y-6">
      <SegmentedTabs
        className="w-full"
        tabs={[
          { id: 'board', label: 'Board Tests', count: boardPapers.length, icon: <ClipboardList className="w-4 h-4" /> },
          { id: 'cbt', label: 'Live CBT', count: cbtPapers.length, icon: <Monitor className="w-4 h-4" /> },
        ]}
        value={subTab}
        onChange={(id) => {
          playClick();
          setSubTab(id);
        }}
      />

      {subTab === 'board' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface px-4 py-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-muted">
              <Filter className="w-3.5 h-3.5 text-gold" /> Unit / Chapter:
            </span>
            <select
              aria-label="Unit / Chapter"
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              className="flex-1 min-w-[200px] rounded-xl border border-border-input bg-bg px-3 py-2 text-xs sm:text-sm text-text"
            >
              <option value="__ALL__">All Units &amp; Chapters ({boardPapers.length})</option>
              {units.map(([label, count]) => (
                <option key={label} value={label}>
                  {label} ({count})
                </option>
              ))}
            </select>
            <Badge tone="accent">
              {filteredBoard.length} {filteredBoard.length === 1 ? 'Test' : 'Tests'}
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredBoard.map((paper) => {
              const last = lastAttemptFor(paper.id);
              const resumed = Boolean(state.activeTestTimers[paper.id]);
              return (
                <Card key={paper.id} className="flex flex-col justify-between gap-4 border-t-2 border-t-gold">
                  <div className="flex items-start gap-3">
                    {paper.unitLabel.toLowerCase().includes('physical') ? (
                      <OxyChemBadge size="md" />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-[var(--accent-soft)] text-accent-hover shrink-0">
                        <ClipboardList className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gold truncate">
                        {paper.unitLabel}
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-text leading-snug">
                        {paper.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {formatShortDate(paper.date)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {paper.durationMin}m · {paper.sections.length} Sec
                        </span>
                      </div>
                    </div>
                  </div>

                  {last && (
                    <div className="text-xs font-semibold text-success bg-[var(--success-soft)] border border-success/25 rounded-lg px-3 py-1.5">
                      Last attempt: {last.score}/{last.maxScore} ({last.accuracyPct}% accuracy)
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-dashed border-border">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        playClick();
                        setActiveBoard(paper);
                      }}
                    >
                      {resumed ? 'Resume Test →' : last ? 'Re-Attempt →' : 'Start Test →'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="View PDF"
                      onClick={() => {
                        playClick();
                        setPreviewPaper(paper);
                      }}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {cbtPapers.map((paper) => {
            const last = lastAttemptFor(paper.id);
            const inProgress = Boolean(state.activeTestTimers[paper.id]);
            return (
              <Card key={paper.id} className="flex flex-col justify-between gap-4 border-t-2 border-t-accent">
                <div className="flex items-start gap-3">
                  {paper.unitLabel.toLowerCase().includes('physical') ? (
                    <OxyChemBadge size="md" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent/30 bg-[var(--accent-soft)] text-accent-hover shrink-0">
                      <Monitor className="w-6 h-6" />
                    </div>
                  )}
                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-base font-extrabold text-text leading-snug">{paper.title}</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="accent">BOARD MOCK CBT</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                        <Clock className="w-3.5 h-3.5" /> {paper.durationMin} Mins
                      </span>
                    </div>
                    {paper.isLive && <Badge tone="success">LIVE EXAM</Badge>}
                  </div>
                </div>

                <p className="text-xs text-text-muted leading-relaxed">{paper.subtitle}</p>

                {last && (
                  <div className="text-xs font-semibold text-success bg-[var(--success-soft)] border border-success/25 rounded-lg px-3 py-1.5">
                    Last CBT Score: {last.score}/{last.maxScore} · Accuracy {last.accuracyPct}%
                  </div>
                )}

                <Button variant="primary" size="md" className="w-full" onClick={() => onLaunchCbt(paper.id)}>
                  <Play className="w-4 h-4 fill-current" />
                  {inProgress ? 'Resume CBT Exam →' : 'Start CBT Exam →'}
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      {activeBoard && (
        <Suspense fallback={<FullPageSkeleton label="Opening Board Test…" />}>
          <BoardTestRunner paper={activeBoard} onClose={() => setActiveBoard(null)} />
        </Suspense>
      )}
      {previewPaper && (
        <Suspense fallback={null}>
          <PrintableSheetModal sheet={null} paper={previewPaper} onClose={() => setPreviewPaper(null)} />
        </Suspense>
      )}
    </div>
  );
};
