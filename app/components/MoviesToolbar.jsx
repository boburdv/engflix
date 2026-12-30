"use client";

import { useEffect, useRef, useState } from "react";
import Select from "@/app/components/Select";
import { LEVEL_FILTERS } from "@/lib/useMoviesCatalog";

export default function MoviesToolbar({
  search,
  onSearchChange,
  levelFilter,
  onLevelChange,
  selectedGenre,
  onGenreChange,
  selectedYear,
  onYearChange,
  selectedRating,
  onRatingChange,
  genreOptions,
  yearOptions,
  ratingOptions,
  activeExtraFilterCount,
  onResetExtraFilters,
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const inputRef = useRef(null);
  const filterWrapRef = useRef(null);

  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e) => {
      if (filterWrapRef.current && !filterWrapRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filterOpen]);

  const handleClearSearch = () => {
    onSearchChange("");
    inputRef.current?.focus();
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5 pb-4 sm:pb-5 border-b border-[var(--border-subtle)]">
        <div className="min-w-0">
          <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
            Full Library
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
            Catalog
          </h1>
        </div>

        <div
          ref={filterWrapRef}
          className="relative flex items-center gap-2 w-full sm:w-auto shrink-0"
        >
          <div className="group/search relative flex items-center gap-2.5 h-10 sm:h-11 px-4 sm:px-5 flex-1 sm:w-72 rounded-full bg-[var(--surface)]/75 backdrop-blur-xl border border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:border-white/30 focus-within:border-[var(--lime-border)] focus-within:ring-1 focus-within:ring-[var(--lime)]/40">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 shrink-0 text-white/55 transition-colors duration-200 group-focus-within/search:text-[var(--lime)]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>

            <input
              ref={inputRef}
              type="text"
              placeholder="Search titles..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && search) handleClearSearch();
              }}
              aria-label="Search movies"
              className="w-full min-w-0 h-full bg-transparent text-white placeholder:text-white/35 focus:outline-none text-sm"
            />

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="shrink-0 inline-flex items-center justify-center w-6 h-6 -mr-1.5 rounded-full text-white/60 transition-all duration-200 hover:bg-white/10 hover:text-[var(--lime)] active:scale-95 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className="w-3.5 h-3.5"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            aria-expanded={filterOpen}
            aria-label="Filters"
            className={`shrink-0 inline-flex items-center justify-center gap-2 h-10 w-10 sm:w-auto sm:h-11 rounded-full sm:px-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider border transition-all duration-200 cursor-pointer ${
              filterOpen || activeExtraFilterCount > 0
                ? "bg-[var(--lime-soft)] text-[var(--lime)] border-[var(--lime-border)] ring-1 ring-[var(--lime)]/30"
                : "bg-[var(--surface)]/70 backdrop-blur-md text-white/80 border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-white/30 hover:text-white"
            }`}
          >
            {activeExtraFilterCount > 0 ? (
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[var(--lime)] text-[var(--lime-ink)] text-[10px] font-bold leading-none">
                {activeExtraFilterCount}
              </span>
            ) : (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5"
              >
                <path d="M3 6h18M7 12h10M10 18h4" />
              </svg>
            )}
            <span className="hidden sm:inline">Filters</span>
          </button>

          {filterOpen && (
            <div className="absolute right-0 top-full mt-2 z-30 w-72 sm:w-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 backdrop-blur-xl p-4 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-3.5">
              <Select
                id="tmdb-genre"
                label="Genre"
                value={selectedGenre}
                options={genreOptions}
                onChange={onGenreChange}
              />

              <Select
                id="tmdb-year"
                label="Year"
                value={selectedYear}
                options={yearOptions}
                onChange={onYearChange}
              />

              <Select
                id="tmdb-rating"
                label="Rating"
                value={selectedRating}
                options={ratingOptions}
                onChange={onRatingChange}
              />

              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={onResetExtraFilters}
                  className="text-xs font-medium text-white/65 hover:text-[var(--lime)] transition-colors cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider bg-[var(--lime)] text-[var(--lime-ink)] shadow-[0_0_16px_var(--lime-shadow)] transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-5 sm:mt-6 mb-6 sm:mb-7">
        {LEVEL_FILTERS.map((item) => {
          const active = levelFilter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onLevelChange(item.key)}
              className={`px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-wider border transition-all duration-200 cursor-pointer ${
                active
                  ? "bg-[var(--lime)] text-[var(--lime-ink)] border-[var(--lime)] shadow-[0_0_16px_var(--lime-shadow)]"
                  : "bg-[var(--surface)]/70 backdrop-blur-md text-white/75 border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-white/30 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
