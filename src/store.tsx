import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  ApplicationSubmission,
  DoubtSubmission,
  FocusEvent,
  Lang,
  MistakeRecord,
  PaletteStatus,
  Question,
  TestAttempt,
  TestPaper,
  ThemeId,
  UserProfile,
} from './types';
import { BATCHES, NOTIFICATIONS, TEST_PAPERS } from './data/seed';
import { playTactile, SoundscapeType } from './utils/audio';
import { makeStudentId, todayIso } from './utils/format';
import { storageAdapter } from './services/storage';

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'OXY1001',
  name: 'Demo Scholar',
  phone: '9000000000',
  pin: '1234',
  batchId: 'madhyamik-free',
  batchName: 'MADHYAMIK 2027 FREE',
  tier: 'free',
  createdAt: '2026-12-31T10:00:00.000Z',
};

const INITIAL_STATE: AppState = {
  currentUserId: null,
  users: [DEFAULT_DEMO_USER],
  settings: {
    theme: 'obsidian',
    soundFx: true,
    language: 'en',
    pwaDismissed: false,
  },
  attempts: {},
  activeTestTimers: {},
  mistakes: [],
  flashcardProgress: {},
  lectureProgress: {},
  dppProgress: {},
  focusSessions: [],
  xp: 150,
  streakDays: 1,
  lastActiveDate: todayIso(),
  readNotificationIds: [],
  doubts: [],
  applications: [],
  issueReports: [],
};

function loadState(): AppState {
  const parsed = storageAdapter.load();
  if (!parsed) return INITIAL_STATE;
  return {
    ...INITIAL_STATE,
    ...parsed,
    settings: { ...INITIAL_STATE.settings, ...(parsed.settings || {}) },
    users: parsed.users && parsed.users.length > 0 ? parsed.users : [DEFAULT_DEMO_USER],
  };
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
}

interface AppContextValue {
  state: AppState;
  currentUser: UserProfile | null;
  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  playClick: (kind?: 'click' | 'flip' | 'success' | 'warn' | 'chime') => void;
  setTheme: (theme: ThemeId) => void;
  toggleLightDark: () => void;
  toggleSoundFx: () => void;
  setLanguage: (lang: Lang) => void;
  dismissPwaBanner: () => void;
  registerFreeStudent: (name: string, phone: string, pin: string) => UserProfile;
  login: (studentId: string, pin: string) => { ok: boolean; error?: string };
  loginDemo: () => void;
  logout: () => void;
  startOrResumeTest: (paper: TestPaper) => TestAttempt;
  updateTestResponse: (attemptId: string, qId: string, value: string, status?: PaletteStatus) => void;
  updateTestStatus: (attemptId: string, qId: string, status: PaletteStatus) => void;
  recordFocusEvent: (attemptId: string, event: FocusEvent, awayDeltaSec?: number) => void;
  submitTest: (attemptId: string) => TestAttempt | null;
  setSubjectiveCheck: (attemptId: string, qId: string, result: 'correct' | 'wrong') => void;
  toggleRubricStep: (attemptId: string, qId: string, stepId: string) => void;
  addMistakeFromRubric: (sourceType: 'dpp' | 'board' | 'cbt', sourceTitle: string, question: Question) => void;
  replaceAllState: (nextState: AppState) => void;
  completeDpp: (dppId: string, title: string, questions: Question[], answers: Record<string, string>) => {
    score: number;
    maxScore: number;
    correct: number;
    wrong: number;
    skipped: number;
  };
  retryMistake: (mistakeId: string, userAnswer: string) => { correct: boolean; promoted: boolean };
  toggleFlashcardMastered: (cardId: string) => void;
  updateLectureProgress: (lectureId: string, pct: number, completed?: boolean) => void;
  logFocusSession: (durationMin: number, soundscape: SoundscapeType) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  submitDoubt: (data: Omit<DoubtSubmission, 'id' | 'createdAt'>) => DoubtSubmission;
  submitApplication: (data: Omit<ApplicationSubmission, 'id' | 'createdAt'>) => ApplicationSubmission;
  reportIssue: (testId: string, questionId: string, note: string) => void;
  unreadNotifCount: number;
  pendingMistakeCount: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Apply theme to <html> element & meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const colors: Record<ThemeId, string> = {
        obsidian: '#0b1020',
        nebula: '#0d091d',
        cyber: '#061318',
        daylight: '#faf9f6',
      };
      meta.setAttribute('content', colors[state.settings.theme]);
    }
  }, [state.settings.theme]);

  // Persist via pluggable StorageAdapter (localStorage by default)
  useEffect(() => {
    storageAdapter.save(state);
  }, [state]);

  const pushToast = useCallback((message: string, tone: ToastItem['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const playClick = useCallback(
    (kind: 'click' | 'flip' | 'success' | 'warn' | 'chime' = 'click') => {
      playTactile(state.settings.soundFx, kind);
    },
    [state.settings.soundFx]
  );

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  const bumpStreakAndXp = (prev: AppState, deltaXp: number) => {
    const today = todayIso();
    let streak = prev.streakDays;
    if (prev.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      streak = prev.lastActiveDate === yesterday ? streak + 1 : 1;
    }
    return {
      xp: prev.xp + deltaXp,
      streakDays: streak,
      lastActiveDate: today,
    };
  };

  const setTheme = useCallback((theme: ThemeId) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, theme } }));
  }, []);

  const toggleLightDark = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'daylight' ? 'obsidian' : 'daylight',
      },
    }));
  }, []);

  const toggleSoundFx = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundFx: !prev.settings.soundFx },
    }));
  }, []);

  const setLanguage = useCallback((language: Lang) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, language } }));
  }, []);

  const dismissPwaBanner = useCallback(() => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, pwaDismissed: true } }));
  }, []);

  const registerFreeStudent = useCallback((name: string, phone: string, pin: string): UserProfile => {
    const batch = BATCHES[0];
    let created!: UserProfile;
    setState((prev) => {
      const id = makeStudentId(prev.users.length);
      created = {
        id,
        name: name.trim(),
        phone: phone.trim(),
        pin: pin.trim(),
        batchId: batch.id,
        batchName: batch.name,
        tier: 'free',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        users: [...prev.users, created],
        currentUserId: created.id,
        ...bumpStreakAndXp(prev, 50),
      };
    });
    return created;
  }, []);

  const login = useCallback(
    (studentId: string, pin: string): { ok: boolean; error?: string } => {
      const cleaned = studentId.trim().toUpperCase();
      const user = state.users.find((u) => u.id.toUpperCase() === cleaned || u.phone === studentId.trim());
      if (!user) {
        return { ok: false, error: 'Student ID not found. Try Demo Access (OXY1001 / 1234) or join free in 10 seconds.' };
      }
      if (user.pin !== pin.trim()) {
        return { ok: false, error: 'Incorrect PIN. Please check your 4–6 digit Vault PIN.' };
      }
      setState((prev) => ({ ...prev, currentUserId: user.id }));
      return { ok: true };
    },
    [state.users]
  );

  const loginDemo = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: DEFAULT_DEMO_USER.id }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const startOrResumeTest = useCallback(
    (paper: TestPaper): TestAttempt => {
      const existingId = state.activeTestTimers[paper.id];
      const existing = existingId ? state.attempts[existingId] : undefined;
      if (existing && !existing.submittedAt) {
        return existing;
      }
      const now = Date.now();
      const id = `att-${paper.id}-${now}`;
      const statusMap: Record<string, PaletteStatus> = {};
      paper.questions.forEach((q, idx) => {
        statusMap[q.id] = idx === 0 ? 'unanswered' : 'unvisited';
      });
      const attempt: TestAttempt = {
        id,
        testId: paper.id,
        mode: paper.mode,
        title: paper.title,
        startedAt: now,
        expiresAt: now + paper.durationMin * 60 * 1000,
        responses: {},
        statusMap,
        focusEvents: [],
        awaySeconds: 0,
      };
      setState((prev) => ({
        ...prev,
        attempts: { ...prev.attempts, [id]: attempt },
        activeTestTimers: { ...prev.activeTestTimers, [paper.id]: id },
      }));
      return attempt;
    },
    [state.activeTestTimers, state.attempts]
  );

  const updateTestResponse = useCallback((attemptId: string, qId: string, value: string, status?: PaletteStatus) => {
    setState((prev) => {
      const att = prev.attempts[attemptId];
      if (!att || att.submittedAt) return prev;
      const nextResponses = { ...att.responses };
      if (value === '') {
        delete nextResponses[qId];
      } else {
        nextResponses[qId] = value;
      }
      const nextStatus: PaletteStatus =
        status || (value.trim() !== '' ? 'answered' : 'unanswered');
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [attemptId]: {
            ...att,
            responses: nextResponses,
            statusMap: { ...att.statusMap, [qId]: nextStatus },
          },
        },
      };
    });
  }, []);

  const updateTestStatus = useCallback((attemptId: string, qId: string, status: PaletteStatus) => {
    setState((prev) => {
      const att = prev.attempts[attemptId];
      if (!att || att.submittedAt) return prev;
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [attemptId]: {
            ...att,
            statusMap: { ...att.statusMap, [qId]: status },
          },
        },
      };
    });
  }, []);

  const recordFocusEvent = useCallback((attemptId: string, event: FocusEvent, awayDeltaSec = 0) => {
    setState((prev) => {
      const att = prev.attempts[attemptId];
      if (!att || att.submittedAt) return prev;
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [attemptId]: {
            ...att,
            focusEvents: [...att.focusEvents, event].slice(-40),
            awaySeconds: att.awaySeconds + awayDeltaSec,
          },
        },
      };
    });
  }, []);

  const mergeMistakes = (
    existing: MistakeRecord[],
    sourceType: 'dpp' | 'board' | 'cbt',
    sourceTitle: string,
    items: { question: Question; outcome: 'wrong' | 'skipped' }[]
  ): MistakeRecord[] => {
    const next = [...existing];
    const now = new Date().toISOString();
    for (const item of items) {
      const idx = next.findIndex((m) => m.questionId === item.question.id);
      if (idx >= 0) {
        next[idx] = {
          ...next[idx],
          outcome: item.outcome,
          resolved: false,
          round: 1,
          lastAttemptAt: now,
        };
      } else {
        next.unshift({
          id: `mk-${item.question.id}-${Date.now()}`,
          questionId: item.question.id,
          sourceType,
          sourceTitle,
          chapter: item.question.chapter,
          subject: item.question.subject,
          outcome: item.outcome,
          round: 1,
          resolved: false,
          question: item.question,
          createdAt: now,
          lastAttemptAt: now,
        });
      }
    }
    return next;
  };

  const evaluateObjectiveQuestion = (q: Question, raw: string | undefined): 'correct' | 'wrong' | 'skipped' => {
    const val = (raw || '').trim();
    if (!val) return 'skipped';
    if (q.kind === 'mcq') {
      return val.toUpperCase() === q.correctOption ? 'correct' : 'wrong';
    }
    if (q.kind === 'numerical' && typeof q.correctNumeric === 'number') {
      const num = Number(val);
      if (Number.isNaN(num)) return 'wrong';
      const tol = q.numericTolerance ?? 0.05;
      return Math.abs(num - q.correctNumeric) <= tol ? 'correct' : 'wrong';
    }
    return 'skipped';
  };

  const submitTest = useCallback((attemptId: string): TestAttempt | null => {
    let result: TestAttempt | null = null;
    setState((prev) => {
      const att = prev.attempts[attemptId];
      if (!att) return prev;
      if (att.submittedAt) {
        result = att;
        return prev;
      }
      const paper = TEST_PAPERS.find((p) => p.id === att.testId);
      if (!paper) return prev;

      let score = 0;
      let maxScore = 0;
      let correctCount = 0;
      let wrongCount = 0;
      let skippedCount = 0;
      const chapMap: Record<string, { chapter: string; correct: number; wrong: number; skipped: number }> = {};
      const newMistakes: { question: Question; outcome: 'wrong' | 'skipped' }[] = [];

      for (const q of paper.questions) {
        if (q.kind === 'subjective') continue;
        maxScore += q.marks;
        if (!chapMap[q.chapter]) {
          chapMap[q.chapter] = { chapter: q.chapter, correct: 0, wrong: 0, skipped: 0 };
        }
        const outcome = evaluateObjectiveQuestion(q, att.responses[q.id]);
        if (outcome === 'correct') {
          correctCount++;
          score += q.marks;
          chapMap[q.chapter].correct++;
        } else if (outcome === 'wrong') {
          wrongCount++;
          score -= q.negativeMarks || 0;
          chapMap[q.chapter].wrong++;
          newMistakes.push({ question: q, outcome: 'wrong' });
        } else {
          skippedCount++;
          chapMap[q.chapter].skipped++;
          newMistakes.push({ question: q, outcome: 'skipped' });
        }
      }

      const gradedTotal = correctCount + wrongCount + skippedCount;
      const accuracyPct =
        correctCount + wrongCount > 0
          ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
          : gradedTotal > 0
          ? 0
          : 100;

      const finished: TestAttempt = {
        ...att,
        submittedAt: Date.now(),
        score: Math.round(score * 100) / 100,
        maxScore,
        correctCount,
        wrongCount,
        skippedCount,
        accuracyPct,
        chapterStats: Object.values(chapMap),
      };
      result = finished;

      const nextTimers = { ...prev.activeTestTimers };
      delete nextTimers[paper.id];

      return {
        ...prev,
        attempts: { ...prev.attempts, [attemptId]: finished },
        activeTestTimers: nextTimers,
        mistakes: mergeMistakes(prev.mistakes, paper.mode, paper.title, newMistakes),
        ...bumpStreakAndXp(prev, 60 + correctCount * 10),
      };
    });
    return result;
  }, []);

  const setSubjectiveCheck = useCallback((attemptId: string, qId: string, res: 'correct' | 'wrong') => {
    setState((prev) => {
      const att = prev.attempts[attemptId];
      if (!att) return prev;
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [attemptId]: {
            ...att,
            selfChecked: { ...(att.selfChecked || {}), [qId]: res },
          },
        },
      };
    });
  }, []);

  const toggleRubricStep = useCallback((attemptId: string, qId: string, stepId: string) => {
    setState((prev) => {
      const att = prev.attempts[attemptId];
      if (!att) return prev;
      const existing = att.rubricChecks?.[qId] || {};
      return {
        ...prev,
        attempts: {
          ...prev.attempts,
          [attemptId]: {
            ...att,
            rubricChecks: {
              ...(att.rubricChecks || {}),
              [qId]: { ...existing, [stepId]: !existing[stepId] },
            },
          },
        },
      };
    });
  }, []);

  const addMistakeFromRubric = useCallback(
    (sourceType: 'dpp' | 'board' | 'cbt', sourceTitle: string, question: Question) => {
      setState((prev) => ({
        ...prev,
        mistakes: mergeMistakes(prev.mistakes, sourceType, sourceTitle, [{ question, outcome: 'wrong' }]),
      }));
    },
    []
  );

  const replaceAllState = useCallback((nextState: AppState) => {
    setState({
      ...INITIAL_STATE,
      ...nextState,
      settings: { ...INITIAL_STATE.settings, ...(nextState.settings || {}) },
      users: nextState.users && nextState.users.length > 0 ? nextState.users : [DEFAULT_DEMO_USER],
    });
  }, []);

  const completeDpp = useCallback(
    (dppId: string, title: string, questions: Question[], answers: Record<string, string>) => {
      let score = 0;
      let maxScore = 0;
      let correct = 0;
      let wrong = 0;
      let skipped = 0;
      const failed: { question: Question; outcome: 'wrong' | 'skipped' }[] = [];

      for (const q of questions) {
        maxScore += q.marks;
        const outcome = evaluateObjectiveQuestion(q, answers[q.id]);
        if (outcome === 'correct') {
          correct++;
          score += q.marks;
        } else if (outcome === 'wrong') {
          wrong++;
          failed.push({ question: q, outcome: 'wrong' });
        } else {
          skipped++;
          failed.push({ question: q, outcome: 'skipped' });
        }
      }

      setState((prev) => ({
        ...prev,
        dppProgress: {
          ...prev.dppProgress,
          [dppId]: { score, maxScore, completedAt: new Date().toISOString() },
        },
        mistakes: mergeMistakes(prev.mistakes, 'dpp', title, failed),
        ...bumpStreakAndXp(prev, 35 + correct * 8),
      }));

      return { score, maxScore, correct, wrong, skipped };
    },
    []
  );

  const retryMistake = useCallback((mistakeId: string, userAnswer: string) => {
    let correct = false;
    let promoted = false;
    setState((prev) => {
      const idx = prev.mistakes.findIndex((m) => m.id === mistakeId);
      if (idx < 0) return prev;
      const mk = prev.mistakes[idx];
      correct = evaluateObjectiveQuestion(mk.question, userAnswer) === 'correct';
      const next = [...prev.mistakes];
      const now = new Date().toISOString();
      if (correct) {
        promoted = true;
        if (mk.round >= 3) {
          next[idx] = { ...mk, resolved: true, lastAttemptAt: now };
        } else {
          next[idx] = { ...mk, round: (mk.round + 1) as 2 | 3, lastAttemptAt: now };
        }
      } else {
        next[idx] = { ...mk, round: 1, resolved: false, lastAttemptAt: now };
      }
      return {
        ...prev,
        mistakes: next,
        ...bumpStreakAndXp(prev, correct ? 20 : 5),
      };
    });
    return { correct, promoted };
  }, []);

  const toggleFlashcardMastered = useCallback((cardId: string) => {
    setState((prev) => {
      const current = prev.flashcardProgress[cardId];
      const nextMastered = !current?.mastered;
      return {
        ...prev,
        flashcardProgress: {
          ...prev.flashcardProgress,
          [cardId]: {
            box: nextMastered ? Math.min(5, (current?.box || 1) + 1) : 1,
            mastered: nextMastered,
            updatedAt: new Date().toISOString(),
          },
        },
        ...bumpStreakAndXp(prev, nextMastered ? 15 : 0),
      };
    });
  }, []);

  const updateLectureProgress = useCallback((lectureId: string, pct: number, completed?: boolean) => {
    setState((prev) => {
      const existing = prev.lectureProgress[lectureId];
      const isDone = completed ?? (pct >= 100 || existing?.completed || false);
      const gain = isDone && !existing?.completed ? 30 : 0;
      return {
        ...prev,
        lectureProgress: {
          ...prev.lectureProgress,
          [lectureId]: { pct: Math.max(existing?.pct || 0, Math.min(100, pct)), completed: isDone },
        },
        ...bumpStreakAndXp(prev, gain),
      };
    });
  }, []);

  const logFocusSession = useCallback((durationMin: number, soundscape: SoundscapeType) => {
    const xpEarned = Math.max(20, Math.round(durationMin * 1.6));
    setState((prev) => ({
      ...prev,
      focusSessions: [
        {
          id: `foc-${Date.now()}`,
          durationMin,
          soundscape,
          completedAt: new Date().toISOString(),
          xpEarned,
        },
        ...prev.focusSessions,
      ],
      ...bumpStreakAndXp(prev, xpEarned),
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) =>
      prev.readNotificationIds.includes(id)
        ? prev
        : { ...prev, readNotificationIds: [...prev.readNotificationIds, id] }
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: NOTIFICATIONS.map((n) => n.id),
    }));
  }, []);

  const submitDoubt = useCallback((data: Omit<DoubtSubmission, 'id' | 'createdAt'>) => {
    const item: DoubtSubmission = {
      ...data,
      id: `dbt-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, doubts: [item, ...prev.doubts] }));
    return item;
  }, []);

  const submitApplication = useCallback((data: Omit<ApplicationSubmission, 'id' | 'createdAt'>) => {
    const item: ApplicationSubmission = {
      ...data,
      id: `app-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, applications: [item, ...prev.applications] }));
    return item;
  }, []);

  const reportIssue = useCallback((testId: string, questionId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      issueReports: [
        {
          id: `iss-${Date.now()}`,
          testId,
          questionId,
          note: note.trim() || 'Flagged for faculty verification',
          createdAt: new Date().toISOString(),
        },
        ...prev.issueReports,
      ],
    }));
  }, []);

  const unreadNotifCount = useMemo(
    () => NOTIFICATIONS.filter((n) => !state.readNotificationIds.includes(n.id)).length,
    [state.readNotificationIds]
  );

  const pendingMistakeCount = useMemo(
    () => state.mistakes.filter((m) => !m.resolved).length,
    [state.mistakes]
  );

  const value: AppContextValue = {
    state,
    currentUser,
    toasts,
    pushToast,
    dismissToast,
    playClick,
    setTheme,
    toggleLightDark,
    toggleSoundFx,
    setLanguage,
    dismissPwaBanner,
    registerFreeStudent,
    login,
    loginDemo,
    logout,
    startOrResumeTest,
    updateTestResponse,
    updateTestStatus,
    recordFocusEvent,
    submitTest,
    setSubjectiveCheck,
    toggleRubricStep,
    addMistakeFromRubric,
    replaceAllState,
    completeDpp,
    retryMistake,
    toggleFlashcardMastered,
    updateLectureProgress,
    logFocusSession,
    markNotificationRead,
    markAllNotificationsRead,
    submitDoubt,
    submitApplication,
    reportIssue,
    unreadNotifCount,
    pendingMistakeCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
