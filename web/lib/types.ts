export interface Kanji {
  id: number;
  literal: string;
  grade: number | null;
  jlpt: number;
  frequency: number | null;
  strokeCount: number;
  meanings: string[];
  onReadings: string[];
  kunReadings: string[];
  strokeSvg: string | null;
}

export interface Vocabulary {
  id: number;
  kanjiForm: string;
  reading: string;
  meanings: string[];
  jlpt: number;
  frequency: number | null;
}

export interface Radical {
  id: number;
  literal: string;
  meaningEn: string;
  meaningJp: string | null;
  strokeCount: number;
  strokeSvg: string | null;
  frequency: number;
  exampleKanji: number[];
  position: string | null;
  priority: number;
}

export interface Kana {
  id: number;
  literal: string;
  type: "hiragana" | "katakana";
  romanization: string;
  group: string;
  strokeCount: number;
  strokeSvg: string | null;
  variant: "basic" | "dakuten" | "handakuten" | "combination";
  baseKanaId: number | null;
}

export type JlptLevel = 1 | 2 | 3 | 4 | 5;

export interface QuizQuestion {
  kanji: Kanji;
  correctAnswer: string;
  choices: string[];
  mode: "reading" | "meaning";
}
