// LingoSnap Mobile - History Hook

import { useState, useEffect, useCallback } from 'react';
import { HistoryEntry, TranslationResult } from '../types';
import {
  loadHistory,
  addToHistory,
  updateHistoryEntry,
  deleteHistoryEntry,
  clearHistory,
} from '../services/storage';

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [search, setSearch] = useState('');

  // Load history on mount
  useEffect(() => {
    async function load() {
      const loaded = await loadHistory();
      setHistory(loaded);
    }
    load();
  }, []);

  // Add new entry
  const addEntry = useCallback(
    async (originalText: string, result: TranslationResult) => {
      const entry: HistoryEntry = {
        id: Date.now().toString(),
        originalText,
        result,
        timestamp: Date.now(),
        isFavorite: false,
      };
      await addToHistory(entry);
      setHistory((prev) => [entry, ...prev].slice(0, 100));
    },
    []
  );

  // Toggle favorite
  const toggleFavorite = useCallback(async (id: string) => {
    setHistory((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, isFavorite: !entry.isFavorite } : entry
      )
    );
    const entry = history.find((e) => e.id === id);
    if (entry) {
      await updateHistoryEntry(id, { isFavorite: !entry.isFavorite });
    }
  }, [history]);

  // Delete entry
  const deleteEntry = useCallback(async (id: string) => {
    await deleteHistoryEntry(id);
    setHistory((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  // Clear all history
  const clearAll = useCallback(async () => {
    await clearHistory();
    setHistory([]);
  }, []);

  // Filtered history based on search
  const filteredHistory = search
    ? history.filter(
        (entry) =>
          entry.originalText.toLowerCase().includes(search.toLowerCase()) ||
          entry.result.translation.toLowerCase().includes(search.toLowerCase())
      )
    : history;

  return {
    history: filteredHistory,
    allHistory: history,
    search,
    setSearch,
    addEntry,
    toggleFavorite,
    deleteEntry,
    clearAll,
  };
}
