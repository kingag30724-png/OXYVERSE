import React from 'react';
import { buildWhatsAppUrl, getFormattedTeacherPhone } from '../../utils/whatsapp';
import { cn } from '../../utils/cn';

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .08 5.37.08 11.98c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.62a11.96 11.96 0 0 0 5.86 1.5h.01c6.6 0 11.98-5.38 11.98-11.98 0-3.2-1.25-6.21-3.53-8.42ZM12.07 21.86h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.68.96.98-3.58-.23-.37a9.87 9.87 0 0 1-1.52-5.3c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.94 9.88Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
  </svg>
);

export const WhatsAppButton: React.FC<{
  message: string;
  label?: string;
  showNumber?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'solid' | 'outline';
  className?: string;
  onClick?: () => void;
}> = ({
  message,
  label = 'Chat on WhatsApp',
  showNumber = false,
  size = 'md',
  variant = 'solid',
  className,
  onClick,
}) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-5 py-3 text-sm rounded-xl gap-2',
  };
  const variants = {
    solid: 'bg-[#0e7a5f] hover:bg-[#0b664f] text-white shadow-sm border border-[#0e7a5f]',
    outline: 'bg-surface hover:bg-[var(--success-soft)] text-success border border-success/45',
  };
  const formattedPhone = getFormattedTeacherPhone();

  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center font-bold transition-all active:scale-[0.98] whitespace-nowrap no-print',
        sizes[size],
        variants[variant],
        className
      )}
    >
      <WhatsAppIcon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
      {showNumber && (
        <span className="font-mono text-[11px] opacity-90 hidden sm:inline">({formattedPhone})</span>
      )}
    </a>
  );
};
