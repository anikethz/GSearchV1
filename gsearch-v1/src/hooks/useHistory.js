import { useState, useCallback, useEffect } from 'react';

const API_BASE = 'http://localhost:8000';

/**
 * useHistory — manages conversation history loaded from the FastAPI backend.
 *
 * Returns:
 *   history           — array of conversation entries
 *   isLoadingHistory  — true while fetching
 *   loadHistory()     — re-fetch from server
 *   deleteEntry(id)   — remove a specific entry
 *   addEntry(entry)   — optimistically add a new entry to the top
 */
export function useHistory() {
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const loadHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch(`${API_BASE}/api/history`);
      if (!res.ok) throw new Error('Failed to load history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('History fetch error:', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const deleteEntry = useCallback(async (id) => {
    // Optimistic update
    setHistory((prev) => prev.filter((h) => h.id !== id));
    try {
      const res = await fetch(`${API_BASE}/api/history/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
    } catch (err) {
      console.error('Delete error:', err);
      // Re-fetch to sync state on failure
      loadHistory();
    }
  }, [loadHistory]);

  const addEntry = useCallback((entry) => {
    setHistory((prev) => [entry, ...prev]);
  }, []);

  return {
    history,
    isLoadingHistory,
    loadHistory,
    deleteEntry,
    addEntry,
  };
}
