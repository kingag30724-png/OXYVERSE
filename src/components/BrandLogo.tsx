import React from 'react';
import { cn } from '../utils/cn';

const BASE = import.meta.env.BASE_URL || './';
export const OXYVERSE_LOGO_SRC = `${BASE}logos/oxyverse-logo.jpg`;
export const OXYCHEM_LOGO_SRC = `${BASE}logos/oxychem-logo.jpg`;

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showTagline?: boolean;
  className?: string;
}

/**
 * Displays the exact, unmodified OXYVERSE uploaded wordmark logo
 * framed cleanly so it looks razor-sharp on all 4 themes (including Daylight).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showTagline = false, className }) => {
  const frameClasses = {
    sm: 'h-9 px-2 rounded-lg',
    md: 'h-11 px-2.5 rounded-xl',
    lg: 'h-16 sm:h-20 px-3.5 rounded-2xl',
    hero: 'h-20 sm:h-24 md:h-28 w-full max-w-md px-4 rounded-2xl',
  };

  return (
    <div className={cn('inline-flex flex-col items-start select-none', size === 'lg' || size === 'hero' ? 'items-center' : '', className)}>
      <div
        className={cn(
          'inline-flex items-center justify-center bg-[#01030a] border border-white/15 shadow-md overflow-hidden',
          frameClasses[size]
        )}
      >
        <img
          src={OXYVERSE_LOGO_SRC}
          alt="OXYVERSE"
          className="h-full w-auto max-w-full object-contain"
          loading="eager"
          decoding="async"
        />
      </div>
      {showTagline && (
        <span className="mt-1 pl-0.5 text-[9.5px] font-bold tracking-[0.16em] uppercase text-gold">
          Visual Math &amp; Science Portal
        </span>
      )}
    </div>
  );
};

interface OxyChemBadgeProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

/**
 * Displays the exact, unmodified OXYCHEM uploaded logo cleanly inside
 * a crisp white frame so it pops professionally across dark and light themes.
 */
export const OxyChemBadge: React.FC<OxyChemBadgeProps> = ({ size = 'sm', label, className }) => {
  const sizeClasses = {
    xs: 'h-7 w-7 rounded-md p-0.5',
    sm: 'h-9 w-9 rounded-lg p-0.5',
    md: 'h-12 w-12 rounded-xl p-1',
    lg: 'h-20 w-20 rounded-2xl p-1',
  };

  return (
    <div className={cn('inline-flex items-center gap-2 select-none', className)}>
      <div
        className={cn(
          'inline-flex items-center justify-center bg-white border border-border/70 shadow-sm shrink-0 overflow-hidden',
          sizeClasses[size]
        )}
      >
        <img
          src={OXYCHEM_LOGO_SRC}
          alt="OXYCHEM"
          className="h-full w-full object-contain"
          loading="eager"
          decoding="async"
        />
      </div>
      {label && (
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-extrabold tracking-wide text-text">{label}</span>
          <span className="text-[9.5px] font-semibold uppercase tracking-wider text-text-muted">
            Chemistry &amp; Science
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Dual-brand lockup pairing the exact OXYVERSE and OXYCHEM logos seamlessly.
 */
export const BrandEcosystemLockup: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('inline-flex flex-wrap items-center gap-3', className)}>
    <BrandLogo size="sm" />
    <span className="text-xs font-bold text-text-muted">×</span>
    <OxyChemBadge size="sm" label="OXYCHEM" />
  </div>
);
