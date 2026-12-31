import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X, ArrowRight } from 'lucide-react';
import { BrandLogo, BrandEcosystemLockup } from '../BrandLogo';
import { useApp } from '../../store';
import { cn } from '../../utils/cn';

const NAV_LINKS = [
  { to: '/', label: 'Home', hint: 'Overview' },
  { to: '/free-madhyamik', label: 'Free Madhyamik 2027', hint: 'Instant Test' },
  { to: '/formula-sheets', label: 'Formula Sheets PDF', hint: 'Free Download' },
  { to: '/programs', label: 'Active Batches', hint: '2026–27' },
  { to: '/channels', label: 'Channels & FAQ', hint: 'Community' },
  { to: '/features', label: 'Student Vault', hint: 'CBTs · AI' },
];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state, currentUser, toggleLightDark, playClick } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const isLight = state.settings.theme === 'daylight';

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/85 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="shrink-0" onClick={() => playClick()}>
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-[var(--accent-soft)] text-text'
                      : 'text-text-muted hover:text-text hover:bg-surface'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                toggleLightDark();
              }}
              aria-label="Toggle Dark or Light Mode"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-gold" />}
            </button>
            <Link
              to={currentUser ? '/dashboard' : '/login'}
              onClick={() => playClick()}
              className="rounded-xl border border-border bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-text hover:border-border-input"
            >
              {currentUser ? 'Open Vault' : 'Login'}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text lg:hidden cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute right-0 top-0 bottom-0 flex w-72 max-w-[85vw] flex-col border-l border-border bg-surface p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <BrandLogo size="sm" showTagline={false} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-text-muted hover:bg-surface-raised hover:text-text cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 flex flex-col gap-1.5 flex-1 overflow-y-auto">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={cn(
                    'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium',
                    location.pathname === item.to
                      ? 'bg-[var(--accent-soft)] text-text border border-accent/30'
                      : 'text-text-muted hover:bg-surface-raised hover:text-text'
                  )}
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">
                    {item.hint}
                  </span>
                </Link>
              ))}
            </div>
            <div className="pt-4 border-t border-border space-y-2">
              <Link
                to="/free-madhyamik"
                onClick={() => setDrawerOpen(false)}
                className="btn-gold flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
              >
                Join Free Batch <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                onClick={() => setDrawerOpen(false)}
                className="flex w-full items-center justify-center rounded-xl border border-border bg-surface-raised px-4 py-2.5 text-sm font-semibold text-text"
              >
                Student Vault Login
              </Link>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-surface/70 py-10 px-4 sm:px-6 no-print">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <BrandEcosystemLockup />
            <p className="mt-2.5 text-xs text-text-muted">
              Visual Mathematics &amp; Science Academy · WBBSE · CBSE · ISC · JEE &amp; WBJEE
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-text-muted">
            <Link to="/" className="hover:text-text">Home</Link>
            <Link to="/free-madhyamik" className="hover:text-text">Free Madhyamik</Link>
            <Link to="/formula-sheets" className="hover:text-text">Formula Sheets</Link>
            <Link to="/programs" className="hover:text-text">Batches</Link>
            <Link to="/doubts" className="hover:text-text">Doubt Box</Link>
            <Link to="/channels" className="hover:text-text">Channels</Link>
            <Link to="/privacy" className="hover:text-text">Privacy</Link>
            <Link to="/login" className="hover:text-text">Login</Link>
          </div>
        </div>
        <p className="mx-auto max-w-6xl mt-6 pt-4 border-t border-border/60 text-[11px] text-text-muted">
          © 2026 OXYVERSE × OXYCHEM Academy. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
};
