"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Card from "../components/Card";
import CardSkeleton from "../components/CardSkeleton";
import { supabase } from "@/lib/supabase";

const PAGE_SIZE = 15;

const LEVEL_FILTERS = [
  { key: "all", label: "All", levels: null },
  { key: "beginner", label: "A1–A2", levels: ["A1", "A2"] },
  { key: "intermediate", label: "B1–B2", levels: ["B1", "B2"] },
  { key: "advanced", label: "C1–C2", levels: ["C1", "C2"] },
];

const RATING_THRESHOLDS = [
  { key: "all", label: "Any Rating", min: 0 },
  { key: "6", label: "6.0+", min: 6 },
  { key: "7", label: "7.0+", min: 7 },
  { key: "8", label: "8.0+", min: 8 },
];

function GlassSelect({ id, label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const selected =
    options.find((opt) => String(opt.value) === String(value)) || options[0];

  return (
    <div ref={wrapRef} className="relative">
      <span className="block text-[11px] font-medium tracking-wider uppercase text-white/70 mb-1.5">
        {label}
      </span>

      <button
        id={id}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between rounded-xl bg-[#0c0e11]/85 border px-3.5 py-2.5 text-sm text-white outline-none transition backdrop-blur-md active:scale-[0.99] cursor-pointer ${
          open
            ? "border-[#CCFF00]/70 ring-1 ring-[#CCFF00]/40"
            : "border-white/15 hover:border-white/30"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <svg
          className={`h-4 w-4 shrink-0 ml-2 text-white/60 transition-transform duration-200 ${
            open ? "rotate-180 text-[#CCFF00]" : ""
          }`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 8 4 4 4-4" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-white/15 bg-[#12151a]/95 backdrop-blur-xl p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm transition cursor-pointer ${
                  isSelected
                    ? "bg-[#CCFF00]/15 text-[#CCFF00] font-medium"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#CCFF00]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MoviesContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("level") || "all";
  const initialLevel = LEVEL_FILTERS.some((f) => f.key === initialParam)
    ? initialParam
    : "all";
  const initialGenre = searchParams.get("genre") || "all";

  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState(initialLevel);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [filterOpen, setFilterOpen] = useState(false);
  const [tmdbGenres, setTmdbGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedRating, setSelectedRating] = useState("all");

  const inputRef = useRef(null);
  const loadMoreRef = useRef(null);
  const filterWrapRef = useRef(null);
  const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    const paramLevel = searchParams.get("level") || "all";
    const valid = LEVEL_FILTERS.some((f) => f.key === paramLevel)
      ? paramLevel
      : "all";
    setLevelFilter((prev) => (prev === valid ? prev : valid));
  }, [searchParams]);

  useEffect(() => {
    const paramGenre = searchParams.get("genre") || "all";
    setSelectedGenre((prev) => (prev === paramGenre ? prev : paramGenre));
  }, [searchParams]);

  useEffect(() => {
    if (!API) return;
    let active = true;
    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.genres)) {
          setTmdbGenres(data.genres);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [API]);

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

  const handleLevelChange = (key) => {
    if (key === levelFilter) return;
    setLevelFilter(key);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (key === "all") {
        url.searchParams.delete("level");
      } else {
        url.searchParams.set("level", key);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  };

  const handleGenreChange = (value) => {
    setSelectedGenre(value);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (value === "all") {
        url.searchParams.delete("genre");
      } else {
        url.searchParams.set("genre", value);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  };

  const fetchBatch = useCallback(
    async (pageIndex, isReset, activeLevel) => {
      const from = pageIndex * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from("movies")
        .select("tmdb_id, sort_order, level", { count: "exact" })
        .order("sort_order", { ascending: true, nullsFirst: false })
        .order("tmdb_id", { ascending: true });

      const levelObj = LEVEL_FILTERS.find((f) => f.key === activeLevel);
      if (levelObj?.levels) {
        query = query.in("level", levelObj.levels);
      }

      const {
        data: dbMovies,
        error: dbError,
        count,
      } = await query.range(from, to);
      if (dbError) throw dbError;

      const moviesData = await Promise.all(
        (dbMovies || []).map(async (m) => {
          const res = await fetch(
            `https://api.themoviedb.org/3/movie/${m.tmdb_id}?api_key=${API}`,
          );
          if (!res.ok) return null;
          const data = await res.json();
          return { ...data, sort_order: m.sort_order, level: m.level };
        }),
      );

      const validMovies = moviesData.filter(Boolean);

      setMovies((prev) => (isReset ? validMovies : [...prev, ...validMovies]));
      setHasMore(to + 1 < (count || 0));
      setPage(pageIndex);
    },
    [API],
  );

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      setLoading(true);
      setError("");
      setHasMore(false);
      setPage(0);

      try {
        await fetchBatch(0, true, levelFilter);
      } catch (err) {
        console.error(err);
        if (active) setError("Could not load catalog. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInitial();

    return () => {
      active = false;
    };
  }, [fetchBatch, reloadKey, levelFilter]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || loading || loadingMore || !hasMore || search.trim()) return;

    const observer = new IntersectionObserver(
      async (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        setLoadingMore(true);
        const nextPage = page + 1;

        try {
          await fetchBatch(nextPage, false, levelFilter);
        } catch (err) {
          console.error(err);
          setError("Could not load more movies. Please try again.");
        } finally {
          setLoadingMore(false);
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loading, loadingMore, hasMore, page, search, fetchBatch, levelFilter]);

  const genreOptions = useMemo(() => {
    const ids = new Set();
    for (const movie of movies) {
      if (Array.isArray(movie.genres)) {
        for (const g of movie.genres) ids.add(g.id);
      } else if (Array.isArray(movie.genre_ids)) {
        for (const id of movie.genre_ids) ids.add(id);
      }
    }
    const list = tmdbGenres
      .filter((g) => ids.has(g.id))
      .map((g) => ({ value: String(g.id), label: g.name }));
    return [{ value: "all", label: "All Genres" }, ...list];
  }, [movies, tmdbGenres]);

  const yearOptions = useMemo(() => {
    const years = new Set();
    for (const movie of movies) {
      if (movie.release_date) {
        const y = new Date(movie.release_date).getFullYear();
        if (!Number.isNaN(y)) years.add(String(y));
      }
    }
    const list = Array.from(years)
      .sort((a, b) => Number(b) - Number(a))
      .map((y) => ({ value: y, label: y }));
    return [{ value: "all", label: "All Years" }, ...list];
  }, [movies]);

  const ratingOptions = useMemo(() => {
    const maxVote = movies.reduce(
      (max, m) => Math.max(max, Number(m.vote_average || 0)),
      0,
    );
    return RATING_THRESHOLDS.filter((r) => r.min === 0 || maxVote >= r.min).map(
      (r) => ({ value: r.key, label: r.label }),
    );
  }, [movies]);

  useEffect(() => {
    if (loading || !movies.length) return;
    if (
      selectedGenre !== "all" &&
      genreOptions.length > 1 &&
      !genreOptions.some((o) => o.value === String(selectedGenre))
    ) {
      handleGenreChange("all");
    }
  }, [loading, movies.length, genreOptions, selectedGenre]);

  useEffect(() => {
    if (loading || !movies.length) return;
    if (
      selectedYear !== "all" &&
      yearOptions.length > 1 &&
      !yearOptions.some((o) => o.value === String(selectedYear))
    ) {
      setSelectedYear("all");
    }
  }, [loading, movies.length, yearOptions, selectedYear]);

  useEffect(() => {
    if (loading || !movies.length) return;
    if (
      selectedRating !== "all" &&
      !ratingOptions.some((o) => o.value === selectedRating)
    ) {
      setSelectedRating("all");
    }
  }, [loading, movies.length, ratingOptions, selectedRating]);

  const activeExtraFilterCount =
    (selectedGenre !== "all" ? 1 : 0) +
    (selectedYear !== "all" ? 1 : 0) +
    (selectedRating !== "all" ? 1 : 0);

  const displayedMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minRating =
      RATING_THRESHOLDS.find((r) => r.key === selectedRating)?.min ?? 0;

    return movies.filter((movie) => {
      if (q && !(movie.title || "").toLowerCase().includes(q)) {
        return false;
      }

      if (selectedGenre !== "all") {
        const genreId = Number(selectedGenre);
        const movieGenreIds = Array.isArray(movie.genres)
          ? movie.genres.map((g) => g.id)
          : movie.genre_ids || [];
        if (!movieGenreIds.includes(genreId)) return false;
      }

      if (selectedYear !== "all") {
        const year = movie.release_date
          ? String(new Date(movie.release_date).getFullYear())
          : "";
        if (year !== selectedYear) return false;
      }

      if (minRating > 0 && Number(movie.vote_average || 0) < minRating) {
        return false;
      }

      return true;
    });
  }, [search, movies, selectedGenre, selectedYear, selectedRating]);

  const handleClearSearch = () => {
    setSearch("");
    inputRef.current?.focus();
  };

  const resetExtraFilters = () => {
    handleGenreChange("all");
    setSelectedYear("all");
    setSelectedRating("all");
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-16 lg:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5 pb-4 sm:pb-5 border-b border-white/10">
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
            <div className="group/search relative flex items-center gap-2.5 h-10 sm:h-11 px-4 sm:px-5 flex-1 sm:w-72 rounded-full bg-[#14171c]/75 backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-200 hover:border-white/30 focus-within:border-[#CCFF00]/70 focus-within:ring-1 focus-within:ring-[#CCFF00]/40">
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 shrink-0 text-white/55 transition-colors duration-200 group-focus-within/search:text-[#CCFF00]"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>

              <input
                ref={inputRef}
                type="text"
                placeholder="Search titles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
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
                  className="shrink-0 inline-flex items-center justify-center w-6 h-6 -mr-1.5 rounded-full text-xs text-white/60 transition-all duration-200 hover:bg-white/10 hover:text-[#CCFF00] active:scale-95 cursor-pointer"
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
                  ? "bg-[#CCFF00]/15 text-[#CCFF00] border-[#CCFF00]/60 ring-1 ring-[#CCFF00]/30"
                  : "bg-[#14171c]/70 backdrop-blur-md text-white/80 border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-white/30 hover:text-white"
              }`}
            >
              {activeExtraFilterCount > 0 ? (
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#CCFF00] text-[#0c0e11] text-[10px] font-bold leading-none">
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
              <div className="absolute right-0 top-full mt-2 z-30 w-72 sm:w-80 rounded-2xl border border-white/15 bg-[#12151a]/95 backdrop-blur-xl p-4 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-3.5">
                <GlassSelect
                  id="tmdb-genre"
                  label="Genre"
                  value={selectedGenre}
                  options={genreOptions}
                  onChange={handleGenreChange}
                />

                <GlassSelect
                  id="tmdb-year"
                  label="Year"
                  value={selectedYear}
                  options={yearOptions}
                  onChange={setSelectedYear}
                />

                <GlassSelect
                  id="tmdb-rating"
                  label="Rating"
                  value={selectedRating}
                  options={ratingOptions}
                  onChange={setSelectedRating}
                />

                <div className="flex items-center justify-between pt-2.5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={resetExtraFilters}
                    className="text-xs font-medium text-white/65 hover:text-[#CCFF00] transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterOpen(false)}
                    className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider bg-[var(--lime)] text-[#0c0e11] shadow-[0_0_16px_rgba(204,255,0,0.2)] transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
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
                onClick={() => handleLevelChange(item.key)}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-wider border transition-all duration-200 cursor-pointer ${
                  active
                    ? "bg-[var(--lime)] text-[#0c0e11] border-[var(--lime)] shadow-[0_0_16px_rgba(204,255,0,0.22)]"
                    : "bg-[#14171c]/70 backdrop-blur-md text-white/75 border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-white/30 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          className={
            displayedMovies.length === 0 && !loading ? "" : "min-h-[45vh]"
          }
        >
          {error ? (
            <div className="mt-6 rounded-2xl border border-red-500/30 bg-[#14171c]/65 backdrop-blur-xl py-10 sm:py-12 px-5 sm:px-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <p className="text-red-300 text-sm sm:text-base font-medium">
                {error}
              </p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="mt-4 inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] cursor-pointer"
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
                  : displayedMovies.map((movie) => (
                      <Card key={movie.tmdb_id || movie.id} movie={movie} />
                    ))}
                {loadingMore &&
                  Array.from({ length: 5 }).map((_, i) => (
                    <CardSkeleton key={`more-${i}`} />
                  ))}
              </div>

              {!loading && hasMore && !search.trim() && (
                <div ref={loadMoreRef} className="h-6" />
              )}

              {!loading && displayedMovies.length === 0 && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#14171c]/65 backdrop-blur-xl py-7 sm:py-9 px-5 sm:px-6 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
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
                      className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
                    >
                      <span aria-hidden="true">+</span>
                      <span>Request a Movie</span>
                    </Link>

                    {(search ||
                      levelFilter !== "all" ||
                      activeExtraFilterCount > 0) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearch("");
                          handleLevelChange("all");
                          resetExtraFilters();
                        }}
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

        {(loading || displayedMovies.length > 0) && (
          <div className="flex justify-center mt-12 sm:mt-14 lg:mt-16">
            <Link
              href="/requests"
              prefetch
              className="group w-full max-w-[260px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2 rounded-full px-7 py-2.5 text-xs sm:text-sm font-medium uppercase tracking-wider text-white/90 bg-[#14171c]/70 backdrop-blur-md border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[#0c0e11] hover:border-[var(--lime)] hover:shadow-[0_0_22px_rgba(204,255,0,0.3)] active:scale-[0.98]"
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
