import { useEffect, useRef } from 'react';

/**
 * CitationsModal — full-screen overlay showing all citations.
 * Closes on backdrop click or Escape key.
 */
export default function CitationsModal({ citations, isOpen, onClose }) {
  const panelRef = useRef(null);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // Prevent body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    /* Backdrop */
    <div
      id="citations-modal-backdrop"
      onClick={handleBackdropClick}
      className="
        fixed inset-0 z-50 flex items-center justify-center p-4
        bg-black/70 backdrop-blur-sm
        animate-scale-in
      "
      role="dialog"
      aria-modal="true"
      aria-label="All sources"
    >
      {/* Modal panel */}
      <div
        ref={panelRef}
        className="
          relative w-full max-w-2xl max-h-[85vh]
          bg-zinc-900/95 backdrop-blur-xl
          border border-white/10 rounded-2xl
          shadow-2xl shadow-black/50
          flex flex-col overflow-hidden
          animate-scale-in
        "
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 text-emerald-400">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" strokeLinecap="round" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-100">All Sources</h2>
            <p className="text-xs text-zinc-500">{citations.length} citation{citations.length !== 1 ? 's' : ''} found</p>
          </div>

          {/* Close button */}
          <button
            id="citations-modal-close-btn"
            onClick={onClose}
            className="
              ml-auto w-8 h-8 rounded-lg flex items-center justify-center
              bg-white/5 hover:bg-white/10
              text-zinc-400 hover:text-zinc-100
              transition-all duration-150
            "
            aria-label="Close modal"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Citations list */}
        <div className="flex-1 overflow-y-auto px-2 py-3">
          {citations.length === 0 ? (
            <p className="text-center text-zinc-600 py-10">No sources available.</p>
          ) : (
            <div className="space-y-1">
              {citations.map((c) => (
                <ModalCitationCard key={c.id} citation={c} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 flex-shrink-0 flex items-center justify-between">
          <p className="text-xs text-zinc-600">Click any source to open in a new tab</p>
          <button
            onClick={onClose}
            className="
              text-sm font-semibold text-zinc-400 hover:text-zinc-200
              px-4 py-2 rounded-xl hover:bg-white/5
              transition-all duration-150
            "
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalCitationCard({ citation }) {
  const domain = (() => {
    try { return new URL(citation.url).hostname.replace('www.', ''); }
    catch { return citation.url; }
  })();

  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noopener noreferrer"
      className="
        flex items-start gap-4 px-4 py-4 rounded-xl
        hover:bg-white/5 transition-colors duration-150 group
      "
    >
      {/* ID badge + favicon */}
      <div className="flex flex-col items-center gap-1.5 flex-shrink-0 pt-0.5">
        <span className="
          w-6 h-6 rounded-md text-xs font-bold flex items-center justify-center
          bg-emerald-500/20 text-emerald-400 border border-emerald-500/30
        ">
          {citation.id}
        </span>
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
          alt=""
          className="w-4 h-4 rounded opacity-70 group-hover:opacity-100 transition-opacity"
          onError={(e) => { e.target.style.display = 'none'; }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors leading-snug mb-1">
          {citation.title}
        </p>
        <p className="text-xs text-emerald-500 truncate font-medium">{domain}</p>
        <p className="text-xs text-zinc-600 truncate mt-0.5">{citation.url}</p>
      </div>

      {/* External icon */}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
        className="w-4 h-4 text-zinc-700 group-hover:text-emerald-400 transition-colors flex-shrink-0 mt-0.5">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" strokeLinecap="round" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </svg>
    </a>
  );
}
