import { useState, useCallback, useRef } from 'react';

const API_BASE = 'http://localhost:8000';

/**
 * useSearch — handles SSE-streamed search requests to the FastAPI backend.
 *
 * Returns:
 *   query         — current input value
 *   setQuery      — setter for the input
 *   answer        — accumulated streamed answer text
 *   citations     — array of citation objects [{id, title, url}]
 *   isStreaming   — true while text is still coming in
 *   currentId     — history ID of the most recent search result
 *   search(q)     — trigger a search (uses `query` state if no arg given)
 *   clearResult   — reset answer + citations
 */
export function useSearch() {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [citations, setCitations] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  // Keep a ref so we can abort if user starts a new search mid-stream
  const abortRef = useRef(null);

  const clearResult = useCallback(() => {
    setAnswer('');
    setCitations([]);
    setCurrentId(null);
  }, []);

  const search = useCallback(async (queryOverride) => {
    const q = (queryOverride ?? query).trim();
    if (!q) return;

    // Abort any previous in-flight request
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    // Reset previous results
    setAnswer('');
    setCitations([]);
    setCurrentId(null);
    setIsStreaming(true);

    try {
      const response = await fetch(`${API_BASE}/api/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE lines are separated by double newlines
        const parts = buffer.split('\n\n');
        buffer = parts.pop(); // Keep any incomplete chunk

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data: ')) continue;

          try {
            const payload = JSON.parse(line.slice(6));

            if (payload.type === 'chunk') {
              setAnswer((prev) => prev + payload.text);
            } else if (payload.type === 'citations') {
              setCitations(payload.data);
            } else if (payload.type === 'done') {
              setCurrentId(payload.id);
              setIsStreaming(false);
            }
          } catch {
            // Malformed JSON — skip
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Search error:', err);
        setAnswer('Something went wrong. Please try again.');
      }
    } finally {
      setIsStreaming(false);
    }
  }, [query]);

  return {
    query,
    setQuery,
    answer,
    citations,
    isStreaming,
    currentId,
    search,
    clearResult,
  };
}
