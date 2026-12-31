import { KnowledgeItem, ScoredMatch, StudentIntent } from './types';

/**
 * Curated Banglish <-> Bengali <-> English science & math synonym clusters.
 * Any query token matching a word in a cluster expands to include its canonical
 * English & Bengali terms so bilingual searches hit exact local curriculum items.
 */
const SYNONYM_CLUSTERS: string[][] = [
  ['formula', 'formulas', 'sutro', 'sutra', 'shutro', 'সূত্র', 'সূত্রাবলি'],
  ['quadratic', 'dwighat', 'dighat', 'dvighat', 'দ্বিঘাত', 'একচলবিশিষ্ট', 'sridhar', 'acharya', 'শ্রীধর'],
  ['equation', 'equations', 'somikoron', 'samikaran', 'somikaran', 'সমীকরণ'],
  ['root', 'roots', 'bij', 'beej', 'বীজ', 'বীজদ্বয়', 'বীজদ্বয়ের', 'vieta', 'reciprocal', 'অন্যোন্যক'],
  ['discriminant', 'nirupok', 'niropok', 'নিরূপক'],
  ['surd', 'surds', 'koroni', 'karani', 'করণী', 'rationalise', 'rationalising', 'conjugate', 'অনুবন্ধী'],
  ['ratio', 'proportion', 'onupat', 'anupat', 'somanupat', 'samanupat', 'অনুপাত', 'সমানুপাত', 'componendo', 'dividendo', 'addendo', 'ক্রমিক'],
  ['variation', 'bhed', 'ved', 'ভেদ', 'joint', 'inverse', 'যৌগিক'],
  ['trigonometry', 'trig', 'trikonomiti', 'trikonmiti', 'ত্রিকোণমিতি', 'sin', 'cos', 'tan', 'sec', 'cot', 'csc', 'cosec', 'identities', 'অভেদ'],
  ['heights', 'distances', 'ucchota', 'durotto', 'উচ্চতা', 'দূরত্ব', 'elevation', 'depression', 'উন্নতি', 'অবনতি', 'tower', 'স্তম্ভ'],
  ['complementary', 'purak', 'purok', 'পূরক'],
  ['mensuration', 'porimiti', 'parimiti', 'পরিমিতি', 'volume', 'ayoton', 'ayatan', 'area', 'khetrofol', 'kshetrofol', 'আয়তন', 'আয়তন', 'ক্ষেত্রফল', 'surface', 'tsa', 'csa', 'radius', 'byasardho', 'ব্যাসার্ধ'],
  ['cone', 'shonku', 'shanku', 'শঙ্কু', 'slant', 'তির্যক'],
  ['sphere', 'hemisphere', 'golok', 'ordhogolok', 'গোলক', 'অর্ধগোলক', 'নিরেট'],
  ['cylinder', 'cuboid', 'cube', 'চোঙ', 'আয়তঘন', 'ঘনক'],
  ['interest', 'sud', 'shud', 'সুদ', 'simple', 'compound', 'সরল', 'চক্রবৃদ্ধি', 'partnership', 'অংশীদারি', 'ci', 'si'],
  ['circle', 'circles', 'britto', 'britta', 'বৃত্ত', 'tangent', 'sporshok', 'স্পর্শক', 'cyclic', 'secant', 'ছেদক', 'pythagoras', 'পিথাগোরাস'],
  ['similarity', 'thales', 'সদৃশতা', 'থ্যালেস'],
  ['statistics', 'stat', 'stats', 'rashibigyan', 'রাশিবিজ্ঞান', 'mean', 'gor', 'গড়', 'গড়', 'median', 'moddhoma', 'মধ্যমা', 'mode', 'সংখ্যাগুরুমান', 'ogive', 'ওজাইভ'],
  ['gas', 'gases', 'boyle', 'charles', 'গ্যাস', 'গ্যাসের', 'বয়েল', 'বয়েল', 'চার্লস', 'kelvin', 'absolute', 'পরম', 'stp'],
  ['vapour', 'vapor', 'density', 'baspoghono', 'বাষ্পঘনত্ব', 'molar', 'mass', 'আণবিক', 'ভর', 'stoichiometry', 'mole', 'মোল'],
  ['thermal', 'heat', 'expansion', 'tap', 'prosharon', 'প্রসারণ', 'তাপ', 'তাপীয়', 'গুণাঙ্ক'],
  ['light', 'optics', 'alo', 'আলো', 'mirror', 'dorpon', 'দর্পণ', 'lens', 'লেন্স', 'prism', 'প্রিজম', 'snell', 'স্নেল', 'dispersion', 'বিচ্ছুরণ', 'myopia', 'hypermetropia', 'হ্রস্বদৃষ্টি', 'দীর্ঘদৃষ্টি', 'concave', 'convex', 'অবতল', 'উত্তল', 'refraction', 'প্রতিসরণ', 'focal', 'ফোকাস'],
  ['electricity', 'current', 'cholotorit', 'torit', 'চলতড়িৎ', 'চলতড়িৎ', 'তড়িৎ', 'তড়িৎ', 'ohm', 'ওহম', 'ohms', 'resistance', 'resistor', 'rodh', 'রোধ', 'wire', 'তার', 'stretched', 'parallel', 'সমান্তরাল', 'series', 'শ্রেণি', 'bot', 'kwh', 'joule', 'জুল', 'bulb', 'বাল্ব', 'power', 'ক্ষমতা'],
  ['radioactivity', 'radioactive', 'nucleus', 'nuclear', 'tejoskrio', 'তেজস্ক্রিয়', 'তেজস্ক্রিয়', 'নিউক্লিয়াস', 'alpha', 'beta', 'gamma'],
  ['chemistry', 'chem', 'organic', 'joibo', 'জৈব', 'hydrocarbon', 'হাইড্রোকার্বন', 'alkane', 'alkene', 'alkyne', 'অ্যালকেন', 'bromine', 'ব্রোমিন', 'bonding', 'covalent', 'ত্রিবন্ধন', 'periodic', 'পর্যায়', 'electrolysis', 'ammonia'],
  ['routine', 'planner', 'study', 'plan', 'রুটিন', 'পরিকল্পনা', '60-day', 'timetable'],
  // Common Banglish / Bengali physics terms kept for clean normalization (still out-of-scope if absent in seed)
  ['motion', 'goti', 'গতি', 'velocity', 'beg', 'বেগ'],
  ['molarity', 'মোলারিটি'],
  ['quantity', 'poriman', 'পরিমাণ'],
];

const SYNONYM_LOOKUP = new Map<string, string[]>();
for (const cluster of SYNONYM_CLUSTERS) {
  for (const term of cluster) {
    const key = term.toLowerCase();
    const existing = SYNONYM_LOOKUP.get(key) || [];
    for (const alt of cluster) {
      const a = alt.toLowerCase();
      if (!existing.includes(a)) existing.push(a);
    }
    SYNONYM_LOOKUP.set(key, existing);
  }
}

const STOP_WORDS = new Set([
  // English filler
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'to', 'of', 'in', 'on', 'at', 'for',
  'by', 'with', 'and', 'or', 'as', 'it', 'this', 'that', 'these', 'those', 'me', 'my', 'i',
  'you', 'your', 'can', 'do', 'does', 'how', 'what', 'why', 'when', 'where', 'which', 'who',
  'give', 'show', 'tell', 'explain', 'find', 'please', 'about', 'from', 'all', 'get', 'some',
  'need', 'want', 'help', 'have', 'has', 'won', 'did',
  // Intent-only words excluded from topic grounding check
  'formula', 'formulas', 'hint', 'step', 'steps', 'solve', 'quiz', 'practice', 'drill', 'test',
  'mistake', 'mistakes', 'weak', 'revise', 'revision', 'chapter', 'topic', 'questions', 'question',
  // Banglish filler
  'er', 'ta', 'ti', 'ki', 'kivabe', 'kibhabe', 'dao', 'dekhao', 'amake', 'amar', 'ei', 'hoi',
  'hoy', 'ache', 'koro', 'bolo', 'korbo', 'theke', 'shob', 'sob', 'proshno', 'prashno',
  // Bengali filler
  'কী', 'কি', 'কেন', 'কত', 'কোন', 'কোথায়', 'কীরূপ', 'এর', 'ও', 'এবং', 'বা', 'হয়', 'হয়', 'আছে', 'করো', 'বলো', 'দাও', 'দেখাও', 'আমার',
  'এই', 'থেকে', 'সব', 'জন্য', 'বলতে', 'বোঝো', 'কীভাবে', 'করবো', 'সূত্র', 'প্রশ্ন', 'অধ্যায়', 'অধ্যায়ের',
  'অধ্যায়ের', 'টপিক', 'হিন্ট', 'ধাপে', 'অনুশীলন', 'প্র্যাকটিস', 'দেখতে', 'চাই', 'ভুলগুলো', 'দুর্বল',
]);

const INTENT_ONLY_KEYWORDS = new Set([
  'sutro', 'sutra', 'shutro', 'formula', 'formulas', 'সূত্র', 'সূত্রাবলি',
  'hint', 'step', 'steps', 'solve', 'walkthrough', 'হিন্ট', 'ধাপে', 'কীভাবে', 'করবো',
  'quiz', 'practice', 'drill', 'test', 'mcq', 'প্র্যাকটিস', 'অনুশীলন', 'প্রশ্ন', 'টি', '5', '৫',
  'mistake', 'mistakes', 'weak', 'bhul', 'durbol', 'ভুল', 'ভুলগুলো', 'দুর্বল', 'revise', 'revision',
  'routine', 'plan', 'show', 'explain', 'all', 'chapter', 'topic',
]);

const NORMALIZE_REGEX = /[^\p{L}\p{M}\p{N}+\-^]/gu;

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(NORMALIZE_REGEX, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

export function extractContentTokens(query: string): string[] {
  return tokenize(query).filter((t) => !STOP_WORDS.has(t) && !/^\d+$/.test(t));
}

function expandWithSynonyms(tokens: string[]): string[] {
  const expanded = new Set<string>();
  for (const t of tokens) {
    expanded.add(t);
    const alts = SYNONYM_LOOKUP.get(t);
    if (alts) {
      for (const a of alts) expanded.add(a);
    }
  }
  return Array.from(expanded);
}

function levenshtein1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a === b) return true;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < a.length || j < b.length) edits++;
  return edits <= 1;
}

export function detectIntent(query: string): StudentIntent {
  const q = query.toLowerCase();

  if (
    /(my mistake|weak chapter|weak topic|error|backlog|bhul|durbol|ভুল|দুর্বল|মিস্টেক|রিভিশন প্ল্যান|recovery)/i.test(q) &&
    !/([5৫]\s*(ti|টি)?\s*(question|proshno|প্রশ্ন)|quiz|drill|practice|প্র্যাকটিস|অনুশীলন)/i.test(q)
  ) {
    return 'REVISE_WEAK';
  }
  if (
    /(quiz|drill|practice|test dao|mcq|প্র্যাকটিস|অনুশীলন|[5৫]\s*টি\s*প্রশ্ন|[5৫]\s*questions)/i.test(q)
  ) {
    return 'GENERATE_DRILL';
  }
  if (
    /(hint|step[- ]?by[- ]?step|how to solve|solve |kivabe|kibhabe|ধাপে ধাপে|হিন্ট|সমাধানের ধাপ|কীভাবে করবো)/i.test(q)
  ) {
    return 'STEP_HINT';
  }
  if (
    /(formula|formulas|equation of|sutro|sutra|shutro|সূত্র|ফর্মুলা)/i.test(q)
  ) {
    return 'FIND_FORMULA';
  }
  return 'EXPLAIN_CONCEPT';
}

interface PreparedDoc {
  item: KnowledgeItem;
  titleTokens: string[];
  tagTokens: string[];
  bodyTokens: string[];
  latexTokens: string[];
  allTokenSet: Set<string>;
  docLen: number;
}

let cachedPrepared: PreparedDoc[] | null = null;
let cachedIndexRef: KnowledgeItem[] | null = null;
let cachedDf: Map<string, number> = new Map();
let cachedAvgLen = 1;

function prepareCorpus(index: KnowledgeItem[]) {
  if (cachedPrepared && cachedIndexRef === index) {
    return { docs: cachedPrepared, df: cachedDf, avgLen: cachedAvgLen };
  }

  const df = new Map<string, number>();
  let totalLen = 0;

  const docs: PreparedDoc[] = index.map((item) => {
    const titleTokens = tokenize(`${item.titleEn} ${item.titleBn}`);
    const tagTokens = tokenize(`${item.chapter} ${item.subject} ${item.tags.join(' ')}`);
    const bodyTokens = tokenize(`${item.bodyEn} ${item.bodyBn}`);
    const latexTokens = tokenize(item.latex || '');

    const allTokenSet = new Set([...titleTokens, ...tagTokens, ...bodyTokens, ...latexTokens]);
    for (const tok of allTokenSet) {
      df.set(tok, (df.get(tok) || 0) + 1);
    }
    const docLen = titleTokens.length + tagTokens.length + bodyTokens.length;
    totalLen += docLen;
    return { item, titleTokens, tagTokens, bodyTokens, latexTokens, allTokenSet, docLen };
  });

  cachedIndexRef = index;
  cachedPrepared = docs;
  cachedDf = df;
  cachedAvgLen = docs.length ? totalLen / docs.length : 1;

  return { docs, df, avgLen: cachedAvgLen };
}

function tokenMatchWeight(qTok: string, docTokens: string[]): number {
  let count = 0;
  for (const d of docTokens) {
    if (d === qTok) {
      count += 1;
    } else if (qTok.length >= 4 && d.length >= 4 && (d.startsWith(qTok) || qTok.startsWith(d))) {
      count += 0.65;
    } else if (qTok.length >= 5 && d.length >= 5 && levenshtein1(qTok, d)) {
      count += 0.55;
    }
  }
  return count;
}

/**
 * Ranks local KnowledgeItems using BM25 + field weighting + fuzzy/typo tolerance
 * + Banglish/Bengali/English synonym expansion.
 *
 * Returns `hasDomainHit` so zero-hallucination fallback triggers accurately
 * whenever a query mentions concepts completely outside the local syllabus.
 */
export function searchLocalCorpus(
  query: string,
  index: KnowledgeItem[],
  topK = 8
): { matches: ScoredMatch[]; hasDomainHit: boolean; contentTokens: string[] } {
  const { docs, df, avgLen } = prepareCorpus(index);
  const rawTokens = tokenize(query);
  const contentTokens = extractContentTokens(query).filter((t) => !INTENT_ONLY_KEYWORDS.has(t));

  if (contentTokens.length === 0) {
    // Query was purely intent ("show formulas", "my mistakes", "quiz me")
    return { matches: [], hasDomainHit: false, contentTokens: rawTokens };
  }

  // Group expanded tokens back per original content token so we verify
  // that at least one real topic token actually hit the syllabus.
  const tokenGroups = contentTokens.map((t) => ({
    orig: t,
    alts: expandWithSynonyms([t]),
  }));

  const N = docs.length;
  const k1 = 1.2;
  const b = 0.75;
  const results: ScoredMatch[] = [];
  let topHasTitleOrTagHit = false;

  for (const doc of docs) {
    let score = 0;
    let docTitleTagHits = 0;
    const matchedTerms = new Set<string>();
    const norm = 1 - b + b * (doc.docLen / Math.max(1, avgLen));

    for (const group of tokenGroups) {
      let bestGroupScore = 0;
      let hitLabel = '';
      let matchedAnyAlt = false;
      let groupTitleOrTag = false;

      for (const alt of group.alts) {
        const tfTitle = tokenMatchWeight(alt, doc.titleTokens);
        const tfTag = tokenMatchWeight(alt, doc.tagTokens);
        const tfBody = tokenMatchWeight(alt, doc.bodyTokens);
        const tfLatex = tokenMatchWeight(alt, doc.latexTokens);

        const weightedTf = tfTitle * 3.0 + tfTag * 2.5 + tfBody * 1.0 + tfLatex * 1.2;
        if (weightedTf <= 0) continue;

        const docFreq = df.get(alt) || 1;
        const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
        const bm25 = idf * ((weightedTf * (k1 + 1)) / (weightedTf + k1 * norm));

        // Slight preference for direct query term vs synonym expansion
        const bonus = alt === group.orig ? 1.15 : 0.95;
        const candidate = bm25 * bonus;
        if (candidate > bestGroupScore) {
          bestGroupScore = candidate;
          hitLabel = group.orig;
          matchedAnyAlt = true;
          groupTitleOrTag = tfTitle > 0 || tfTag > 0;
        }
      }

      if (matchedAnyAlt) {
        score += bestGroupScore;
        matchedTerms.add(hitLabel);
        if (groupTitleOrTag) docTitleTagHits++;
      }
    }

    if (score > 0.6) {
      // Bonus when multiple distinct query concepts co-occur in the same item
      const coverage = matchedTerms.size / tokenGroups.length;
      const finalScore = score * (0.75 + 0.5 * coverage);
      results.push({
        item: doc.item,
        score: Number(finalScore.toFixed(3)),
        matchedTerms: Array.from(matchedTerms),
      });
      if (docTitleTagHits > 0 && coverage >= 0.5) {
        // Track strongest title/tag grounding separately via tag
        (results[results.length - 1] as ScoredMatch & { _strong?: boolean })._strong =
          coverage >= 0.6 || (docTitleTagHits >= 1 && tokenGroups.length === 1);
      }
    }
  }

  results.sort((a, b) => b.score - a.score);
  const top = results[0] as (ScoredMatch & { _strong?: boolean }) | undefined;
  const topScore = top?.score || 0;
  const topCoverage = top ? top.matchedTerms.length / tokenGroups.length : 0;
  topHasTitleOrTagHit = Boolean(top?._strong);

  // Strict anti-hallucination gate:
  // - Single content token: must score strongly (>= 2.5) and hit title/tags
  // - Multi-token query: require >= 60% token coverage with meaningful BM25 score
  const hasDomainHit =
    results.length > 0 &&
    topScore >= 2.5 &&
    ((tokenGroups.length === 1 && topHasTitleOrTagHit) ||
      (tokenGroups.length >= 2 && topCoverage >= 0.6));

  return {
    matches: results.slice(0, topK),
    hasDomainHit,
    contentTokens,
  };
}
