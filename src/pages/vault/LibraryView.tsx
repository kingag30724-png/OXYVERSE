import React, { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { FORMULA_SHEETS } from '../../data/seed';
import { FormulaSheet } from '../../types';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { PrintableSheetModal } from '../../components/layout/PrintableSheetModal';
import { OxyChemBadge } from '../../components/BrandLogo';

export const LibraryView: React.FC = () => {
  const [selected, setSelected] = useState<FormulaSheet | null>(null);
  const [filter, setFilter] = useState<'All' | 'Maths' | 'Physical Science' | 'Planner'>('All');

  const list = FORMULA_SHEETS.filter((s) => {
    if (filter === 'All') return true;
    if (filter === 'Planner') return s.tag.includes('PLANNER');
    if (filter === 'Physical Science') return s.tag.includes('PHYSICAL');
    return s.tag.includes('MATHS');
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Academic Resource Library</h1>
          <p className="text-sm text-text-muted mt-0.5">
            Print-ready bilingual formula sheets, theorem summaries &amp; the 60-Day Study Planner.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Maths', 'Physical Science', 'Planner'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                filter === f
                  ? 'border-gold bg-[var(--gold-soft)] text-gold'
                  : 'border-border bg-surface text-text-muted'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((sheet) => (
          <Card key={sheet.id} className="flex flex-col justify-between gap-4">
            <div className="flex items-start gap-3">
              {sheet.tag.includes('PHYSICAL') ? (
                <OxyChemBadge size="sm" />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--gold-soft)] text-gold shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
              )}
              <div className="space-y-1 min-w-0">
                <Badge tone="muted">{sheet.tag}</Badge>
                <h2 className="text-sm sm:text-base font-bold text-text">{sheet.title}</h2>
                <p className="text-xs text-text-muted line-clamp-2">{sheet.summary}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/70">
              <span className="text-[11px] font-semibold text-text-muted">
                {sheet.pages} Pages · {sheet.sizeKb} KB
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setSelected(sheet)}>
                  <Eye className="w-3.5 h-3.5" /> Preview
                </Button>
                <Button size="sm" variant="gold" onClick={() => setSelected(sheet)}>
                  <Download className="w-3.5 h-3.5" /> Open
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <PrintableSheetModal sheet={selected} onClose={() => setSelected(null)} />
    </div>
  );
};
