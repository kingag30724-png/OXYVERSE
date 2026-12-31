export type ThemeId = 'obsidian' | 'nebula' | 'cyber' | 'daylight';
export type Lang = 'en' | 'bn' | 'bridge';
export type VaultTab =
  | 'cockpit'
  | 'lectures'
  | 'dpps'
  | 'revision'
  | 'tests'
  | 'planner'
  | 'flashcards'
  | 'mindmaps'
  | 'focus'
  | 'leaderboard'
  | 'library'
  | 'copilot'
  | 'profile';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  pin: string;
  batchId: string;
  batchName: string;
  tier: 'free' | 'mentorship';
  createdAt: string;
}

export interface Batch {
  id: string;
  name: string;
  tier: 'free' | 'mentorship';
  classLevel: string;
  category: 'Class 8–10' | 'Class 11–12' | 'JEE / WBJEE';
  examTag: string;
  summary: string;
  highlights: string[];
}

export type QuestionKind = 'mcq' | 'numerical' | 'subjective';

export interface Question {
  id: string;
  section: string;
  kind: QuestionKind;
  chapter: string;
  subject: string;
  promptEn: string;
  promptBn: string;
  options?: { id: 'A' | 'B' | 'C' | 'D'; textEn: string; textBn: string }[];
  correctOption?: 'A' | 'B' | 'C' | 'D';
  correctNumeric?: number;
  numericTolerance?: number;
  solutionEn: string;
  solutionBn: string;
  videoCode?: string;
  diagramSvg?: string;
  marks: number;
  negativeMarks?: number;
}

export interface TestPaper {
  id: string;
  mode: 'board' | 'cbt';
  batchId: string;
  unitLabel: string;
  title: string;
  subtitle: string;
  date: string;
  durationMin: number;
  totalMarks: number;
  sections: { id: string; label: string; kindHint: string }[];
  questions: Question[];
  isLive?: boolean;
}

export type PaletteStatus = 'unvisited' | 'unanswered' | 'answered' | 'review';

export interface FocusEvent {
  type: 'tab_switch' | 'blur' | 'fullscreen_exit' | 'offline' | 'online';
  timestamp: string;
}

export interface TestAttempt {
  id: string;
  testId: string;
  mode: 'board' | 'cbt';
  title: string;
  startedAt: number;
  expiresAt: number;
  submittedAt?: number;
  responses: Record<string, string>;
  statusMap: Record<string, PaletteStatus>;
  selfChecked?: Record<string, 'correct' | 'wrong'>;
  rubricChecks?: Record<string, Record<string, boolean>>; // qId -> stepId -> checked
  focusEvents: FocusEvent[];
  awaySeconds: number;
  score?: number;
  maxScore?: number;
  correctCount?: number;
  wrongCount?: number;
  skippedCount?: number;
  accuracyPct?: number;
  chapterStats?: {
    chapter: string;
    correct: number;
    wrong: number;
    skipped: number;
  }[];
}

export interface MistakeRecord {
  id: string;
  questionId: string;
  sourceType: 'dpp' | 'board' | 'cbt';
  sourceTitle: string;
  chapter: string;
  subject: string;
  outcome: 'wrong' | 'skipped';
  round: 1 | 2 | 3;
  resolved: boolean;
  question: Question;
  createdAt: string;
  lastAttemptAt: string;
}

export interface Lecture {
  id: string;
  subject: string;
  chapter: string;
  title: string;
  durationMin: number;
  instructor: string;
  summary: string;
  qrCode: string;
  notes: { time: string; heading: string; content: string }[];
  visualType: 'quadratic' | 'trig' | 'optics' | 'circles' | 'electricity' | 'statistics';
}

export interface DppSet {
  id: string;
  subject: string;
  chapter: string;
  title: string;
  difficulty: 'Foundation' | 'Board Trap' | 'Ranker';
  estMinutes: number;
  questions: Question[];
}

export interface FormulaSheet {
  id: string;
  tag: string;
  title: string;
  pages: number;
  sizeKb: number;
  summary: string;
  bullets: string[];
  accent: 'indigo' | 'gold' | 'emerald' | 'cyan' | 'rose';
  sections: {
    heading: string;
    items: { label: string; formula: string; note?: string }[];
  }[];
}

export interface FlashCard {
  id: string;
  subject: string;
  chapterEn: string;
  chapterBn: string;
  titleEn: string;
  titleBn: string;
  promptEn: string;
  promptBn: string;
  answerEn: string;
  answerBn: string;
  formula?: string;
  tipEn: string;
  tipBn: string;
}

export interface MindMapNode {
  id: string;
  parentId?: string;
  labelEn: string;
  labelBn: string;
  summaryEn: string;
  summaryBn: string;
  formulas?: string[];
  trapNote?: string;
  x: number;
  y: number;
  color: string;
}

export interface MindMap {
  id: string;
  chapterEn: string;
  chapterBn: string;
  subject: string;
  nodes: MindMapNode[];
}

export interface PlannerItem {
  id: string;
  type: 'lecture' | 'test';
  date: string;
  subject: string;
  title: string;
  duration: string;
  targetHash: VaultTab;
  tag: string;
}

export interface FocusSession {
  id: string;
  durationMin: number;
  soundscape: 'none' | 'rain' | 'alpha' | 'white';
  completedAt: string;
  xpEarned: number;
}

export interface DoubtSubmission {
  id: string;
  nickname: string;
  classLevel: string;
  subject: string;
  kind: string;
  message: string;
  lang: Lang;
  createdAt: string;
}

export interface ApplicationSubmission {
  id: string;
  fullName: string;
  phone: string;
  targetExam: string;
  createdAt: string;
}

export interface IssueReport {
  id: string;
  testId: string;
  questionId: string;
  note: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  category: 'releases' | 'academic';
  title: string;
  subtitle: string;
  date: string;
  targetHash: VaultTab;
}

export interface QrSolution {
  code: string;
  title: string;
  chapter: string;
  duration: string;
  prompt: string;
  steps: { time: string; label: string; math?: string; text: string }[];
  takeaway: string;
}

export interface PeerEntry {
  id: string;
  name: string;
  batch: string;
  xp: number;
  streak: number;
  accuracy: number;
}

export interface AppSettings {
  theme: ThemeId;
  soundFx: boolean;
  language: Lang;
  pwaDismissed: boolean;
}

export interface AppState {
  currentUserId: string | null;
  users: UserProfile[];
  settings: AppSettings;
  attempts: Record<string, TestAttempt>;
  activeTestTimers: Record<string, string>; // testId -> attemptId
  mistakes: MistakeRecord[];
  flashcardProgress: Record<string, { box: number; mastered: boolean; updatedAt: string }>;
  lectureProgress: Record<string, { pct: number; completed: boolean }>;
  dppProgress: Record<string, { score: number; maxScore: number; completedAt: string }>;
  focusSessions: FocusSession[];
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  readNotificationIds: string[];
  doubts: DoubtSubmission[];
  applications: ApplicationSubmission[];
  issueReports: IssueReport[];
}
