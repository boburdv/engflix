"use client";

export default function PlayerSubtitles({ cue }) {
  if (!cue?.text) return null;

  const singleLineText = cue.text.replace(/\s*\n+\s*/g, " ").trim();

  return (
    <div className="pointer-events-none fixed sm:absolute inset-x-0 bottom-[clamp(4.8rem,13%,6.5rem)] sm:bottom-[clamp(6.5rem,14.5%,16.5%)] z-20 flex justify-center px-3 sm:px-6">
      <p className="max-w-[94vw] sm:max-w-[90%] w-fit text-center text-[14px] sm:text-[21px] md:text-[25px] lg:text-[28px] font-medium leading-[1.32] tracking-wide text-[var(--white)] rounded-lg bg-black/70 backdrop-blur-[2px] px-3 py-1 sm:px-4 sm:py-1.5 shadow-lg shadow-black/50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
        {singleLineText}
      </p>
    </div>
  );
}
