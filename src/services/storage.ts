// LingoSnap Mobile - Storage Service

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Settings, Stats, HistoryEntry } from '../types';

const KEYS = {
  SETTINGS: '@lingosnap_settings',
  STATS: '@lingosnap_stats',
  HISTORY: '@lingosnap_history',
};

// Default values
const defaultSettings: Settings = {
  apiKey: '',
  enableTTS: true,
  enableSound: true,
  enableNotificationMode: true,
  theme: 'dark',
  hasCompletedOnboarding: false,
};

const defaultStats: Stats = {
  totalTranslations: 0,
  todayTranslations: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastTranslationDate: '',
};

// Settings
export async function loadSettings(): Promise<Settings> {
  try {
    const json = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (json) {
      return { ...defaultSettings, ...JSON.parse(json) };
    }
    return defaultSettings;
  } catch (error) {
    console.error('Error loading settings:', error);
    return defaultSettings;
  }
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  try {
    const current = await loadSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

// Stats
export async function loadStats(): Promise<Stats> {
  try {
    const json = await AsyncStorage.getItem(KEYS.STATS);
    if (json) {
      return { ...defaultStats, ...JSON.parse(json) };
    }
    return defaultStats;
  } catch (error) {
    console.error('Error loading stats:', error);
    return defaultStats;
  }
}

export async function saveStats(stats: Partial<Stats>): Promise<void> {
  try {
    const current = await loadStats();
    const updated = { ...current, ...stats };
    await AsyncStorage.setItem(KEYS.STATS, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving stats:', error);
  }
}

export async function incrementTranslation(): Promise<Stats> {
  const stats = await loadStats();
  const today = new Date().toISOString().split('T')[0];

  let todayTranslations = stats.todayTranslations;
  let currentStreak = stats.currentStreak;

  if (stats.lastTranslationDate !== today) {
    // New day
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (stats.lastTranslationDate === yesterdayStr) {
      // Consecutive day, continue streak
      currentStreak = stats.currentStreak + 1;
    } else {
      // Streak broken, restart
      currentStreak = 1;
    }
    todayTranslations = 1;
  } else {
    todayTranslations = stats.todayTranslations + 1;
  }

  const updated: Stats = {
    totalTranslations: stats.totalTranslations + 1,
    todayTranslations,
    currentStreak,
    longestStreak: Math.max(stats.longestStreak, currentStreak),
    lastTranslationDate: today,
  };

  await saveStats(updated);
  return updated;
}

// History
export async function loadHistory(): Promise<HistoryEntry[]> {
  try {
    const json = await AsyncStorage.getItem(KEYS.HISTORY);
    if (json) {
      return JSON.parse(json);
    }
    return [];
  } catch (error) {
    console.error('Error loading history:', error);
    return [];
  }
}

export async function addToHistory(entry: HistoryEntry): Promise<void> {
  try {
    const history = await loadHistory();
    // Add to beginning, limit to 100 entries
    const updated = [entry, ...history].slice(0, 100);
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error adding to history:', error);
  }
}

export async function updateHistoryEntry(
  id: string,
  updates: Partial<HistoryEntry>
): Promise<void> {
  try {
    const history = await loadHistory();
    const updated = history.map((entry) =>
      entry.id === id ? { ...entry, ...updates } : entry
    );
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error updating history entry:', error);
  }
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  try {
    const history = await loadHistory();
    const updated = history.filter((entry) => entry.id !== id);
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error deleting history entry:', error);
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify([]));
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}
