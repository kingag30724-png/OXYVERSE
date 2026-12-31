import React, { useEffect } from 'react';
import { X, AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useApp } from '../../store';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...rest
}) => {
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-6 py-3 text-sm font-semibold rounded-xl gap-2',
  };
  const variants = {
    primary: 'bg-accent text-on-accent hover:bg-accent-hover shadow-sm',
    secondary: 'bg-surface-raised text-text border border-border hover:border-border-input',
    ghost: 'text-text-muted hover:text-text hover:bg-surface-raised',
    danger: 'bg-[var(--danger-soft)] text-danger border border-danger/30 hover:bg-danger/20',
    gold: 'btn-gold font-bold',
  };
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]',
        sizes[size],
        variants[variant],
        className
      )}
      {...rest}
    />
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'accent' | 'gold' | 'success' | 'danger' | 'warning' | 'muted';
  className?: string;
}> = ({ children, tone = 'muted', className }) => {
  const map = {
    accent: 'bg-[var(--accent-soft)] text-[#a5b4fc] border-accent/30 [data-theme=daylight]_&:text-accent',
    gold: 'bg-[var(--gold-soft)] text-gold border-gold/30',
    success: 'bg-[var(--success-soft)] text-success border-success/30',
    danger: 'bg-[var(--danger-soft)] text-danger border-danger/30',
    warning: 'bg-[var(--warning-soft)] text-warning border-warning/30',
    muted: 'bg-surface-raised text-text-muted border-border',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        map[tone],
        className
      )}
    >
      {children}
    </span>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}> = ({ children, className, interactive, onClick }) => (
  <div
    onClick={onClick}
    className={cn(
      'rounded-2xl border border-border bg-surface p-5 shadow-[var(--card-shadow)]',
      interactive && 'cursor-pointer transition-all hover:border-border-input hover:-translate-y-0.5',
      className
    )}
  >
    {children}
  </div>
);

export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { id: T; label: string; count?: number; icon?: React.ReactNode }[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex w-full sm:w-auto items-center gap-1 rounded-xl border border-border bg-surface p-1',
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              'flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap',
              active
                ? 'bg-[var(--accent-soft)] text-text border border-accent/40 shadow-xs'
                : 'text-text-muted hover:text-text border border-transparent'
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                  active ? 'bg-accent text-on-accent' : 'bg-surface-raised text-text-muted'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  size?: 'md' | 'lg' | 'xl' | 'full';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizes = {
    md: 'max-w-lg max-h-[90dvh] rounded-2xl',
    lg: 'max-w-2xl max-h-[90dvh] rounded-2xl',
    xl: 'max-w-4xl max-h-[92dvh] rounded-2xl',
    full: 'w-screen h-[100dvh] max-w-none max-h-none rounded-none',
  };

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm print:static print:inset-auto print:block print:bg-white print:p-0 print:backdrop-blur-none',
        size === 'full' ? 'p-0' : 'p-3 sm:p-5'
      )}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget && size !== 'full') onClose();
      }}
    >
      <div
        className={cn(
          'flex w-full flex-col overflow-hidden border border-border bg-bg shadow-2xl print:max-w-none print:max-h-none print:overflow-visible print:border-0 print:bg-white print:shadow-none',
          sizes[size]
        )}
      >
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-4 border-b border-border bg-surface px-5 py-3.5 shrink-0 no-print">
            <div>
              {title && <h2 className="text-base sm:text-lg font-bold text-text">{title}</h2>}
              {subtitle && <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-text-muted hover:bg-surface-raised hover:text-text cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto print:overflow-visible">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-gold">
      {icon}
    </div>
    <h3 className="text-base font-bold text-text">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-text-muted">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[80] flex flex-col gap-2 max-w-[calc(100vw-2rem)] w-80 pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const Icon =
          t.tone === 'success'
            ? CheckCircle2
            : t.tone === 'warning'
            ? AlertTriangle
            : t.tone === 'danger'
            ? XCircle
            : Info;
        const border =
          t.tone === 'success'
            ? 'border-success/40'
            : t.tone === 'warning'
            ? 'border-warning/40'
            : t.tone === 'danger'
            ? 'border-danger/40'
            : 'border-accent/40';
        const color =
          t.tone === 'success'
            ? 'text-success'
            : t.tone === 'warning'
            ? 'text-warning'
            : t.tone === 'danger'
            ? 'text-danger'
            : 'text-gold';
        return (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-surface px-3.5 py-2.5 text-xs sm:text-sm text-text shadow-xl',
              border
            )}
          >
            <Icon className={cn('w-4 h-4 mt-0.5 shrink-0', color)} />
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              className="text-text-muted hover:text-text cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
