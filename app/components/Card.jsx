"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import LevelBadge from "@/app/components/LevelBadge";
import { createSlug } from "@/lib/trailers";

export default function Card({ movie, eager = false }) {
  const [imgLoaded, setImgLoaded] = useState(false);

  const movieId = movie.tmdb_id || movie.id;
  const slug = createSlug(movie.title);
  const href = slug ? `/watch/${movieId}-${slug}` : `/watch/${movieId}`;
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null;
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "-";
  const runtime = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : "-";
  const rating = (movie.vote_average || 0).toFixed(1);

  const imgRef = useCallback((node) => {
    if (node && node.complete && node.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, []);

  return (
    <Link
      href={href}
      prefetch
      className="block min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/60 rounded-xl"
    >
      <article className="cursor-pointer flex flex-col min-w-0">
        <div className="overflow-hidden relative rounded-xl bg-[var(--surface)] aspect-[2/3] border border-[var(--border-subtle)] transition-colors duration-200 group-hover:border-[var(--lime-border)]">
          {posterUrl ? (
            <img
              ref={imgRef}
              src={posterUrl}
              alt={movie.title}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              decoding="async"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgLoaded(true)}
              className={`w-full h-full object-cover transform-gpu [backface-visibility:hidden] transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/30 text-xs uppercase tracking-wider px-2 text-center">
              No Poster
            </div>
          )}
        </div>

        <div className="mt-2.5 sm:mt-3.5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-baseline justify-between gap-2 min-w-0">
            <h3 className="line-clamp-1 min-w-0 text-white text-[13px] sm:text-[15px] font-medium transition-colors duration-200 group-hover:text-[var(--lime)]">
              {movie.title}
            </h3>
            <span className="text-white/55 text-[11px] sm:text-xs font-medium shrink-0 tabular-nums">
              {year}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-white/75">
            <LevelBadge level={movie.level} />

            <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs shrink-0 tabular-nums">
              <span className="hidden sm:inline-flex items-center gap-1 text-white/70 whitespace-nowrap">
                <img
                  src="/time-icon.svg"
                  width={12}
                  height={12}
                  className="opacity-70 shrink-0"
                  alt=""
                  aria-hidden="true"
                />
                {runtime}
              </span>

              <span className="inline-flex items-center gap-1 text-white/90 font-medium whitespace-nowrap">
                <img
                  src="/star.svg"
                  width={12}
                  height={12}
                  className="opacity-90 shrink-0"
                  alt=""
                  aria-hidden="true"
                />
                {rating}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
