import { useState, useCallback } from 'react';
import { useSearch } from './hooks/useSearch';
import { useHistory } from './hooks/useHistory';
import Sidebar from './components/Sidebar';
import SearchInput from './components/SearchInput';
import StreamingAnswer from './components/StreamingAnswer';
import CitationsAccordion from './components/CitationsAccordion';
import CitationsModal from './components/CitationsModal';
import EmptyState from './components/EmptyState';

export default function App() {
  const {
    query,
    setQuery,
    answer,
    citations,
    isStreaming,
    currentId,
    search,
    clearResult,
  } = useSearch();

  const {
    history,
    isLoadingHistory,
    loadHistory,
    deleteEntry,
  } = useHistory();

  // Modal + sidebar open states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeCitation, setActiveCitation] = useState(null);

  // After a search completes, reload sidebar history
  const handleSearch = useCallback(async (queryOverride) => {
    const q = queryOverride ?? query;
    if (queryOverride) setQuery(queryOverride);
    await search(queryOverride ?? query);
    loadHistory();
  }, [query, search, loadHistory, setQuery]);

  // Load a past conversation from sidebar
  const handleSelectConversation = useCallback((entry) => {
    setQuery(entry.query);
    // We don't re-search; just display the cached result
    // To support this, we surface a "viewConversation" mode
    setViewedConversation(entry);
  }, [setQuery]);

  // State for viewing a historical conversation (without re-searching)
  const [viewedConversation, setViewedConversation] = useState(null);

  const displayAnswer = viewedConversation ? viewedConversation.summary : answer;
  const displayCitations = viewedConversation ? viewedConversation.citations : citations;
  const displayQuery = viewedConversation ? viewedConversation.query : query;
  const isShowingResult = !!(displayAnswer);

  const handleNewSearch = useCallback(() => {
    clearResult();
    setViewedConversation(null);
    setQuery('');
    setActiveCitation(null);
    setIsModalOpen(false);
  }, [clearResult, setQuery]);

  const handleCitationClick = useCallback((num) => {
    setActiveCitation(num);
    setIsModalOpen(true);
  }, []);

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        history={history}
        isLoadingHistory={isLoadingHistory}
        onSelectConversation={handleSelectConversation}
        onDeleteEntry={deleteEntry}
        onNewSearch={handleNewSearch}
        activeId={viewedConversation?.id ?? currentId}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Panel */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-0">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 py-4 border-b border-white/[0.06] flex-shrink-0 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-20">
          {/* Hamburger (mobile) */}
          <button
            id="sidebar-toggle-btn"
            onClick={() => setIsSidebarOpen(true)}
            className="lg:hidden w-9 h-9 rounded-xl hover:bg-white/8 flex items-center justify-center text-zinc-400 hover:text-zinc-200 transition-colors"
            aria-label="Open sidebar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
              <path d="M3 12h18M3 6h18M3 18h18" strokeLinecap="round" />
            </svg>
          </button>

          {/* Desktop logo */}
          <div className="hidden lg:flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-white">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-bold text-zinc-100 text-sm tracking-tight">GSearch</span>
          </div>

          {/* Current query pill */}
          {displayQuery && isShowingResult && (
            <div className="flex-1 min-w-0 mx-2">
              <span className="text-sm text-zinc-400 truncate block">
                <span className="text-zinc-600 mr-1">Searching:</span>
                <span className="text-zinc-200 font-medium">{displayQuery}</span>
              </span>
            </div>
          )}

          {/* New search button (header) */}
          {isShowingResult && (
            <button
              onClick={handleNewSearch}
              className="
                ml-auto flex items-center gap-1.5 text-xs font-semibold
                text-violet-400 hover:text-violet-300
                px-3 py-1.5 rounded-lg hover:bg-violet-500/10
                transition-all duration-150 flex-shrink-0
              "
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
              New
            </button>
          )}
        </header>

        {/* Scrollable content area */}
        <main className="flex-1 overflow-y-auto">
          {!isShowingResult && !isStreaming ? (
            /* Empty / landing state */
            <div className="h-full flex flex-col">
              <EmptyState onSuggest={(q) => { setQuery(q); handleSearch(q); }} />
              <div className="pb-8">
                <SearchInput
                  query={query}
                  onChange={setQuery}
                  onSearch={() => handleSearch()}
                  isStreaming={isStreaming}
                />
              </div>
            </div>
          ) : (
            /* Results state */
            <div className="flex flex-col gap-4 py-6 pb-32">
              <StreamingAnswer
                answer={displayAnswer}
                isStreaming={isStreaming}
                onCitationClick={handleCitationClick}
              />

              {displayCitations.length > 0 && (
                <CitationsAccordion
                  citations={displayCitations}
                  onViewAll={() => setIsModalOpen(true)}
                  activeCitation={activeCitation}
                />
              )}
            </div>
          )}
        </main>

        {/* Fixed bottom search bar (shown during/after results) */}
        {(isShowingResult || isStreaming) && (
          <div className="
            fixed bottom-0 left-0 right-0 lg:left-72
            pb-6 pt-4 px-4
            bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent
          ">
            <SearchInput
              query={query}
              onChange={(v) => { setQuery(v); setViewedConversation(null); }}
              onSearch={() => handleSearch()}
              isStreaming={isStreaming}
            />
          </div>
        )}
      </div>

      {/* Citations Modal */}
      <CitationsModal
        citations={displayCitations}
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setActiveCitation(null); }}
      />
    </div>
  );
}
