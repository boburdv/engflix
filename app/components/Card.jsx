"use client";
import Link from "next/link";
import { useState } from "react";
import LevelBadge from "@/app/components/LevelBadge";

function createSlug(title = "") {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

export default function Card({ movie }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const movieId = movie.tmdb_id || movie.id;
  const slug = createSlug(movie.title);
  const href = slug ? `/watch/${movieId}-${slug}` : `/watch/${movieId}`;

  return (
    <Link
      href={href}
      prefetch
      className="block min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/60 rounded-xl"
    >
      <article className="cursor-pointer flex flex-col min-w-0">
        <div className="overflow-hidden relative rounded-xl bg-[#14171c] aspect-[2/3] border border-white/10 transition-[border-color] duration-200 group-hover:border-[var(--lime)]/55">
          {!imgLoaded && (
            <div className="bg-white/5 w-full h-full animate-pulse" />
          )}

          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            loading="lazy"
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgLoaded(true)}
            className={`w-full h-full object-cover transform-gpu [backface-visibility:hidden] transition-transform duration-300 ease-out group-hover:scale-[1.035] ${
              imgLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
            }`}
          />
        </div>

        <div className="mt-2.5 sm:mt-3.5 flex flex-col gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-baseline justify-between gap-2 min-w-0">
            <h3 className="line-clamp-1 min-w-0 text-white text-[13px] sm:text-[15px] font-medium transition-colors duration-200 group-hover:text-[var(--lime)]">
              {movie.title}
            </h3>
            <span className="text-white/55 text-[11px] sm:text-xs font-medium shrink-0 tabular-nums">
              {movie.release_date
                ? new Date(movie.release_date).getFullYear()
                : "-"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-white/75">
            <LevelBadge level={movie.level} />

            <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs shrink-0 tabular-nums">
              <span className="hidden sm:inline-flex items-center gap-1 text-white/70 whitespace-nowrap">
                <img
                  src="/time-icon.svg"
                  width={12}
                  className="opacity-70 shrink-0"
                  alt="Time"
                />
                {movie.runtime
                  ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
                  : "-"}
              </span>

              <span className="inline-flex items-center gap-1 text-white/90 font-medium whitespace-nowrap">
                <img
                  src="/star.svg"
                  width={12}
                  className="opacity-90 shrink-0"
                  alt="Rating"
                />
                {(movie.vote_average || 0).toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
