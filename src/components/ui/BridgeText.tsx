import React, { useMemo } from 'react';
import { Lang } from '../../types';
import { MathText } from '../../utils/math';
import { cn } from '../../utils/cn';

/**
 * Pedagogical Bridge Dictionary: maps WBBSE Bengali science/math phrases
 * to their standard NCERT / NEET / JEE English equivalents so students
 * transition smoothly while reading in comfortable Bengali.
 */
const BRIDGE_TERMS: [string, string][] = [
  ['দ্বিঘাত সমীকরণ', 'Quadratic Equation'],
  ['দ্বিঘাত করণী', 'Quadratic Surd'],
  ['করণী নিরসক উৎপাদক', 'Rationalising Factor'],
  ['নিরূপক', 'Discriminant'],
  ['বাস্তব বীজ', 'Real Roots'],
  ['অন্যোন্যক', 'Reciprocal'],
  ['ক্রমিক সমানুপাতী', 'Continued Proportion'],
  ['সরল সুদ', 'Simple Interest'],
  ['চক্রবৃদ্ধি সুদ', 'Compound Interest'],
  ['পরম শূন্য উষ্ণতা', 'Absolute Zero'],
  ['বাষ্পঘনত্ব', 'Vapour Density'],
  ['আণবিক ভর', 'Molar Mass'],
  ['হ্রস্বদৃষ্টি', 'Myopia'],
  ['দীর্ঘদৃষ্টি', 'Hypermetropia'],
  ['অবতল লেন্স', 'Concave Lens'],
  ['উত্তল লেন্স', 'Convex Lens'],
  ['তুল্য রোধ', 'Equivalent Resistance'],
  ['সমান্তরাল সমবায়', 'Parallel Combination'],
  ['সমান্তরাল সমবায়ে', 'Parallel Combination'],
  ['ওহমের সূত্র', "Ohm's Law"],
  ['বিভব-প্রভেদ', 'Potential Difference'],
  ['ত্রিবন্ধন', 'Triple Covalent Bond'],
  ['তেজস্ক্রিয় নিউক্লিয়াস', 'Radioactive Nucleus'],
  ['ভরসংখ্যা', 'Mass Number'],
  ['পারমাণবিক সংখ্যা', 'Atomic Number'],
  ['অসম্পৃক্ত হাইড্রোকার্বন', 'Unsaturated Hydrocarbon'],
  ['সম্পৃক্ত', 'Saturated'],
  ['তির্যক উচ্চতা', 'Slant Height'],
  ['সমগ্রতলের ক্ষেত্রফল', 'Total Surface Area'],
  ['বক্রতলের ক্ষেত্রফল', 'Curved Surface Area'],
  ['স্পর্শক', 'Tangent'],
  ['উন্নতি কোণ', 'Angle of Elevation'],
  ['অবনতি কোণ', 'Angle of Depression'],
  ['দৃষ্টিরেখা', 'Line of Sight'],
  ['অনুভূমিক রেখা', 'Horizontal Line'],
  ['সংখ্যাগুরুমান', 'Mode'],
  ['মধ্যমা', 'Median'],
  ['গড়', 'Mean'],
  ['গড়', 'Mean'],
  ['পূরক কোণ', 'Complementary Angle'],
  ['ফোকাস দৈর্ঘ্য', 'Focal Length'],
  ['বক্রতা ব্যাসার্ধ', 'Radius of Curvature'],
  ['প্রসারণ গুণাঙ্ক', 'Expansion Coefficient'],
  ['মোলার', 'Molarity'],
  ['সরণ', 'Displacement'],
];

/**
 * Splits Bengali prose so matched scientific/math keywords render inline
 * with crisp English NEET/JEE terminology pills alongside KaTeX formulas.
 */
export const BridgeText: React.FC<{
  textBn: string;
  textEn: string;
  lang: Lang;
  className?: string;
}> = ({ textBn, textEn, lang, className }) => {
  const parts = useMemo(() => {
    if (lang !== 'bridge') return null;

    // Collect matches without overlapping ranges
    type Hit = { start: number; end: number; bn: string; en: string };
    const hits: Hit[] = [];
    for (const [bn, en] of BRIDGE_TERMS) {
      let from = 0;
      while (from < textBn.length) {
        const idx = textBn.indexOf(bn, from);
        if (idx === -1) break;
        const end = idx + bn.length;
        const overlaps = hits.some((h) => !(end <= h.start || idx >= h.end));
        if (!overlaps) {
          hits.push({ start: idx, end, bn, en });
        }
        from = end;
      }
    }
    hits.sort((a, b) => a.start - b.start);

    const nodes: React.ReactNode[] = [];
    let cursor = 0;
    hits.forEach((h, i) => {
      if (h.start > cursor) {
        nodes.push(<MathText key={`t-${i}`} text={textBn.slice(cursor, h.start)} />);
      }
      nodes.push(
        <span key={`b-${i}`} className="inline">
          {h.bn}
          <span className="bridge-term">{h.en}</span>
        </span>
      );
      cursor = h.end;
    });
    if (cursor < textBn.length) {
      nodes.push(<MathText key="tail" text={textBn.slice(cursor)} />);
    }
    return nodes;
  }, [lang, textBn]);

  if (lang === 'en') {
    return <MathText text={textEn} className={className} />;
  }
  if (lang === 'bn') {
    return (
      <span lang="bn" className={cn('bn-text', className)}>
        <MathText text={textBn} />
      </span>
    );
  }
  return (
    <span lang="bn" className={cn('bn-text', className)}>
      {parts}
    </span>
  );
};

export const LangModeSwitch: React.FC<{
  value: Lang;
  onChange: (lang: Lang) => void;
  compact?: boolean;
  className?: string;
}> = ({ value, onChange, compact = false, className }) => {
  const options: { id: Lang; label: string; title: string }[] = [
    { id: 'bn', label: 'বাংলা', title: 'Bengali' },
    { id: 'bridge', label: compact ? 'Bridge' : 'Bridge (বাংলা+EN)', title: 'Bengali with English NEET/JEE keywords' },
    { id: 'en', label: 'EN', title: 'English' },
  ];

  return (
    <div
      role="group"
      aria-label="Language mode"
      className={cn('inline-flex items-center rounded-xl border border-border bg-bg p-0.5 gap-0.5 shrink-0', className)}
    >
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          title={opt.title}
          aria-pressed={value === opt.id}
          onClick={() => onChange(opt.id)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap',
            value === opt.id
              ? 'bg-accent text-on-accent shadow-xs'
              : 'text-text-muted hover:text-text'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};
