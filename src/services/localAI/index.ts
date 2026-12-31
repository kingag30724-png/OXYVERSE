export { buildKnowledgeIndex, getIndexStats, getKnowledgeIndex } from './knowledgeIndex';
export { detectIntent, extractContentTokens, searchLocalCorpus, tokenize } from './bilingualMatcher';
export { buildMistakeRecoveryPlan, queryLocalAI } from './localComposer';
export type {
  HintLevel,
  KnowledgeItem,
  KnowledgeStep,
  KnowledgeType,
  LocalAiResponse,
  LocalFormulaEntry,
  MistakeLike,
  RecoveryStep,
  ScoredMatch,
  SourceCitation,
  StudentContext,
  StudentIntent,
} from './types';
