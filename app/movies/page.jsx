"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Card from "../components/Card";
import CardSkeleton from "../components/CardSkeleton";
import { supabase } from "@/lib/supabase";

const PAGE_SIZE = 15;

export default function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const inputRef = useRef(null);
  const loadMoreRef = useRef(null);
  const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  const fetchBatch = async (pageIndex, isReset = false) => {
    const from = pageIndex * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const {
      data: dbMovies,
      error: dbError,
      count,
    } = await supabase
      .from("movies")
      .select("tmdb_id, sort_order, level", { count: "exact" })
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("id", { ascending: true })
      .range(from, to);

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
  };

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      setLoading(true);
      setError("");
      setPage(0);

      try {
        await fetchBatch(0, true);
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
  }, [API, reloadKey]);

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
          await fetchBatch(nextPage, false);
          setPage(nextPage);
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
  }, [loading, loadingMore, hasMore, page, search, API]);

  const filteredMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter((movie) =>
      (movie.title || "").toLowerCase().includes(q),
    );
  }, [search, movies]);

  const handleClearSearch = () => {
    setSearch("");
    inputRef.current?.focus();
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-14 lg:pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5 mb-6 sm:mb-8 pb-4 sm:pb-5 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
              Full Library
            </p>
            <h1 className="text-xl sm:text-3xl font-semibold tracking-tight mt-1.5 sm:mt-2">
              Catalog
            </h1>
          </div>

          <div className="group/search relative flex items-center gap-2.5 h-11 px-4 sm:px-5 w-full sm:w-80 rounded-full bg-[#14171c]/80 backdrop-blur-md border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-white/25 focus-within:border-[var(--lime)]/75 focus-within:ring-1 focus-within:ring-[var(--lime)]/30 focus-within:shadow-[0_0_24px_rgba(204,255,0,0.16)] shrink-0">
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
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && search) handleClearSearch();
              }}
              aria-label="Search movies"
              className="w-full min-w-0 h-full bg-transparent text-white placeholder:text-white/40 focus:outline-none text-sm"
            />

            {search && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="shrink-0 inline-flex items-center justify-center w-6 h-6 -mr-1.5 rounded-full text-xs text-white/60 transition-all duration-200 hover:bg-white/10 hover:text-[var(--lime)] active:scale-95 cursor-pointer"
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
        </div>

        {error ? (
          <div className="mt-8 sm:mt-10 rounded-2xl bg-[#14171c]/65 backdrop-blur-md border border-red-500/25 py-10 sm:py-12 px-5 sm:px-6 text-center">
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
                : filteredMovies.map((movie) => (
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

            {!loading && filteredMovies.length === 0 && (
              <div className="mt-8 sm:mt-10 rounded-2xl bg-[#14171c]/60 backdrop-blur-md border border-white/10 py-10 sm:py-12 px-5 sm:px-6 text-center">
                <p className="text-white/85 text-sm sm:text-base font-medium">
                  No matching titles found
                </p>
                <p className="text-white/50 text-xs sm:text-sm mt-1">
                  {search.trim()
                    ? `No results for "${search.trim()}". Try another keyword.`
                    : "The catalog is currently empty."}
                </p>
                {search && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="mt-4 inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] transition-all duration-200 hover:brightness-105 active:scale-[0.98] cursor-pointer"
                  >
                    Reset Search
                  </button>
                )}
              </div>
            )}
          </>
        )}

        <div className="flex justify-center mt-9 sm:mt-10 lg:mt-12">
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
      </div>
    </main>
  );
}
