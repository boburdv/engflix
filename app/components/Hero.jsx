"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

const MOVIES = [
  { id: 1087192, video: "/hero-video/your-dragon.mp4" },
  { id: 516729, video: "/hero-video/paddington-in-peru.mp4" },
  { id: 1011985, video: "/hero-video/kung-fu-panda-4.mp4" },
];

export default function Hero() {
  const [movies, setMovies] = useState([]);
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const videoRef = useRef(null);
  const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    let active = true;

    const loadHeroMovies = async () => {
      const ids = MOVIES.map((m) => m.id);
      const [tmdbData, supaRes] = await Promise.all([
        Promise.all(
          MOVIES.map(({ id }) =>
            fetch(
              `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`,
            ).then((res) => res.json()),
          ),
        ),
        supabase.from("movies").select("tmdb_id, level").in("tmdb_id", ids),
      ]);

      const levelMap = new Map(
        (supaRes?.data || []).map((row) => [Number(row.tmdb_id), row.level]),
      );

      if (active) {
        setMovies(
          tmdbData.map((m) => ({
            ...m,
            level: levelMap.get(Number(m.id)) || null,
          })),
        );
      }
    };

    loadHeroMovies();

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
    setVideoReady(false);
  }, [current]);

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
  const backdropSrc = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
    : null;

  const words = (movie.title || "").split(" ");
  const firstTwo = words.slice(0, 2).join(" ");
  const rest = words.slice(2).join(" ");

  const runtimeLabel = movie.runtime
    ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
    : "-";

  return (
    <section className="relative w-full overflow-hidden h-[520px] sm:h-[600px] lg:h-[650px] bg-[var(--background)]">
      {backdropSrc && (
        <img
          key={backdropSrc}
          src={backdropSrc}
          alt={movie.title || ""}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full brightness-[0.65] object-cover object-center transform-gpu transition-opacity duration-700 ease-out ${
            videoReady ? "opacity-0" : "opacity-100"
          }`}
        />
      )}

      <video
        key={videoSrc}
        ref={videoRef}
        src={videoSrc}
        autoPlay
        loop
        muted={muted}
        playsInline
        preload="metadata"
        onPlaying={() => setVideoReady(true)}
        onCanPlay={() => {
          if (videoRef.current && !videoRef.current.paused) {
            setVideoReady(true);
          }
        }}
        className={`absolute inset-0 w-full h-full brightness-[0.65] object-cover object-center origin-center scale-[1.55] sm:scale-125 lg:scale-110 transform-gpu transition-opacity duration-700 ease-out ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        className="pointer-events-none absolute inset-0 z-[1] lg:hidden"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 68% 50%, transparent 35%, rgba(12,14,17,0.72) 78%, var(--background) 100%)",
        }}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--background)] via-[var(--background)]/55 to-transparent z-[1]" />
      <div className="pointer-events-none absolute bottom-0 left-0 w-full h-[38%] bg-gradient-to-t from-[var(--background)] via-[var(--background)]/60 to-transparent z-[1]" />

      <div className="relative z-10 h-full flex items-end sm:items-center pb-14 sm:pb-0">
        <div key={current} className="max-w-7xl mx-auto w-full px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight animate-slide-up d200 leading-tight">
            <span className="text-white">{firstTwo}</span>{" "}
            <span className="text-[var(--lime)]">{rest}</span>
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-white/80 animate-slide-up d350 text-xs sm:text-sm">
            {movie.level && (
              <span className="px-2 py-0.5 rounded bg-[var(--lime)] text-[#0c0e11] text-[11px] font-extrabold tracking-wide uppercase leading-none">
                {movie.level}
              </span>
            )}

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

            <span className="inline-flex items-center gap-1.5 text-white font-medium tabular-nums">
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

          <div className="mt-6 sm:mt-8 flex items-center justify-between w-full max-w-7xl animate-slide-up d500">
            <Link
              href={`/watch/${movie.id}`}
              prefetch
              className="group inline-flex items-center gap-2.5 rounded-full px-6 py-2.5 text-sm sm:text-base font-semibold tracking-wide text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_22px_rgba(204,255,0,0.28)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(204,255,0,0.45)] active:scale-[0.98]"
            >
              <img
                src="/play-icon.svg"
                alt="Play"
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 invert transition-transform duration-200 group-hover:translate-x-0.5"
              />
              PLAY NOW
            </Link>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute video" : "Mute video"}
              aria-pressed={!muted}
              className={`group/mute relative inline-flex items-center justify-center w-11 h-11 rounded-full backdrop-blur-md border transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/70 cursor-pointer ${
                !muted
                  ? "bg-[var(--lime)]/15 border-[var(--lime)]/75 text-[var(--lime)] shadow-[0_0_20px_rgba(204,255,0,0.25)]"
                  : "bg-[#14171c]/80 border-white/15 text-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:text-[var(--lime)] hover:border-[var(--lime)]/65 hover:shadow-[0_0_16px_rgba(204,255,0,0.22)]"
              }`}
            >
              {!muted && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border border-[var(--lime)]/40 animate-ping [animation-duration:2.2s]"
                />
              )}

              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-5 h-5 fill-current transition-transform duration-200 group-hover/mute:scale-110"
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

              <span className="pointer-events-none hidden sm:inline-flex items-center absolute right-full mr-2.5 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide whitespace-nowrap bg-[#14171c]/90 border border-white/15 text-white/90 opacity-0 translate-x-1 transition-all duration-200 group-hover/mute:opacity-100 group-hover/mute:translate-x-0">
                {muted ? "Unmute" : "Sound On"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
