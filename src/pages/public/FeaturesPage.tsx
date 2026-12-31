import React from 'react';
import { Link } from 'react-router-dom';
import { MonitorCheck, RefreshCcw, Sparkles, Layers, QrCode, Timer, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Card } from '../../components/ui/Primitives';

const FEATURES = [
  {
    icon: <MonitorCheck className="w-6 h-6 text-[#818cf8]" />,
    bg: 'bg-[#818cf8]/15',
    title: 'Live NTA-Style CBTs',
    desc: 'Strict countdown timers, negative marking, 4-state palette, focus monitoring, and instant chapter-wise accuracy analytics.',
  },
  {
    icon: <RefreshCcw className="w-6 h-6 text-fuchsia-400" />,
    bg: 'bg-fuchsia-400/15',
    title: 'AI Mistake Vault',
    desc: 'Every wrong or skipped problem is logged automatically and served back across 3 spaced practice rounds until mastered.',
  },
  {
    icon: <Sparkles className="w-6 h-6 text-cyan-400" />,
    bg: 'bg-cyan-400/15',
    title: 'OxyVerse Math Copilot',
    desc: 'Instant conceptual hints, step-by-step LaTeX derivations, quadratic/interest solvers, and theorem intuition on demand.',
  },
  {
    icon: <Layers className="w-6 h-6 text-gold" />,
    bg: 'bg-[var(--gold-soft)]',
    title: '3D Formula & Mindmaps',
    desc: 'Interactive bilingual Leitner flashcards paired with a zoomable SVG concept canvas and Active Recall mode.',
  },
  {
    icon: <QrCode className="w-6 h-6 text-rose-400" />,
    bg: 'bg-rose-400/15',
    title: 'QR-Scan Video Solutions',
    desc: 'Lookup any DPP or test question code to step through synchronized written & visual walkthroughs.',
  },
  {
    icon: <Timer className="w-6 h-6 text-success" />,
    bg: 'bg-[var(--success-soft)]',
    title: 'Deep Work Focus Lounge',
    desc: 'Built-in 25/50m Pomodoro timer with synthesized Web Audio rain, alpha binaural waves & white noise plus XP rewards.',
  },
];

export const FeaturesPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Inside the Student Portal</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          Built To Fix{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a3e635] via-gold to-[#818cf8]">
            Weak Chapters
          </span>
        </h1>
        <p className="text-sm sm:text-base text-text-muted">
          Every tool in the OXYVERSE Student Vault works together so practice turns directly into exam confidence.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <Card key={f.title} className="space-y-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.bg}`}>{f.icon}</div>
            <h2 className="text-lg font-bold text-text">{f.title}</h2>
            <p className="text-sm text-text-muted leading-relaxed">{f.desc}</p>
          </Card>
        ))}
      </div>

      <section className="space-y-6">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Simple Onboarding</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text mt-1">How To Get Access</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { num: '1', title: 'Join in 10 Seconds', desc: 'Join a free batch instantly or apply for mentorship cohorts.' },
            { num: '2', title: 'Get Your ID & PIN', desc: 'Free batches unlock your OXYVERSE Student ID immediately with your chosen PIN.' },
            { num: '3', title: 'Log In & Start Solving', desc: 'Open the Student Vault on phone or laptop to access classes, DPPs, and live CBTs.' },
          ].map((s) => (
            <Card key={s.num} className="space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-on-accent font-extrabold text-sm">
                {s.num}
              </div>
              <h3 className="text-base font-bold text-text">{s.title}</h3>
              <p className="text-sm text-text-muted">{s.desc}</p>
            </Card>
          ))}
        </div>
        <div className="text-center pt-2">
          <Link to="/free-madhyamik" className="btn-gold inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm font-bold">
            Join Free Batch Now <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  </PublicLayout>
);
