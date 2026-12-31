import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Search,
  Bell,
  Moon,
  Sun,
  Flame,
  LayoutGrid,
  PlaySquare,
  FileText,
  Target,
  Menu,
  X,
  Calendar,
  RefreshCcw,
  Layers,
  GitFork,
  Timer,
  Trophy,
  BookOpen,
  User,
  Volume2,
  VolumeX,
  Sparkles,
  WifiOff,
  Download,
  QrCode,
} from 'lucide-react';
import { ThemeId, VaultTab } from '../../types';
import { useApp } from '../../store';
import { BrandLogo, OxyChemBadge } from '../BrandLogo';
import { getLevelInfo } from '../../utils/format';
import { cn } from '../../utils/cn';
import { LECTURES, DPPS, TEST_PAPERS, PLANNER_ITEMS } from '../../data/seed';

const NotificationsMenu = lazy(() =>
  import('./NotificationsMenu').then((m) => ({ default: m.NotificationsMenu }))
);
const SpotlightSearch = lazy(() =>
  import('./SpotlightSearch').then((m) => ({ default: m.SpotlightSearch }))
);
const QrSolutionModal = lazy(() =>
  import('./QrSolutionModal').then((m) => ({ default: m.QrSolutionModal }))
);

interface VaultLayoutProps {
  activeTab: VaultTab;
  onSelectTab: (tab: VaultTab) => void;
  onLaunchCbt: (testId: string) => void;
  children: React.ReactNode;
}

const THEME_BUTTONS: { id: ThemeId; emoji: string; label: string }[] = [
  { id: 'obsidian', emoji: '🌑', label: 'Obsidian' },
  { id: 'nebula', emoji: '🌌', label: 'Nebula' },
  { id: 'cyber', emoji: '⚡', label: 'Cyber' },
  { id: 'daylight', emoji: '☀️', label: 'Daylight' },
];

export const VaultLayout: React.FC<VaultLayoutProps> = ({
  activeTab,
  onSelectTab,
  onLaunchCbt,
  children,
}) => {
  const {
    state,
    currentUser,
    toggleLightDark,
    setTheme,
    toggleSoundFx,
    dismissPwaBanner,
    unreadNotifCount,
    pendingMistakeCount,
    playClick,
    pushToast,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [deferredPrompt, setDeferredPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);

  const lvl = getLevelInfo(state.xp);
  const isLight = state.settings.theme === 'daylight';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onInstallPrompt);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    playClick();
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      setDeferredPrompt(null);
      dismissPwaBanner();
    } else {
      pushToast('Add to Home Screen from your browser menu for native app mode!', 'info');
      dismissPwaBanner();
    }
  };

  const navGroups: { title: string; items: { id: VaultTab; label: string; icon: React.ReactNode; badge?: string | number; badgeTone?: 'gold' | 'accent' | 'success' }[] }[] = [
    {
      title: 'Core Learning',
      items: [
        { id: 'cockpit', label: 'Study', icon: <LayoutGrid className="w-4 h-4" /> },
        { id: 'lectures', label: 'Classes', icon: <PlaySquare className="w-4 h-4" />, badge: LECTURES.length },
        { id: 'dpps', label: 'DPPs', icon: <FileText className="w-4 h-4" />, badge: DPPS.length },
        { id: 'tests', label: 'Tests', icon: <Target className="w-4 h-4" />, badge: TEST_PAPERS.length, badgeTone: 'gold' },
        { id: 'planner', label: 'Planner', icon: <Calendar className="w-4 h-4" />, badge: PLANNER_ITEMS.length },
      ],
    },
    {
      title: 'Mastery & Study Tools',
      items: [
        { id: 'revision', label: 'Revision', icon: <RefreshCcw className="w-4 h-4" />, badge: pendingMistakeCount || undefined, badgeTone: 'gold' },
        { id: 'flashcards', label: 'Flash Cards', icon: <Layers className="w-4 h-4" />, badge: 'DECK', badgeTone: 'gold' },
        { id: 'mindmaps', label: 'Mind Maps', icon: <GitFork className="w-4 h-4" />, badge: 'CANVAS', badgeTone: 'accent' },
        { id: 'focus', label: 'Focus Lounge', icon: <Timer className="w-4 h-4" />, badge: 'LIVE', badgeTone: 'success' },
        { id: 'copilot', label: 'Math Copilot', icon: <Sparkles className="w-4 h-4" />, badge: 'AI', badgeTone: 'accent' },
      ],
    },
    {
      title: 'Competition & Growth',
      items: [
        { id: 'leaderboard', label: 'Leaderboard & XP', icon: <Trophy className="w-4 h-4" />, badge: 'LIVE', badgeTone: 'success' },
        { id: 'library', label: 'Resource Library', icon: <BookOpen className="w-4 h-4" /> },
      ],
    },
    {
      title: 'Account & Identity',
      items: [{ id: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> }],
    },
  ];

  const handleTab = (tab: VaultTab) => {
    playClick();
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-4 border-b border-border">
        <button type="button" onClick={() => handleTab('cockpit')} className="cursor-pointer text-left">
          <BrandLogo size="sm" showTagline={false} />
          <span className="block text-[9.5px] font-bold tracking-[0.16em] text-gold uppercase mt-1 pl-0.5">
            Student Portal
          </span>
        </button>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close Sidebar"
          className="lg:hidden rounded-lg p-1.5 text-text-muted hover:bg-surface-raised hover:text-text cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-3 pb-2">
        <div className="rounded-xl border border-border bg-bg/60 px-3 py-2 text-[11px] font-bold tracking-wider uppercase text-text-muted flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-success shrink-0" />
          <span className="truncate">{currentUser?.batchName || 'MADHYAMIK 2027 FREE'}</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="px-2 pb-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-text-muted">
              {group.title}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTab(item.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all cursor-pointer border',
                      active
                        ? 'bg-[var(--accent-soft)] text-text border-accent/40 shadow-xs'
                        : 'text-text-muted hover:text-text hover:bg-surface-raised border-transparent'
                    )}
                  >
                    <span className={cn(active ? 'text-gold' : 'text-text-muted')}>{item.icon}</span>
                    <span className="flex-1 text-left truncate">{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={cn(
                          'rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wide',
                          item.badgeTone === 'gold'
                            ? 'bg-gold text-on-gold'
                            : item.badgeTone === 'success'
                            ? 'bg-[var(--success-soft)] text-success border border-success/30'
                            : item.badgeTone === 'accent'
                            ? 'bg-[var(--accent-soft)] text-text border border-accent/30'
                            : 'bg-surface-raised text-text-muted'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="pt-2 border-t border-border space-y-3 px-1">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1.5 px-1">
              Portal Theme
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {THEME_BUTTONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  title={t.label}
                  aria-label={`${t.label} theme`}
                  onClick={() => {
                    playClick();
                    setTheme(t.id);
                  }}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-xl border py-1.5 text-base cursor-pointer transition-all',
                    state.settings.theme === t.id
                      ? 'border-gold bg-[var(--gold-soft)]'
                      : 'border-border bg-bg/50 hover:bg-surface-raised'
                  )}
                >
                  <span>{t.emoji}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              toggleSoundFx();
            }}
            className="flex w-full items-center justify-between rounded-xl border border-border bg-bg/50 px-3 py-2 text-xs font-semibold text-text hover:bg-surface-raised cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              {state.settings.soundFx ? (
                <Volume2 className="w-4 h-4 text-success" />
              ) : (
                <VolumeX className="w-4 h-4 text-text-muted" />
              )}
              Tactile Audio
            </span>
            <span className={state.settings.soundFx ? 'text-success' : 'text-text-muted'}>
              {state.settings.soundFx ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              setDrawerOpen(false);
              setQrOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-xl border border-border bg-bg/50 px-3 py-2 text-xs font-semibold text-text hover:bg-surface-raised cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-gold" />
            QR Video Solution Lookup
          </button>

          <div className="rounded-xl border border-border bg-bg/50 px-3 py-2">
            <OxyChemBadge size="xs" label="OXYCHEM" />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => handleTab('profile')}
        className="flex items-center gap-3 border-t border-border bg-bg/50 p-3.5 text-left hover:bg-surface-raised cursor-pointer"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-on-accent font-bold text-sm shrink-0">
          {(currentUser?.name || 'S')[0].toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-text">{currentUser?.name || 'Student'}</div>
          <div className="text-[11px] font-medium text-gold">
            Level {lvl.level} • {state.xp} XP
          </div>
        </div>
      </button>
    </div>
  );

  const mobileTabs: { id: VaultTab | 'menu'; label: string; icon: React.ReactNode }[] = [
    { id: 'cockpit', label: 'Study', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'lectures', label: 'Classes', icon: <PlaySquare className="w-5 h-5" /> },
    { id: 'dpps', label: 'Practice', icon: <FileText className="w-5 h-5" /> },
    { id: 'tests', label: 'Tests', icon: <Target className="w-5 h-5" /> },
    { id: 'menu', label: 'Menu', icon: <Menu className="w-5 h-5" /> },
  ];

  const isPracticeGroup = activeTab === 'dpps' || activeTab === 'revision';

  return (
    <div className="min-h-[100dvh] flex bg-bg text-text">
      {/* Desktop persistent sidebar rail */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-surface z-30 no-print">
        <SidebarContent />
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 max-w-[85vw] border-r border-border bg-surface shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Optional PWA install banner */}
        {!state.settings.pwaDismissed && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-[var(--accent-soft)] px-4 py-2 text-xs no-print">
            <div className="flex items-center gap-2 text-text">
              <Download className="w-4 h-4 text-gold shrink-0" />
              <span>
                <strong>OXYVERSE App</strong> — Install for a faster, offline-ready experience
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={dismissPwaBanner}
                className="text-text-muted hover:text-text font-medium cursor-pointer"
              >
                Later
              </button>
              <button
                type="button"
                onClick={handleInstall}
                className="rounded-lg bg-accent px-2.5 py-1 text-[11px] font-bold text-on-accent cursor-pointer"
              >
                Install
              </button>
            </div>
          </div>
        )}

        {/* Offline connectivity indicator */}
        {!isOnline && (
          <div className="flex items-center justify-center gap-2 bg-[var(--warning-soft)] border-b border-warning/30 px-4 py-1.5 text-xs font-semibold text-warning no-print">
            <WifiOff className="w-3.5 h-3.5" /> Offline mode active — your progress stays saved locally.
          </div>
        )}

        {/* Top header bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border/80 bg-bg/90 backdrop-blur-md px-3 sm:px-6 py-2.5 no-print">
          <div className="flex items-center gap-2 min-w-0">
            {/* Mobile compact tappable Search icon (keeps 360px headers calm) */}
            <button
              type="button"
              onClick={() => {
                playClick();
                setSearchOpen(true);
              }}
              aria-label="Search"
              className="flex sm:hidden h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            {/* Desktop/tablet search trigger with ⌘K badge */}
            <button
              type="button"
              onClick={() => {
                playClick();
                setSearchOpen(true);
              }}
              aria-label="Search"
              className="hidden sm:flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-text-muted hover:text-text hover:border-border-input cursor-pointer w-64 md:w-72"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="truncate">Search tests, formulas...</span>
              <kbd className="hidden md:inline ml-auto rounded border border-border bg-bg px-1.5 py-0.5 text-[10px] font-mono">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleTab('leaderboard')}
              title="Daily Study Streak"
              className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-bold text-gold cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 fill-current" />
              {state.streakDays}
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setQrOpen(true);
              }}
              title="QR Code Video Solutions"
              aria-label="QR Code Video Solutions"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                toggleLightDark();
              }}
              aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              {isLight ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-gold" />}
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setNotifOpen((v) => !v);
              }}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface text-text-muted hover:text-text cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleTab('profile')}
              aria-label="My Profile"
              aria-pressed={activeTab === 'profile'}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-full bg-accent text-on-accent text-xs font-extrabold cursor-pointer transition-transform active:scale-95',
                activeTab === 'profile' && 'ring-2 ring-gold ring-offset-2 ring-offset-bg'
              )}
            >
              {(currentUser?.name || 'S')[0].toUpperCase()}
            </button>
          </div>
        </header>

        {/* Main view content */}
        <main className="flex-1 px-3.5 sm:px-6 py-5 pb-24 lg:pb-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile floating 5-tab bottom bar */}
      <nav
        aria-label="Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-border bg-surface/95 backdrop-blur-lg pb-safe no-print"
      >
        <div className="grid grid-cols-5 px-2 pt-1.5 pb-1">
          {mobileTabs.map((item) => {
            const active =
              item.id === 'menu'
                ? drawerOpen
                : item.id === 'dpps'
                ? isPracticeGroup
                : activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playClick();
                  if (item.id === 'menu') setDrawerOpen(true);
                  else onSelectTab(item.id);
                }}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 min-h-[48px] text-[10px] font-semibold cursor-pointer transition-colors',
                  active ? 'text-text' : 'text-text-muted'
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                    active && 'bg-[var(--accent-soft)] text-accent-hover'
                  )}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Lazy Overlays */}
      {searchOpen && (
        <Suspense fallback={null}>
          <SpotlightSearch
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onSelectTab={handleTab}
            onLaunchCbt={onLaunchCbt}
          />
        </Suspense>
      )}
      {notifOpen && (
        <Suspense fallback={null}>
          <NotificationsMenu
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            onNavigate={handleTab}
          />
        </Suspense>
      )}
      {qrOpen && (
        <Suspense fallback={null}>
          <QrSolutionModal open={qrOpen} onClose={() => setQrOpen(false)} />
        </Suspense>
      )}
    </div>
  );
};
