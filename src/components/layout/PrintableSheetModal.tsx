import React from 'react';
import { Download, Printer } from 'lucide-react';
import { FormulaSheet, TestPaper } from '../../types';
import { Modal, Button } from '../ui/Primitives';
import { MathBlock, MathText } from '../../utils/math';
import { downloadTextFile } from '../../utils/format';
import { BrandEcosystemLockup } from '../BrandLogo';

export const PrintableSheetModal: React.FC<{
  sheet: FormulaSheet | null;
  paper?: TestPaper | null;
  onClose: () => void;
}> = ({ sheet, paper, onClose }) => {
  const open = Boolean(sheet || paper);
  if (!open) return null;

  const handleDownloadHtml = () => {
    if (sheet) {
      const body = sheet.sections
        .map(
          (s) =>
            `<h2>${s.heading}</h2><ul>${s.items
              .map(
                (i) =>
                  `<li><strong>${i.label}:</strong> <code>${i.formula}</code>${
                    i.note ? ` — <em>${i.note}</em>` : ''
                  }</li>`
              )
              .join('')}</ul>`
        )
        .join('');
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>${sheet.title}</title>
<style>body{font-family:system-ui,sans-serif;max-width:800px;margin:2rem auto;padding:0 1rem;color:#111}h1{color:#312e81}h2{border-bottom:2px solid #e5e7eb;padding-bottom:.25rem;margin-top:1.5rem}li{margin:.5rem 0}code{background:#f3f4f6;padding:2px 6px;border-radius:4px}</style>
</head><body><p style="font-size:12px;letter-spacing:.1em;color:#b45309;font-weight:700">OXYVERSE • ${sheet.tag}</p><h1>${sheet.title}</h1><p>${sheet.summary}</p>${body}<hr><p style="font-size:11px;color:#6b7280">Generated cleanly by OXYVERSE Student Vault.</p></body></html>`;
      downloadTextFile(`${sheet.id}.html`, html);
    } else if (paper) {
      const body = paper.questions
        .map(
          (q, idx) =>
            `<div style="margin:14px 0;padding:10px;border:1px solid #ddd;border-radius:8px"><strong>Q${idx + 1} [${q.section} · ${q.marks}m]:</strong><p>${q.promptEn}</p><p style="color:#374151">${q.promptBn}</p></div>`
        )
        .join('');
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>${paper.title}</title>
<style>body{font-family:system-ui,sans-serif;max-width:800px;margin:2rem auto;padding:0 1rem;color:#111}</style>
</head><body><p style="font-size:12px;color:#4f46e5;font-weight:700">OXYVERSE QUESTION PAPER • ${paper.durationMin} mins • ${paper.totalMarks} marks</p><h1>${paper.title}</h1><p>${paper.subtitle}</p>${body}</body></html>`;
      downloadTextFile(`${paper.id}.html`, html);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={sheet ? sheet.title : paper?.title}
      subtitle={
        sheet
          ? `${sheet.tag} · ${sheet.pages} Pages · ${sheet.sizeKb} KB`
          : `${paper?.unitLabel} · ${paper?.durationMin} mins · Printable Paper`
      }
      size="xl"
    >
      <div className="p-5 space-y-5">
        <div className="flex flex-wrap gap-2 no-print">
          <Button variant="gold" size="sm" onClick={handleDownloadHtml}>
            <Download className="w-4 h-4" /> Download Printable File
          </Button>
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <BrandEcosystemLockup />
            <span className="text-[10px] font-bold uppercase tracking-widest text-gold text-right">
              Official Study Material
            </span>
          </div>
          {sheet && (
            <>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gold">OXYVERSE · {sheet.tag}</p>
                <h3 className="text-xl font-extrabold text-text mt-1">{sheet.title}</h3>
                <p className="text-sm text-text-muted mt-1">{sheet.summary}</p>
              </div>
              {sheet.sections.map((sec) => (
                <div key={sec.heading} className="space-y-2.5">
                  <h4 className="border-b border-border pb-1 text-sm font-bold uppercase tracking-wider text-accent-hover">
                    {sec.heading}
                  </h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {sec.items.map((item) => (
                      <div key={item.label} className="rounded-xl border border-border bg-bg/60 p-3.5">
                        <div className="text-xs font-bold text-text">{item.label}</div>
                        <MathBlock tex={item.formula} className="text-gold text-sm mt-1 overflow-x-auto" />
                        {item.note && <p className="text-[11px] text-text-muted mt-1">{item.note}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}

          {paper && (
            <>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gold">
                  OXYVERSE QUESTION PAPER · {paper.durationMin} Mins · {paper.totalMarks} Marks
                </p>
                <h3 className="text-xl font-extrabold text-text mt-1">{paper.title}</h3>
                <p className="text-sm text-text-muted mt-1">{paper.subtitle}</p>
              </div>
              <div className="space-y-3">
                {paper.questions.map((q, idx) => (
                  <div key={q.id} className="rounded-xl border border-border bg-bg/50 p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-text-muted">
                      <span>Q{idx + 1} · {q.section} · {q.kind.toUpperCase()}</span>
                      <span>{q.marks} Marks</span>
                    </div>
                    <MathText text={q.promptBn} className="block text-sm text-text font-medium" />
                    <MathText text={q.promptEn} className="block text-sm text-text-muted" />
                    {q.options && (
                      <div className="grid grid-cols-2 gap-1.5 pt-1 text-xs">
                        {q.options.map((opt) => (
                          <div key={opt.id} className="rounded-lg border border-border/70 px-2.5 py-1.5">
                            <span className="font-bold text-gold mr-1">{opt.id}.</span>
                            <MathText text={opt.textEn} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
