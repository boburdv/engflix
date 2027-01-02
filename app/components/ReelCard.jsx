"use client";

import Link from "next/link";
import LevelBadge from "@/app/components/LevelBadge";
import { createSlug } from "@/lib/trailers";

export default function ReelCard({
  item,
  index,
  isActive,
  isBroken,
  playerReady,
  muted,
  paused,
  hostRef,
  sectionRef,
  onTogglePause,
  onToggleMute,
}) {
  const bgImage = item.backdrop || item.poster;
  const showVideo = isActive && !isBroken && playerReady;
  const slug = createSlug(item.title);
  const watchHref = slug
    ? `/watch/${item.tmdb_id}-${slug}`
    : `/watch/${item.tmdb_id}`;

  return (
    <section
      data-index={index}
      ref={sectionRef}
      className="relative h-[100dvh] w-full snap-start snap-always flex items-center justify-center bg-[var(--background)] sm:bg-transparent overflow-hidden"
    >
      <div className="relative w-full h-full max-w-[420px] max-h-[min(86dvh,760px)] sm:rounded-2xl sm:border sm:border-white/15 overflow-hidden bg-[var(--background)] shadow-[0_24px_80px_rgba(0,0,0,0.75)] flex items-center justify-center">
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          {bgImage && (
            <img
              src={bgImage}
              alt={showVideo ? "" : item.title}
              aria-hidden={showVideo}
              className={`w-full h-full object-cover transition-opacity duration-200 ${
                showVideo ? "opacity-0" : "opacity-80"
              }`}
            />
          )}

          {isActive && !isBroken && (
            <div
              ref={hostRef}
              className={`absolute inset-0 w-full h-full scale-[1.35] pointer-events-none transition-opacity duration-200 ${
                showVideo ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 z-10 bg-gradient-to-b from-black/90 via-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 z-10 bg-gradient-to-t from-black via-black/60 to-transparent" />

        <button
          type="button"
          onClick={onTogglePause}
          aria-label={paused ? "Play" : "Pause"}
          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer"
        >
          {isActive && !isBroken && !paused && !playerReady && (
            <span
              aria-label="Loading trailer"
              className="w-12 h-12 rounded-full border-[3px] border-white/25 border-t-white animate-spin"
            />
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMute();
          }}
          aria-label={muted ? "Unmute" : "Mute"}
          className={`absolute right-4 bottom-6 z-20 w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center active:scale-95 transition-all cursor-pointer ${
            !muted
              ? "bg-[#07080b]/85 border-[var(--lime)]/65 text-[var(--lime)] shadow-[0_0_16px_rgba(204,255,0,0.2)]"
              : "bg-[#07080b]/75 border-white/20 text-white/80 hover:border-white/40"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 fill-current"
            aria-hidden="true"
          >
            <path d="M11.3 4.4a1 1 0 0 1 1.7.7v13.8a1 1 0 0 1-1.7.7L6.7 15H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h2.7l4.6-4.6Z" />
            {muted ? (
              <path
                d="m16.2 9.2 5.6 5.6m0-5.6-5.6 5.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M16.2 8.6a5.2 5.2 0 0 1 0 6.8m2.9-9.5a9.2 9.2 0 0 1 0 12.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            )}
          </svg>
        </button>

        <div className="absolute left-5 right-20 bottom-6 z-20 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider">
            <LevelBadge level={item.level} />
            <span className="px-2 py-0.5 rounded bg-[var(--lime)]/10 border border-[var(--lime)]/40 text-[var(--lime)] text-[10.5px] font-semibold leading-none shrink-0">
              Trailer
            </span>
            {item.year && (
              <span className="text-white/75 font-medium tabular-nums">
                {item.year}
              </span>
            )}
            {item.rating && (
              <span className="flex items-center gap-1 text-white font-medium tabular-nums">
                <img src="/star.svg" width={12} alt="Rating" />
                {item.rating}
              </span>
            )}
          </div>

          <h2 className="text-white text-xl font-bold tracking-tight leading-tight line-clamp-1">
            {item.title}
          </h2>

          {item.overview && (
            <p className="text-white/70 text-xs leading-relaxed line-clamp-2">
              {item.overview}
            </p>
          )}

          <div className="pt-1 flex items-center gap-2.5">
            <Link
              href={watchHref}
              prefetch
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--lime)] border border-[var(--lime)] text-[#0c0e11] shadow-[0_0_20px_rgba(204,255,0,0.26)] hover:brightness-105 hover:scale-[1.02] text-[11px] uppercase tracking-wider font-semibold active:scale-95 transition-all"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 fill-current"
                aria-hidden="true"
              >
                <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
              </svg>
              Watch Movie
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
