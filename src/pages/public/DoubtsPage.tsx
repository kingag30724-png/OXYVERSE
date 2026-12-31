import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Shield, ArrowLeft, History, Clock } from 'lucide-react';
import { BrandLogo, OxyChemBadge } from '../../components/BrandLogo';
import { Badge, Button } from '../../components/ui/Primitives';
import { LangModeSwitch } from '../../components/ui/BridgeText';
import { WhatsAppButton } from '../../components/ui/WhatsAppButton';
import { useApp } from '../../store';
import { Lang } from '../../types';
import { formatDoubtForWhatsApp, getFormattedTeacherPhone } from '../../utils/whatsapp';

const DOUBT_WEBHOOK_URL = (import.meta.env.VITE_DOUBT_WEBHOOK_URL || '').trim();

type DeliveryStatus = 'local' | 'webhook_sent' | 'webhook_failed';

export const DoubtsPage: React.FC = () => {
  const { state, submitDoubt, playClick } = useApp();
  const [searchParams] = useSearchParams();
  const prefill = searchParams.get('q') || '';
  const [lang, setLang] = useState<Lang>('bn');
  const [honeypot, setHoneypot] = useState('');
  const [nickname, setNickname] = useState('');
  const [classLevel, setClassLevel] = useState('Class 10 (Madhyamik)');
  const [subject, setSubject] = useState('Maths');
  const [kind, setKind] = useState('Doubt');
  const [message, setMessage] = useState(prefill);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>('local');
  const [lastWhatsappText, setLastWhatsappText] = useState('');

  const bn = lang === 'bn' || lang === 'bridge';
  const teacherPhone = getFormattedTeacherPhone();

  const liveWhatsappMessage = useMemo(
    () =>
      formatDoubtForWhatsApp({
        nickname,
        classLevel,
        subject,
        kind,
        message,
      }),
    [nickname, classLevel, subject, kind, message]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) {
      setSubmitted(true);
      return;
    }
    if (!message.trim() || sending) return;

    const payload = {
      nickname: nickname.trim() || 'Anonymous',
      classLevel,
      subject,
      kind,
      message: message.trim(),
      lang,
    };

    const waText = formatDoubtForWhatsApp(payload);
    setLastWhatsappText(waText);

    // Always save locally for the student's history
    submitDoubt(payload);

    if (DOUBT_WEBHOOK_URL) {
      setSending(true);
      try {
        const res = await fetch(DOUBT_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, submittedAt: new Date().toISOString(), source: 'OXYVERSE' }),
        });
        setDeliveryStatus(res.ok ? 'webhook_sent' : 'webhook_failed');
      } catch {
        setDeliveryStatus('webhook_failed');
      } finally {
        setSending(false);
      }
    } else {
      setDeliveryStatus('local');
    }

    playClick('success');
    setSubmitted(true);
    setMessage('');
  };

  const recentDoubts = state.doubts.slice(0, 5);

  return (
    <div className="min-h-screen bg-bg text-text p-4 sm:p-6 flex flex-col justify-center">
      <div className="mx-auto w-full max-w-lg space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-text-muted hover:text-text">
            <ArrowLeft className="w-4 h-4" />
            <BrandLogo size="sm" showTagline={false} />
          </Link>
          <LangModeSwitch value={lang} onChange={setLang} compact />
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
            <div className="rounded-2xl border border-success/40 bg-[var(--success-soft)] p-6 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
              <h2 className="text-lg font-bold text-text">
                {deliveryStatus === 'webhook_sent'
                  ? bn
                    ? 'তোমার মেসেজ টিচারের কাছে পৌঁছে গেছে!'
                    : 'Sent to Teacher Successfully!'
                  : bn
                  ? 'তোমার প্রশ্ন লোকাল হিস্ট্রিতে সেভ হয়েছে!'
                  : 'Saved to Your Doubt History!'}
              </h2>
              <p className="text-xs text-text-muted leading-relaxed">
                {deliveryStatus === 'webhook_sent'
                  ? bn
                    ? 'দ্রুত উত্তরের জন্য নিচে এক ট্যাপে WhatsApp-এও পাঠিয়ে রাখতে পারো।'
                    : 'Want a faster reply? You can also share it directly on WhatsApp below.'
                  : deliveryStatus === 'webhook_failed'
                  ? bn
                    ? 'সার্ভারে পৌঁছানো যায়নি (অফলাইন/নেটওয়ার্ক সমস্যা) — তবে তোমার ডিভাইসে সেভ আছে। নিচের WhatsApp বাটনে ট্যাপ করে সরাসরি স্যারকে পাঠাও।'
                    : 'Webhook unreachable — saved safely on this device. Tap WhatsApp below to send directly to the teacher.'
                  : bn
                  ? `এই ব্রাউজারে সেভ করা হয়েছে। স্যারের কাছে সরাসরি পৌঁছাতে নিচের WhatsApp বাটনে ক্লিক করো (${teacherPhone})।`
                  : `Saved locally in your history. Tap the WhatsApp button below to deliver it directly to the teacher (${teacherPhone}).`}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                <WhatsAppButton
                  message={lastWhatsappText || liveWhatsappMessage}
                  label={bn ? 'WhatsApp-এ সরাসরি পাঠাও' : 'Send on WhatsApp Now'}
                  showNumber
                  size="md"
                  className="w-full sm:w-auto"
                />
                <Button size="md" variant="secondary" onClick={() => setSubmitted(false)} className="w-full sm:w-auto">
                  {bn ? 'আরেকটি প্রশ্ন লেখো' : 'Send Another Message'}
                </Button>
              </div>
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

              <div className="space-y-2.5 pt-1">
                <Button type="submit" variant="gold" size="lg" className="w-full" disabled={sending}>
                  {sending
                    ? bn
                      ? 'পাঠানো হচ্ছে...'
                      : 'Sending...'
                    : bn
                    ? 'সেভ ও সাবমিট করো →'
                    : 'Save & Submit Doubt →'}
                </Button>

                <WhatsAppButton
                  message={liveWhatsappMessage}
                  label={bn ? 'এক ক্লিকে WhatsApp-এ পাঠাও' : 'Send Directly on WhatsApp'}
                  showNumber
                  size="lg"
                  className="w-full"
                />
              </div>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-text-muted text-center">
                <Shield className="w-3.5 h-3.5 text-success shrink-0" />
                {bn
                  ? 'সেভ করা প্রশ্ন শুধু তোমার ব্রাউজারে থাকে; WhatsApp বাটনে ক্লিক করলেই কেবল তোমার নাম্বার থেকে মেসেজ যাবে।'
                  : 'Saved doubts stay private in this browser. WhatsApp opens only when you tap the button above.'}
              </p>
              <div className="flex justify-center pt-2 border-t border-border/60">
                <OxyChemBadge size="xs" label="OXYCHEM" />
              </div>
            </form>
          )}
        </div>

        {recentDoubts.length > 0 && (
          <div className="rounded-3xl border border-border bg-surface p-5 space-y-3 reading-card">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-muted">
              <History className="w-3.5 h-3.5 text-gold" />
              {bn ? 'তোমার সাম্প্রতিক সেভ করা প্রশ্ন' : 'Your Recent Saved Doubts'} ({state.doubts.length})
            </h2>
            <div className="space-y-2">
              {recentDoubts.map((d) => (
                <div key={d.id} className="rounded-xl border border-border bg-bg/60 p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Badge tone="accent">{d.subject}</Badge>
                      <Badge tone="muted">{d.kind}</Badge>
                    </div>
                    <span className="inline-flex items-center gap-1 text-text-muted">
                      <Clock className="w-3 h-3" />
                      {new Date(d.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-text leading-relaxed line-clamp-2">{d.message}</p>
                  <div className="pt-0.5">
                    <WhatsAppButton
                      message={formatDoubtForWhatsApp(d)}
                      label={bn ? 'WhatsApp-এ পাঠাও' : 'Forward via WhatsApp'}
                      size="sm"
                      variant="outline"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
