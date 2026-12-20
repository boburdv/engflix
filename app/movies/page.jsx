"use client";

import { useEffect, useState } from "react";
import Card from "../components/Card";
import CardSkeleton from "../components/CardSkeleton";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    let active = true;

    const fetchMovies = async () => {
      try {
        const { data: dbMovies, error } = await supabase
          .from("movies")
          .select("tmdb_id");

        if (error) throw error;

        const moviesData = await Promise.all(
          (dbMovies || []).map((m) =>
            fetch(
              `https://api.themoviedb.org/3/movie/${m.tmdb_id}?api_key=${API}`,
            ).then((res) => res.json()),
          ),
        );

        if (!active) return;
        setMovies(moviesData);
        setFilteredMovies(moviesData);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMovies();

    return () => {
      active = false;
    };
  }, [API]);

  useEffect(() => {
    if (!search.trim()) {
      setFilteredMovies(movies);
    } else {
      setFilteredMovies(
        movies.filter((movie) =>
          (movie.title || "").toLowerCase().includes(search.toLowerCase()),
        ),
      );
    }
  }, [search, movies]);

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-14 lg:pb-16">
        {/* Header & Search */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5 mb-6 sm:mb-8 pb-4 sm:pb-5 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
              Full Library
            </p>
            <h1 className="text-xl sm:text-3xl font-semibold tracking-tight mt-1.5 sm:mt-2">
              Catalog
            </h1>
          </div>

          <div className="relative flex items-center gap-3 py-2.5 px-4 sm:px-5 w-full sm:w-80 rounded-full bg-[#14171c]/75 backdrop-blur-md border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] focus-within:border-[var(--lime)]/75 focus-within:shadow-[0_0_20px_rgba(204,255,0,0.18)] transition-all duration-200">
            <img
              src="/search-icon.svg"
              alt="Search"
              className="w-4 h-4 opacity-70 shrink-0"
            />
            <input
              type="text"
              placeholder="Search titles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full min-w-0 bg-transparent text-white placeholder:text-white/45 focus:outline-none text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="shrink-0 p-1 -mr-1 text-xs text-white/50 hover:text-[var(--lime)] transition-colors"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <CardSkeleton key={i} />)
            : filteredMovies.map((movie) => (
                <Card key={movie.tmdb_id || movie.id} movie={movie} />
              ))}
        </div>

        {/* Empty State */}
        {!loading && filteredMovies.length === 0 && (
          <div className="mt-8 sm:mt-10 rounded-2xl bg-[#14171c]/60 backdrop-blur-md border border-white/10 py-10 sm:py-12 px-5 sm:px-6 text-center">
            <p className="text-white/80 text-sm sm:text-base font-medium">
              No matching titles found
            </p>
            <p className="text-white/50 text-xs sm:text-sm mt-1">
              Try another keyword or clear your search filter.
            </p>
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-4 inline-flex items-center rounded-full px-5 py-2 text-xs font-medium uppercase tracking-wider text-black bg-[var(--lime)] hover:brightness-105 transition"
              >
                Reset Search
              </button>
            )}
          </div>
        )}

        {/* Footer CTA */}
        <div className="flex justify-center mt-9 sm:mt-10 lg:mt-12">
          <Link
            href="/requests"
            prefetch
            className="w-full max-w-[260px] sm:w-auto sm:max-w-none inline-flex items-center justify-center rounded-full px-7 py-2.5 text-xs sm:text-sm font-medium uppercase tracking-wider text-white bg-[#14171c]/80 backdrop-blur-md border border-[var(--lime)]/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-black hover:border-[var(--lime)] hover:shadow-[0_0_22px_rgba(204,255,0,0.3)]"
          >
            Request a Movie
          </Link>
        </div>
      </div>
    </main>
  );
}
