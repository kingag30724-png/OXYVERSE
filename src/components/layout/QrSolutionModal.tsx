import React, { useState } from 'react';
import { QrCode, PlayCircle, Sparkles } from 'lucide-react';
import { Modal, Button, Badge } from '../ui/Primitives';
import { QR_SOLUTIONS } from '../../data/seed';
import { MathBlock, MathText } from '../../utils/math';
import { useApp } from '../../store';

export const QrSolutionModal: React.FC<{
  open: boolean;
  initialCode?: string;
  onClose: () => void;
}> = ({ open, initialCode = '', onClose }) => {
  const { playClick } = useApp();
  const [code, setCode] = useState(initialCode || 'ALG-01');
  const active = QR_SOLUTIONS.find((q) => q.code.toUpperCase() === code.trim().toUpperCase());

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="QR-Scan Video Solutions"
      subtitle="Enter any DPP or Mock Test question code to open its synchronized step-by-step breakdown."
      size="lg"
    >
      <div className="p-5 space-y-5">
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <QrCode className="w-4 h-4 text-gold absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. ALG-01, TRG-02, PHY-01"
              className="w-full rounded-xl border border-border-input bg-surface pl-9 pr-3 py-2.5 text-sm font-mono text-text placeholder:text-text-muted"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => playClick('success')}
          >
            Lookup Code
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QR_SOLUTIONS.map((q) => (
            <button
              key={q.code}
              type="button"
              onClick={() => {
                playClick();
                setCode(q.code);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-mono font-semibold cursor-pointer transition-colors ${
                code.toUpperCase() === q.code
                  ? 'border-gold bg-[var(--gold-soft)] text-gold'
                  : 'border-border bg-surface text-text-muted hover:text-text'
              }`}
            >
              {q.code}
            </button>
          ))}
        </div>

        {active ? (
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge tone="gold">{active.code} · {active.chapter}</Badge>
                <h3 className="text-lg font-bold text-text mt-1.5">{active.title}</h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-success">
                <PlayCircle className="w-4 h-4" /> {active.duration}
              </span>
            </div>

            <div className="rounded-xl border border-border bg-bg/60 p-3.5 text-sm text-text">
              <MathText text={active.prompt} />
            </div>

            <div className="space-y-3">
              {active.steps.map((s, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-surface-raised/60 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-text">{idx + 1}. {s.label}</span>
                    <span className="font-mono text-gold">{s.time}</span>
                  </div>
                  {s.math && <MathBlock tex={s.math} className="text-gold text-sm" />}
                  <MathText text={s.text} className="text-xs sm:text-sm text-text-muted" />
                </div>
              ))}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-success/30 bg-[var(--success-soft)] p-3 text-xs sm:text-sm text-success">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
              <MathText text={active.takeaway} />
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-text-muted">
            No walkthrough found for “{code}”. Select one of the valid codes above.
          </p>
        )}
      </div>
    </Modal>
  );
};
