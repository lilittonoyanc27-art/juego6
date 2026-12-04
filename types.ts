export type OptionKey = 'A' | 'B' | 'C' | 'D';

export type TopicId = 'airport' | 'hotel' | 'directions';

export type AppMode = 'hub' | 'millionaire' | 'practice';

export interface MillionaireOption {
  key: OptionKey;
  es: string;
  hy: string;
}

export interface MillionaireQuestion {
  id: number;
  questionEs: string;
  questionHy: string;
  options: MillionaireOption[];
  correct: OptionKey;
}

export interface PracticePair {
  id: number;
  questionEs: string;
  questionHy: string;
  answerEs: string;
  answerHy: string;
}

export interface PracticeSection {
  id: string;
  number: number;
  titleEs: string;
  titleHy: string;
  items: PracticePair[];
}

export interface TopicData {
  id: TopicId;
  titleEs: string;
  titleHy: string;
  level: string;
  quizSubtitle: string;
  quizDescription: string;
  practiceSubtitle: string;
  practiceDescription: string;
  roleA: { es: string; hy: string };
  roleB: { es: string; hy: string };
  questions: MillionaireQuestion[];
  practiceSections: PracticeSection[];
}
