import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, BookOpen, ShieldCheck, PlayCircle } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { BATCHES, TEST_PAPERS } from '../../data/seed';
import { Badge, Card } from '../../components/ui/Primitives';
import { useApp } from '../../store';
import { OXYVERSE_LOGO_SRC, OxyChemBadge } from '../../components/BrandLogo';

export const HomePage: React.FC = () => {
  const { currentUser, playClick } = useApp();
  const featuredCbt = TEST_PAPERS[0];

  return (
    <PublicLayout>
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-14 lg:pt-16 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <Badge tone="gold">
              <span className="h-2 w-2 rounded-full bg-success" />
              MADHYAMIK 2027 FREE · Open Now
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Visual Math{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a3e635] via-[#34d399] to-[#818cf8]">
                Mastery.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-text-muted max-w-xl leading-relaxed">
              Join the Free Madhyamik 2027 batch on <strong className="text-text">OXYVERSE</strong> for board-trap mock tests and bilingual step-by-step solutions — alongside structured Class 8–12 &amp; JEE / WBJEE cohorts.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={currentUser ? '/dashboard#tests' : '/free-madhyamik'}
                onClick={() => playClick()}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold"
              >
                {currentUser ? 'Open Student Vault' : 'Join Free Batch Now'} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/programs"
                onClick={() => playClick()}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-text hover:border-border-input"
              >
                Explore All Batches
              </Link>
            </div>
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-text-muted pt-2">
              WBBSE · WBCHSE · CBSE · ISC · JEE &amp; WBJEE
            </p>
            <div className="pt-2 inline-flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface/80 px-4 py-2.5">
              <div className="h-8 rounded-lg bg-[#01030a] px-2 border border-white/10 inline-flex items-center">
                <img src={OXYVERSE_LOGO_SRC} alt="OXYVERSE" className="h-full w-auto object-contain" />
              </div>
              <span className="text-xs font-bold text-text-muted">×</span>
              <OxyChemBadge size="xs" label="OXYCHEM" />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl border border-white/10 bg-[#01030a] p-4 shadow-[var(--card-shadow)] flex items-center justify-center">
              <img
                src={OXYVERSE_LOGO_SRC}
                alt="OXYVERSE Official Wordmark"
                className="w-full h-auto max-h-32 object-contain"
              />
            </div>
            <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--card-shadow)] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold tracking-wider uppercase text-text">
                  MADHYAMIK 2027 FREE
                </span>
                <Badge tone="success">FREE ACCESS</Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="muted">Class 10 · WBBSE</Badge>
                <Badge tone="muted">বাংলা + English</Badge>
                <Badge tone="muted">Instant Access</Badge>
              </div>
              <div className="rounded-2xl border border-border bg-bg/70 p-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-gold">
                  Live Inside Batch Right Now
                </div>
                <h2 className="text-base sm:text-lg font-bold text-text leading-snug">
                  {featuredCbt.title}
                </h2>
                <p className="text-xs text-text-muted">
                  {featuredCbt.durationMin} mins · {featuredCbt.questions.length} curated questions · SVG diagrams, bilingual explanations &amp; step breakdowns.
                </p>
              </div>
              <div className="rounded-xl border border-accent/25 bg-[var(--accent-soft)] p-3 text-xs text-text/90">
                <strong>Zero Waiting:</strong> Create your Student ID in 10 seconds and start solving immediately from phone or laptop.
              </div>
              <Link
                to={currentUser ? `/cbt/${featuredCbt.id}` : '/free-madhyamik'}
                className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold"
              >
                {currentUser ? 'Launch Live CBT Exam' : 'Unlock Free Batch & Start Test'} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border/70 bg-surface/35 py-14 px-4 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Open for Enrollment</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-text mt-1">Featured Batches</h2>
              <p className="text-sm text-text-muted mt-1">
                Start free with instant Student Vault access or apply for guided mentorship.
              </p>
            </div>
            <Link to="/programs" className="text-sm font-semibold text-gold hover:underline">
              View All {BATCHES.length} Active Batches →
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {BATCHES.slice(0, 3).map((b) => (
              <Card key={b.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={b.tier === 'free' ? 'success' : 'accent'}>
                      {b.tier === 'free' ? 'FREE ACCESS' : 'MENTORSHIP'}
                    </Badge>
                    <span className="text-xs font-semibold text-text-muted">{b.classLevel}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-text">{b.name}</h3>
                  <p className="text-sm text-text-muted leading-relaxed">{b.summary}</p>
                </div>
                <Link
                  to={b.tier === 'free' ? '/free-madhyamik' : `/apply?target=${encodeURIComponent(b.name)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-raised py-2.5 text-sm font-semibold text-text hover:border-gold/50"
                >
                  {b.tier === 'free' ? 'Join Free Instantly →' : 'Apply for Batch →'}
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 space-y-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              tag: '01 · Visual Clarity',
              icon: <BookOpen className="w-5 h-5 text-gold" />,
              title: 'Bilingual & Concept-First',
              desc: 'Board-level questions crafted with clean SVG diagrams and clear English + বাংলা explanations.',
            },
            {
              tag: '02 · Smart Revision',
              icon: <ShieldCheck className="w-5 h-5 text-success" />,
              title: 'AI Mistake Vault',
              desc: 'Every skipped or wrong problem is tracked automatically across 3 spaced revision rounds.',
            },
            {
              tag: '03 · Zero Doubts',
              icon: <PlayCircle className="w-5 h-5 text-accent-hover" />,
              title: 'Step-by-Step Solutions',
              desc: 'Review detailed KaTeX derivations, QR-code breakdowns, and 3D formula cards right after every test.',
            },
          ].map((p) => (
            <Card key={p.tag} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-widest text-gold">{p.tag}</span>
                {p.icon}
              </div>
              <h3 className="text-lg font-bold text-text">{p.title}</h3>
              <p className="text-sm text-text-muted leading-relaxed">{p.desc}</p>
            </Card>
          ))}
        </div>

        <div className="rounded-3xl border border-accent/30 bg-gradient-to-br from-surface to-surface-raised p-8 sm:p-10 text-center space-y-4">
          <Sparkles className="w-7 h-7 text-gold mx-auto" />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-text">
            Ready for the Madhyamik Reality Check?
          </h2>
          <p className="text-sm sm:text-base text-text-muted max-w-lg mx-auto">
            Generate your free OXYVERSE Student Vault pass in 10 seconds and attempt the live paper right away.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/free-madhyamik" className="btn-gold rounded-xl px-6 py-3 text-sm font-bold">
              Start Free Batch Now →
            </Link>
            <Link
              to="/formula-sheets"
              className="rounded-xl border border-border bg-bg/70 px-6 py-3 text-sm font-semibold text-text hover:border-border-input"
            >
              Browse Free Formula PDFs
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
