import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe, CheckCircle2, Layers } from 'lucide-react';
import { FLASH_CARDS } from '../../data/seed';
import { useApp } from '../../store';
import { Badge, Button } from '../../components/ui/Primitives';
import { MathBlock, MathText } from '../../utils/math';
import { cn } from '../../utils/cn';

export const FlashCardsView: React.FC = () => {
  const { state, setLanguage, toggleFlashcardMastered, playClick, pushToast } = useApp();
  const lang = state.settings.language;
  const bn = lang === 'bn';

  const [chapter, setChapter] = useState('ALL');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const chapters = useMemo(() => {
    const map = new Map<string, string>();
    FLASH_CARDS.forEach((c) => map.set(c.chapterEn, c.chapterBn));
    return Array.from(map.entries());
  }, []);

  const cards = useMemo(
    () => FLASH_CARDS.filter((c) => chapter === 'ALL' || c.chapterEn === chapter),
    [chapter]
  );

  const current = cards[index] || cards[0];
  const progress = current ? state.flashcardProgress[current.id] : undefined;
  const masteredCount = FLASH_CARDS.filter((c) => state.flashcardProgress[c.id]?.mastered).length;

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [chapter]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Space)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % cards.length);
        setFlipped(false);
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + cards.length) % cards.length);
        setFlipped(false);
      } else if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cards.length]);

  if (!current) return null;

  const go = (delta: number) => {
    playClick();
    setFlipped(false);
    setIndex((i) => (i + delta + cards.length) % cards.length);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Flash Card</h1>
          <p className="text-xs text-text-muted mt-0.5">
            {masteredCount} / {FLASH_CARDS.length} formulas mastered · Space to flip, arrows to switch
          </p>
        </div>
        <button
          type="button"
          aria-label="Switch Language"
          onClick={() => {
            playClick();
            setLanguage(bn ? 'en' : 'bn');
          }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-bold text-text hover:border-gold cursor-pointer"
        >
          <Globe className="w-4 h-4 text-gold" />
          {bn ? 'বাংলা → English' : 'English → বাংলা'}
        </button>
      </div>

      {/* Chapter Dropdown + Scrollable Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 shrink-0">
          <Layers className="w-3.5 h-3.5 text-gold" />
          <select
            aria-label="All Chapters Menu"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            className="bg-transparent text-xs font-semibold text-text focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-surface text-text">All Chapters</option>
            {chapters.map(([en, bnLabel]) => (
              <option key={en} value={en} className="bg-surface text-text">
                {bn ? bnLabel : en}
              </option>
            ))}
          </select>
        </div>

        {chapters.map(([en, bnLabel]) => {
          const active = chapter === en;
          return (
            <button
              key={en}
              type="button"
              onClick={() => {
                playClick();
                setChapter(active ? 'ALL' : en);
              }}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0',
                active
                  ? 'border-accent bg-[var(--accent-soft)] text-text'
                  : 'border-border bg-surface text-text-muted hover:text-text'
              )}
            >
              ⚡ {bn ? bnLabel : en}
            </button>
          );
        })}
      </div>

      {/* 3D Flip Card */}
      <div className="mx-auto max-w-2xl">
        <div className="perspective-1200">
          <div
            role="button"
            tabIndex={0}
            aria-label="Flip formula card"
            onClick={() => {
              playClick('flip');
              setFlipped((f) => !f);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                playClick('flip');
                setFlipped((f) => !f);
              }
            }}
            className={cn(
              'transform-style-3d relative min-h-[340px] sm:min-h-[360px] w-full cursor-pointer',
              flipped && 'rotate-y-180'
            )}
          >
            {/* Front Face */}
            <div className="backface-hidden absolute inset-0 rounded-3xl border border-border bg-surface p-6 sm:p-8 flex flex-col justify-between shadow-[var(--card-shadow)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gold truncate">
                  ⚡ {bn ? current.chapterBn : current.chapterEn}
                </span>
                <div
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-bg px-2 py-1 text-xs font-bold text-text"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label="Previous Card"
                    onClick={() => go(-1)}
                    className="p-0.5 hover:text-gold cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-1.5 font-mono">
                    {index + 1} / {cards.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next Card"
                    onClick={() => go(1)}
                    className="p-0.5 hover:text-gold cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-center space-y-4 my-auto py-4">
                {progress?.mastered && <Badge tone="success">Mastered · Box {progress.box}</Badge>}
                <h2 className="text-xl sm:text-2xl font-extrabold text-text">
                  {bn ? current.titleBn : current.titleEn}
                </h2>
                <MathText
                  text={bn ? current.promptBn : current.promptEn}
                  className="block text-sm sm:text-base text-text-muted max-w-md mx-auto leading-relaxed"
                />
              </div>

              <p className="text-center text-xs text-text-muted">Click or tap card to flip formula</p>
            </div>

            {/* Back Face */}
            <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-3xl border border-gold/40 bg-gradient-to-br from-surface-raised to-surface p-6 sm:p-8 flex flex-col justify-between shadow-[var(--card-shadow)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gold truncate">
                  {bn ? current.chapterBn : current.chapterEn}
                </span>
                <Badge tone="accent">Answer &amp; Rule</Badge>
              </div>

              <div className="space-y-4 my-auto py-2">
                {current.formula && (
                  <div className="rounded-2xl border border-border bg-bg/70 px-4 py-3 text-center text-gold overflow-x-auto">
                    <MathBlock tex={current.formula} />
                  </div>
                )}
                <MathText
                  text={bn ? current.answerBn : current.answerEn}
                  className="block text-sm sm:text-base text-text text-center leading-relaxed"
                />
                <div className="rounded-xl border border-gold/30 bg-[var(--gold-soft)] p-3 text-xs text-gold text-center">
                  <MathText text={bn ? current.tipBn : current.tipEn} />
                </div>
              </div>

              <p className="text-center text-xs text-text-muted">Tap again to flip back</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" size="sm" onClick={() => go(-1)}>
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>
          <Button
            variant={progress?.mastered ? 'secondary' : 'gold'}
            size="md"
            onClick={() => {
              const wasMastered = Boolean(progress?.mastered);
              toggleFlashcardMastered(current.id);
              playClick('success');
              pushToast(wasMastered ? 'Returned to practice deck.' : 'Marked Mastered! +15 XP', 'success');
            }}
          >
            <CheckCircle2 className="w-4 h-4" />
            {progress?.mastered ? 'Mastered ✓' : 'Mark Mastered'}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => go(1)}>
            Next <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
