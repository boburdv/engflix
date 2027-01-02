"use client";

import { useEffect, useState } from "react";
<<<<<<< HEAD
import { useParams, useRouter } from "next/navigation";
=======
import { useParams } from "next/navigation";
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import LevelBadge from "@/app/components/LevelBadge";
import TrailerModal from "@/app/components/TrailerModal";
import StudyPlayer from "@/app/components/StudyPlayer";

function splitMovieTitle(title = "") {
  const clean = title.trim();
  if (!clean) return { first: "", second: "" };

  const colonIdx = clean.indexOf(":");
  if (colonIdx !== -1) {
    return {
      first: clean.slice(0, colonIdx + 1).trim(),
      second: clean.slice(colonIdx + 1).trim(),
    };
  }

  const words = clean.split(/\s+/);
  if (words.length <= 2) return { first: clean, second: "" };

  return {
    first: words.slice(0, 2).join(" "),
    second: words.slice(2).join(" "),
  };
}

function getAgeRating(movie) {
  if (!movie) return null;
  const cert =
    movie.release_dates?.results
      ?.find((r) => r.iso_3166_1 === "US")
      ?.release_dates?.find((d) => d.certification)?.certification ||
    movie.release_dates?.results
      ?.flatMap((r) => r.release_dates || [])
      ?.find((d) => d.certification)?.certification ||
    null;

  if (cert) {
    const map = {
      G: "0+",
      "TV-G": "0+",
      PG: "7+",
      "TV-PG": "7+",
      "PG-13": "13+",
      "TV-14": "14+",
      R: "18+",
      "NC-17": "18+",
      "TV-MA": "18+",
      X: "18+",
    };
    const key = cert.toUpperCase().trim();
    if (map[key]) return map[key];
    return cert.endsWith("+") ? cert : `${cert}+`;
  }

  return movie.adult ? "18+" : null;
}

function isMatureRating(rating, isAdult) {
  if (isAdult) return true;
  return rating === "18+";
}

export default function WatchClient() {
  const params = useParams();
<<<<<<< HEAD
  const router = useRouter();
  const id = String(params?.id || "").split("-")[0];

  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [user, setUser] = useState(null);
  const [saved, setSaved] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
=======
  const id = String(params?.id || "").split("-")[0];
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState(null);
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
  const [openTrailer, setOpenTrailer] = useState(false);
  const [level, setLevel] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [subtitleUrl, setSubtitleUrl] = useState(null);
  const [openPlayer, setOpenPlayer] = useState(false);
  const [showAgeModal, setShowAgeModal] = useState(false);
  const [overviewExpanded, setOverviewExpanded] = useState(false);

  const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    if (!id) return;
    let active = true;

    const fetchAll = async () => {
      setOverviewExpanded(false);
      setLevel(null);
      setVideoUrl(null);
      setSubtitleUrl(null);
      setOpenPlayer(false);
      setShowAgeModal(false);

      try {
<<<<<<< HEAD
        const [m, c, v, supaRes, authRes] = await Promise.all([
=======
        const [m, c, v, supaRes] = await Promise.all([
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
          fetch(
            `https://api.themoviedb.org/3/movie/${id}?api_key=${API}&append_to_response=release_dates`,
          ).then((r) => r.json()),
          fetch(
            `https://api.themoviedb.org/3/movie/${id}/credits?api_key=${API}`,
          ).then((r) => r.json()),
          fetch(
            `https://api.themoviedb.org/3/movie/${id}/videos?api_key=${API}`,
          ).then((r) => r.json()),
          supabase
            .from("movies")
            .select("level, video_url, subtitle_url")
            .eq("tmdb_id", Number(id))
            .maybeSingle(),
<<<<<<< HEAD
          supabase.auth.getUser(),
        ]);

        if (!active) return;

=======
        ]);

        if (!active) return;
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
        setMovie(m);
        setCast((c.cast || []).slice(0, 7));
        const t = (v.results || []).find((x) => x.type === "Trailer");
        setTrailer(t ? t.key : null);

        if (supaRes?.data) {
          setLevel(supaRes.data.level || null);
          setVideoUrl(supaRes.data.video_url || null);
          setSubtitleUrl(supaRes.data.subtitle_url || null);
        }
<<<<<<< HEAD

        const currentUser = authRes?.data?.user || null;
        setUser(currentUser);

        if (currentUser) {
          const { data: watchRow } = await supabase
            .from("watchlist")
            .select("id")
            .eq("user_id", currentUser.id)
            .eq("tmdb_id", Number(id))
            .maybeSingle();

          if (active) setSaved(Boolean(watchRow));
        } else {
          setSaved(false);
        }
=======
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchAll();
    return () => {
      active = false;
    };
  }, [id, API]);

  useEffect(() => {
<<<<<<< HEAD
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      setUser(nextUser);
      if (!nextUser) setSaved(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
=======
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
    if (!openTrailer && !showAgeModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenTrailer(false);
        setShowAgeModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openTrailer, showAgeModal]);

<<<<<<< HEAD
  const handleToggleSave = async () => {
    if (!movie?.id || savingBookmark) return;

    if (!user) {
      router.push("/auth");
      return;
    }

    setSavingBookmark(true);
    const tmdbId = Number(movie.id);

    try {
      if (saved) {
        const { error } = await supabase
          .from("watchlist")
          .delete()
          .eq("user_id", user.id)
          .eq("tmdb_id", tmdbId);
        if (error) throw error;
        setSaved(false);
      } else {
        const { error } = await supabase.from("watchlist").upsert(
          {
            user_id: user.id,
            tmdb_id: tmdbId,
            title: movie.title,
            poster_path: movie.poster_path || null,
            release_date: movie.release_date || null,
            runtime: movie.runtime || null,
            vote_average: movie.vote_average ?? 0,
            level: level || null,
          },
          { onConflict: "user_id,tmdb_id" },
        );
        if (error) throw error;
        setSaved(true);
      }
    } catch (err) {
      console.error("Watchlist toggle error:", err);
    } finally {
      setSavingBookmark(false);
    }
  };

=======
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
  if (!movie) {
    return (
      <div className="relative min-h-[100svh] w-full flex items-center justify-center bg-[var(--background)] overflow-hidden">
        <div className="relative z-10 w-8 h-8 border-4 border-[var(--lime)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { first, second } = splitMovieTitle(movie.title);
  const ageRating = getAgeRating(movie);
  const mature = isMatureRating(ageRating, movie.adult);
  const ageKey = `engflix_age_ok_${id}`;

  const handlePlayClick = () => {
    if (!videoUrl) return;
    if (mature) {
      const confirmed =
        typeof window !== "undefined" && sessionStorage.getItem(ageKey) === "1";
      if (!confirmed) {
        setShowAgeModal(true);
        return;
      }
    }
    setOpenPlayer(true);
  };

  const handleConfirmAge = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(ageKey, "1");
    }
    setShowAgeModal(false);
    setOpenPlayer(true);
  };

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
              <span className="text-[var(--white)]">{first}</span>
              {second && (
                <>
                  {" "}
                  <span className="text-[var(--lime)]">{second}</span>
                </>
              )}
<<<<<<< HEAD
              {ageRating && (
                <span className="inline-flex items-center align-middle sm:align-top ml-2.5 sm:ml-3 sm:mt-1 rounded-md border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] sm:text-xs font-semibold leading-none tracking-wide text-white/90 shrink-0">
                  {ageRating}
                </span>
              )}
=======
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
            </h1>

            <div className="flex flex-wrap items-center justify-start gap-x-3.5 sm:gap-x-4 gap-y-2 text-xs sm:text-sm text-white/90">
              {level && <LevelBadge level={level} />}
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
<<<<<<< HEAD
            </div>

            <div className="max-w-xl">
              <p className="text-sm sm:text-base leading-relaxed text-white/85 text-pretty">
                {overviewExpanded ||
                !movie.overview ||
                movie.overview.length <= 260
                  ? movie.overview
                  : `${movie.overview.slice(0, 260).trimEnd()}...`}
                {movie.overview?.length > 260 && (
                  <button
                    type="button"
                    onClick={() => setOverviewExpanded((v) => !v)}
                    className="inline ml-1.5 text-xs sm:text-sm font-medium text-[var(--lime)] hover:underline cursor-pointer"
                  >
                    {overviewExpanded ? "Show less" : "Read more"}
                  </button>
                )}
              </p>
=======
              {ageRating && (
                <span className="inline-flex items-center rounded border border-white/25 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-medium leading-none tracking-wide text-white/80">
                  {ageRating}
                </span>
              )}
            </div>

            <div className="max-w-xl">
              <p
                className={`text-sm sm:text-base leading-relaxed text-white/85 text-pretty ${
                  overviewExpanded ? "" : "line-clamp-4 sm:line-clamp-none"
                }`}
              >
                {movie.overview}
              </p>
              {movie.overview && movie.overview.length > 180 && (
                <button
                  type="button"
                  onClick={() => setOverviewExpanded((v) => !v)}
                  className="sm:hidden mt-1.5 text-xs font-medium text-[var(--lime)] hover:underline cursor-pointer"
                >
                  {overviewExpanded ? "Show less" : "Read more"}
                </button>
              )}
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
            </div>

            <div className="flex flex-row flex-wrap items-center justify-start gap-2.5 sm:gap-4 pt-1">
              <button
                type="button"
                disabled={!videoUrl}
                onClick={handlePlayClick}
                className="group inline-flex items-center gap-2 sm:gap-2.5 rounded-full px-5 sm:px-6 py-2.5 text-sm sm:text-base font-semibold tracking-wide text-[var(--background)] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_22px_var(--lime-shadow)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <img
                  src="/play-icon.svg"
                  className="w-4 h-4 invert transition-transform duration-200 group-hover:translate-x-0.5"
                  alt="Play"
                />
                PLAY NOW
              </button>

              {trailer && (
                <button
                  type="button"
                  onClick={() => setOpenTrailer(true)}
                  className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full px-5 sm:px-6 py-2.5 text-sm sm:text-base font-medium text-white/90 bg-[var(--background)] border border-white/20 transition-all duration-200 hover:bg-white/10 active:scale-[0.98] cursor-pointer"
                >
                  <img src="/play-icon.svg" className="w-4 h-4" alt="Play" />
                  TRAILER
                </button>
              )}
<<<<<<< HEAD

              <button
                type="button"
                disabled={savingBookmark}
                onClick={handleToggleSave}
                aria-label={
                  saved ? "Remove from watchlist" : "Save to watchlist"
                }
                title={saved ? "Saved" : "Watchlist"}
                className={`inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full border transition-all duration-200 active:scale-[0.95] cursor-pointer shrink-0 disabled:opacity-50 ${
                  saved
                    ? "bg-[var(--lime)]/15 border-[var(--lime)] text-[var(--lime)]"
                    : "bg-[var(--background)] border-white/20 text-white/85 hover:bg-white/10"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-[18px] sm:h-[18px]"
                  fill={saved ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
=======
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
            </div>
          </div>
        </div>

        {cast.length > 0 && (
          <div className="mt-8 sm:mt-10 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs uppercase tracking-widest text-[var(--second-dark)]">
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
                    <p className="text-[11px] text-[var(--second-dark)] line-clamp-1">
                      {a.character?.split(/\s+/).slice(0, 2).join(" ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showAgeModal && (
        <div
          onClick={() => setShowAgeModal(false)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-xs px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-center gap-2.5 mb-2.5">
<<<<<<< HEAD
              <span className="inline-flex items-center rounded-md border border-white/25 bg-white/10 px-2 py-1 text-[11px] font-semibold leading-none text-white/90">
=======
              <span className="inline-flex items-center rounded border border-white/25 px-1.5 py-1 text-[11px] font-medium leading-none text-white/80">
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
                {ageRating || "18+"}
              </span>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--white)]">
                Quick heads-up
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-5">
              Just so you know, this movie may have some rude words and adult
              scenes. Continue?
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAgeModal(false)}
                className="rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-white/80 bg-[var(--surface)] border border-[var(--border-subtle)] hover:bg-white/10 transition cursor-pointer"
              >
                Go back
              </button>
              <button
                type="button"
                onClick={handleConfirmAge}
                className="rounded-full px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--background)] bg-[var(--lime)] hover:brightness-105 transition cursor-pointer"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {openTrailer && (
        <TrailerModal
          trailerKey={trailer}
          onClose={() => setOpenTrailer(false)}
        />
      )}

      {openPlayer && videoUrl && (
        <StudyPlayer
          videoUrl={videoUrl}
          subtitleUrl={subtitleUrl}
          title={movie.title}
          onClose={() => setOpenPlayer(false)}
        />
      )}
    </div>
  );
}
