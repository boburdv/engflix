"use client";

export default function PlayerSubtitles({
  activeCue,
  selectedWord,
  selectedWordIdx,
  translation,
  translating,
  onWordClick,
  onMouseEnter,
  onMouseLeave,
}) {
  if (!activeCue?.text) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 sm:bottom-28 z-30 flex flex-col items-center gap-2 px-3">
      {selectedWord && (
        <div
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="pointer-events-auto flex items-center gap-3 rounded-full bg-black/95 backdrop-blur-xl border border-[var(--lime)]/55 px-4 py-1.5 text-xs sm:text-sm shadow-[0_12px_32px_rgba(0,0,0,0.85)] max-w-[94%]"
        >
          <span className="font-semibold text-[var(--lime)]">
            {selectedWord}
          </span>
          <span className="h-3.5 w-px bg-white/15" />
          <span className="text-white">
            {translating ? "Translating..." : translation}
          </span>
        </div>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className="pointer-events-auto inline-flex flex-wrap justify-center gap-x-0.5 gap-y-0.5 rounded-2xl bg-black/85 backdrop-blur-md border border-white/10 px-3.5 py-2 text-sm sm:text-lg font-medium text-white shadow-[0_10px_28px_rgba(0,0,0,0.75)] max-w-[92%]"
      >
        {activeCue.text.split(/\s+/).map((word, idx) => (
          <button
            key={`${word}-${idx}`}
            type="button"
            onClick={(e) => onWordClick(word, idx, e)}
            className={`rounded-full px-1.5 py-0.5 transition-all duration-150 cursor-pointer ${
              selectedWordIdx === idx
                ? "bg-[var(--lime)] text-[var(--lime-ink)] font-semibold"
                : "hover:text-[var(--lime)] hover:bg-white/10"
            }`}
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );
}
