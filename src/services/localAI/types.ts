import { Question, VaultTab } from '../../types';

export type KnowledgeType =
  | 'formula'
  | 'question'
  | 'flashcard'
  | 'mindmap'
  | 'video'
  | 'proof';

export interface KnowledgeStep {
  label: string;
  textEn: string;
  textBn?: string;
  math?: string;
}

export interface KnowledgeItem {
  id: string;
  type: KnowledgeType;
  subject: string;
  chapter: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  latex?: string;
  tags: string[];
  steps?: KnowledgeStep[];
  sourceLabel: string;
  sourceRoute: string;
  sourceTab?: VaultTab;
  marks?: number;
  difficulty?: string;
  questionRef?: Question;
}

export type StudentIntent =
  | 'EXPLAIN_CONCEPT'
  | 'FIND_FORMULA'
  | 'STEP_HINT'
  | 'GENERATE_DRILL'
  | 'REVISE_WEAK'
  | 'OUT_OF_SCOPE';

export interface SourceCitation {
  id: string;
  type: KnowledgeType;
  label: string;
  route: string;
}

export interface HintLevel {
  level: 1 | 2 | 3;
  titleEn: string;
  titleBn: string;
  contentEn: string;
  contentBn: string;
  latex?: string;
}

export interface RecoveryStep {
  step: number;
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
  targetLabel: string;
  targetRoute: string;
}

export interface ScoredMatch {
  item: KnowledgeItem;
  score: number;
  matchedTerms: string[];
}

export interface LocalFormulaEntry {
  label: string;
  latex: string;
  note?: string;
  source: SourceCitation;
}

export interface LocalAiResponse {
  intent: StudentIntent;
  grounded: boolean;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  formulas?: LocalFormulaEntry[];
  example?: KnowledgeItem;
  hintLadder?: {
    itemId: string;
    itemTitle: string;
    promptEn: string;
    promptBn: string;
    levels: HintLevel[];
    source: SourceCitation;
  };
  drillItems?: KnowledgeItem[];
  recoverySteps?: RecoveryStep[];
  weakChapterSummary?: {
    chapter: string;
    wrong: number;
    skipped: number;
    pending: number;
  }[];
  closestTopics?: SourceCitation[];
  sources: SourceCitation[];
  outOfScopeQuery?: string;
}

export interface MistakeLike {
  id: string;
  questionId: string;
  chapter: string;
  subject: string;
  outcome: 'wrong' | 'skipped';
  round: 1 | 2 | 3;
  resolved: boolean;
  question: Question;
}

export interface StudentContext {
  mistakes: MistakeLike[];
  weakChapters?: string[];
  attemptedCount?: number;
  avgAccuracyPct?: number;
}
