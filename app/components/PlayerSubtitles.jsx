// app/components/PlayerSubtitles.jsx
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
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+5.75rem)] sm:bottom-[7.5rem] z-30 flex flex-col items-center gap-2 px-3 sm:px-8">
      {selectedWord && (
        <div
          onClick={(e) => e.stopPropagation()}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-black/80 backdrop-blur-md border border-[var(--lime)]/55 px-4 py-1.5 text-sm sm:text-base shadow-[0_8px_24px_rgba(0,0,0,0.65)] max-w-[94vw]"
        >
          <span className="font-bold text-[var(--lime)] shrink-0">
            {selectedWord}
          </span>
          <span className="h-4 w-px bg-white/20 shrink-0" />
          <span className="text-white truncate">
            {translating ? "Translating..." : translation}
          </span>
        </div>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-1 rounded-2xl bg-black/55 backdrop-blur-[4px] px-4 py-2.5 text-[22px] sm:text-[34px] md:text-[42px] leading-[1.22] font-bold text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] max-w-[96vw] sm:max-w-[88vw] text-pretty"
      >
        {activeCue.text.split(/\s+/).map((word, idx) => (
          <button
            key={`${word}-${idx}`}
            type="button"
            onClick={(e) => onWordClick(word, idx, e)}
            className={`rounded-lg px-1.5 py-0.5 transition-colors duration-150 cursor-pointer ${
              selectedWordIdx === idx
                ? "bg-[var(--lime)] text-[var(--lime-ink)] font-extrabold"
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
