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
        className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border transition-all duration-200 active:scale-95 cursor-pointer shrink-0 ${
          vocabPulse ? "animate-vocab-pop" : ""
        } ${
          showVocab
            ? "bg-[var(--lime)] text-[var(--lime-ink)] border-[var(--lime)] shadow-[0_4px_15px_var(--lime-shadow)]"
            : "bg-[var(--surface)]/80 backdrop-blur-md text-white border-[var(--border-subtle)] hover:border-[var(--lime-border)] hover:text-[var(--lime)]"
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
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--lime)] text-[var(--lime-ink)] text-[10px] font-bold tabular-nums flex items-center justify-center">
            {savedWords.length}
          </span>
        )}
      </button>

      {showVocab && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed top-[calc(3.75rem+env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] sm:absolute sm:top-full sm:right-0 sm:mt-3 w-[min(19rem,calc(100vw-1.5rem-env(safe-area-inset-left)-env(safe-area-inset-right)))] sm:w-72 max-h-[68dvh] flex flex-col rounded-2xl bg-[var(--surface)]/92 backdrop-blur-xl border border-[var(--border-subtle)] p-3 shadow-[0_12px_28px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] text-white z-40"
        >
          <p className="px-2 pb-2 text-[11px] uppercase tracking-wider font-semibold text-[var(--lime)] border-b border-[var(--border-subtle)] tabular-nums shrink-0">
            Dictionary ({savedWords.length})
          </p>

          {savedWords.length === 0 ? (
            <p className="px-2.5 py-4 text-xs text-white/50">
              Click any subtitle word to save it.
            </p>
          ) : (
            <div className="mt-1.5 space-y-1.5 overflow-y-auto pr-1 no-scrollbar">
              {savedWords.map((item) => (
                <div
                  key={item.word}
                  className="flex items-start justify-between gap-2.5 px-2.5 py-2 rounded-xl bg-white/[0.04] border border-transparent hover:border-[var(--border-subtle)] hover:bg-white/[0.08] transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[13px] font-semibold text-[var(--lime)] truncate">
                        {item.word}
                      </span>
                      <span className="text-[11px] text-white/45 tabular-nums shrink-0">
                        {formatTime(item.time)}
                      </span>
                    </div>
                    <p className="text-[13px] leading-snug text-white/90 break-words mt-0.5">
                      {item.translation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(item.word)}
                    aria-label="Delete word"
                    title="Delete"
                    className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.06] border border-[var(--border-subtle)] text-white/55 hover:border-[var(--lime-border)] hover:text-[var(--lime)] transition cursor-pointer shrink-0 mt-0.5"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-3.5 h-3.5"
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
