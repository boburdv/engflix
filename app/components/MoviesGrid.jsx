"use client";

import Link from "next/link";
import Card from "@/app/components/Card";
import CardSkeleton from "@/app/components/CardSkeleton";

export default function MoviesGrid({
  movies,
  loading,
  loadingMore,
  hasMore,
  error,
  search,
  hasActiveFilters,
  loadMoreRef,
  onRetry,
  onResetAll,
}) {
  return (
    <div className={movies.length === 0 && !loading ? "" : "min-h-[45vh]"}>
      {error ? (
        <div className="mt-6 rounded-2xl border border-red-500/30 bg-[var(--surface)]/65 backdrop-blur-xl py-10 sm:py-12 px-5 sm:px-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
          <p className="text-red-300 text-sm sm:text-base font-medium">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--lime-ink)] bg-[var(--lime)] border border-[var(--lime)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
            {loading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))
              : movies.map((movie, idx) => (
                  <Card
                    key={movie.tmdb_id || movie.id}
                    movie={movie}
                    eager={idx < 10}
                  />
                ))}
            {loadingMore &&
              Array.from({ length: 5 }).map((_, i) => (
                <CardSkeleton key={`more-${i}`} />
              ))}
          </div>

          {!loading && hasMore && !search.trim() && (
            <div ref={loadMoreRef} className="h-6" />
          )}

          {!loading && movies.length === 0 && (
            <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/65 backdrop-blur-xl py-7 sm:py-9 px-5 sm:px-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <p className="text-white/85 text-sm sm:text-base font-medium">
                No matching titles found
              </p>
              <p className="text-white/50 text-xs sm:text-sm mt-1">
                {search.trim()
                  ? `No results for "${search.trim()}". Try another keyword or request it.`
                  : "No movies match these filters. Request it to add it."}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  href="/requests"
                  prefetch
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--lime-ink)] bg-[var(--lime)] border border-[var(--lime)] transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
                >
                  <span aria-hidden="true">+</span>
                  <span>Request a Movie</span>
                </Link>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={onResetAll}
                    className="inline-flex items-center rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider text-white/90 bg-white/5 border border-white/20 transition-all duration-200 hover:border-white/40 hover:bg-white/10 active:scale-[0.98] cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
