import React from 'react';

export const ViewSkeleton: React.FC<{ label?: string }> = ({ label = 'Loading module…' }) => (
  <div className="space-y-4 animate-pulse" aria-busy="true" aria-label={label}>
    <div className="flex items-center justify-between gap-3">
      <div className="h-7 w-44 rounded-xl bg-surface-raised" />
      <div className="h-8 w-24 rounded-full bg-surface-raised" />
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <div className="h-28 rounded-2xl border border-border bg-surface" />
      <div className="h-28 rounded-2xl border border-border bg-surface" />
      <div className="h-28 rounded-2xl border border-border bg-surface" />
    </div>
    <div className="h-44 rounded-2xl border border-border bg-surface" />
    <span className="sr-only">{label}</span>
  </div>
);

export const FullPageSkeleton: React.FC<{ label?: string }> = ({ label = 'Loading OXYVERSE…' }) => (
  <div className="min-h-[100dvh] flex items-center justify-center bg-bg text-text p-6" aria-busy="true">
    <div className="w-full max-w-sm rounded-3xl border border-border bg-surface p-6 space-y-4 animate-pulse">
      <div className="mx-auto h-12 w-40 rounded-xl bg-surface-raised" />
      <div className="mx-auto h-3 w-52 rounded-full bg-surface-raised" />
      <div className="h-10 w-full rounded-xl bg-surface-raised" />
      <div className="text-center text-xs font-medium text-text-muted">{label}</div>
    </div>
  </div>
);
