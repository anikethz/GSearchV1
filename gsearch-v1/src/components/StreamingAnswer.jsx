/**
 * StreamingAnswer — renders the AI answer as it streams in.
 * - Shows a blinking cursor while streaming
 * - Renders inline citation numbers [1], [2] as clickable badges
 * - Renders basic markdown: bold (**text**), bullet lists
 */
export default function StreamingAnswer({ answer, isStreaming, onCitationClick }) {
  if (!answer && !isStreaming) return null;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 animate-fade-in-up">
      <div className="glass-dark rounded-2xl p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V15a1 1 0 0 0-2 0v1.93A8 8 0 0 1 4.07 11H6a1 1 0 0 0 0-2H4.07A8 8 0 0 1 11 4.07V6a1 1 0 0 0 2 0V4.07A8 8 0 0 1 19.93 11H18a1 1 0 0 0 0 2h1.93A8 8 0 0 1 13 16.93z" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-zinc-300">GSearch AI</span>
          {isStreaming && (
            <span className="ml-auto text-xs text-violet-400 font-medium flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
              Generating…
            </span>
          )}
        </div>

        {/* Answer text */}
        <div className="text-zinc-200 leading-relaxed text-[15px] space-y-2">
          <AnswerRenderer text={answer} onCitationClick={onCitationClick} />
          {/* Blinking cursor while streaming */}
          {isStreaming && (
            <span className="inline-block w-0.5 h-4 bg-violet-400 animate-blink ml-0.5 align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * AnswerRenderer — parses basic markdown + [N] citation references
 * into React elements without pulling in a full markdown library.
 */
function AnswerRenderer({ text, onCitationClick }) {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <>
      {lines.map((line, li) => {
        // Bullet list items
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          return (
            <div key={li} className="flex items-start gap-2">
              <span className="text-violet-400 mt-1 flex-shrink-0">•</span>
              <span>{renderInline(line.replace(/^[\s*-]+/, ''), onCitationClick)}</span>
            </div>
          );
        }

        // Headings (##)
        if (line.startsWith('## ')) {
          return (
            <p key={li} className="font-bold text-zinc-100 text-base mt-3">
              {renderInline(line.slice(3), onCitationClick)}
            </p>
          );
        }

        // Empty line → spacing
        if (!line.trim()) {
          return <div key={li} className="h-2" />;
        }

        // Regular paragraph
        return (
          <p key={li}>
            {renderInline(line, onCitationClick)}
          </p>
        );
      })}
    </>
  );
}

/**
 * renderInline — converts **bold** and [N] citations into JSX spans.
 */
function renderInline(text, onCitationClick) {
  // Split on **bold** and [N] citation patterns
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);

  return parts.map((part, i) => {
    // Bold
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-zinc-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    // Citation reference [N]
    const citMatch = part.match(/^\[(\d+)\]$/);
    if (citMatch) {
      const num = parseInt(citMatch[1], 10);
      return (
        <button
          key={i}
          onClick={() => onCitationClick?.(num)}
          className="
            inline-flex items-center justify-center
            w-5 h-5 rounded text-[10px] font-bold
            bg-emerald-500/20 text-emerald-400
            border border-emerald-500/30
            hover:bg-emerald-500/30 hover:border-emerald-400/50
            transition-all duration-150 mx-0.5
            align-middle cursor-pointer
          "
          title={`View source ${num}`}
        >
          {num}
        </button>
      );
    }
    // Plain text
    return <span key={i}>{part}</span>;
  });
}
