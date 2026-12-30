"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Hero from "@/app/components/Hero";
import HomeMovieRow from "@/app/components/HomeMovieRow";
import HomeGenreRow from "@/app/components/HomeGenreRow";

const TRENDING_IDS = [1402, 866398, 463272, 420818, 772, 315162];
const getMovieKey = (movie) => String(movie.tmdb_id ?? movie.id);

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bosh sahifa uchun filmlarni yuklaydi
  useEffect(() => {
    fetch("/api/movies")
      .then((res) => res.json())
      .then((data) => setMovies(Array.isArray(data) ? data : []))
      .catch(() => setMovies([]))
      .finally(() => setLoading(false));
  }, []);

  const trending = useMemo(() => {
    if (TRENDING_IDS.length === 0) return movies.slice(0, 10);
    const byId = new Map(movies.map((m) => [getMovieKey(m), m]));
    return TRENDING_IDS.map((id) => byId.get(String(id))).filter(Boolean);
  }, [movies]);

  const { beginner, intermediate, advanced } = useMemo(() => {
    const byLevel = (levels) =>
      movies.filter((m) => levels.includes(m.level?.toUpperCase()));
    return {
      beginner: byLevel(["A1", "A2"]),
      intermediate: byLevel(["B1", "B2"]),
      advanced: byLevel(["C1", "C2"]),
    };
  }, [movies]);

  return (
    <div className="bg-[var(--background)] min-h-screen">
      <Hero />

      <section className="text-white max-w-7xl mx-auto px-4 sm:px-6 pb-14 lg:pb-16">
        <HomeMovieRow
          subtitle="Curated Picks"
          title="Trending Now"
          movies={trending}
          loading={loading}
          skeletonCount={10}
          href="/movies"
        />

        <HomeMovieRow
          subtitle="Start Easy"
          title="Beginner (A1–A2)"
          movies={beginner}
          loading={loading}
          href="/movies?level=beginner"
        />

        <HomeMovieRow
          subtitle="Level Up"
          title="Intermediate (B1–B2)"
          movies={intermediate}
          loading={loading}
          href="/movies?level=intermediate"
        />

        <HomeMovieRow
          subtitle="Challenge Yourself"
          title="Advanced (C1–C2)"
          movies={advanced}
          loading={loading}
          href="/movies?level=advanced"
        />

        <HomeGenreRow movies={movies} loading={loading} />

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
