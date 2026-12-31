import React, { useState } from 'react';
import { Sparkles, Send, Calculator } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import { MathBlock, MathText } from '../../utils/math';
import { useApp } from '../../store';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  latex?: string;
}

function solveQuadratic(a: number, b: number, c: number): ChatMsg {
  if (a === 0) return { role: 'assistant', text: 'Coefficient $a$ cannot be $0$ for a quadratic equation!' };
  const D = b * b - 4 * a * c;
  if (D > 0) {
    const r1 = ((-b + Math.sqrt(D)) / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
    const r2 = ((-b - Math.sqrt(D)) / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
    return {
      role: 'assistant',
      text: `Discriminant $D = ${b}^2 - 4(${a})(${c}) = ${D} > 0$ ⇒ **two distinct real roots**: $x_1 = ${r1}$ and $x_2 = ${r2}$.`,
      latex: `x = \\frac{-(${b}) \\pm \\sqrt{${D}}}{2(${a})} = ${r1},\\; ${r2}`,
    };
  }
  if (D === 0) {
    const r = (-b / (2 * a)).toFixed(3).replace(/\.?0+$/, '');
    return {
      role: 'assistant',
      text: `Discriminant $D = 0$ ⇒ **two equal real roots**: $x = ${r}$.`,
      latex: `x = -\\frac{${b}}{2(${a})} = ${r}`,
    };
  }
  const real = (-b / (2 * a)).toFixed(2);
  const imag = (Math.sqrt(-D) / (2 * a)).toFixed(2);
  return {
    role: 'assistant',
    text: `Discriminant $D = ${D} < 0$ ⇒ **no real roots** (complex conjugates).`,
    latex: `x = ${real} \\pm ${imag}i`,
  };
}

function answerPrompt(q: string): ChatMsg {
  const s = q.toLowerCase();
  if (s.includes('quadratic') || s.includes('root') || s.includes('discriminant')) {
    return {
      role: 'assistant',
      text: 'Use Sridhar Acharya’s formula and always inspect $D = b^2 - 4ac$ first. Remember: never cancel $x$ on both sides or you lose the $x=0$ root!',
      latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a},\\quad \\alpha + \\beta = -\\frac{b}{a},\\; \\alpha\\beta = \\frac{c}{a}',
    };
  }
  if (s.includes('sec') || s.includes('tan') || s.includes('trig')) {
    return {
      role: 'assistant',
      text: 'For $\\sec\\theta + \\tan\\theta = p$, use $\\sec^2\\theta - \\tan^2\\theta = 1$ to get the conjugate $\\sec\\theta - \\tan\\theta = 1/p$ instantly.',
      latex: '\\sec\\theta = \\frac{p + 1/p}{2},\\quad \\tan\\theta = \\frac{p - 1/p}{2}',
    };
  }
  if (s.includes('ohm') || s.includes('resist') || s.includes('wire') || s.includes('bot') || s.includes('kwh')) {
    return {
      role: 'assistant',
      text: 'Stretching a wire by factor $n$ keeps volume fixed, so resistance grows as $n^2 R$. And $1\\text{ BOT} = 1\\text{ kWh} = 3.6 \\times 10^6\\text{ J}$.',
      latex: "V = IR,\\quad R' = n^2 R,\\quad R_p = \\frac{R_1 R_2}{R_1 + R_2}",
    };
  }
  if (s.includes('cone') || s.includes('sphere') || s.includes('hemisphere') || s.includes('mensur')) {
    return {
      role: 'assistant',
      text: 'Watch the classic hemisphere trap: open curved bowl is $2\\pi r^2$, whereas a **solid hemisphere** total surface area is $3\\pi r^2$!',
      latex: 'l = \\sqrt{r^2 + h^2},\\quad V_{cone} = \\frac{1}{3}\\pi r^2 h,\\quad \\text{TSA}_{solid\\,hemi} = 3\\pi r^2',
    };
  }
  if (s.includes('interest') || s.includes('ci') || s.includes('si')) {
    return {
      role: 'assistant',
      text: 'For $n$-times at simple interest in $t$ years, $r = \\frac{100(n-1)}{t}$. For 2-year compound vs simple difference:',
      latex: '\\text{CI} - \\text{SI} = P\\left(\\frac{r}{100}\\right)^2',
    };
  }
  if (s.includes('mean') || s.includes('median') || s.includes('mode') || s.includes('stat')) {
    return {
      role: 'assistant',
      text: 'Use the empirical triad for fast 2-mark MCQs and always check class boundaries ($\\pm 0.5$) for continuous grouped data.',
      latex: '\\text{Mode} = 3\\,\\text{Median} - 2\\,\\text{Mean}',
    };
  }
  return {
    role: 'assistant',
    text: 'Try asking about **quadratic roots**, **trigonometry (sec + tan)**, **wire stretching / BOT units**, **cone & hemisphere traps**, **CI − SI**, or **mean / median / mode** — or use the interactive Quadratic Solver on the right!',
  };
}

export const CopilotView: React.FC = () => {
  const { playClick } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Hi! I’m your offline **OxyVerse Math Copilot**. Ask for concept hints, board traps, or LaTeX derivations — no external API key required.',
    },
  ]);

  const [a, setA] = useState('1');
  const [b, setB] = useState('-7');
  const [c, setC] = useState('12');

  const send = (prompt?: string) => {
    const q = (prompt ?? input).trim();
    if (!q) return;
    playClick();
    setMessages((prev) => [...prev, { role: 'user', text: q }, answerPrompt(q)]);
    if (!prompt) setInput('');
  };

  const runSolver = (e: React.FormEvent) => {
    e.preventDefault();
    playClick('success');
    const na = Number(a), nb = Number(b), nc = Number(c);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: `Solve quadratic: $${na}x^2 + (${nb})x + (${nc}) = 0$` },
      solveQuadratic(na, nb, nc),
    ]);
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge tone="accent">OFFLINE CONCEPT ENGINE</Badge>
        <h1 className="text-2xl font-extrabold text-text mt-1.5">OxyVerse Math Copilot</h1>
        <p className="text-sm text-text-muted">
          Instant LaTeX derivations, exam-trap reminders, and interactive quadratic root solver.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8 flex flex-col h-[520px] p-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-2xl p-3.5 max-w-[90%] text-xs sm:text-sm space-y-2 ${
                  m.role === 'user'
                    ? 'ml-auto bg-accent text-on-accent'
                    : 'bg-surface-raised text-text border border-border'
                }`}
              >
                <MathText text={m.text} className="block leading-relaxed" />
                {m.latex && (
                  <div className="rounded-xl bg-bg/70 px-3 py-2 text-gold overflow-x-auto">
                    <MathBlock tex={m.latex} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-border px-3 pt-2.5 flex flex-wrap gap-1.5">
            {['Quadratic roots trap', 'sec + tan shortcut', 'Solid hemisphere TSA', 'Wire stretching R'].map((chip) => (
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
              placeholder="Ask about a theorem, trap, or formula..."
              className="flex-1 rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
            />
            <Button type="submit" variant="gold" size="sm">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-4 space-y-4 h-fit">
          <div className="flex items-center gap-2 text-sm font-bold text-text">
            <Calculator className="w-4 h-4 text-gold" /> Quadratic Step Solver
          </div>
          <p className="text-xs text-text-muted">
            Enter coefficients of $ax^2 + bx + c = 0$ to compute discriminant $D$ and exact roots.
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
        </Card>
      </div>
    </div>
  );
};
