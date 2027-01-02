"use client";

import { Suspense } from "react";
import Link from "next/link";
import CardSkeleton from "@/app/components/CardSkeleton";
import MoviesToolbar from "@/app/components/MoviesToolbar";
import MoviesGrid from "@/app/components/MoviesGrid";
import useMoviesCatalog from "@/lib/useMoviesCatalog";

function MoviesContent() {
  const catalog = useMoviesCatalog();
  const hasActiveFilters =
    Boolean(catalog.search) ||
    catalog.levelFilter !== "all" ||
    catalog.activeExtraFilterCount > 0;

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-16 lg:pb-20">
        <MoviesToolbar
          search={catalog.search}
          onSearchChange={catalog.setSearch}
          levelFilter={catalog.levelFilter}
          onLevelChange={catalog.handleLevelChange}
          selectedGenre={catalog.selectedGenre}
          onGenreChange={catalog.handleGenreChange}
          selectedYear={catalog.selectedYear}
          onYearChange={catalog.setSelectedYear}
          selectedRating={catalog.selectedRating}
          onRatingChange={catalog.setSelectedRating}
          genreOptions={catalog.genreOptions}
          yearOptions={catalog.yearOptions}
          ratingOptions={catalog.ratingOptions}
          activeExtraFilterCount={catalog.activeExtraFilterCount}
          onResetExtraFilters={catalog.resetExtraFilters}
        />

        <MoviesGrid
          movies={catalog.displayedMovies}
          loading={catalog.loading}
          loadingMore={catalog.loadingMore}
          hasMore={catalog.hasMore}
          error={catalog.error}
          search={catalog.search}
          hasActiveFilters={hasActiveFilters}
          loadMoreRef={catalog.loadMoreRef}
          onRetry={catalog.retry}
          onResetAll={catalog.resetAllFilters}
        />

        {(catalog.loading || catalog.displayedMovies.length > 0) && (
          <div className="flex justify-center mt-12 sm:mt-14 lg:mt-16">
            <Link
              href="/requests"
              prefetch
              className="group w-full max-w-[260px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2 rounded-full px-7 py-2.5 text-xs sm:text-sm font-medium uppercase tracking-wider text-white/90 bg-[var(--surface)]/70 backdrop-blur-md border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[var(--lime-ink)] hover:border-[var(--lime)] hover:shadow-[0_0_22px_var(--lime-shadow)] active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="w-4 h-4 transition-transform duration-400 group-hover:rotate-90"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Request a Movie</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default function MoviesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[var(--background)] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-14 lg:pb-16">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <MoviesContent />
    </Suspense>
  );
}
