// LingoSnap Mobile - Type definitions

export interface TranslationResult {
  translation: string;
  alternatives?: string[];
  pronunciation?: string;
  examples?: string[];
}

export interface HistoryEntry {
  id: string;
  originalText: string;
  result: TranslationResult;
  timestamp: number;
  isFavorite: boolean;
}

export interface Settings {
  apiKey: string;
  enableTTS: boolean;
  enableSound: boolean;
  enableNotificationMode: boolean;
  theme: 'dark' | 'light';
  hasCompletedOnboarding: boolean;
}

export interface Stats {
  totalTranslations: number;
  todayTranslations: number;
  currentStreak: number;
  longestStreak: number;
  lastTranslationDate: string;
}

export type Screen = 'onboarding' | 'translate' | 'history' | 'settings';
