export type GamePhase =
  | 'UTAMA'
  | 'TAHAP_1'
  | 'BABAK_1'
  | 'TAHAP_2'
  | 'BABAK_2'
  | 'TAHAP_3'
  | 'BABAK_3';

export type IngredientId =
  | 'cili_padi'
  | 'gula_melaka'
  | 'limau_nipis'
  | 'peria_katak'
  | 'garam_bukit'
  | 'daun_pandan'
  | 'keropok_lekor'
  | 'sup_ayam';

export interface Level1Item {
  id: IngredientId;
  name: string;
  subtitle: string;
  adjective: string;
  categoryLabel: string;
  explanation: string;
}

export type AdjectiveBasketType = 'bentuk' | 'warna' | 'perasaan' | 'waktu';

export interface Level2Item {
  id: string;
  word: string;
  basket: AdjectiveBasketType;
  sampleSentence: string;
}

export interface BasketDefinition {
  id: AdjectiveBasketType;
  title: string;
  shortDesc: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export interface Level3Question {
  id: string;
  beforeBlank: string;
  afterBlank: string;
  acceptedAnswers: string[];
  primaryAnswer: string;
  categoryHint: string;
  meaningClue: string;
  explanation: string;
}

export interface DskpNoteItem {
  type: string;
  definition: string;
  examples: string[];
  sampleSentence: string;
}

export interface LevelScoreSummary {
  correct: number;
  total: number;
  attempts: number;
}

export interface LearningNotePoint {
  heading: string;
  words: string[];
  description: string;
  example: string;
}

export interface StudentProfile {
  name: string;
  className: string;
}

export interface LeaderboardEntry {
  id: string;
  studentName: string;
  className: string;
  totalScore: number;
  maxScore: number;
  accuracyPercent: number;
  level1Correct: number;
  level2Correct: number;
  level3Correct: number;
  durationSeconds: number;
  completedAt: string;
}
