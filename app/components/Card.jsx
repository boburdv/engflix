"use client";
import Link from "next/link";
import { useState } from "react";

export default function Card({ movie }) {
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <Link
      href={`/watch/${movie.tmdb_id || movie.id}`}
      prefetch
      className="block group"
    >
      <article className="cursor-pointer flex flex-col">
        {/* Poster */}
        <div className="overflow-hidden relative rounded-xl bg-[#14171c] aspect-[2/3] shadow-lg shadow-black/50 border border-white/10 transition-all duration-200 group-hover:border-[var(--lime)]/45 group-hover:shadow-[0_12px_28px_rgba(0,0,0,0.65)]">
          {!imgLoaded && (
            <div className="bg-white/5 w-full h-full animate-pulse" />
          )}
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            decoding="async"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgLoaded(true)}
            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              imgLoaded ? "opacity-100" : "opacity-0 absolute inset-0"
            }`}
          />
        </div>

        {/* Info */}
        <div className="mt-3 sm:mt-3.5 flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="line-clamp-1 text-white text-sm sm:text-[15px] font-medium transition-colors duration-200 group-hover:text-[var(--lime)]">
              {movie.title}
            </h3>
            <span className="text-[var(--lime)] text-xs font-medium shrink-0">
              {movie.release_date
                ? new Date(movie.release_date).getFullYear()
                : "-"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-1.5 sm:gap-2 text-white/70">
            <span className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-white text-[10px] font-medium tracking-wide shrink-0">
              HD
            </span>

            <div className="text-[11px] sm:text-xs flex items-center gap-2 sm:gap-3 shrink-0">
              <p className="flex items-center gap-1 text-white/70 whitespace-nowrap">
                <img
                  src="/time-icon.svg"
                  width={13}
                  className="opacity-70"
                  alt="Time"
                />
                {movie.runtime
                  ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
                  : "-"}
              </p>

              <p className="flex items-center gap-1 text-white/90 font-medium whitespace-nowrap">
                <img
                  src="/star.svg"
                  width={12}
                  className="opacity-90"
                  alt="Rating"
                />
                {(movie.vote_average || 0).toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
