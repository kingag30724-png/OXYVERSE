import { LocalAiResponse } from '../localAI';

export interface CopilotStatus {
  mode: 'local-grounded';
  label: string;
  remoteEnabled: false;
}

/**
 * Phase 5 policy: Zero external LLM calls and zero API keys.
 * All tutoring, hints, formula lookup, drills, and mistake coaching run
 * strictly offline via `src/services/localAI/`.
 */
export function getCopilotStatus(): CopilotStatus {
  return {
    mode: 'local-grounded',
    label: '100% Offline • OXYVERSE Syllabus Only',
    remoteEnabled: false,
  };
}

export type { LocalAiResponse };
