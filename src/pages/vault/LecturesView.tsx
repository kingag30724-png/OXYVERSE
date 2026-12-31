import React, { useState } from 'react';
import { CheckCircle2, Clock, PlayCircle, QrCode, BookOpen } from 'lucide-react';
import { LECTURES } from '../../data/seed';
import { Lecture } from '../../types';
import { useApp } from '../../store';
import { Badge, Button, Card, Modal } from '../../components/ui/Primitives';
import { MathText } from '../../utils/math';
import { QrSolutionModal } from '../../components/layout/QrSolutionModal';
import { OxyChemBadge } from '../../components/BrandLogo';

const VisualLessonBoard: React.FC<{ type: Lecture['visualType'] }> = ({ type }) => {
  if (type === 'quadratic') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-48 sm:h-56">
        <line x1="20" y1="145" x2="400" y2="145" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        <line x1="120" y1="15" x2="120" y2="185" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        <path d="M 90 25 Q 210 250 330 25" fill="none" stroke="#818cf8" strokeWidth="3.5" />
        <circle cx="151" cy="145" r="5" fill="#f5b83d" />
        <circle cx="269" cy="145" r="5" fill="#34d399" />
        <circle cx="210" cy="138" r="4" fill="#f87171" />
        <text x="140" y="166" fontSize="11" fill="#f5b83d" fontWeight="700">α (root 1)</text>
        <text x="255" y="166" fontSize="11" fill="#34d399" fontWeight="700">β (root 2)</text>
        <text x="20" y="34" fontSize="13" fill="#f1f5ff" fontWeight="700">y = ax² + bx + c  (D &gt; 0)</text>
      </svg>
    );
  }
  if (type === 'trig') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-48 sm:h-56">
        <circle cx="135" cy="105" r="65" fill="none" stroke="#818cf8" strokeWidth="2.5" />
        <line x1="55" y1="105" x2="215" y2="105" stroke="currentColor" strokeOpacity="0.3" />
        <line x1="135" y1="25" x2="135" y2="185" stroke="currentColor" strokeOpacity="0.3" />
        <line x1="135" y1="105" x2="181" y2="59" stroke="#f5b83d" strokeWidth="3" />
        <line x1="181" y1="59" x2="181" y2="105" stroke="#34d399" strokeWidth="2.5" strokeDasharray="4 3" />
        <text x="188" y="88" fontSize="12" fill="#34d399" fontWeight="700">sin θ</text>
        <text x="145" y="122" fontSize="12" fill="#818cf8" fontWeight="700">cos θ</text>
        <text x="255" y="80" fontSize="14" fill="#f5b83d" fontWeight="700">sin²θ + cos²θ = 1</text>
        <text x="255" y="110" fontSize="12" fill="#9aa8c7">secθ + tanθ = p</text>
        <text x="255" y="132" fontSize="12" fill="#34d399">secθ − tanθ = 1/p</text>
      </svg>
    );
  }
  if (type === 'circles') {
    return (
      <svg viewBox="0 0 420 200" className="w-full h-48 sm:h-56">
        <circle cx="165" cy="100" r="62" fill="none" stroke="#818cf8" strokeWidth="3" />
        <circle cx="165" cy="100" r="3.5" fill="#f1f5ff" />
        <line x1="165" y1="100" x2="210" y2="57" stroke="#34d399" strokeWidth="2.5" />
        <line x1="210" y1="57" x2="340" y2="100" stroke="#f5b83d" strokeWidth="3" />
        <line x1="165" y1="100" x2="340" y2="100" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="5 3" />
        <text x="210" y="45" fontSize="12" fill="#34d399" fontWeight="700">T (90°)</text>
        <text x="348" y="105" fontSize="12" fill="#f5b83d" fontWeight="700">P</text>
        <text x="220" y="135" fontSize="12" fill="#9aa8c7">OT ⊥ PT ⇒ PT² = OP² − r²</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 420 200" className="w-full h-48 sm:h-56">
      <path d="M 40 155 Q 150 30 230 120 T 390 60" fill="none" stroke="#34d399" strokeWidth="3" />
      <rect x="75" y="110" width="26" height="45" fill="#818cf8" opacity="0.7" rx="4" />
      <rect x="125" y="75" width="26" height="80" fill="#f5b83d" opacity="0.8" rx="4" />
      <rect x="175" y="95" width="26" height="60" fill="#34d399" opacity="0.75" rx="4" />
      <text x="255" y="110" fontSize="14" fill="#f5b83d" fontWeight="700">Visual Concept Board</text>
      <text x="255" y="135" fontSize="12" fill="#9aa8c7">Synchronized notes below</text>
    </svg>
  );
};

export const LecturesView: React.FC = () => {
  const { state, updateLectureProgress, playClick, pushToast } = useApp();
  const [subject, setSubject] = useState<'All' | 'Mathematics' | 'Physical Science'>('All');
  const [active, setActive] = useState<Lecture | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);

  const list = LECTURES.filter((l) => subject === 'All' || l.subject === subject);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-text">Video Classroom</h1>
          <p className="text-sm text-text-muted mt-0.5">
            Visual concept lessons with synchronized timestamps, notes &amp; QR solution codes.
          </p>
        </div>
        <div className="flex gap-1.5">
          {(['All', 'Mathematics', 'Physical Science'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                subject === s
                  ? 'border-accent bg-[var(--accent-soft)] text-text'
                  : 'border-border bg-surface text-text-muted'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.map((lec) => {
          const prog = state.lectureProgress[lec.id];
          return (
            <Card key={lec.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {lec.subject === 'Physical Science' && <OxyChemBadge size="xs" />}
                    <Badge tone={lec.subject === 'Mathematics' ? 'accent' : 'success'}>{lec.subject}</Badge>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                    <Clock className="w-3.5 h-3.5" /> {lec.durationMin}m
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-text leading-snug">{lec.title}</h2>
                <p className="text-xs text-text-muted">{lec.chapter}</p>
                <MathText text={lec.summary} className="block text-xs sm:text-sm text-text-muted leading-relaxed" />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className={prog?.completed ? 'text-success' : 'text-text-muted'}>
                    {prog?.completed ? '✓ Completed' : `${prog?.pct || 0}% watched`}
                  </span>
                  <span className="font-mono text-gold">QR: {lec.qrCode}</span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-raised overflow-hidden">
                  <div className="h-full bg-accent transition-all" style={{ width: `${prog?.pct || 0}%` }} />
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    className="flex-1"
                    onClick={() => {
                      playClick();
                      setActive(lec);
                      updateLectureProgress(lec.id, Math.max(40, prog?.pct || 0));
                    }}
                  >
                    <PlayCircle className="w-4 h-4" /> Open Lesson
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      playClick();
                      setQrCode(lec.qrCode);
                    }}
                  >
                    <QrCode className="w-4 h-4 text-gold" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Interactive Lecture Viewer Modal */}
      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.title}
        subtitle={active ? `${active.subject} · ${active.chapter} · ${active.durationMin} mins` : ''}
        size="xl"
      >
        {active && (
          <div className="p-5 space-y-5">
            <div className="rounded-2xl border border-border bg-bg p-4 flex flex-col items-center">
              <VisualLessonBoard type={active.visualType} />
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                <BookOpen className="w-3.5 h-3.5 text-gold" />
                Interactive visual summary board — self-paced concept walkthrough
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-text">Synchronized Lecture Notes</h3>
              {active.notes.map((n) => (
                <div key={n.time} className="rounded-xl border border-border bg-surface p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-text">{n.heading}</span>
                    <span className="font-mono text-gold">{n.time}</span>
                  </div>
                  <MathText text={n.content} className="block text-xs sm:text-sm text-text-muted" />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2 border-t border-border">
              <Button size="sm" variant="secondary" onClick={() => setQrCode(active.qrCode)}>
                <QrCode className="w-4 h-4 text-gold" /> Open QR Breakdown ({active.qrCode})
              </Button>
              <Button
                size="sm"
                variant="gold"
                onClick={() => {
                  playClick('success');
                  updateLectureProgress(active.id, 100, true);
                  pushToast('Lesson marked complete! +30 XP awarded.', 'success');
                  setActive(null);
                }}
              >
                <CheckCircle2 className="w-4 h-4" /> Mark Completed (+30 XP)
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <QrSolutionModal
        open={Boolean(qrCode)}
        initialCode={qrCode || 'ALG-01'}
        onClose={() => setQrCode(null)}
      />
    </div>
  );
};
