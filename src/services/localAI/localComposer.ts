import { detectIntent, searchLocalCorpus } from './bilingualMatcher';
import { getKnowledgeIndex } from './knowledgeIndex';
import {
  HintLevel,
  KnowledgeItem,
  LocalAiResponse,
  LocalFormulaEntry,
  RecoveryStep,
  SourceCitation,
  StudentContext,
} from './types';

function toCitation(item: KnowledgeItem): SourceCitation {
  return {
    id: item.id,
    type: item.type,
    label: item.sourceLabel,
    route: item.sourceRoute,
  };
}

function dedupeCitations(list: SourceCitation[], max = 6): SourceCitation[] {
  const seen = new Set<string>();
  const out: SourceCitation[] = [];
  for (const c of list) {
    const key = `${c.label}|${c.route}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
    if (out.length >= max) break;
  }
  return out;
}

export function buildMistakeRecoveryPlan(
  context: StudentContext,
  index: KnowledgeItem[] = getKnowledgeIndex()
): {
  summaryEn: string;
  summaryBn: string;
  weakChapterSummary: { chapter: string; wrong: number; skipped: number; pending: number }[];
  recoverySteps: RecoveryStep[];
  sources: SourceCitation[];
} {
  const pending = context.mistakes.filter((m) => !m.resolved);
  const chapMap = new Map<string, { chapter: string; wrong: number; skipped: number; pending: number }>();

  for (const m of context.mistakes) {
    const entry = chapMap.get(m.chapter) || { chapter: m.chapter, wrong: 0, skipped: 0, pending: 0 };
    if (m.outcome === 'wrong') entry.wrong++;
    else entry.skipped++;
    if (!m.resolved) entry.pending++;
    chapMap.set(m.chapter, entry);
  }

  const weakChapterSummary = Array.from(chapMap.values()).sort(
    (a, b) => b.pending - a.pending || b.wrong - a.wrong
  );

  if (pending.length === 0) {
    const fallbackVideo = index.find((i) => i.type === 'video');
    const fallbackSheet = index.find((i) => i.type === 'formula');
    const fallbackDrill = index.find((i) => i.type === 'question');
    return {
      summaryEn:
        'Your Mistake Vault is currently clear! Keep momentum with one concept review, one short DPP, and a quick flashcard sprint.',
      summaryBn:
        'তোমার Mistake Vault এখন একদম পরিষ্কার! ১টি কনসেপ্ট রিভিশন, ১টি ছোট DPP এবং ফ্ল্যাশকার্ড অনুশীলনে ছন্দ ধরে রাখো।',
      weakChapterSummary,
      recoverySteps: [
        {
          step: 1,
          titleEn: 'Refresh 1 Visual Concept',
          titleBn: '১টি ভিজ্যুয়াল কনসেপ্ট ঝালিয়ে নাও',
          detailEn: fallbackVideo ? `Watch ${fallbackVideo.chapter}: ${fallbackVideo.titleEn}.` : 'Open Video Classroom.',
          detailBn: fallbackVideo ? `${fallbackVideo.chapter} অধ্যায়ের ভিডিও ক্লাসটি একবার দেখে নাও।` : 'ভিডিও ক্লাসরুম খুলে রিভিশন করো।',
          targetLabel: 'Open Lectures',
          targetRoute: '/dashboard#lectures',
        },
        {
          step: 2,
          titleEn: 'Pin Key Formulas',
          titleBn: 'গুরুত্বপূর্ণ সূত্র দেখে নাও',
          detailEn: fallbackSheet ? `Skim ${fallbackSheet.titleEn}.` : 'Open Formula Library.',
          detailBn: 'লাইব্রেরি থেকে প্রিন্ট-রেডি ফর্মুলা শিট একবার চোখ বুলিয়ে নাও।',
          targetLabel: 'Open Library',
          targetRoute: '/dashboard#library',
        },
        {
          step: 3,
          titleEn: 'Solve 1 Timed DPP or CBT',
          titleBn: '১টি ছোট DPP বা CBT দাও',
          detailEn: 'Test accuracy under a light timer so new weak spots surface automatically.',
          detailBn: 'টাইমার দিয়ে ছোট একটি টেস্ট দাও — কোনো ভুল হলে তা সরাসরি Vault-এ জমা হবে।',
          targetLabel: 'Practice DPP',
          targetRoute: fallbackDrill?.sourceRoute || '/dashboard#dpps',
        },
      ],
      sources: dedupeCitations(
        [fallbackVideo, fallbackSheet, fallbackDrill].filter((x): x is KnowledgeItem => Boolean(x)).map(toCitation)
      ),
    };
  }

  const topWeak = weakChapterSummary[0];
  const chapterKey = topWeak.chapter.toLowerCase();
  const relatedItems = index.filter((i) => i.chapter.toLowerCase().includes(chapterKey.split(' ')[0]));
  const videoItem = relatedItems.find((i) => i.type === 'video');
  const formulaItem = relatedItems.find((i) => i.type === 'formula' || i.type === 'flashcard');
  const sources = dedupeCitations(
    [videoItem, formulaItem, ...relatedItems.slice(0, 2)]
      .filter((x): x is KnowledgeItem => Boolean(x))
      .map(toCitation)
  );

  const errorPattern =
    topWeak.wrong >= topWeak.skipped
      ? `more incorrect attempts (${topWeak.wrong} wrong vs ${topWeak.skipped} skipped) — focus on concept traps & units.`
      : `more skipped items (${topWeak.skipped} skipped vs ${topWeak.wrong} wrong) — focus on recall speed & formulas.`;

  const errorPatternBn =
    topWeak.wrong >= topWeak.skipped
      ? `বেশি ভুল হয়েছে (${topWeak.wrong} ভুল বনাম ${topWeak.skipped} স্কিপ) — কনসেপ্ট ট্র্যাপ ও এককে সতর্ক হও।`
      : `বেশি প্রশ্ন স্কিপ হয়েছে (${topWeak.skipped} স্কিপ বনাম ${topWeak.wrong} ভুল) — সূত্র মনে রাখার গতি বাড়াও।`;

  return {
    summaryEn: `Detected ${pending.length} pending mistake(s). Highest priority chapter is **${topWeak.chapter}** — ${errorPattern}`,
    summaryBn: `মোট ${pending.length}টি পেন্ডিং ভুল পাওয়া গেছে। সবচেয়ে জরুরি অধ্যায় **${topWeak.chapter}** — ${errorPatternBn}`,
    weakChapterSummary,
    recoverySteps: [
      {
        step: 1,
        titleEn: `Re-watch ${topWeak.chapter} Concept`,
        titleBn: `${topWeak.chapter} কনসেপ্ট পুনরায় দেখো`,
        detailEn: videoItem
          ? `Open "${videoItem.titleEn}" and check board-trap timestamps.`
          : `Review the Mind Map & notes for ${topWeak.chapter}.`,
        detailBn: videoItem
          ? `"${videoItem.titleEn}" দেখে বোর্ড-ট্র্যাপ অংশটুকু নোট করে নাও।`
          : `${topWeak.chapter} অধ্যায়ের মাইন্ড ম্যাপ ও নোট রিভিশন করো।`,
        targetLabel: videoItem ? 'Watch Lesson' : 'Open Mind Maps',
        targetRoute: videoItem?.sourceRoute || '/dashboard#mindmaps',
      },
      {
        step: 2,
        titleEn: `Lock the Formula Sheet`,
        titleBn: `সূত্র ও শর্টকাট পাকা করো`,
        detailEn: formulaItem
          ? `Memorize "${formulaItem.titleEn}" before retrying any calculation.`
          : 'Review active formula flashcards for this chapter.',
        detailBn: formulaItem
          ? `অঙ্ক পুনরায় করার আগে "${formulaItem.titleEn}" মুখস্থ ও যাচাই করো।`
          : 'ফ্ল্যাশকার্ড ডেক থেকে এই অধ্যায়ের সূত্রগুলো দেখে নাও।',
        targetLabel: formulaItem?.type === 'flashcard' ? 'Open Flash Cards' : 'Open Formula Sheet',
        targetRoute: formulaItem?.sourceRoute || '/dashboard#library',
      },
      {
        step: 3,
        titleEn: `Clear ${topWeak.pending} Pending Vault Item(s)`,
        titleBn: `${topWeak.pending}টি পেন্ডিং ভুল সমাধান করো`,
        detailEn: 'Complete 3-round spaced retries in the Mistake Vault to mark this chapter mastered.',
        detailBn: 'Mistake Vault-এ ৩-রাউন্ড রিট্রাই শেষ করে এই অধ্যায়টি মাস্টার্ড করো।',
        targetLabel: 'Open Mistake Vault',
        targetRoute: '/dashboard#revision',
      },
    ],
    sources,
  };
}

function buildHintLadder(item: KnowledgeItem): NonNullable<LocalAiResponse['hintLadder']> {
  const q = item.questionRef;
  const formulaHint = item.latex || q?.solutionEn.match(/\$([^$]+)\$/)?.[1];

  const level1: HintLevel = {
    level: 1,
    titleEn: 'Level 1 · Chapter, Concept & What is Given',
    titleBn: 'ধাপ ১ · অধ্যায়, কনসেপ্ট ও প্রদত্ত তথ্য',
    contentEn: q
      ? `This belongs to **${item.chapter}** (${item.subject}, ${q.marks}m). Read the prompt carefully for units & signs before picking a formula: "${q.promptEn}"`
      : `Topic: **${item.chapter}** (${item.subject}). Identify known values and the exact target quantity asked.`,
    contentBn: q
      ? `অধ্যায়: **${item.chapter}** (${item.subject}, ${q.marks} নম্বর)। সূত্র বসানোর আগে একক ও চিহ্ন মিলিয়ে নাও: "${q.promptBn}"`
      : `অধ্যায়: **${item.chapter}** (${item.subject})। প্রথমে দেওয়া মান ও কী নির্ণয় করতে বলা হয়েছে তা লিখে ফেলো।`,
  };

  const level2: HintLevel = {
    level: 2,
    titleEn: 'Level 2 · Core Formula / Relation',
    titleBn: 'ধাপ ২ · প্রয়োজনীয় মূল সূত্র',
    contentEn: formulaHint
      ? `Apply this key expression from the ${item.chapter} syllabus:`
      : `Recall the standard ${item.chapter} theorem or identity linking the given variables.`,
    contentBn: formulaHint
      ? `${item.chapter} অধ্যায়ের এই মূল সূত্রটি ব্যবহার করো:`
      : `${item.chapter} অধ্যায়ের প্রাসঙ্গিক উপপাদ্য বা সম্পর্কটি স্মরণ করো।`,
    latex: formulaHint,
  };

  const stepsTextEn = item.steps?.length
    ? item.steps.map((s) => `**${s.label}:** ${s.textEn}`).join(' ')
    : q?.solutionEn || item.bodyEn;
  const stepsTextBn = item.steps?.length
    ? item.steps.map((s) => `**${s.label}:** ${s.textBn || s.textEn}`).join(' ')
    : q?.solutionBn || item.bodyBn;

  const level3: HintLevel = {
    level: 3,
    titleEn: 'Level 3 · Step-by-Step Walkthrough',
    titleBn: 'ধাপ ৩ · পূর্ণাঙ্গ ধাপ-ভিত্তিক সমাধান',
    contentEn: stepsTextEn,
    contentBn: stepsTextBn,
  };

  return {
    itemId: item.id,
    itemTitle: item.titleEn,
    promptEn: q?.promptEn || item.titleEn,
    promptBn: q?.promptBn || item.titleBn,
    levels: [level1, level2, level3],
    source: toCitation(item),
  };
}

function pickDrillItems(
  matchedItems: KnowledgeItem[],
  context: StudentContext,
  index: KnowledgeItem[]
): KnowledgeItem[] {
  const pool: KnowledgeItem[] = [];
  const seen = new Set<string>();
  const add = (it: KnowledgeItem) => {
    if (seen.has(it.id) || pool.length >= 5) return;
    if (!it.questionRef && it.type !== 'flashcard') return;
    seen.add(it.id);
    pool.push(it);
  };

  // 1. Prioritize pending Mistake Vault questions matching the topic or weakest chapters
  const pendingMistakeIds = new Set(
    context.mistakes.filter((m) => !m.resolved).map((m) => m.questionId)
  );
  for (const it of matchedItems) {
    if (it.questionRef && pendingMistakeIds.has(it.questionRef.id)) add(it);
  }
  // 2. Remaining matched local questions/flashcards
  for (const it of matchedItems) {
    if (it.type === 'question' || it.type === 'flashcard' || it.type === 'proof') add(it);
  }
  // 3. If user requested a general weak-topic drill, pull directly from Mistake Vault chapters
  if (pool.length < 5 && pendingMistakeIds.size > 0) {
    for (const it of index) {
      if (it.questionRef && pendingMistakeIds.has(it.questionRef.id)) add(it);
    }
  }
  // 4. Pad to 5 with matched chapter items or top-priority local objective questions
  if (pool.length < 5) {
    const chapters = new Set(matchedItems.map((m) => m.chapter.toLowerCase()));
    for (const it of index) {
      if (it.type === 'question' && chapters.has(it.chapter.toLowerCase())) add(it);
    }
  }
  if (pool.length < 5 && matchedItems.length === 0) {
    for (const it of index) {
      if (it.type === 'question') add(it);
    }
  }
  return pool;
}

/**
 * Main 100% offline, strictly content-grounded query entry point.
 * Zero remote API calls, zero hallucinated answers.
 */
export function queryLocalAI(
  rawQuery: string,
  context: StudentContext = { mistakes: [] },
  index: KnowledgeItem[] = getKnowledgeIndex()
): LocalAiResponse {
  const query = rawQuery.trim();
  const intent = detectIntent(query);

  // Special intent: Mistake Pattern Coach works purely on local user progress
  if (intent === 'REVISE_WEAK') {
    const plan = buildMistakeRecoveryPlan(context, index);
    return {
      intent: 'REVISE_WEAK',
      grounded: true,
      titleEn: 'Local Mistake Pattern Coach — 3-Step Recovery Plan',
      titleBn: 'লোকাল মিস্টেক কোচ — ৩-ধাপের রিকভারি প্ল্যান',
      summaryEn: plan.summaryEn,
      summaryBn: plan.summaryBn,
      weakChapterSummary: plan.weakChapterSummary,
      recoverySteps: plan.recoverySteps,
      sources: plan.sources,
    };
  }

  const { matches, hasDomainHit } = searchLocalCorpus(query, index, 10);

  // General drill request with no specific chapter -> assemble from Mistake Vault / local question bank
  if (intent === 'GENERATE_DRILL' && !hasDomainHit && /(weak|mistake|random|my|দুর্বল|ভুল|5|৫|quiz|drill|practice)/i.test(query)) {
    const drill = pickDrillItems([], context, index);
    return {
      intent: 'GENERATE_DRILL',
      grounded: true,
      titleEn: `On-the-Fly ${drill.length}-Item Practice Drill`,
      titleBn: `${drill.length}টি প্রশ্নের তাৎক্ষণিক প্র্যাকটিস ড্রিল`,
      summaryEn: 'Assembled directly from your Mistake Vault priority chapters and the local OXYVERSE question bank.',
      summaryBn: 'তোমার Mistake Vault-এর অগ্রাধিকার অধ্যায় ও OXYVERSE লোকাল প্রশ্নব্যাংক থেকে তৈরি।',
      drillItems: drill,
      sources: dedupeCitations(drill.map(toCitation)),
    };
  }

  // Pure formula overview with no specific chapter keyword
  if (intent === 'FIND_FORMULA' && !hasDomainHit && /(all|shob|sob|সব)/i.test(query)) {
    const sheets = index.filter((i) => i.type === 'formula' && i.latex).slice(0, 8);
    return {
      intent: 'FIND_FORMULA',
      grounded: true,
      titleEn: 'Core OXYVERSE Formula Highlights',
      titleBn: 'OXYVERSE মূল সূত্র সংকলন',
      summaryEn: 'Showing verified formulas pulled straight from the local printable formula sheets.',
      summaryBn: 'লোকাল ফর্মুলা শিট থেকে যাচাইকৃত গুরুত্বপূর্ণ সূত্রসমূহ।',
      formulas: sheets.map((s) => ({
        label: s.titleEn,
        latex: s.latex!,
        source: toCitation(s),
      })),
      sources: dedupeCitations(sheets.map(toCitation)),
    };
  }

  // STRICT ZERO-HALLUCINATION FALLBACK
  if (!hasDomainHit) {
    const closestTopics = dedupeCitations(matches.slice(0, 3).map((m) => toCitation(m.item)), 3);
    return {
      intent: 'OUT_OF_SCOPE',
      grounded: false,
      titleEn: 'Not in Local Syllabus Yet',
      titleBn: 'এই টপিকটি এখনও OXYVERSE সিলেবাসে যুক্ত হয়নি',
      summaryEn:
        'এই টপিকটি এখনও OXYVERSE সিলেবাসে যুক্ত হয়নি (Not in local syllabus yet). Because this assistant runs strictly offline on verified OXYVERSE materials, I will never invent an answer. Send this question straight to your teacher via the Doubt Box!',
      summaryBn:
        'এই টপিকটি এখনও OXYVERSE সিলেবাসে যুক্ত হয়নি (Not in local syllabus yet)। এই অ্যাসিস্ট্যান্ট শুধুমাত্র যাচাইকৃত লোকাল সিলেবাস থেকেই উত্তর দেয় — কোনো অনুমান করে না। নিচের বাটনে ট্যাপ করে প্রশ্নটি সরাসরি স্যারের কাছে পাঠাও!',
      closestTopics: closestTopics.length > 0 ? closestTopics : undefined,
      sources: closestTopics,
      outOfScopeQuery: query,
    };
  }

  const matchedItems = matches.map((m) => m.item);
  const top = matchedItems[0];

  // Progressive Socratic Hint Ladder (prefer actual DPP/Board/CBT/QR problem over overview mindmap)
  if (intent === 'STEP_HINT') {
    const problem =
      matchedItems.find((i) => i.type === 'question' || i.type === 'proof') ||
      matchedItems.find((i) => i.questionRef || i.steps?.length) ||
      top;
    const ladder = buildHintLadder(problem);
    return {
      intent: 'STEP_HINT',
      grounded: true,
      titleEn: `Socratic Hint Ladder · ${problem.chapter}`,
      titleBn: `ধাপে ধাপে হিন্ট · ${problem.chapter}`,
      summaryEn: 'Tap each stage below one by one so you solve it yourself before seeing the full walkthrough.',
      summaryBn: 'সরাসরি উত্তর না দেখে নিচের প্রতিটি ধাপ একে একে খুলে নিজে সমাধান করার চেষ্টা করো।',
      hintLadder: ladder,
      sources: dedupeCitations([toCitation(problem), ...matchedItems.slice(1, 4).map(toCitation)]),
    };
  }

  // On-the-fly 5-item Drill
  if (intent === 'GENERATE_DRILL') {
    const drill = pickDrillItems(matchedItems, context, index);
    return {
      intent: 'GENERATE_DRILL',
      grounded: true,
      titleEn: `${top.chapter} — ${drill.length}-Item Mini-Drill`,
      titleBn: `${top.chapter} — ${drill.length}টি প্রশ্নের মিনি-ড্রিল`,
      summaryEn: `Filtered exclusively from local OXYVERSE questions & flashcards for **${top.chapter}**.`,
      summaryBn: `**${top.chapter}** অধ্যায়ের লোকাল প্রশ্ন ও ফ্ল্যাশকার্ড থেকে তৈরি অনুশীলন।`,
      drillItems: drill,
      sources: dedupeCitations(drill.map(toCitation)),
    };
  }

  // Concept & Formula Card (FIND_FORMULA / EXPLAIN_CONCEPT)
  const formulaCandidates = matchedItems.filter((i) => i.latex && (i.type === 'formula' || i.type === 'flashcard' || i.type === 'mindmap'));
  const seenLatex = new Set<string>();
  const formulas: LocalFormulaEntry[] = [];
  for (const fc of formulaCandidates) {
    if (!fc.latex || seenLatex.has(fc.latex)) continue;
    seenLatex.add(fc.latex);
    formulas.push({
      label: fc.titleEn,
      latex: fc.latex,
      source: toCitation(fc),
    });
    if (formulas.length >= 4) break;
  }

  const example = matchedItems.find((i) => (i.type === 'question' || i.type === 'proof') && i.id !== top.id)
    || matchedItems.find((i) => i.type === 'question' || i.type === 'proof');

  // Prefer concept/formula/mindmap summary item for header card when available
  const conceptItem =
    matchedItems.find((i) => i.type === 'formula' || i.type === 'mindmap' || i.type === 'flashcard' || i.type === 'video') ||
    top;

  const sources = dedupeCitations(
    [conceptItem, ...matchedItems.slice(0, 5), ...(example ? [example] : [])].map(toCitation),
    6
  );

  return {
    intent,
    grounded: true,
    titleEn: conceptItem.titleEn,
    titleBn: conceptItem.titleBn,
    summaryEn: conceptItem.bodyEn,
    summaryBn: conceptItem.bodyBn,
    formulas: formulas.length > 0 ? formulas : undefined,
    example: example && example.id !== conceptItem.id ? example : undefined,
    sources,
  };
}
