import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { BATCHES } from '../../data/seed';
import { Badge, Card } from '../../components/ui/Primitives';
import { cn } from '../../utils/cn';

const FILTERS = ['All Batches', 'Free Access', 'Class 8–10', 'Class 11–12', 'JEE / WBJEE'] as const;

export const ProgramsPage: React.FC = () => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All Batches');

  const filtered = BATCHES.filter((b) => {
    if (filter === 'All Batches') return true;
    if (filter === 'Free Access') return b.tier === 'free';
    return b.category === filter;
  });

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Structured Programs 2026–27</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-text">Choose Your Active Batch</h1>
          <p className="text-sm text-text-muted">
            Filter by class, exam target, or free access. Select any mentorship batch to pre-fill your 10-second admission request.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter batches">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer',
                filter === f
                  ? 'border-gold bg-[var(--gold-soft)] text-gold'
                  : 'border-border bg-surface text-text-muted hover:text-text'
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((b) => (
            <Card key={b.id} className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={b.tier === 'free' ? 'success' : 'accent'}>
                    {b.tier === 'free' ? 'FREE ACCESS' : 'MENTORSHIP'}
                  </Badge>
                  <span className="text-xs font-semibold text-text-muted">{b.classLevel} · {b.examTag}</span>
                </div>
                <h2 className="text-xl font-extrabold text-text">{b.name}</h2>
                <p className="text-sm text-text-muted leading-relaxed">{b.summary}</p>
                <ul className="grid sm:grid-cols-2 gap-1.5 pt-1">
                  {b.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-1.5 text-xs text-text/90">
                      <Check className="w-3.5 h-3.5 text-success shrink-0" /> {h}
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to={b.tier === 'free' ? '/free-madhyamik' : `/apply?target=${encodeURIComponent(b.name)}`}
                className={cn(
                  'inline-flex items-center justify-center rounded-xl py-3 text-sm font-bold',
                  b.tier === 'free' ? 'btn-gold' : 'bg-accent text-on-accent hover:bg-accent-hover'
                )}
              >
                {b.tier === 'free' ? 'Join Free Instantly →' : 'Apply for This Batch →'}
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
};
