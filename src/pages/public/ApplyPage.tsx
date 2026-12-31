import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { BrandLogo, OxyChemBadge } from '../../components/BrandLogo';
import { Button } from '../../components/ui/Primitives';
import { WhatsAppButton } from '../../components/ui/WhatsAppButton';
import { useApp } from '../../store';

export const ApplyPage: React.FC = () => {
  const [params] = useSearchParams();
  const { submitApplication, playClick } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [targetExam, setTargetExam] = useState(params.get('target') || '');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !targetExam.trim()) return;
    submitApplication({ fullName: fullName.trim(), phone: phone.trim(), targetExam: targetExam.trim() });
    playClick('success');
    setDone(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-bg text-text p-4">
      <div className="mx-auto w-full max-w-md space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text">
          <ArrowLeft className="w-4 h-4" /> Home
        </Link>

        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-7 space-y-5 shadow-[var(--card-shadow)]">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <BrandLogo size="lg" showTagline={false} />
            </div>
            <p className="text-xs font-semibold tracking-widest uppercase text-gold">New Student Enrollment</p>
          </div>

          <div className="rounded-xl border border-success/30 bg-[var(--success-soft)] p-3 text-center text-xs text-text">
            Want the <strong>Free Madhyamik 2027 Batch</strong>?{' '}
            <Link to="/free-madhyamik" className="font-bold text-success hover:underline">
              Join instantly in 10 seconds →
            </Link>
          </div>

          {done ? (
            <div className="rounded-2xl border border-success/40 bg-[var(--success-soft)] p-5 text-center space-y-3">
              <CheckCircle2 className="w-9 h-9 text-success mx-auto" />
              <h2 className="font-bold text-text">Application Saved!</h2>
              <p className="text-xs text-text-muted">
                Request logged for <strong>{targetExam}</strong>. Share it on WhatsApp for fast onboarding, or explore the Vault immediately via Demo Login.
              </p>
              <div className="flex flex-col gap-2">
                <WhatsAppButton
                  message={`Hello OXYVERSE! I applied for enrollment.\n• Name: ${fullName}\n• Phone: ${phone}\n• Target Exam: ${targetExam}`}
                  label="Confirm on WhatsApp"
                  showNumber
                  size="md"
                  className="w-full"
                />
                <Link to="/login" className="btn-gold inline-flex justify-center rounded-xl px-5 py-2.5 text-xs font-bold">
                  Go to Login →
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-text mb-1">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="E.g., Rahul Sharma"
                  className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text mb-1">Contact Details</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="E.g., +91 9876543210"
                  className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                />
                <p className="text-[11px] text-text-muted mt-1">Used exclusively to deliver your vault credentials.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-text mb-1">Target Year / Examination</label>
                <input
                  required
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  placeholder="E.g., JEE 2027, Safalya 2027, Class 11"
                  className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                />
              </div>
              <Button type="submit" variant="primary" size="lg" className="w-full">
                Submit Application
              </Button>
              <WhatsAppButton
                message={`Hello OXYVERSE! I would like to inquire about enrollment${targetExam ? ` for ${targetExam}` : ''}.`}
                label="Quick Inquiry on WhatsApp"
                showNumber
                size="md"
                variant="outline"
                className="w-full"
              />
            </form>
          )}

          <p className="text-center text-xs text-text-muted">
            Already enrolled?{' '}
            <Link to="/login" className="font-semibold text-accent-hover hover:underline">
              Login to Vault
            </Link>
          </p>
          <div className="flex justify-center pt-3 border-t border-border/60">
            <OxyChemBadge size="xs" label="OXYCHEM" />
          </div>
        </div>
      </div>
    </div>
  );
};
