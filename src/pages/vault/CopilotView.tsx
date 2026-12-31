import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Calculator,
  ShieldCheck,
  BookOpen,
  Lightbulb,
  CheckCircle2,
  XCircle,
  MessageSquarePlus,
  ChevronDown,
  ChevronUp,
  Target,
  FileText,
  Play,
  Brain,
  Zap,
  PenTool,
  AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { BridgeText, LangModeSwitch } from '../../components/ui/BridgeText';
import { MathBlock, MathText } from '../../utils/math';
import { useApp } from '../../store';
import {
  getIndexStats,
  KnowledgeItem,
  KnowledgeType,
  LocalAiResponse,
  queryLocalAI,
  SourceCitation,
} from '../../services/localAI';
import { getCopilotStatus } from '../../services/ai/provider';
import { Lang } from '../../types';
import { cn } from '../../utils/cn';

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  latex?: string;
  response?: LocalAiResponse;
}

const SOURCE_ICON: Record<KnowledgeType, React.ReactNode> = {
  formula: <FileText className="w-3 h-3 shrink-0" />,
  mindmap: <Brain className="w-3 h-3 shrink-0" />,
  question: <Target className="w-3 h-3 shrink-0" />,
  flashcard: <Zap className="w-3 h-3 shrink-0" />,
  video: <Play className="w-3 h-3 shrink-0" />,
  proof: <PenTool className="w-3 h-3 shrink-0" />,
};

function solveQuadratic(a: number, b: number, c: number): { text: string; latex?: string } {
  if (a === 0) return { text: 'Coefficient $a$ cannot be $0$ for a quadratic equation!' };
  const D = b * b - 4 * a * c;
  if (D > 0) {
    const r1 = ((-b + Math.sqrt(D)) / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
    const r2 = ((-b - Math.sqrt(D)) / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
    return {
      text: `Discriminant $D = ${b}^2 - 4(${a})(${c}) = ${D} > 0$ ⇒ **two distinct real roots**: $x_1 = ${r1}$ and $x_2 = ${r2}$.`,
      latex: `x = \\frac{-(${b}) \\pm \\sqrt{${D}}}{2(${a})} = ${r1},\\; ${r2}`,
    };
  }
  if (D === 0) {
    const r = (-b / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
    return {
      text: `Discriminant $D = 0$ ⇒ **two equal real roots**: $x = ${r}$.`,
      latex: `x = -\\frac{${b}}{2(${a})} = ${r}`,
    };
  }
  const real = (-b / (2 * a)).toFixed(2);
  const imag = (Math.sqrt(-D) / (2 * a)).toFixed(2);
  return {
    text: `Discriminant $D = ${D} < 0$ ⇒ **no real roots** (complex conjugates).`,
    latex: `x = ${real} \\pm ${imag}i`,
  };
}

const SourceChipBar: React.FC<{
  sources: SourceCitation[];
  onNavigate: (route: string) => void;
}> = ({ sources, onNavigate }) => {
  if (!sources.length) return null;
  return (
    <div className="pt-2 border-t border-border/60 space-y-1.5">
      <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
        <BookOpen className="w-3 h-3 text-gold" /> Verified Local Sources
      </div>
      <div className="flex flex-wrap gap-1.5">
        {sources.map((src) => (
          <button
            key={`${src.id}-${src.route}`}
            type="button"
            onClick={() => onNavigate(src.route)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg/80 px-2.5 py-1 text-[11px] font-semibold text-text hover:border-gold hover:text-gold transition-colors cursor-pointer max-w-full"
          >
            {SOURCE_ICON[src.type]}
            <span className="truncate max-w-[200px] sm:max-w-[260px]">{src.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const HintLadderCard: React.FC<{
  ladder: NonNullable<LocalAiResponse['hintLadder']>;
  lang: Lang;
  onUnlock: () => void;
}> = ({ ladder, lang, onUnlock }) => {
  const [unlockedLevel, setUnlockedLevel] = useState<number>(1);

  return (
    <div className="rounded-xl border border-gold/35 bg-bg/70 p-3 space-y-2.5">
      <div className="text-xs font-bold text-gold flex items-center gap-1.5">
        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
        <span className="truncate">{ladder.itemTitle}</span>
      </div>

      <div className="space-y-2">
        {ladder.levels.map((lvl) => {
          const open = lvl.level <= unlockedLevel;
          return (
            <div
              key={lvl.level}
              className={cn(
                'rounded-xl border p-2.5 text-xs space-y-1.5 transition-all',
                open ? 'border-accent/35 bg-surface' : 'border-dashed border-border bg-surface/40'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-text">
                  {lang === 'en' ? lvl.titleEn : lvl.titleBn}
                </span>
                {!open && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      onUnlock();
                      setUnlockedLevel(lvl.level);
                    }}
                    className="py-1 px-2 text-[11px]"
                  >
                    Reveal Level {lvl.level} <ChevronDown className="w-3 h-3" />
                  </Button>
                )}
              </div>
              {open && (
                <div className="space-y-1.5 text-text/95">
                  <BridgeText
                    textBn={lvl.contentBn}
                    textEn={lvl.contentEn}
                    lang={lang}
                    className="block leading-relaxed"
                  />
                  {lvl.latex && (
                    <div className="rounded-lg bg-bg px-2.5 py-2 text-gold overflow-x-auto">
                      <MathBlock tex={lvl.latex} />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {unlockedLevel > 1 && (
        <button
          type="button"
          onClick={() => setUnlockedLevel(1)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-muted hover:text-text cursor-pointer"
        >
          <ChevronUp className="w-3 h-3" /> Collapse Hints
        </button>
      )}
    </div>
  );
};

const MiniDrillCard: React.FC<{
  items: KnowledgeItem[];
  lang: Lang;
  onCheck: (correct: boolean) => void;
}> = ({ items, lang, onCheck }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const q = item.questionRef;
        const isRev = Boolean(revealed[item.id]);
        const userVal = (answers[item.id] || '').trim();
        const isCorrect = q
          ? q.kind === 'mcq'
            ? userVal.toUpperCase() === q.correctOption
            : q.kind === 'numerical' && userVal !== ''
            ? Math.abs(Number(userVal) - (q.correctNumeric ?? 0)) <= (q.numericTolerance ?? 0.05)
            : false
          : true;

        return (
          <div key={item.id} className="rounded-xl border border-border bg-bg/70 p-3 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-bold text-gold">#{idx + 1} · {item.chapter}</span>
              <Badge tone="muted">{item.sourceLabel}</Badge>
            </div>

            <BridgeText
              textBn={q ? q.promptBn : item.bodyBn}
              textEn={q ? q.promptEn : item.titleEn}
              lang={lang}
              className="block text-text font-medium leading-relaxed"
            />

            {q?.kind === 'mcq' && q.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {q.options.map((opt) => {
                  const chosen = userVal === opt.id;
                  const showRight = isRev && opt.id === q.correctOption;
                  const showWrong = isRev && chosen && opt.id !== q.correctOption;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setAnswers((p) => ({ ...p, [item.id]: opt.id }));
                        if (!isRev) {
                          setRevealed((p) => ({ ...p, [item.id]: true }));
                          onCheck(opt.id === q.correctOption);
                        }
                      }}
                      className={cn(
                        'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left cursor-pointer transition-colors',
                        showRight
                          ? 'border-success bg-[var(--success-soft)] text-text'
                          : showWrong
                          ? 'border-danger bg-[var(--danger-soft)] text-text'
                          : chosen
                          ? 'border-accent bg-[var(--accent-soft)] text-text'
                          : 'border-border bg-surface text-text hover:border-border-input'
                      )}
                    >
                      <span className="font-bold text-gold">{opt.id}.</span>
                      <BridgeText textBn={opt.textBn} textEn={opt.textEn} lang={lang} />
                    </button>
                  );
                })}
              </div>
            )}

            {q?.kind === 'numerical' && (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="number"
                  step="any"
                  value={answers[item.id] || ''}
                  onChange={(e) => setAnswers((p) => ({ ...p, [item.id]: e.target.value }))}
                  placeholder="Enter value..."
                  className="w-36 rounded-lg border border-border-input bg-surface px-2.5 py-1.5 font-mono text-xs text-text"
                />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const num = Number((answers[item.id] || '').trim());
                    const ok =
                      (answers[item.id] || '').trim() !== '' &&
                      !Number.isNaN(num) &&
                      Math.abs(num - (q.correctNumeric ?? 0)) <= (q.numericTolerance ?? 0.05);
                    setRevealed((p) => ({ ...p, [item.id]: true }));
                    onCheck(ok);
                  }}
                >
                  Check
                </Button>
              </div>
            )}

            {(!q || q.kind === 'subjective') && !isRev && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setRevealed((p) => ({ ...p, [item.id]: true }))}
              >
                Show Local Answer / Formula
              </Button>
            )}

            {isRev && (
              <div
                className={cn(
                  'rounded-lg border p-2.5 space-y-1',
                  q && q.kind !== 'subjective'
                    ? isCorrect
                      ? 'border-success/40 bg-[var(--success-soft)]/60'
                      : 'border-danger/40 bg-[var(--danger-soft)]/60'
                    : 'border-accent/35 bg-[var(--accent-soft)]/40'
                )}
              >
                {q && q.kind !== 'subjective' && (
                  <div className="flex items-center gap-1 font-bold text-text">
                    {isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-danger" />
                    )}
                    {isCorrect ? 'Correct!' : `Answer: ${q.kind === 'mcq' ? q.correctOption : q.correctNumeric}`}
                  </div>
                )}
                <BridgeText
                  textBn={q ? q.solutionBn : item.bodyBn}
                  textEn={q ? q.solutionEn : item.bodyEn}
                  lang={lang}
                  className="block text-text/95 leading-relaxed"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const CopilotView: React.FC = () => {
  const { state, setLanguage, playClick } = useApp();
  const navigate = useNavigate();
  const lang = state.settings.language;
  const status = getCopilotStatus();
  const stats = useMemo(() => getIndexStats(), []);

  const weakestChapter = useMemo(() => {
    const counts = new Map<string, number>();
    state.mistakes
      .filter((m) => !m.resolved)
      .forEach((m) => counts.set(m.chapter, (counts.get(m.chapter) || 0) + 1));
    let best = '';
    let max = 0;
    counts.forEach((v, k) => {
      if (v > max) {
        max = v;
        best = k;
      }
    });
    return best;
  }, [state.mistakes]);

  const quickChips = useMemo(() => {
    const chips: string[] = [];
    if (weakestChapter) {
      chips.push(`${weakestChapter} formula`);
    }
    chips.push(
      'এই অধ্যায়ের সব সূত্র দেখাও',
      'আমার দুর্বল টপিক থেকে ৫টি প্রশ্ন দাও',
      'দ্বিঘাত সমীকরণ — ধাপে ধাপে হিন্ট দাও',
      'dwighat somikoron er sutro',
      "Ohm's law formula",
      'আমার ভুলগুলো দেখাও'
    );
    return chips.slice(0, 6);
  }, [weakestChapter]);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi! I run **100% offline** directly on **${stats.total} verified OXYVERSE syllabus items** (Formula Sheets, DPPs, CBT & Board Mocks, Flashcards, Mind Maps, Lectures & QR Walkthroughs). Zero external AI APIs — if a topic isn’t in our syllabus yet, I’ll tell you honestly and connect you straight to the Doubt Box.`,
    },
  ]);

  const [a, setA] = useState('1');
  const [b, setB] = useState('-7');
  const [c, setC] = useState('12');

  const send = (prompt?: string) => {
    const q = (prompt ?? input).trim();
    if (!q) return;
    playClick();
    if (!prompt) setInput('');

    const res = queryLocalAI(q, { mistakes: state.mistakes });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: q },
      { id: `a-${Date.now() + 1}`, role: 'assistant', response: res },
    ]);
  };

  const runSolver = (e: React.FormEvent) => {
    e.preventDefault();
    playClick('success');
    const na = Number(a);
    const nb = Number(b);
    const nc = Number(c);
    const solved = solveQuadratic(na, nb, nc);
    setMessages((prev) => [
      ...prev,
      { id: `us-${Date.now()}`, role: 'user', text: `Solve quadratic: $${na}x^2 + (${nb})x + (${nc}) = 0$` },
      { id: `as-${Date.now() + 1}`, role: 'assistant', text: solved.text, latex: solved.latex },
    ]);
  };

  const handleNavigate = (route: string) => {
    playClick();
    navigate(route);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">
              <ShieldCheck className="w-3 h-3" /> {status.label}
            </Badge>
            <Badge tone="muted">{stats.total} Local Items Indexed</Badge>
          </div>
          <h1 className="text-2xl font-extrabold text-text">OxyVerse Math Copilot</h1>
          <p className="text-xs sm:text-sm text-text-muted">
            Bangla, English &amp; Banglish search, Socratic hint ladder, mini-drills, and Mistake Pattern Coach — strictly syllabus-grounded.
          </p>
        </div>
        <LangModeSwitch value={lang} onChange={setLanguage} compact />
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8 flex flex-col min-h-[480px] h-[68dvh] max-h-[680px] p-0 overflow-hidden reading-card">
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
            {messages.map((m) => {
              if (m.role === 'user') {
                return (
                  <div
                    key={m.id}
                    className="ml-auto max-w-[88%] rounded-2xl bg-accent px-3.5 py-2.5 text-xs sm:text-sm text-on-accent shadow-xs"
                  >
                    <MathText text={m.text || ''} className="block leading-relaxed" />
                  </div>
                );
              }

              const r = m.response;
              if (!r) {
                return (
                  <div
                    key={m.id}
                    className="max-w-[94%] rounded-2xl border border-border bg-surface-raised p-3.5 text-xs sm:text-sm text-text space-y-2"
                  >
                    <MathText text={m.text || ''} className="block leading-relaxed" />
                    {m.latex && (
                      <div className="rounded-xl bg-bg/80 px-3 py-2 text-gold overflow-x-auto">
                        <MathBlock tex={m.latex} />
                      </div>
                    )}
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                      Deterministic Local Solver
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={m.id}
                  className={cn(
                    'max-w-[98%] rounded-2xl border p-3.5 space-y-3 text-xs sm:text-sm reading-card',
                    r.grounded
                      ? 'border-border bg-surface-raised text-text'
                      : 'border-warning/45 bg-[var(--warning-soft)]/35 text-text'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-extrabold text-text min-w-0">
                      {!r.grounded && <AlertCircle className="w-4 h-4 text-warning shrink-0" />}
                      <span className="break-words">{lang === 'en' ? r.titleEn : r.titleBn}</span>
                    </div>
                    <Badge tone={r.grounded ? 'success' : 'warning'}>
                      {r.grounded ? r.intent.replace('_', ' ') : 'OUT OF SYLLABUS'}
                    </Badge>
                  </div>

                  <BridgeText
                    textBn={r.summaryBn}
                    textEn={r.summaryEn}
                    lang={lang}
                    className="block leading-relaxed text-text/95"
                  />

                  {/* Concept & Formula Entries */}
                  {r.formulas && r.formulas.length > 0 && (
                    <div className="space-y-2">
                      {r.formulas.map((f, idx) => (
                        <div key={`${f.label}-${idx}`} className="rounded-xl border border-border bg-bg/75 p-2.5 space-y-1">
                          <div className="text-[11px] font-bold text-text-muted">{f.label}</div>
                          <div className="text-gold overflow-x-auto">
                            <MathBlock tex={f.latex} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Linked Worked Example */}
                  {r.example && (
                    <div className="rounded-xl border border-accent/30 bg-[var(--accent-soft)]/35 p-3 space-y-1.5 text-xs">
                      <div className="font-bold text-accent-hover">
                        Worked Example · {r.example.sourceLabel}
                      </div>
                      <BridgeText
                        textBn={r.example.questionRef?.promptBn || r.example.titleBn}
                        textEn={r.example.questionRef?.promptEn || r.example.titleEn}
                        lang={lang}
                        className="block text-text font-medium"
                      />
                      <BridgeText
                        textBn={r.example.questionRef?.solutionBn || r.example.bodyBn}
                        textEn={r.example.questionRef?.solutionEn || r.example.bodyEn}
                        lang={lang}
                        className="block text-text-muted leading-relaxed"
                      />
                    </div>
                  )}

                  {/* Progressive Socratic Hint Ladder */}
                  {r.hintLadder && (
                    <HintLadderCard
                      ladder={r.hintLadder}
                      lang={lang}
                      onUnlock={() => playClick('flip')}
                    />
                  )}

                  {/* On-the-Fly Mini-Drill */}
                  {r.drillItems && r.drillItems.length > 0 && (
                    <MiniDrillCard
                      items={r.drillItems}
                      lang={lang}
                      onCheck={(ok) => playClick(ok ? 'success' : 'warn')}
                    />
                  )}

                  {/* 3-Step Mistake Pattern Recovery Plan */}
                  {r.recoverySteps && r.recoverySteps.length > 0 && (
                    <div className="space-y-2">
                      {r.weakChapterSummary && r.weakChapterSummary.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {r.weakChapterSummary.slice(0, 4).map((w) => (
                            <Badge key={w.chapter} tone={w.pending > 0 ? 'danger' : 'success'}>
                              {w.chapter}: {w.pending} pending ({w.wrong}✗ / {w.skipped} skip)
                            </Badge>
                          ))}
                        </div>
                      )}
                      {r.recoverySteps.map((s) => (
                        <div
                          key={s.step}
                          className="rounded-xl border border-border bg-bg/70 p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5 text-xs">
                            <div className="font-bold text-text">
                              Step {s.step}: {lang === 'en' ? s.titleEn : s.titleBn}
                            </div>
                            <p className="text-text-muted leading-relaxed">
                              {lang === 'en' ? s.detailEn : s.detailBn}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleNavigate(s.targetRoute)}
                            className="shrink-0"
                          >
                            {s.targetLabel} →
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Zero-Hallucination Doubt Box CTA */}
                  {!r.grounded && r.outOfScopeQuery && (
                    <div className="pt-1 space-y-2">
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={() =>
                          handleNavigate(`/doubts?q=${encodeURIComponent(r.outOfScopeQuery || '')}`)
                        }
                        className="w-full sm:w-auto"
                      >
                        <MessageSquarePlus className="w-4 h-4" /> Send to Teacher Doubt Box
                      </Button>
                      {r.closestTopics && r.closestTopics.length > 0 && (
                        <p className="text-[11px] text-text-muted">
                          Closest local syllabus topics you can explore instead:
                        </p>
                      )}
                    </div>
                  )}

                  {/* Mandatory Clickable Source Citations */}
                  <SourceChipBar sources={r.sources} onNavigate={handleNavigate} />
                </div>
              );
            })}
          </div>

          <div className="border-t border-border px-3 pt-2.5 pb-1 flex flex-wrap gap-1.5">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => send(chip)}
                className="rounded-full border border-border bg-bg px-2.5 py-1 text-[11px] font-semibold text-text-muted hover:text-gold hover:border-gold cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-border p-3 bg-bg/40"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English, বাংলা, or Banglish..."
              className="flex-1 min-w-0 rounded-xl border border-border-input bg-bg px-3 py-2.5 text-sm text-text placeholder:text-text-muted"
            />
            <Button type="submit" variant="gold" size="sm" aria-label="Ask Local Copilot">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-4 space-y-4 h-fit reading-card">
          <div className="flex items-center gap-2 text-sm font-bold text-text">
            <Calculator className="w-4 h-4 text-gold" /> Quadratic Step Solver
          </div>
          <p className="text-xs text-text-muted">
            Enter coefficients of $ax^2 + bx + c = 0$ to compute discriminant $D$ and exact roots offline.
          </p>
          <form onSubmit={runSolver} className="space-y-3">
            {[
              { label: 'a', val: a, set: setA },
              { label: 'b', val: b, set: setB },
              { label: 'c', val: c, set: setC },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-2">
                <span className="w-6 font-mono font-bold text-gold">{f.label} =</span>
                <input
                  type="number"
                  step="any"
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="flex-1 rounded-xl border border-border-input bg-bg px-3 py-2 text-sm font-mono text-text"
                />
              </div>
            ))}
            <Button type="submit" variant="primary" size="md" className="w-full">
              <Sparkles className="w-4 h-4" /> Solve with Steps
            </Button>
          </form>

          <div className="border-t border-border pt-3 space-y-1.5 text-[11px] text-text-muted">
            <div className="font-bold text-text">Auto-Indexed Local Corpus</div>
            <div className="grid grid-cols-2 gap-1">
              <span>Formulas: <strong className="text-text">{stats.byType.formula}</strong></span>
              <span>Questions: <strong className="text-text">{stats.byType.question}</strong></span>
              <span>Proofs/QR: <strong className="text-text">{stats.byType.proof}</strong></span>
              <span>Flashcards: <strong className="text-text">{stats.byType.flashcard}</strong></span>
              <span>Mind Maps: <strong className="text-text">{stats.byType.mindmap}</strong></span>
              <span>Lectures: <strong className="text-text">{stats.byType.video}</strong></span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
