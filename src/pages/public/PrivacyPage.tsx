import React from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Card } from '../../components/ui/Primitives';

export const PrivacyPage: React.FC = () => (
  <PublicLayout>
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 space-y-6">
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold">Transparency &amp; Privacy</p>
        <h1 className="text-3xl font-extrabold text-text">Privacy &amp; Session Integrity Policy</h1>
        <p className="text-xs text-text-muted">Last updated: 31 December 2026 · OXYVERSE Academy</p>
      </div>

      {[
        {
          h: '1. Information Stored Locally',
          p: 'In this client-side portal, your Student ID, study streak, XP, completed DPPs, test submissions, flashcards, and anonymous doubts are saved exclusively in your browser’s localStorage — nothing is uploaded to external servers.',
        },
        {
          h: '2. Live Test, CBT & DPP Session Integrity',
          p: 'During strict CBT exams, OXYVERSE records session focus events (tab switching, window blur, fullscreen exit) and basic online/offline status inside your local attempt record purely for realistic exam discipline and post-test self-review.',
        },
        {
          h: '3. Zero Invasive Access',
          p: 'We do not access your camera, microphone, GPS location, screen recording, contacts, or personal files.',
        },
        {
          h: '4. Student & Parent Control',
          p: 'You can clear your local data at any time through browser site settings, or reach out via the Channels page for questions.',
        },
      ].map((s) => (
        <Card key={s.h} className="space-y-2">
          <h2 className="text-base font-bold text-text">{s.h}</h2>
          <p className="text-sm text-text-muted leading-relaxed">
            {s.p}{' '}
            {s.h.startsWith('4.') && (
              <Link to="/channels" className="text-gold font-semibold hover:underline">
                View Channels →
              </Link>
            )}
          </p>
        </Card>
      ))}
    </div>
  </PublicLayout>
);
