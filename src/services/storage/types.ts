export const STORAGE_SCHEMA_VERSION = 1;

export interface StorageEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

/**
 * Pluggable persistence contract so the portal can move from
 * localStorage to IndexedDB, Supabase, or Firebase without
 * rewriting React components.
 */
export interface StorageAdapter<T> {
  readonly name: string;
  load(): T | null;
  save(value: T): void;
  clear(): void;
}
