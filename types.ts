export interface Theme {
  name: string;
  bgPrimary: string;
  bgSecondary: string;
  bgTertiary: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  border: string;
  buttonPrimary: string;
  buttonSecondary: string;
  gradient: string;
  shadow: string;
  focusRing: string;
  font: string;
}

export interface Book {
  id: string;
  title: string;
  totalPages: string;
  currentPage: string;
  fileName: string;
  completed: boolean;
}

export interface Topic {
  id: string;
  name: string;
}

export interface Recommendation {
  movies: string[];
  documentaries: string[];
  music: string[];
  anime: string[];
  hqs: string[];
  games: string[];
  podcasts: string[];
  courses: string[];
  events: string[];
}

export type SkillLevel = 'Básico' | 'Intermediário' | 'Avançado';
export type ReadingPeriod = 'Manhã' | 'Tarde' | 'Noite';
export type Day = 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';

export interface PlanConfig {
  level: SkillLevel;
  booksPerDay: number;
  period: ReadingPeriod;
  time: string;
  days: Day[];
  readingMode: 'pages' | 'minutes';
  readingGoal: number;
}

export interface DailyPlanItem {
    bookId: string;
    title: string;
}

export type WeeklyPlan = {
  [key in Day]?: DailyPlanItem[];
};

export type LongTermPlan = {
    bookId: string;
    title: string;
    startDate: string;
    endDate: string;
    durationDays: number;
}[];