import React, { useState } from 'react';
import { ChevronDown, BookOpen, MessageSquare, Sparkles, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Card } from '../../components/ui/Primitives';
import { WhatsAppButton } from '../../components/ui/WhatsAppButton';
import { getFormattedTeacherPhone } from '../../utils/whatsapp';

const CHANNELS = [
  {
    icon: <Compass className="w-5 h-5 text-gold" />,
    title: 'OXYVERSE — English (CBSE, ISC & JEE)',
    desc: '1-shot visual lessons, calculus & coordinate geometry intuition, plus DPP breakdowns.',
    cta: 'Open Video Classroom',
    to: '/login',
  },
  {
    icon: <BookOpen className="w-5 h-5 text-success" />,
    title: 'OXYVERSE — বাংলা (WBBSE & WBCHSE)',
    desc: 'Animated Class 8–12 theorems, compass constructions & bilingual board preparation.',
    cta: 'Open Formula Sheets',
    to: '/formula-sheets',
  },
  {
    icon: <MessageSquare className="w-5 h-5 text-accent-hover" />,
    title: 'Anonymous Doubt & Suggestion Box',
    desc: 'Send tricky math/physics doubts or request chapter PDFs without logging in.',
    cta: 'Ask a Doubt',
    to: '/doubts',
  },
  {
    icon: <Sparkles className="w-5 h-5 text-cyan-400" />,
    title: 'Interactive Student Vault (PWA)',
    desc: 'Daily CBTs, 3D Leitner formula flashcards, Mind Maps & Focus Study Lounge.',
    cta: 'Join Free Batch',
    to: '/free-madhyamik',
  },
];

const FAQS = [
  {
    q: 'Are there genuinely free batches inside OXYVERSE?',
    a: 'Yes! Active free-access batches like Madhyamik 2027 Free provide full mock tests, bilingual formula sheets, 3D flashcards, and the Focus Lounge with zero cost.',
  },
  {
    q: 'Are both English and Bengali medium boards supported?',
    a: 'Yes. Every mock test, flashcard deck, mind map, and the anonymous doubt box supports bilingual English + বাংলা content seamlessly.',
  },
  {
    q: 'How do I receive my Student ID and PIN after applying?',
    a: 'For Free Batches you receive your Student ID immediately upon signup (or sign in instantly with Demo Access: OXY1001 / 1234).',
  },
  {
    q: 'Does it work cleanly on mobile phones and offline?',
    a: 'Yes! OXYVERSE ships with a PWA manifest, offline shell cache, mobile 5-tab navigation bar, pluggable local storage adapter, and JSON backup export/restore.',
  },
];

export const ChannelsPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Free Study Ecosystem</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-text">Daily Channels &amp; FAQ</h1>
          <p className="text-sm text-text-muted">
            Follow along across English &amp; বাংলা resources for visual lessons, printable practice sheets, and instant mock tests.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {CHANNELS.map((ch) => (
            <Link key={ch.title} to={ch.to}>
              <Card interactive className="h-full flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  {ch.icon}
                  <h2 className="text-base font-bold text-text">{ch.title}</h2>
                  <p className="text-xs sm:text-sm text-text-muted leading-relaxed">{ch.desc}</p>
                </div>
                <span className="text-xs font-bold text-gold">{ch.cta} →</span>
              </Card>
            </Link>
          ))}
        </div>

        <Card className="border-success/35 bg-[var(--success-soft)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 reading-card">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-success">
              Direct Teacher Support
            </p>
            <h2 className="text-lg font-extrabold text-text">Connect on WhatsApp ({getFormattedTeacherPhone()})</h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Ask about batch schedules, study doubts, printed PDFs, or mentorship enrollment — opens WhatsApp directly.
            </p>
          </div>
          <WhatsAppButton
            message="Hello OXYVERSE! I have a question about classes, doubts, or batch enrollment."
            label="Message on WhatsApp"
            size="lg"
            className="w-full sm:w-auto shrink-0"
          />
        </Card>

        <section className="space-y-4">
          <div className="text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Common Questions</p>
            <h2 className="text-2xl font-extrabold text-text mt-1">Frequently Asked</h2>
          </div>
          <div className="space-y-2.5">
            {FAQS.map((faq, idx) => {
              const open = openIdx === idx;
              return (
                <div key={faq.q} className="rounded-2xl border border-border bg-surface overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenIdx(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-text cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-gold shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="border-t border-border/70 px-5 py-3.5 text-sm text-text-muted leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
};
