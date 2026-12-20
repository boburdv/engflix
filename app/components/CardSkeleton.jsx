"use client";

export default function CardSkeleton() {
  return (
    <article className="animate-pulse flex flex-col">
      {/* Poster skeleton */}
      <div className="overflow-hidden relative rounded-xl bg-[#14171c] aspect-[2/3] shadow-lg shadow-black/50 border border-white/10 w-full">
        <div className="w-full h-full bg-white/5" />
      </div>

      {/* Info skeleton */}
      <div className="mt-3 sm:mt-3.5 flex flex-col gap-1.5 sm:gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-center h-5 sm:h-[22.5px] w-3/4">
            <div className="h-3.5 sm:h-4 rounded-md bg-white/10 w-full" />
          </div>
          <div className="flex items-center h-4 shrink-0">
            <div className="h-3 rounded-md bg-white/10 w-8" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <div className="h-[19px] w-7 rounded bg-white/10 border border-white/15 shrink-0" />

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center h-4">
              <div className="h-3 rounded bg-white/10 w-12 sm:w-14" />
            </div>
            <div className="flex items-center h-4">
              <div className="h-3 rounded bg-white/10 w-8 sm:w-9" />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
