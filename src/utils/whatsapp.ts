export const DEFAULT_TEACHER_WHATSAPP = '917699602561';

/**
 * Reads optional VITE_TEACHER_WHATSAPP override and normalizes 10-digit
 * Indian mobile numbers by prefixing country code 91.
 */
export function getTeacherWhatsApp(): string {
  const raw = (import.meta.env.VITE_TEACHER_WHATSAPP || '').trim();
  const digits = raw.replace(/\D/g, '');
  if (!digits) return DEFAULT_TEACHER_WHATSAPP;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function getFormattedTeacherPhone(): string {
  const digits = getTeacherWhatsApp();
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function buildWhatsAppUrl(message: string): string {
  const phone = getTeacherWhatsApp();
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatDoubtForWhatsApp(params: {
  nickname?: string;
  classLevel: string;
  subject: string;
  kind: string;
  message: string;
}): string {
  const who = params.nickname?.trim() || 'Anonymous Student';
  return [
    '*OXYVERSE Student Doubt / Suggestion*',
    `• Name: ${who}`,
    `• Class: ${params.classLevel}`,
    `• Subject: ${params.subject}`,
    `• Type: ${params.kind}`,
    '',
    params.message.trim() || '(I want to ask a doubt here.)',
  ].join('\n');
}
