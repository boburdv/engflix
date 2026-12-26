"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Card from "../components/Card";
import CardSkeleton from "../components/CardSkeleton";
import Hero from "../components/Hero";
import Link from "next/link";

const PREFERRED_GENRE_TITLES = {
  12: "paddington",
  35: "johnny english",
  10751: "home alone",
};

const TRENDING_IDS = [866398, 463272, 420818, 1402, 772, 315162];

const getMovieKey = (movie) => String(movie.tmdb_id ?? movie.id);

function GenreRow({ movies, loading }) {
  const genres = useMemo(() => {
    const map = new Map();

    for (const movie of movies) {
      const list = Array.isArray(movie.genres) ? movie.genres : [];
      const backdrop = movie.backdrop_path || movie.poster_path || null;
      const title = (movie.title || "").toLowerCase();

      for (const g of list) {
        if (!g?.id || !g?.name) continue;
        if (!map.has(g.id)) {
          map.set(g.id, {
            id: g.id,
            name: g.name,
            count: 0,
            candidates: [],
            preferredBackdrop: null,
            backdrop: null,
          });
        }
        const entry = map.get(g.id);
        entry.count += 1;
        if (backdrop) {
          entry.candidates.push(backdrop);
          const preferred = PREFERRED_GENRE_TITLES[g.id];
          if (preferred && title.includes(preferred)) {
            entry.preferredBackdrop = backdrop;
          }
        }
      }
    }

    const topGenres = Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const usedBackdrops = new Set();

    for (const g of topGenres) {
      if (g.preferredBackdrop) {
        g.backdrop = g.preferredBackdrop;
        usedBackdrops.add(g.backdrop);
      }
    }

    const assignOrder = [...topGenres]
      .filter((g) => !g.backdrop)
      .sort((a, b) => a.candidates.length - b.candidates.length);

    for (const g of assignOrder) {
      const unique = g.candidates.find((img) => !usedBackdrops.has(img));
      if (unique) {
        g.backdrop = unique;
        usedBackdrops.add(unique);
      } else {
        g.backdrop = g.candidates[0] || null;
      }
    }

    return topGenres;
  }, [movies]);

  if (!loading && genres.length === 0) return null;

  return (
    <div className="mt-12 sm:mt-14 lg:mt-16">
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6 border-b border-white/10 pb-3.5 sm:pb-4">
        <div className="min-w-0">
          <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
            Pick Your Vibe
          </p>
          <h2 className="text-xl sm:text-3xl font-semibold tracking-tight mt-1 sm:mt-2">
            Browse by Genre
          </h2>
        </div>

        <Link
          href="/movies"
          prefetch
          className="inline-flex shrink-0 items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-white/75 hover:text-[var(--lime)] transition-colors py-1"
        >
          All Genres <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-28 sm:h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse"
              />
            ))
          : genres.map((g) => (
              <Link
                key={g.id}
                href={`/movies?genre=${g.id}`}
                prefetch
                className="group relative h-28 sm:h-32 overflow-hidden rounded-2xl bg-[#14171c] border border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#CCFF00]/65 hover:shadow-[0_12px_32px_rgba(0,0,0,0.55),0_0_24px_rgba(204,255,0,0.14)] active:scale-[0.98]"
              >
                {g.backdrop && (
                  <img
                    src={`https://image.tmdb.org/t/p/w780${g.backdrop}`}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-50 transition-all duration-500 group-hover:scale-105 group-hover:opacity-65"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e11]/95 via-[#0c0e11]/45 to-[#0c0e11]/15" />

                <div className="relative flex h-full flex-col justify-between p-3.5 sm:p-4">
                  <div className="flex justify-end">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0c0e11]/60 backdrop-blur-md border border-white/15 text-xs text-white/75 transition-all duration-200 group-hover:bg-[var(--lime)] group-hover:text-[#0c0e11] group-hover:border-[var(--lime)] group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm sm:text-base font-semibold tracking-tight text-white drop-shadow-sm transition-colors group-hover:text-[#CCFF00]">
                      {g.name}
                    </p>
                    <p className="text-[11px] text-white/60 tabular-nums">
                      {g.count} {g.count === 1 ? "title" : "titles"}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
}

function MovieRow({
  subtitle,
  title,
  movies,
  loading,
  skeletonCount = 5,
  href = "/movies",
}) {
  const rowRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [movies, loading, updateScrollButtons]);

  if (!loading && movies.length === 0) return null;

  const slide = (direction) => {
    if (!rowRef.current) return;
    const distance = rowRef.current.clientWidth * 0.8;
    rowRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <div className="mt-10 sm:mt-12 lg:mt-14 first:mt-8 sm:first:mt-10 lg:first:mt-12">
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6 lg:mb-6 border-b border-white/10 pb-3.5 sm:pb-4 lg:pb-5">
        <div className="min-w-0">
          <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
            {subtitle}
          </p>
          <h2 className="text-xl sm:text-3xl font-semibold tracking-tight mt-1 sm:mt-2">
            {title}
          </h2>
        </div>

        <Link
          href={href}
          prefetch
          className="inline-flex shrink-0 items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-white/75 hover:text-[var(--lime)] transition-colors py-1"
        >
          Browse All <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="relative">
        {!loading && canScrollLeft && (
          <button
            type="button"
            onClick={() => slide("left")}
            aria-label="Scroll left"
            className="hidden sm:flex absolute left-2 top-[40%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#14171c]/75 backdrop-blur-md border border-white/20 text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[#0c0e11] hover:border-[var(--lime)] hover:shadow-[0_0_22px_rgba(204,255,0,0.3)] active:scale-95 items-center justify-center cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        )}

        <div
          ref={rowRef}
          onScroll={updateScrollButtons}
          className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-5 lg:gap-6 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {loading
            ? Array.from({ length: skeletonCount }).map((_, i) => (
                <div
                  key={i}
                  className="shrink-0 snap-start w-[46%] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/5)]"
                >
                  <CardSkeleton />
                </div>
              ))
            : movies.map((movie) => (
                <div
                  key={getMovieKey(movie)}
                  className="shrink-0 snap-start w-[46%] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/5)]"
                >
                  <Card movie={movie} />
                </div>
              ))}
        </div>

        {!loading && canScrollRight && (
          <button
            type="button"
            onClick={() => slide("right")}
            aria-label="Scroll right"
            className="hidden sm:flex absolute right-2 top-[40%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#14171c]/75 backdrop-blur-md border border-white/20 text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[#0c0e11] hover:border-[var(--lime)] hover:shadow-[0_0_22px_rgba(204,255,0,0.3)] active:scale-95 items-center justify-center cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/movies")
      .then((res) => res.json())
      .then((data) => {
        setMovies(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setMovies([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const trending = useMemo(() => {
    if (TRENDING_IDS.length === 0) return movies.slice(0, 10);

    const byId = new Map(movies.map((m) => [getMovieKey(m), m]));
    return TRENDING_IDS.map((id) => byId.get(String(id))).filter(Boolean);
  }, [movies]);

  const beginner = movies.filter((m) =>
    ["A1", "A2"].includes(m.level?.toUpperCase()),
  );
  const intermediate = movies.filter((m) =>
    ["B1", "B2"].includes(m.level?.toUpperCase()),
  );
  const advanced = movies.filter((m) =>
    ["C1", "C2"].includes(m.level?.toUpperCase()),
  );

  return (
    <div className="bg-[var(--background)] min-h-screen">
      <Hero />

      <section className="text-white max-w-7xl mx-auto px-4 sm:px-6 pb-14 lg:pb-16">
        <MovieRow
          subtitle="Curated Picks"
          title="Trending Now"
          movies={trending}
          loading={loading}
          skeletonCount={10}
          href="/movies"
        />

        <MovieRow
          subtitle="Start Easy"
          title="Beginner (A1–A2)"
          movies={beginner}
          loading={loading}
          href="/movies?level=beginner"
        />

        <MovieRow
          subtitle="Level Up"
          title="Intermediate (B1–B2)"
          movies={intermediate}
          loading={loading}
          href="/movies?level=intermediate"
        />

        <MovieRow
          subtitle="Challenge Yourself"
          title="Advanced (C1–C2)"
          movies={advanced}
          loading={loading}
          href="/movies?level=advanced"
        />

        <GenreRow movies={movies} loading={loading} />

        <div className="flex justify-center mt-10 sm:mt-12 lg:mt-14">
          <Link
            href="/movies"
            prefetch
            className="group inline-flex items-center justify-center gap-2 rounded-full px-6 sm:px-7 py-2.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_22px_rgba(204,255,0,0.28)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(204,255,0,0.42)] active:scale-[0.98]"
          >
            <span>Explore Catalog</span>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
