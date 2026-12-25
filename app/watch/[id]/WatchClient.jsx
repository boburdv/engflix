"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

function splitMovieTitle(title = "") {
  const clean = title.trim();
  if (!clean) return { first: "", second: "", breakLine: false };

  const colonIdx = clean.indexOf(":");
  if (colonIdx !== -1) {
    const first = clean.slice(0, colonIdx + 1).trim();
    const second = clean.slice(colonIdx + 1).trim();
    return { first, second, breakLine: Boolean(second) };
  }

  const words = clean.split(/\s+/);
  if (words.length <= 2) {
    return { first: clean, second: "", breakLine: false };
  }

  return {
    first: words.slice(0, 2).join(" "),
    second: words.slice(2).join(" "),
    breakLine: false,
  };
}

export default function WatchClient() {
  const params = useParams();
  const id = String(params?.id || "").split("-")[0];
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [openTrailer, setOpenTrailer] = useState(false);
  const [driveId, setDriveId] = useState(null);
  const [level, setLevel] = useState(null);
  const [driveLoading, setDriveLoading] = useState(true);

  const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    if (!id) return;
    let active = true;

    const fetchAll = async () => {
      setDriveLoading(true);
      try {
        const [m, c, v, supaRes] = await Promise.all([
          fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${API}`).then(
            (r) => r.json(),
          ),
          fetch(
            `https://api.themoviedb.org/3/movie/${id}/credits?api_key=${API}`,
          ).then((r) => r.json()),
          fetch(
            `https://api.themoviedb.org/3/movie/${id}/videos?api_key=${API}`,
          ).then((r) => r.json()),
          supabase
            .from("movies")
            .select("drive_id, level")
            .eq("tmdb_id", id)
            .single(),
        ]);

        if (!active) return;
        setMovie(m);
        setCast((c.cast || []).slice(0, 7));
        const t = (v.results || []).find((x) => x.type === "Trailer");
        if (t) setTrailer(t.key);
        if (supaRes?.data) {
          setDriveId(supaRes.data.drive_id);
          setLevel(supaRes.data.level);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        if (active) setDriveLoading(false);
      }
    };

    fetchAll();

    return () => {
      active = false;
    };
  }, [id, API]);

  useEffect(() => {
    if (!openTrailer) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenTrailer(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openTrailer]);

  if (!movie)
    return (
      <div className="relative min-h-[100svh] w-full flex items-center justify-center bg-[var(--background)] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.04] via-transparent to-white/[0.02] animate-pulse" />
        <div className="relative z-10 w-8 h-8 border-4 border-[var(--lime)] border-t-transparent rounded-full animate-spin" />
      </div>
    );

  const { first, second, breakLine } = splitMovieTitle(movie.title);

  return (
    <div className="relative text-[var(--white)] overflow-hidden min-h-[100svh] flex flex-col justify-between">
      <img
        src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
        className="absolute inset-0 w-full h-full brightness-[0.35] object-cover"
        alt=""
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--background)] via-[var(--background)]/85 to-transparent z-[1]" />
      <div className="pointer-events-none absolute bottom-0 left-0 w-full h-[35%] bg-gradient-to-t from-[var(--background)] to-transparent z-[1]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-10 md:pb-8 flex-1 flex flex-col justify-center">
        <div className="flex flex-col md:flex-row gap-6 sm:gap-8 md:gap-12 items-start md:items-center max-w-5xl">
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            className="w-40 sm:w-52 md:w-60 shrink-0 rounded-xl border border-white/10 shadow-2xl shadow-black/60"
          />
          <div className="flex flex-col gap-3.5 sm:gap-5 text-left w-full">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-[1.12] text-balance">
              <span className="text-white">{first}</span>
              {second && (
                <>
                  {" "}
                  <span className="text-[var(--lime)]">{second}</span>
                </>
              )}
            </h1>

            <div className="flex flex-wrap items-center justify-start gap-x-3.5 sm:gap-x-4 gap-y-2 text-xs sm:text-sm text-white/90">
              {level && (
                <span className="px-2 py-0.5 rounded bg-[var(--lime)] text-[#0c0e11] text-[11px] font-extrabold tracking-wide uppercase leading-none">
                  {level}
                </span>
              )}
              <span className="sm:hidden">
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
              <span className="inline-flex items-center gap-1.5">
                <img
                  src="/calender.svg"
                  width={14}
                  alt="Release year"
                  className="opacity-80"
                />
                {movie.release_date?.slice(0, 4) || "-"}
              </span>
              <div className="flex items-center gap-1.5">
                <img
                  src="/time-icon.svg"
                  width={14}
                  alt="Time"
                  className="opacity-80"
                />
                {movie.runtime
                  ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
                  : "-"}
              </div>
              <div className="flex items-center gap-1.5 tabular-nums">
                <img src="/star.svg" width={14} alt="Rating" />
                {(movie.vote_average || 0).toFixed(1)}
              </div>
            </div>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-white/85 line-clamp-4 sm:line-clamp-none text-pretty">
              {movie.overview}
            </p>

            <div className="flex flex-row flex-wrap items-center justify-start gap-2.5 sm:gap-4 pt-1">
              {driveId ? (
                <a
                  href={`https://drive.google.com/file/d/${driveId}/preview`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 sm:gap-2.5 rounded-full px-5 sm:px-6 py-2.5 text-sm sm:text-base font-semibold tracking-wide text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_22px_rgba(204,255,0,0.28)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(204,255,0,0.45)] active:scale-[0.98]"
                >
                  <img
                    src="/play-icon.svg"
                    className="w-4 h-4 invert transition-transform duration-200 group-hover:translate-x-0.5"
                    alt="Play"
                  />
                  WATCH MOVIE
                </a>
              ) : (
                driveLoading && (
                  <div className="h-[42px] w-[165px] rounded-full bg-white/10 animate-pulse" />
                )
              )}

              {trailer && (
                <button
                  type="button"
                  onClick={() => setOpenTrailer(true)}
                  className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full px-5 sm:px-6 py-2.5 text-sm sm:text-base font-medium text-white/90 bg-[#14171c]/65 backdrop-blur-md border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-white/45 hover:bg-white/10 active:scale-[0.98]"
                >
                  <img src="/play-icon.svg" className="w-4 h-4" alt="Play" />
                  TRAILER
                </button>
              )}
            </div>
          </div>
        </div>

        {cast.length > 0 && (
          <div className="mt-8 sm:mt-10 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs uppercase tracking-widest text-white/50">
                Cast
              </p>
              <Link
                href="/movies"
                prefetch
                className="text-xs text-[var(--lime)] hover:underline"
              >
                ALL MOVIES →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-4 sm:gap-x-5 gap-y-3">
              {cast.map((a) => (
                <div key={a.id} className="flex items-center gap-2.5 min-w-0">
                  {a.profile_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w185${a.profile_path}`}
                      alt={a.name}
                      className="w-10 h-10 rounded-full object-cover border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white/10 border border-white/15 shrink-0" />
                  )}
                  <div className="leading-tight min-w-0">
                    <p className="text-xs sm:text-sm text-white/90 font-medium line-clamp-1">
                      {a.name}
                    </p>
                    <p className="text-[11px] text-white/50 line-clamp-1">
                      {a.character?.split(/\s+/).slice(0, 2).join(" ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {openTrailer && (
        <div
          onClick={() => setOpenTrailer(false)}
          className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 px-3 sm:px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[900px]"
          >
            <button
              type="button"
              onClick={() => setOpenTrailer(false)}
              aria-label="Close trailer"
              className="mb-2 ml-auto flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm transition active:scale-95"
            >
              ✕
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${trailer}`}
              className="w-full aspect-video rounded-xl border border-white/10"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
