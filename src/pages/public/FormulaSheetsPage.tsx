import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, Check, ArrowRight, FileText } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { FORMULA_SHEETS } from '../../data/seed';
import { FormulaSheet } from '../../types';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { PrintableSheetModal } from '../../components/layout/PrintableSheetModal';
import { MathText } from '../../utils/math';
import { OxyChemBadge } from '../../components/BrandLogo';

const ACCENT_BG: Record<FormulaSheet['accent'], string> = {
  gold: 'from-amber-500/25 via-yellow-500/10 to-surface',
  indigo: 'from-indigo-500/25 via-violet-500/10 to-surface',
  emerald: 'from-emerald-500/25 via-teal-500/10 to-surface',
  cyan: 'from-cyan-500/25 via-sky-500/10 to-surface',
  rose: 'from-rose-500/25 via-pink-500/10 to-surface',
};

export const FormulaSheetsPage: React.FC = () => {
  const [previewSheet, setPreviewSheet] = useState<FormulaSheet | null>(null);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge tone="gold">100% Free Study Vault</Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-text">Free Formula Sheets &amp; Mock Tests</h1>
          <p className="text-sm sm:text-base text-text-muted">
            Open and print crisp Madhyamik 2027 Formula PDFs below — and unlock bilingual chapter mock tests inside the OXYVERSE Student Vault.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {FORMULA_SHEETS.map((sheet) => (
            <Card key={sheet.id} className="p-0 overflow-hidden flex flex-col">
              <div className={`bg-gradient-to-br ${ACCENT_BG[sheet.accent]} border-b border-border p-5 flex items-start justify-between gap-3`}>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gold">{sheet.tag}</span>
                  <h2 className="text-lg font-extrabold text-text mt-1 leading-snug">{sheet.title}</h2>
                </div>
                <div className="flex flex-col items-end shrink-0 gap-1">
                  {sheet.tag.includes('PHYSICAL') ? (
                    <OxyChemBadge size="sm" />
                  ) : (
                    <FileText className="w-7 h-7 text-gold/80" />
                  )}
                  <span className="text-[10px] font-semibold text-text-muted whitespace-nowrap">
                    {sheet.pages} Pages · {sheet.sizeKb} KB
                  </span>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm text-text-muted">{sheet.summary}</p>
                  <ul className="space-y-1.5">
                    {sheet.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-xs text-text/90">
                        <Check className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                        <MathText text={b} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border/70">
                  <Button variant="gold" size="sm" onClick={() => setPreviewSheet(sheet)}>
                    <Download className="w-3.5 h-3.5" /> Download ({sheet.sizeKb} KB)
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setPreviewSheet(sheet)}>
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </Button>
                  <Link
                    to="/free-madhyamik"
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-accent-hover hover:underline self-center"
                  >
                    Free Mock <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <PrintableSheetModal sheet={previewSheet} onClose={() => setPreviewSheet(null)} />
      </div>
    </PublicLayout>
  );
};
