// app/components/VocabDrawer.jsx
"use client";

import { formatTime } from "@/lib/playerUtils";

export default function VocabDrawer({
  vocabWrapRef,
  vocabBtnRef,
  vocabPulse,
  showVocab,
  onToggle,
  savedWords,
  onRemove,
}) {
  return (
    <div ref={vocabWrapRef} className="pointer-events-auto relative">
      <button
        ref={vocabBtnRef}
        type="button"
        onClick={onToggle}
        aria-label="Dictionary"
        title="Dictionary"
        className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all duration-200 active:scale-95 cursor-pointer shrink-0 ${
          vocabPulse ? "animate-vocab-pop" : ""
        } ${
          showVocab
            ? "bg-[var(--lime)] text-[var(--lime-ink)] border-[var(--lime)] shadow-[0_4px_15px_var(--lime-shadow)]"
            : "bg-black/55 backdrop-blur-md text-white border-white/15 hover:border-[var(--lime-border)] hover:text-[var(--lime)]"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
        {savedWords.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--lime)] text-[var(--lime-ink)] text-[9px] font-bold tabular-nums flex items-center justify-center">
            {savedWords.length}
          </span>
        )}
      </button>

      {showVocab && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed sm:absolute inset-x-3 sm:inset-x-auto top-[calc(env(safe-area-inset-top)+3.5rem)] sm:top-full sm:right-0 sm:mt-2.5 w-auto sm:w-80 max-h-[58dvh] flex flex-col rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[var(--border-subtle)] p-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.7)] text-white z-40"
        >
          <div className="flex items-center justify-between px-2 pb-2 border-b border-[var(--border-subtle)]">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[var(--lime)] tabular-nums">
              Dictionary ({savedWords.length})
            </p>
            <button
              type="button"
              onClick={onToggle}
              aria-label="Close dictionary"
              className="sm:hidden text-xs text-white/60 hover:text-white cursor-pointer"
            >
              Done
            </button>
          </div>

          {savedWords.length === 0 ? (
            <p className="px-2.5 py-4 text-xs text-white/50">
              Click any subtitle word to save it.
            </p>
          ) : (
            <div className="mt-1.5 space-y-1.5 overflow-y-auto pr-0.5 no-scrollbar">
              {savedWords.map((item) => (
                <div
                  key={item.word}
                  className="flex items-start justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-transparent hover:border-[var(--border-subtle)] hover:bg-white/[0.08] transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-xs font-semibold text-[var(--lime)] truncate">
                        {item.word}
                      </span>
                      <span className="text-[10px] text-white/45 tabular-nums shrink-0">
                        {formatTime(item.time)}
                      </span>
                    </div>
                    <p className="text-xs leading-snug text-white/90 break-words mt-0.5">
                      {item.translation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.word)}
                    aria-label="Delete word"
                    title="Delete"
                    className="w-6 h-6 rounded-full flex items-center justify-center bg-white/[0.06] border border-[var(--border-subtle)] text-white/55 hover:border-[var(--lime-border)] hover:text-[var(--lime)] transition cursor-pointer shrink-0 mt-0.5"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3 h-3"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14H6L5 6" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
