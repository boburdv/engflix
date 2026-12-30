export default function CardSkeleton() {
  return (
    <article aria-hidden="true" className="animate-pulse flex flex-col min-w-0">
      <div className="overflow-hidden relative rounded-xl bg-[var(--surface)] aspect-[2/3] border border-[var(--border-subtle)] w-full">
        <div className="w-full h-full bg-white/5" />
      </div>

      <div className="mt-2.5 sm:mt-3.5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
        <div className="flex items-baseline justify-between gap-2 min-w-0">
          <div className="flex items-center h-[19.5px] sm:h-[22.5px] w-3/4 min-w-0">
            <div className="h-3.5 sm:h-4 rounded-md bg-white/10 w-full" />
          </div>
          <div className="flex items-center h-[16.5px] sm:h-[18px] shrink-0">
            <div className="h-3 sm:h-3.5 rounded-md bg-white/10 w-8" />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="h-[19px] sm:h-[21px] w-9 sm:w-10 rounded-md border border-[var(--border-subtle)] bg-white/10 shrink-0" />

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="hidden sm:flex items-center h-[18px]">
              <div className="h-3 rounded bg-white/10 w-12" />
            </div>
            <div className="flex items-center h-[16.5px] sm:h-[18px]">
              <div className="h-3 rounded bg-white/10 w-8 sm:w-9" />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
