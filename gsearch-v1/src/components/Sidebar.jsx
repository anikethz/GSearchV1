import { useState } from 'react';

/**
 * Sidebar — fixed left panel showing conversation history.
 * On mobile it becomes a slide-in drawer controlled by `isOpen`/`onClose` props.
 */
export default function Sidebar({
  history,
  isLoadingHistory,
  onSelectConversation,
  onDeleteEntry,
  onNewSearch,
  activeId,
  isOpen,
  onClose,
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-full w-72
          bg-zinc-900/90 backdrop-blur-xl
          border-r border-white/[0.07]
          flex flex-col
          transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
        aria-label="Conversation history"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.07] flex-shrink-0">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shadow-lg">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-white">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-bold text-zinc-100 text-[15px] tracking-tight">GSearch</span>
          </div>

          {/* Mobile close */}
          <button
            onClick={onClose}
            className="lg:hidden w-7 h-7 rounded-md hover:bg-white/10 flex items-center justify-center text-zinc-500 hover:text-zinc-200 transition-colors"
            aria-label="Close sidebar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* New Search button */}
        <div className="px-4 pt-4 pb-3 flex-shrink-0">
          <button
            id="new-search-btn"
            onClick={() => { onNewSearch(); onClose(); }}
            className="
              w-full flex items-center gap-2.5 justify-center
              bg-gradient-to-r from-violet-500 to-purple-600
              hover:from-violet-400 hover:to-purple-500
              text-white font-semibold text-sm
              px-4 py-2.5 rounded-xl
              transition-all duration-200
              shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30
              active:scale-95
            "
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            New Search
          </button>
        </div>

        {/* History list */}
        <div className="flex-1 overflow-y-auto px-3 pb-4">
          {isLoadingHistory ? (
            <div className="space-y-2 pt-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 rounded-xl shimmer" />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center px-4">
              <p className="text-xs text-zinc-600 leading-relaxed">
                Your search history will appear here.
              </p>
            </div>
          ) : (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-700 px-2 pt-3 pb-2">
                Recent
              </p>
              <div className="space-y-0.5">
                {history.map((entry) => (
                  <HistoryItem
                    key={entry.id}
                    entry={entry}
                    isActive={activeId === entry.id}
                    onSelect={() => { onSelectConversation(entry); onClose(); }}
                    onDelete={(e) => { e.stopPropagation(); onDeleteEntry(entry.id); }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/[0.07] flex-shrink-0">
          <p className="text-[10px] text-zinc-700 text-center">GSearch V1 • AI-Powered Search</p>
        </div>
      </aside>
    </>
  );
}

function HistoryItem({ entry, isActive, onSelect, onDelete }) {
  const relativeTime = formatRelativeTime(entry.timestamp);

  return (
    <div
      className={`
        group relative flex items-start gap-2.5 px-3 py-3 rounded-xl cursor-pointer
        transition-all duration-150
        ${isActive
          ? 'bg-violet-500/15 border border-violet-500/25'
          : 'hover:bg-white/5 border border-transparent'
        }
      `}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      aria-label={`Open conversation: ${entry.query}`}
    >
      {/* Icon */}
      <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${isActive ? 'bg-violet-500/30' : 'bg-zinc-800'}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-3 h-3 ${isActive ? 'text-violet-300' : 'text-zinc-500'}`}>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" strokeLinecap="round" />
        </svg>
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0 pr-6">
        <p className={`text-[13px] font-medium leading-snug line-clamp-2 ${isActive ? 'text-violet-200' : 'text-zinc-300 group-hover:text-zinc-100'}`}>
          {entry.query}
        </p>
        <p className="text-[10px] text-zinc-600 mt-0.5">{relativeTime}</p>
      </div>

      {/* Delete button — hover reveal */}
      <button
        onClick={onDelete}
        className="
          absolute right-2 top-2.5
          w-6 h-6 rounded-md
          flex items-center justify-center
          opacity-0 group-hover:opacity-100
          bg-zinc-800 hover:bg-red-500/20
          text-zinc-600 hover:text-red-400
          transition-all duration-150
        "
        aria-label="Delete conversation"
        title="Delete"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3 h-3">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" strokeLinecap="round" />
          <path d="M10 11v6M14 11v6" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

function formatRelativeTime(isoString) {
  try {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(isoString).toLocaleDateString();
  } catch {
    return '';
  }
}
