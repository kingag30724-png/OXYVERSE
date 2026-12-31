import {
  DPPS,
  FLASH_CARDS,
  FORMULA_SHEETS,
  LECTURES,
  MIND_MAPS,
  QR_SOLUTIONS,
  TEST_PAPERS,
} from '../../data/seed';
import { KnowledgeItem, KnowledgeStep } from './types';

let cachedIndex: KnowledgeItem[] | null = null;

function inferSubjectFromTag(tag: string): string {
  const t = tag.toUpperCase();
  if (t.includes('PHYSICAL') || t.includes('CHEM') || t.includes('PHYS')) return 'Physical Science';
  if (t.includes('PLANNER')) return 'Study Planner';
  return 'Mathematics';
}

function splitLatexFromText(text: string): string | undefined {
  const match = text.match(/\$([^$]+)\$/);
  return match ? match[1].trim() : undefined;
}

function buildStepsFromSolution(solutionEn: string, solutionBn: string): KnowledgeStep[] {
  const partsEn = solutionEn
    .split(/(?<=[.!?])\s+(?=[A-Z$])/)
    .map((s) => s.trim())
    .filter(Boolean);
  const partsBn = solutionBn
    .split(/(?<=[।!?])\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  return partsEn.slice(0, 4).map((line, i) => ({
    label: i === partsEn.length - 1 ? 'Result' : `Step ${i + 1}`,
    textEn: line,
    textBn: partsBn[i] || solutionBn,
    math: splitLatexFromText(line),
  }));
}

/**
 * Dynamically builds the unified local syllabus corpus strictly from
 * repository data exports in `src/data/seed.ts`.
 * Any new sheet, question, DPP, flashcard, mind map node, lecture, or QR
 * solution added to `seed.ts` is indexed automatically with zero AI code edits.
 */
export function buildKnowledgeIndex(): KnowledgeItem[] {
  const items: KnowledgeItem[] = [];

  // 1. Formula Sheets & Study Planner
  for (const sheet of FORMULA_SHEETS) {
    const subject = inferSubjectFromTag(sheet.tag);
    const baseTags = [
      sheet.tag,
      sheet.title,
      sheet.summary,
      subject,
      ...sheet.bullets,
    ];

    items.push({
      id: `sheet-${sheet.id}`,
      type: 'formula',
      subject,
      chapter: sheet.title,
      titleEn: sheet.title,
      titleBn: sheet.title,
      bodyEn: `${sheet.summary} ${sheet.bullets.join(' ')}`,
      bodyBn: `${sheet.summary} ${sheet.bullets.join(' ')}`,
      latex: sheet.sections[0]?.items[0]?.formula,
      tags: baseTags,
      sourceLabel: `Formula Sheet: ${sheet.title.split('(')[0].trim()}`,
      sourceRoute: '/dashboard#library',
      sourceTab: 'library',
    });

    sheet.sections.forEach((sec, sIdx) => {
      sec.items.forEach((entry, iIdx) => {
        items.push({
          id: `formula-${sheet.id}-${sIdx}-${iIdx}`,
          type: 'formula',
          subject,
          chapter: sec.heading,
          titleEn: `${entry.label} (${sec.heading})`,
          titleBn: `${entry.label} (${sec.heading})`,
          bodyEn: `${entry.label}. ${entry.note || sheet.summary}`,
          bodyBn: `${entry.label}. ${entry.note || sheet.summary}`,
          latex: entry.formula,
          tags: [sec.heading, entry.label, entry.note || '', sheet.title, subject, sheet.tag],
          sourceLabel: `Formula Sheet: ${sec.heading}`,
          sourceRoute: '/dashboard#library',
          sourceTab: 'library',
        });
      });
    });
  }

  // 2. CBT & Hybrid Board Test Papers (Questions + Subjective Proofs)
  for (const paper of TEST_PAPERS) {
    const isCbt = paper.mode === 'cbt';
    const route = isCbt ? `/cbt/${paper.id}` : '/dashboard#tests';
    for (const q of paper.questions) {
      const isProof = q.kind === 'subjective';
      const labelPrefix = isCbt ? 'CBT' : 'Board Mock';
      const unitShort = paper.title.split('(')[0].trim();
      items.push({
        id: `q-${paper.id}-${q.id}`,
        type: isProof ? 'proof' : 'question',
        subject: q.subject,
        chapter: q.chapter,
        titleEn: `${q.chapter}: ${isProof ? 'Proof / Derivation' : q.kind.toUpperCase()} (${q.marks}m)`,
        titleBn: `${q.chapter}: ${isProof ? 'প্রমাণ / ব্যাখ্যা' : q.kind.toUpperCase()} (${q.marks} নম্বর)`,
        bodyEn: `${q.promptEn} ${q.solutionEn}`,
        bodyBn: `${q.promptBn} ${q.solutionBn}`,
        latex: splitLatexFromText(q.solutionEn) || splitLatexFromText(q.promptEn),
        tags: [
          q.chapter,
          q.subject,
          paper.title,
          paper.unitLabel,
          q.kind,
          q.videoCode || '',
          isProof ? 'proof derivation step marking' : 'mcq numerical drill',
        ].filter(Boolean),
        steps: buildStepsFromSolution(q.solutionEn, q.solutionBn),
        sourceLabel: `${labelPrefix}: ${unitShort}`,
        sourceRoute: route,
        sourceTab: 'tests',
        marks: q.marks,
        difficulty: isCbt ? 'CBT' : 'Board Pattern',
        questionRef: q,
      });
    }
  }

  // 3. Daily Practice Problems (DPPs)
  for (const dpp of DPPS) {
    for (const q of dpp.questions) {
      items.push({
        id: `dpp-${dpp.id}-${q.id}`,
        type: 'question',
        subject: q.subject,
        chapter: q.chapter,
        titleEn: `${dpp.title.split('—')[0].trim()} — ${q.chapter}`,
        titleBn: `${dpp.title.split('—')[0].trim()} — ${q.chapter}`,
        bodyEn: `${q.promptEn} ${q.solutionEn}`,
        bodyBn: `${q.promptBn} ${q.solutionBn}`,
        latex: splitLatexFromText(q.solutionEn) || splitLatexFromText(q.promptEn),
        tags: [q.chapter, dpp.chapter, dpp.title, dpp.subject, dpp.difficulty, q.kind],
        steps: buildStepsFromSolution(q.solutionEn, q.solutionBn),
        sourceLabel: dpp.title.split('—')[0].trim(),
        sourceRoute: '/dashboard#dpps',
        sourceTab: 'dpps',
        marks: q.marks,
        difficulty: dpp.difficulty,
        questionRef: q,
      });
    }
  }

  // 4. 3D Leitner Flash Cards
  for (const card of FLASH_CARDS) {
    items.push({
      id: `fc-${card.id}`,
      type: 'flashcard',
      subject: card.subject,
      chapter: card.chapterEn,
      titleEn: card.titleEn,
      titleBn: card.titleBn,
      bodyEn: `${card.promptEn} ${card.answerEn} ${card.tipEn}`,
      bodyBn: `${card.promptBn} ${card.answerBn} ${card.tipBn}`,
      latex: card.formula,
      tags: [card.chapterEn, card.chapterBn, card.titleEn, card.titleBn, card.subject, 'formula flashcard'],
      sourceLabel: `Flash Card: ${card.titleEn}`,
      sourceRoute: '/dashboard#flashcards',
      sourceTab: 'flashcards',
    });
  }

  // 5. Interactive Mind Maps (every node indexed)
  for (const map of MIND_MAPS) {
    for (const node of map.nodes) {
      const trap = node.trapNote ? ` Board Trap: ${node.trapNote}` : '';
      items.push({
        id: `mm-${map.id}-${node.id}`,
        type: 'mindmap',
        subject: map.subject,
        chapter: node.labelEn,
        titleEn: `${node.labelEn} (${map.chapterEn})`,
        titleBn: `${node.labelBn} (${map.chapterBn})`,
        bodyEn: `${node.summaryEn}${trap}`,
        bodyBn: `${node.summaryBn}${trap}`,
        latex: node.formulas?.[0],
        tags: [
          map.chapterEn,
          map.chapterBn,
          node.labelEn,
          node.labelBn,
          map.subject,
          node.trapNote || '',
          'mindmap concept overview',
        ].filter(Boolean),
        steps: node.formulas?.map((f, idx) => ({
          label: `Formula ${idx + 1}`,
          textEn: node.labelEn,
          textBn: node.labelBn,
          math: f,
        })),
        sourceLabel: `Mind Map: ${node.labelEn}`,
        sourceRoute: '/dashboard#mindmaps',
        sourceTab: 'mindmaps',
      });
    }
  }

  // 6. Visual Video Classroom Lectures
  for (const lec of LECTURES) {
    const notesText = lec.notes.map((n) => `${n.heading}: ${n.content}`).join(' ');
    items.push({
      id: `lec-${lec.id}`,
      type: 'video',
      subject: lec.subject,
      chapter: lec.chapter,
      titleEn: lec.title,
      titleBn: `${lec.chapter} — ভিডিও ক্লাস`,
      bodyEn: `${lec.summary} ${notesText}`,
      bodyBn: `${lec.summary} ${notesText}`,
      latex: splitLatexFromText(notesText),
      tags: [lec.chapter, lec.subject, lec.title, lec.qrCode, 'video lesson lecture', ...lec.notes.map((n) => n.heading)],
      steps: lec.notes.map((n) => ({
        label: n.time,
        textEn: `${n.heading} — ${n.content}`,
        math: splitLatexFromText(n.content),
      })),
      sourceLabel: `Video Lesson: ${lec.chapter}`,
      sourceRoute: '/dashboard#lectures',
      sourceTab: 'lectures',
    });
  }

  // 7. QR Video Walkthrough Solutions
  for (const qr of QR_SOLUTIONS) {
    items.push({
      id: `qr-${qr.code}`,
      type: 'proof',
      subject: qr.code.startsWith('PHY') ? 'Physical Science' : 'Mathematics',
      chapter: qr.chapter,
      titleEn: `${qr.title} [QR: ${qr.code}]`,
      titleBn: `${qr.title} [QR: ${qr.code}]`,
      bodyEn: `${qr.prompt} ${qr.steps.map((s) => s.text).join(' ')} ${qr.takeaway}`,
      bodyBn: `${qr.prompt} ${qr.steps.map((s) => s.text).join(' ')} ${qr.takeaway}`,
      latex: qr.steps.find((s) => s.math)?.math,
      tags: [qr.code, qr.chapter, qr.title, qr.takeaway, 'qr walkthrough steps'],
      steps: qr.steps.map((s) => ({
        label: `${s.time} · ${s.label}`,
        textEn: s.text,
        math: s.math,
      })),
      sourceLabel: `QR Walkthrough: ${qr.code}`,
      sourceRoute: '/dashboard#lectures',
      sourceTab: 'lectures',
    });
  }

  return items;
}

export function getKnowledgeIndex(): KnowledgeItem[] {
  if (!cachedIndex) {
    cachedIndex = buildKnowledgeIndex();
  }
  return cachedIndex;
}

export function getIndexStats(): {
  total: number;
  byType: Record<KnowledgeItem['type'], number>;
  chapters: string[];
} {
  const index = getKnowledgeIndex();
  const byType: Record<KnowledgeItem['type'], number> = {
    formula: 0,
    question: 0,
    flashcard: 0,
    mindmap: 0,
    video: 0,
    proof: 0,
  };
  const chapterSet = new Set<string>();
  for (const item of index) {
    byType[item.type]++;
    chapterSet.add(item.chapter);
  }
  return {
    total: index.length,
    byType,
    chapters: Array.from(chapterSet).sort(),
  };
}
