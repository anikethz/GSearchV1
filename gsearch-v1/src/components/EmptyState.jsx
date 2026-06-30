import { useState } from 'react';

const SUGGESTED = [
  'What is the outlook of BAJAJFINANCE stock?',
  'Latest developments in AI research 2025',
  'Best practices for React performance',
  'How does quantum computing work?',
  'Global EV market trends today',
];

/**
 * EmptyState — shown when no search has been run yet.
 * Displays the GSearch logo, tagline, and suggested query chips.
 */
export default function EmptyState({ onSuggest }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center">
      {/* Logo / Icon */}
      <div className="relative mb-8 animate-float">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-2xl animate-glow">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-10 h-10 text-white"
            stroke="currentColor"
            strokeWidth={1.8}
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" strokeLinecap="round" />
            <path d="M8 11h6M11 8v6" strokeLinecap="round" />
          </svg>
        </div>
        {/* Glow ring */}
        <div className="absolute inset-0 w-20 h-20 rounded-2xl bg-violet-500/20 blur-xl -z-10 scale-150" />
      </div>

      {/* Heading */}
      <h1 className="text-4xl font-bold text-gradient mb-3 tracking-tight">
        GSearch
      </h1>
      <p className="text-zinc-400 text-lg mb-10 max-w-md leading-relaxed">
        Search the web with <span className="text-violet-400 font-medium">AI-powered insights</span>{' '}
        and cited sources.
      </p>

      {/* Suggested queries */}
      <div className="w-full max-w-xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600 mb-4">
          Try asking
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {SUGGESTED.map((q, i) => (
            <button
              key={i}
              onClick={() => onSuggest(q)}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`
                px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200
                ${hoveredIdx === i
                  ? 'bg-violet-500/20 border-violet-500/50 text-violet-300 scale-105 shadow-lg shadow-violet-500/10'
                  : 'bg-white/5 border-white/10 text-zinc-400 hover:text-zinc-200'
                }
              `}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
