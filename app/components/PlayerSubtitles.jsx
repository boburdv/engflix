"use client";

export default function PlayerSubtitles({ cue, isLandscape = false }) {
  if (!cue?.text) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-25 flex justify-center px-3 sm:px-6 ${
        isLandscape ? "bottom-[19%]" : "bottom-[27%] md:bottom-[14%]"
      }`}
    >
      <div
        className={`pointer-events-auto max-w-[92vw] md:max-w-[82ch] rounded-xl bg-black/75 backdrop-blur-sm border border-white/10 text-center text-white shadow-lg ${
          isLandscape
            ? "px-3.5 py-1.5 text-[14px] leading-snug"
            : "px-3.5 py-1.5 md:px-6 md:py-3 text-[13px] md:text-[26px] leading-snug"
        }`}
      >
        {cue.text}
      </div>
    </div>
  );
}
