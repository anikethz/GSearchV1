import { useState } from 'react';

/**
 * CitationsAccordion — collapsible "Sources" section below the answer.
 * Shows up to 3 citations inline; "View All" opens the full modal.
 */
export default function CitationsAccordion({ citations, onViewAll, activeCitation }) {
  const [isOpen, setIsOpen] = useState(true);

  if (!citations || citations.length === 0) return null;

  const preview = citations.slice(0, 3);
  const hasMore = citations.length > 3;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 animate-fade-in-up">
      <div className="glass-dark rounded-2xl overflow-hidden shadow-xl">
        {/* Accordion header */}
        <button
          id="citations-accordion-toggle"
          onClick={() => setIsOpen((o) => !o)}
          className="
            w-full flex items-center gap-3 px-5 py-4
            hover:bg-white/5 transition-colors duration-150
            text-left
          "
          aria-expanded={isOpen}
        >
          {/* Icon */}
          <div className="w-6 h-6 rounded-md bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-emerald-400">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" strokeLinecap="round" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" strokeLinecap="round" />
            </svg>
          </div>

          <span className="text-sm font-semibold text-zinc-300 flex-1">
            Sources{' '}
            <span className="text-emerald-400 font-bold">({citations.length})</span>
          </span>

          {/* Chevron */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className={`w-4 h-4 text-zinc-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {/* Accordion body */}
        <div
          className={`
            transition-all duration-300 ease-out overflow-hidden
            ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}
          `}
        >
          <div className="border-t border-white/10 divide-y divide-white/[0.05]">
            {preview.map((c) => (
              <CitationRow key={c.id} citation={c} isActive={activeCitation === c.id} />
            ))}
          </div>

          {/* View All button */}
          <div className="px-5 py-3 border-t border-white/10">
            <button
              id="citations-view-all-btn"
              onClick={onViewAll}
              className="
                w-full flex items-center justify-center gap-2
                text-sm font-semibold text-violet-400
                hover:text-violet-300 hover:bg-violet-500/10
                py-2 rounded-xl transition-all duration-200
              "
            >
              {hasMore ? `View all ${citations.length} sources` : 'View sources'}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CitationRow({ citation, isActive }) {
  const domain = (() => {
    try { return new URL(citation.url).hostname.replace('www.', ''); }
    catch { return citation.url; }
  })();

  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`
        flex items-center gap-3 px-5 py-3
        hover:bg-white/5 transition-colors duration-150 group
        ${isActive ? 'bg-emerald-500/5' : ''}
      `}
    >
      {/* Favicon */}
      <img
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
        alt=""
        className="w-4 h-4 rounded flex-shrink-0 opacity-80"
        onError={(e) => { e.target.style.display = 'none'; }}
      />

      {/* ID badge */}
      <span className="
        w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center flex-shrink-0
        bg-emerald-500/15 text-emerald-400 border border-emerald-500/25
      ">
        {citation.id}
      </span>

      {/* Title + domain */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-zinc-300 font-medium truncate group-hover:text-zinc-100 transition-colors">
          {citation.title}
        </p>
        <p className="text-xs text-zinc-600 truncate">{domain}</p>
      </div>

      {/* External link icon */}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
        className="w-3.5 h-3.5 text-zinc-700 group-hover:text-zinc-400 transition-colors flex-shrink-0">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" strokeLinecap="round" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    </a>
  );
}
