import { useRef, useEffect } from 'react';

/**
 * SearchInput — glass-morphism search bar with submit button.
 * Handles Enter key, loading state with animated border, and auto-focus.
 */
export default function SearchInput({ query, onChange, onSearch, isStreaming }) {
  const inputRef = useRef(null);

  // Auto-focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !isStreaming) {
      onSearch();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      <div
        className={`
          relative flex items-center gap-3
          bg-white/5 backdrop-blur-xl
          border rounded-2xl px-4 py-3
          transition-all duration-300
          ${isStreaming
            ? 'border-violet-500/60 animate-pulse-border shadow-lg shadow-violet-500/10'
            : 'border-white/10 hover:border-white/20 focus-within:border-violet-500/50 focus-within:shadow-lg focus-within:shadow-violet-500/10'
          }
        `}
      >
        {/* Search icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="w-5 h-5 text-zinc-500 flex-shrink-0"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          disabled={isStreaming}
          className="
            flex-1 bg-transparent outline-none
            text-zinc-100 placeholder-zinc-600
            text-base font-medium
            disabled:opacity-50
          "
          aria-label="Search query"
          id="search-input"
        />

        {/* Loading spinner or Submit button */}
        {isStreaming ? (
          <div className="flex-shrink-0 flex items-center gap-2 text-violet-400 text-sm font-medium">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3} strokeOpacity={0.25} />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
            </svg>
            Searching…
          </div>
        ) : (
          <button
            id="search-submit-btn"
            onClick={onSearch}
            disabled={!query.trim()}
            className="
              flex-shrink-0
              bg-gradient-to-r from-violet-500 to-purple-600
              hover:from-violet-400 hover:to-purple-500
              disabled:opacity-30 disabled:cursor-not-allowed
              text-white font-semibold text-sm
              px-4 py-2 rounded-xl
              transition-all duration-200
              hover:shadow-lg hover:shadow-violet-500/25
              active:scale-95
            "
            aria-label="Submit search"
          >
            Search
          </button>
        )}
      </div>

      {/* Keyboard hint */}
      {!isStreaming && (
        <p className="text-center text-xs text-zinc-700 mt-2">
          Press <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-500 font-mono text-[10px]">Enter</kbd> to search
        </p>
      )}
    </div>
  );
}
