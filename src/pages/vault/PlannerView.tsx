import React, { useState } from 'react';
import { Calendar, BookOpen, Target, ArrowRight } from 'lucide-react';
import { PLANNER_ITEMS } from '../../data/seed';
import { VaultTab } from '../../types';
import { Badge, Button, Card, SegmentedTabs } from '../../components/ui/Primitives';
import { formatShortDate } from '../../utils/format';

export const PlannerView: React.FC<{ onSelectTab: (tab: VaultTab) => void }> = ({ onSelectTab }) => {
  const [tab, setTab] = useState<'lecture' | 'test'>('lecture');
  const items = PLANNER_ITEMS.filter((p) => p.type === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          tabs={[
            { id: 'lecture', label: 'Lecture Planner', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'test', label: 'Test Planner', icon: <Target className="w-4 h-4" /> },
          ]}
          value={tab}
          onChange={setTab}
        />
        <span className="text-xs text-text-muted font-medium">2027 Study Roadmap</span>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-[var(--accent-soft)] text-gold shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={tab === 'test' ? 'gold' : 'accent'}>{item.tag}</Badge>
                  <span className="text-xs font-semibold text-text-muted">{item.subject}</span>
                </div>
                <h2 className="text-sm sm:text-base font-bold text-text">{item.title}</h2>
                <p className="text-xs text-text-muted">
                  {formatShortDate(item.date)} · {item.duration}
                </p>
              </div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onSelectTab(item.targetHash)}>
              Open <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};
