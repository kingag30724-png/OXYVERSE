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
 * Displays the exact, unmodified OXYVERSE uploaded wordmark (1280×427, 3:1).
 * Uses theme-aware lockup framing so the dark JPG surface looks intentional
 * and razor-sharp across Obsidian, Nebula, Cyber, and warm Daylight themes.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showTagline = false, className }) => {
  const frameClasses = {
    sm: 'h-8 sm:h-9 px-2 py-0.5 rounded-xl',
    md: 'h-10 sm:h-11 px-2.5 py-1 rounded-xl',
    lg: 'h-14 sm:h-20 px-3.5 py-1.5 rounded-2xl',
    hero: 'h-20 sm:h-24 md:h-28 w-full max-w-md px-4 py-2 rounded-2xl',
  };

  return (
    <div
      className={cn(
        'inline-flex flex-col select-none',
        size === 'lg' || size === 'hero' ? 'items-center' : 'items-start',
        className
      )}
    >
      <div
        className={cn(
          'logo-frame-dark inline-flex items-center justify-center overflow-hidden transition-shadow',
          frameClasses[size]
        )}
      >
        <img
          src={OXYVERSE_LOGO_SRC}
          alt="OXYVERSE"
          width={1280}
          height={427}
          className="h-full w-auto max-w-full object-contain block"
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
 * Displays the exact, unmodified OXYCHEM uploaded logo (1254×1254, 1:1).
 * Wrapped in a clean porcelain frame so it blends seamlessly on dark headers
 * and warm Daylight paper surfaces with zero distortion.
 */
export const OxyChemBadge: React.FC<OxyChemBadgeProps> = ({ size = 'sm', label, className }) => {
  const sizeClasses = {
    xs: 'h-7 w-7 rounded-lg p-0.5',
    sm: 'h-8 w-8 sm:h-9 sm:w-9 rounded-xl p-0.5',
    md: 'h-11 w-11 sm:h-12 sm:w-12 rounded-xl p-1',
    lg: 'h-16 w-16 sm:h-20 sm:w-20 rounded-2xl p-1.5',
  };

  return (
    <div className={cn('inline-flex items-center gap-2 select-none', className)}>
      <div
        className={cn(
          'logo-frame-light inline-flex items-center justify-center shrink-0 overflow-hidden',
          sizeClasses[size]
        )}
      >
        <img
          src={OXYCHEM_LOGO_SRC}
          alt="OXYCHEM"
          width={1254}
          height={1254}
          className="h-full w-full object-contain block"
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
  <div className={cn('inline-flex flex-wrap items-center gap-2.5 sm:gap-3', className)}>
    <BrandLogo size="sm" />
    <span className="text-xs font-bold text-text-muted" aria-hidden="true">×</span>
    <OxyChemBadge size="sm" label="OXYCHEM" />
  </div>
);
