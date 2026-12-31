import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { NOTIFICATIONS } from '../../data/seed';
import { VaultTab } from '../../types';
import { useApp } from '../../store';
import { cn } from '../../utils/cn';

export const NotificationsMenu: React.FC<{
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: VaultTab) => void;
}> = ({ open, onClose, onNavigate }) => {
  const { state, markNotificationRead, markAllNotificationsRead, pushToast, playClick } = useApp();
  const [tab, setTab] = useState<'releases' | 'academic'>('releases');

  if (!open) return null;

  const list = NOTIFICATIONS.filter((n) => n.category === tab);
  const pushSupported = typeof window !== 'undefined' && 'Notification' in window;

  const handleEnablePush = async () => {
    playClick();
    if (!pushSupported) {
      pushToast('Browser push notifications are unavailable on this device.', 'warning');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      pushToast(
        res === 'granted' ? 'Study reminders enabled!' : 'Push permission dismissed.',
        res === 'granted' ? 'success' : 'info'
      );
    } catch {
      pushToast('Could not request notification permission.', 'warning');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="fixed right-3 top-14 z-50 w-[min(360px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-bold text-text">
            <Bell className="w-4 h-4 text-gold" />
            Alerts &amp; Updates
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              markAllNotificationsRead();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold hover:underline cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        </div>

        <div className="flex border-b border-border bg-bg/50 p-1 gap-1">
          {(['releases', 'academic'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                'flex-1 rounded-lg py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors',
                tab === t ? 'bg-surface-raised text-text border border-border' : 'text-text-muted hover:text-text'
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {list.map((n) => {
            const read = state.readNotificationIds.includes(n.id);
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  playClick();
                  markNotificationRead(n.id);
                  onNavigate(n.targetHash);
                  onClose();
                }}
                className={cn(
                  'w-full rounded-xl p-3 text-left transition-colors hover:bg-surface-raised cursor-pointer border',
                  read ? 'border-transparent opacity-75' : 'border-accent/25 bg-[var(--accent-soft)]/50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs sm:text-sm font-semibold text-text leading-snug">{n.title}</div>
                  {!read && <span className="mt-1 h-2 w-2 rounded-full bg-gold shrink-0" />}
                </div>
                <p className="mt-1 text-xs text-text-muted">{n.subtitle}</p>
                <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-text-muted">{n.date}</div>
              </button>
            );
          })}
        </div>

        <div className="border-t border-border px-3 py-2.5 bg-bg/40">
          <button
            type="button"
            disabled={!pushSupported}
            onClick={handleEnablePush}
            className="w-full rounded-lg border border-border bg-surface-raised py-1.5 text-xs font-semibold text-text disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {pushSupported ? 'Enable Device Reminders' : 'Push Not Supported'}
          </button>
        </div>
      </div>
    </>
  );
};
