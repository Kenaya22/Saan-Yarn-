export type Island = 'Luzon' | 'Visayas' | 'Mindanao';

export interface Province {
  id: string;
  name: string;
  region: string;
  island: Island;
  clues: [string, string, string];
  fact: string;
  /** Other accepted spellings in Hard mode (e.g. "CamSur"). */
  aliases?: string[];
  tile: { col: number; row: number };
}

export interface Question {
  province: Province;
  /** Province ids, in display order; always contains the answer. */
  choices: string[];
}

export type ClueIndex = 0 | 1 | 2;

export interface QuestionResult {
  provinceId: string;
  correct: boolean;
  /** Clue the question ended on (0-based). */
  clueIndex: ClueIndex;
  points: number;
}

export type Difficulty = 'easy' | 'hard';

export type GameMode = 'classic' | 'daily' | 'region' | 'speed';
