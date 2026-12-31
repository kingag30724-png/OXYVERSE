import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Shield, ArrowLeft } from 'lucide-react';
import { BrandLogo, OxyChemBadge } from '../../components/BrandLogo';
import { Badge, Button } from '../../components/ui/Primitives';
import { useApp } from '../../store';
import { Lang } from '../../types';

export const DoubtsPage: React.FC = () => {
  const { submitDoubt, playClick } = useApp();
  const [lang, setLang] = useState<Lang>('bn');
  const [honeypot, setHoneypot] = useState('');
  const [nickname, setNickname] = useState('');
  const [classLevel, setClassLevel] = useState('Class 10 (Madhyamik)');
  const [subject, setSubject] = useState('Maths');
  const [kind, setKind] = useState('Doubt');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const bn = lang === 'bn';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) {
      setSubmitted(true);
      return;
    }
    if (!message.trim()) return;
    submitDoubt({ nickname: nickname.trim() || 'Anonymous', classLevel, subject, kind, message: message.trim(), lang });
    playClick('success');
    setSubmitted(true);
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-bg text-text p-4 sm:p-6 flex flex-col justify-center">
      <div className="mx-auto w-full max-w-lg space-y-5">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-text-muted hover:text-text">
            <ArrowLeft className="w-4 h-4" />
            <BrandLogo size="sm" showTagline={false} />
          </Link>
          <div className="inline-flex rounded-xl border border-border bg-surface p-0.5" role="group" aria-label="Language selector">
            {(['bn', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`rounded-lg px-3 py-1 text-xs font-bold cursor-pointer ${
                  lang === l ? 'bg-accent text-on-accent' : 'text-text-muted'
                }`}
              >
                {l === 'bn' ? 'বাংলা' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-surface p-6 sm:p-7 space-y-5 shadow-[var(--card-shadow)]">
          <div className="space-y-2">
            <Badge tone="success">100% ANONYMOUS • NO LOGIN</Badge>
            <h1 className="text-2xl font-extrabold text-text">
              {bn ? 'Doubt ও Suggestion Box' : 'Doubt & Suggestion Box'}
            </h1>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              {bn
                ? 'তোমার পড়াশোনার কোনো Doubt, Suggestion বা পরীক্ষার টেনশন থাকলে নিচে নির্দ্বিধায় লিখে পাঠাও। কোনো ফোন নম্বর বা লগইন লাগবে না!'
                : 'Share any study doubt, topic request, or exam suggestion anonymously. No phone number or login required.'}
            </p>
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-success/40 bg-[var(--success-soft)] p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
              <h2 className="text-lg font-bold text-text">
                {bn ? 'তোমার মেসেজ নিরাপদে পৌঁছেছে!' : 'Message Received Safely!'}
              </h2>
              <p className="text-xs text-text-muted">
                {bn ? 'ধন্যবাদ! সেরা প্রশ্নগুলো নিয়ে আমরা পরবর্তী গাইড ও PDF বানাবো।' : 'Thank you! Saved anonymously in this browser session.'}
              </p>
              <Button size="sm" variant="secondary" onClick={() => setSubmitted(false)}>
                {bn ? 'আরেকটি প্রশ্ন পাঠাও' : 'Send Another Message'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Honeypot anti-spam field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                aria-hidden="true"
                className="sr-only"
              />

              <div>
                <label className="block text-xs font-semibold text-text mb-1">
                  {bn ? 'নাম / ডাকনাম (ঐচ্ছিক — না লিখলেও চলবে)' : 'Name / Nickname (Optional)'}
                </label>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={bn ? 'যেমন: Riya / Class 10 Student' : 'e.g., Riya / Class 10'}
                  className="w-full rounded-xl border border-border-input bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-text mb-1">
                    {bn ? 'কোন ক্লাসে পড়ো?' : 'Class'}
                  </label>
                  <select
                    value={classLevel}
                    onChange={(e) => setClassLevel(e.target.value)}
                    className="w-full rounded-xl border border-border-input bg-bg px-3 py-2.5 text-sm text-text"
                  >
                    <option>Class 10 (Madhyamik)</option>
                    <option>Class 9</option>
                    <option>Class 11</option>
                    <option>Class 12 (HS)</option>
                    <option value="Other">{bn ? 'অন্যান্য' : 'Other'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text mb-1">
                    {bn ? 'বিষয় (Subject)' : 'Subject'}
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-border-input bg-bg px-3 py-2.5 text-sm text-text"
                  >
                    <option value="Maths">Maths (গণিত)</option>
                    <option value="Physical Science">Physical Science (ভৌতবিজ্ঞান)</option>
                    <option value="Life Science">Life Science (জীবনবিজ্ঞান)</option>
                    <option value="History">History (ইতিহাস)</option>
                    <option value="Geography">Geography (ভূগোল)</option>
                    <option value="English">English (ইংরেজি)</option>
                    <option value="Bengali">Bengali (বাংলা)</option>
                    <option value="Routine / Study Plan">Routine / Study Plan</option>
                    <option value="General">General / অন্যান্য</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text mb-1">
                  {bn ? 'কী ধরনের মেসেজ?' : 'Message Type'}
                </label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value)}
                  className="w-full rounded-xl border border-border-input bg-bg px-3 py-2.5 text-sm text-text"
                >
                  <option value="Doubt">{bn ? 'একটা Doubt / প্রশ্ন আছে' : 'I have a Doubt / Question'}</option>
                  <option value="Suggestion">{bn ? 'ভিডিও / চ্যানেলের জন্য Suggestion' : 'Suggestion for Lessons'}</option>
                  <option value="Study Problem">{bn ? 'পড়াশোনা বা রুটিনের সমস্যা' : 'Study / Routine Challenge'}</option>
                  <option value="PDF / Topic Request">{bn ? 'নির্দিষ্ট Topic বা PDF দরকার' : 'Topic / PDF Request'}</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-text">
                    {bn ? 'তোমার প্রশ্ন বা কথাটা লেখো *' : 'Your Question or Suggestion *'}
                  </label>
                  <span className="text-[11px] font-mono text-text-muted">{message.length} / 1500</span>
                </div>
                <textarea
                  required
                  maxLength={1500}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={bn ? 'বাংলা বা ইংলিশে পরিষ্কার করে লেখো...' : 'Write clearly in English or Bengali...'}
                  className="w-full rounded-xl border border-border-input bg-bg p-3.5 text-sm text-text placeholder:text-text-muted"
                />
              </div>

              <Button type="submit" variant="gold" size="lg" className="w-full">
                {bn ? 'নিরাপদে পাঠিয়ে দাও →' : 'Send Anonymously →'}
              </Button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-text-muted">
                <Shield className="w-3.5 h-3.5 text-success shrink-0" />
                {bn ? 'তোমার পরিচয় সম্পূর্ণ গোপন থাকবে।' : 'Your identity stays completely private.'}
              </p>
              <div className="flex justify-center pt-2 border-t border-border/60">
                <OxyChemBadge size="xs" label="OXYCHEM" />
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
