import { STORAGE_SCHEMA_VERSION, StorageAdapter, StorageEnvelope } from './types';

function isEnvelope<T>(value: unknown): value is StorageEnvelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'version' in value &&
    'data' in value &&
    typeof (value as StorageEnvelope<T>).version === 'number'
  );
}

export class LocalStorageAdapter<T> implements StorageAdapter<T> {
  readonly name = 'localStorage';
  private readonly key: string;

  constructor(key: string) {
    this.key = key;
  }

  load(): T | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (isEnvelope<T>(parsed)) {
        return parsed.data;
      }
      // Backwards-compatible read for v1.0.0 un-enveloped payloads
      return parsed as T;
    } catch {
      return null;
    }
  }

  save(value: T): void {
    if (typeof window === 'undefined') return;
    try {
      const envelope: StorageEnvelope<T> = {
        version: STORAGE_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        data: value,
      };
      window.localStorage.setItem(this.key, JSON.stringify(envelope));
    } catch {
      // Gracefully ignore storage quota / private browsing errors
    }
  }

  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      // ignore
    }
  }
}
