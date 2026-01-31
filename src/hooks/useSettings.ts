// LingoSnap Mobile - Settings Hook

import { useState, useEffect, useCallback } from 'react';
import { Settings, Stats } from '../types';
import {
  loadSettings,
  saveSettings,
  loadStats,
  incrementTranslation,
} from '../services/storage';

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

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [stats, setStats] = useState<Stats>(defaultStats);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load settings and stats on mount
  useEffect(() => {
    async function load() {
      const [loadedSettings, loadedStats] = await Promise.all([
        loadSettings(),
        loadStats(),
      ]);
      setSettings(loadedSettings);
      setStats(loadedStats);
      setIsLoaded(true);
    }
    load();
  }, []);

  // Update settings
  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await saveSettings(updates);
  }, [settings]);

  // Record a translation
  const recordTranslation = useCallback(async () => {
    const newStats = await incrementTranslation();
    setStats(newStats);
  }, []);

  return {
    settings,
    stats,
    isLoaded,
    updateSettings,
    recordTranslation,
  };
}
