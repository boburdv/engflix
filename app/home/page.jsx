"use client";

import { useEffect, useState } from "react";
import Card from "../components/Card";
import CardSkeleton from "../components/CardSkeleton";
import Hero from "../components/Hero";
import Link from "next/link";

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/movies")
      .then((res) => res.json())
      .then((data) => {
        setMovies(Array.isArray(data) ? data.slice(0, 10) : []);
      })
      .catch(() => {
        setMovies([]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[var(--background)] min-h-screen">
      <Hero />

      <section className="text-white max-w-7xl mx-auto px-4 sm:px-6 pb-14 lg:pb-16">
        <div className="flex items-end justify-between gap-4 mt-8 sm:mt-10 lg:mt-12 mb-6 sm:mb-7 lg:mb-8 border-b border-white/10 pb-4 lg:pb-5">
          <div className="min-w-0">
            <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
              Curated Picks
            </p>
            <h2 className="text-xl sm:text-3xl font-semibold tracking-tight mt-1.5 sm:mt-2">
              Trending Now
            </h2>
          </div>

          <Link
            href="/movies"
            prefetch
            className="inline-flex sm:inline-flex shrink-0 items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-white/75 hover:text-[var(--lime)] transition-colors py-1"
          >
            Browse All <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <CardSkeleton key={i} />)
            : movies.map((movie) => (
                <Card key={movie.tmdb_id || movie.id} movie={movie} />
              ))}
        </div>

        <div className="flex justify-center mt-9 sm:mt-10 lg:mt-12">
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
