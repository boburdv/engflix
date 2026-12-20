"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const MOVIES = [
  { id: 1087192, video: "/hero-video/your-dragon.mp4" },
  { id: 516729, video: "/hero-video/paddington-in-peru.mp4" },
  { id: 1011985, video: "/hero-video/kung-fu-panda-4.mp4" },
];

export default function Hero() {
  const [movies, setMovies] = useState([]);
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);
  const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    let active = true;
    Promise.all(
      MOVIES.map(({ id }) =>
        fetch(
          `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`,
        ).then((res) => res.json()),
      ),
    ).then((data) => {
      if (active) setMovies(data);
    });
    return () => {
      active = false;
    };
  }, [API_KEY]);

  useEffect(() => {
    if (!movies.length) return;
    const interval = setInterval(
      () => setCurrent((c) => (c + 1) % movies.length),
      43000,
    );
    return () => clearInterval(interval);
  }, [movies]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [current, muted]);

  if (!movies.length) {
    return (
      <section className="h-[520px] sm:h-[600px] lg:h-[650px] w-full bg-[var(--background)] animate-pulse" />
    );
  }

  const movie = movies[current];
  const videoSrc = MOVIES[current].video;

  const words = (movie.title || "").split(" ");
  const firstTwo = words.slice(0, 2).join(" ");
  const rest = words.slice(2).join(" ");

  const runtimeLabel = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : "-";

  return (
    <section className="relative w-full overflow-hidden h-[520px] sm:h-[600px] lg:h-[650px] bg-[var(--background)]">
      {/* Background Video */}
      <video
        key={videoSrc}
        ref={videoRef}
        src={videoSrc}
        autoPlay
        loop
        muted={muted}
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full brightness-[0.65] object-cover object-center origin-center scale-[1.55] sm:scale-125 lg:scale-110"
      />

      {/* Mobile/Tablet vignette (desktopga tegmaydi) */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] lg:hidden"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 68% 50%, transparent 35%, rgba(12,14,17,0.72) 78%, var(--background) 100%)",
        }}
      />

      {/* Gradient overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--background)] via-[var(--background)]/55 to-transparent z-[1]" />
      <div className="pointer-events-none absolute bottom-0 left-0 w-full h-[38%] bg-gradient-to-t from-[var(--background)] via-[var(--background)]/60 to-transparent z-[1]" />

      {/* Content */}
      <div className="relative z-10 h-full flex items-end sm:items-center pb-14 sm:pb-0">
        <div key={current} className="max-w-7xl mx-auto w-full px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight animate-slide-up d200 leading-tight">
            <span className="text-white">{firstTwo}</span>{" "}
            <span className="text-[var(--lime)]">{rest}</span>
          </h1>

          {/* Meta */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-white/80 animate-slide-up d350 text-xs sm:text-sm">
            <span className="px-2 py-0.5 rounded bg-white/10 border border-white/15 text-white text-[11px] font-medium">
              HD
            </span>

            <span className="sm:hidden truncate max-w-[70vw]">
              {movie.genres
                ?.slice(0, 2)
                .map((g) => g.name)
                .join(", ")}
            </span>
            <span className="hidden sm:inline">
              {movie.genres
                ?.slice(0, 3)
                .map((g) => g.name)
                .join(", ")}
            </span>

            <span className="inline-flex items-center gap-1.5 text-white/85">
              <img
                src="/calender.svg"
                alt="Release year"
                className="w-3.5 h-3.5 opacity-75"
              />
              {movie.release_date?.slice(0, 4) || "-"}
            </span>

            <span className="inline-flex items-center gap-1.5 text-white/85">
              <img
                src="/time-icon.svg"
                alt="Duration"
                className="w-3.5 h-3.5 opacity-75"
              />
              {runtimeLabel}
            </span>

            <span className="inline-flex items-center gap-1.5 text-white font-medium">
              <img
                src="/star.svg"
                alt="Rating"
                className="w-3.5 h-3.5 opacity-95"
              />
              {(movie.vote_average || 0).toFixed(1)}
            </span>
          </div>

          <p className="mt-4 sm:mt-5 text-sm sm:text-base text-white/75 leading-relaxed max-w-xl line-clamp-3 animate-slide-up d350">
            {movie.overview}
          </p>

          {/* Actions */}
          <div className="mt-6 sm:mt-8 flex items-center justify-between w-full max-w-7xl animate-slide-up d500">
            <Link
              href={`/watch/${movie.id}`}
              prefetch
              className="group inline-flex items-center gap-2.5 rounded-full px-6 py-2.5 text-sm sm:text-base font-medium text-white bg-[#14171c]/80 backdrop-blur-md border border-[var(--lime)]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-black hover:border-[var(--lime)] hover:shadow-[0_0_24px_rgba(204,255,0,0.35)]"
            >
              <img
                src="/play-icon.svg"
                alt="Play"
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-all duration-200 group-hover:invert"
              />
              PLAY NOW
            </Link>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#14171c]/65 backdrop-blur-md border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-[var(--lime)]/50 hover:bg-white/10"
              aria-label={muted ? "Unmute video" : "Mute video"}
            >
              <img
                src={muted ? "/mute.png" : "/volume.png"}
                alt={muted ? "mute" : "volume"}
                className="w-4 h-4 opacity-90"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
