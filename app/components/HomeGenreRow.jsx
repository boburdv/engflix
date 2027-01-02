"use client";

import { useMemo } from "react";
import Link from "next/link";

const GENRE_GLOWS = {
  28: "rgba(245, 158, 11, 0.24)", // Action
  12: "rgba(52, 211, 153, 0.24)", // Adventure
  16: "rgba(56, 189, 248, 0.24)", // Animation
  35: "rgba(204, 255, 0, 0.22)", // Comedy
  18: "rgba(251, 113, 133, 0.22)", // Drama
  14: "rgba(167, 139, 250, 0.24)", // Fantasy
  878: "rgba(34, 211, 238, 0.24)", // Sci-Fi
  10751: "rgba(251, 146, 60, 0.22)", // Family
};

// Filmlardan eng ommabop janrlarni va ularga mos fon rasmlarini hisoblaydi
function buildGenres(movies) {
  const map = new Map();

  for (const movie of movies) {
    const list = Array.isArray(movie.genres) ? movie.genres : [];
    const backdrop = movie.backdrop_path || movie.poster_path || null;

    for (const g of list) {
      if (!g?.id || !g?.name) continue;
      if (!map.has(g.id)) {
        map.set(g.id, {
          id: g.id,
          name: g.name,
          count: 0,
          candidates: [],
          backdrop: null,
        });
      }

      const entry = map.get(g.id);
      entry.count += 1;
      if (backdrop) entry.candidates.push(backdrop);
    }
  }

  const topGenres = Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const usedBackdrops = new Set();

  for (const g of [...topGenres].sort(
    (a, b) => a.candidates.length - b.candidates.length,
  )) {
    const unique = g.candidates.find((img) => !usedBackdrops.has(img));
    g.backdrop = unique || g.candidates[0] || null;
    if (g.backdrop) usedBackdrops.add(g.backdrop);
  }

  return topGenres;
}

export default function HomeGenreRow({ movies, loading }) {
  const genres = useMemo(() => buildGenres(movies), [movies]);

  if (!loading && genres.length === 0) return null;

  return (
    <section
      className="mt-12 sm:mt-14 lg:mt-16"
      aria-labelledby="browse-genre-heading"
    >
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6 border-b border-[var(--border-subtle)] pb-3.5 sm:pb-4">
        <div className="min-w-0">
          <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
            Pick Your Vibe
          </p>
          <h2
            id="browse-genre-heading"
            className="text-xl sm:text-3xl font-semibold tracking-tight mt-1 sm:mt-2 text-white"
          >
            Browse by Genre
          </h2>
        </div>

        <Link
          href="/movies"
          prefetch
          className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-white/75 hover:text-[var(--lime)] transition-colors py-1 focus:outline-none focus-visible:text-[var(--lime)]"
        >
          All Genres
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="h-28 sm:h-32 rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] animate-pulse"
              />
            ))
          : genres.map((g) => {
              const glowColor =
                GENRE_GLOWS[g.id] || "rgba(255, 255, 255, 0.12)";

              return (
                <Link
                  key={g.id}
                  href={`/movies?genre=${g.id}`}
                  prefetch
                  className="group relative h-28 sm:h-32 overflow-hidden rounded-2xl bg-[var(--surface)] border border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--lime-border)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.58),0_0_24px_var(--lime-shadow)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/70"
                >
                  {g.backdrop && (
                    <img
                      src={`https://image.tmdb.org/t/p/w780${g.backdrop}`}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover object-center opacity-50 saturate-90 transition-all duration-500 ease-out group-hover:scale-105 group-hover:opacity-70 group-hover:saturate-110"
                    />
                  )}

                  {/* Multi-stop editorial scrims */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(120% 95% at 88% 15%, ${glowColor}, transparent 68%)`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--background)] via-[var(--background)]/55 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--background)]/65 via-transparent to-transparent"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-end p-3.5 sm:p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm sm:text-base font-semibold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)] transition-colors duration-200 group-hover:text-[var(--lime)]">
                        {g.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/65 tabular-nums">
                        {g.count} {g.count === 1 ? "title" : "titles"}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
      </div>
    </section>
  );
}
