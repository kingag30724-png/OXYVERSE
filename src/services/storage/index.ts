import { AppState, Lang, ThemeId } from '../../types';
import { LocalStorageAdapter } from './localStorageAdapter';
import { STORAGE_SCHEMA_VERSION, StorageAdapter, StorageEnvelope } from './types';

export const PORTAL_STORAGE_KEY = 'oxyverse_portal_state_v1';

/**
 * Active storage adapter. Swap this single instance with a
 * Supabase/Firebase adapter when cloud sync is enabled.
 */
export const storageAdapter: StorageAdapter<AppState> = new LocalStorageAdapter<AppState>(
  PORTAL_STORAGE_KEY
);

const VALID_THEMES: ThemeId[] = ['obsidian', 'nebula', 'cyber', 'daylight'];
const VALID_LANGS: Lang[] = ['en', 'bn', 'bridge'];

export interface BackupParseResult {
  ok: boolean;
  data?: AppState;
  exportedAt?: string;
  error?: string;
}

export function createBackupPayload(state: AppState): StorageEnvelope<AppState> & { app: string } {
  return {
    app: 'OXYVERSE',
    version: STORAGE_SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    data: state,
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Strict schema validation before restoring an exported JSON backup
 * so corrupted or wrong files never break the student portal.
 */
export function parseBackupPayload(rawJson: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Invalid JSON file. Please pick an unmodified OXYVERSE backup.' };
  }

  let candidate: unknown = parsed;
  let exportedAt: string | undefined;

  if (isPlainObject(parsed) && 'data' in parsed && 'version' in parsed) {
    if (typeof parsed.version !== 'number' || parsed.version < 1) {
      return { ok: false, error: 'Unsupported backup schema version.' };
    }
    if ('app' in parsed && parsed.app !== 'OXYVERSE') {
      return { ok: false, error: 'This backup does not belong to OXYVERSE.' };
    }
    exportedAt = typeof parsed.updatedAt === 'string' ? parsed.updatedAt : undefined;
    candidate = parsed.data;
  }

  if (!isPlainObject(candidate)) {
    return { ok: false, error: 'Backup payload is missing portal state data.' };
  }

  const users = candidate.users;
  if (!Array.isArray(users) || users.length === 0) {
    return { ok: false, error: 'Backup must contain at least one valid student profile.' };
  }
  const hasValidUsers = users.every(
    (u) =>
      isPlainObject(u) &&
      typeof u.id === 'string' &&
      typeof u.name === 'string' &&
      typeof u.pin === 'string'
  );
  if (!hasValidUsers) {
    return { ok: false, error: 'One or more student profiles in the backup are malformed.' };
  }

  if (!isPlainObject(candidate.settings)) {
    return { ok: false, error: 'Backup is missing portal settings.' };
  }
  const theme = candidate.settings.theme as ThemeId;
  const language = candidate.settings.language as Lang;
  if (theme && !VALID_THEMES.includes(theme)) {
    return { ok: false, error: `Unknown theme "${String(theme)}" in backup.` };
  }
  if (language && !VALID_LANGS.includes(language)) {
    return { ok: false, error: `Unknown language "${String(language)}" in backup.` };
  }

  if (!isPlainObject(candidate.attempts) || !Array.isArray(candidate.mistakes)) {
    return { ok: false, error: 'Backup is missing test attempts or mistake vault records.' };
  }
  if (typeof candidate.xp !== 'number' || Number.isNaN(candidate.xp) || candidate.xp < 0) {
    return { ok: false, error: 'Invalid XP value in backup.' };
  }
  if (
    typeof candidate.streakDays !== 'number' ||
    Number.isNaN(candidate.streakDays) ||
    candidate.streakDays < 0
  ) {
    return { ok: false, error: 'Invalid streak count in backup.' };
  }

  const safeArrayKeys = ['focusSessions', 'readNotificationIds', 'doubts', 'applications', 'issueReports'] as const;
  for (const key of safeArrayKeys) {
    if (candidate[key] !== undefined && !Array.isArray(candidate[key])) {
      return { ok: false, error: `Backup field "${key}" must be a list.` };
    }
  }

  const safeMapKeys = ['activeTestTimers', 'flashcardProgress', 'lectureProgress', 'dppProgress'] as const;
  for (const key of safeMapKeys) {
    if (candidate[key] !== undefined && !isPlainObject(candidate[key])) {
      return { ok: false, error: `Backup field "${key}" must be an object.` };
    }
  }

  return {
    ok: true,
    exportedAt,
    data: candidate as unknown as AppState,
  };
}

export type { StorageAdapter, StorageEnvelope };
