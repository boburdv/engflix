"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

const PAGE_SIZE = 15;

export const LEVEL_FILTERS = [
  { key: "all", label: "All", levels: null },
  { key: "beginner", label: "A1–A2", levels: ["A1", "A2"] },
  { key: "intermediate", label: "B1–B2", levels: ["B1", "B2"] },
  { key: "advanced", label: "C1–C2", levels: ["C1", "C2"] },
];

const RATING_THRESHOLDS = [
  { key: "all", label: "Any Rating", min: 0 },
  { key: "6", label: "6.0+", min: 6 },
  { key: "7", label: "7.0+", min: 7 },
  { key: "8", label: "8.0+", min: 8 },
];

function updateSearchParam(key, value) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (value === "all") {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, value);
  }
  window.history.replaceState(null, "", url.pathname + url.search);
}

export default function useMoviesCatalog() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("level") || "all";
  const initialLevel = LEVEL_FILTERS.some((f) => f.key === initialParam)
    ? initialParam
    : "all";
  const initialGenre = searchParams.get("genre") || "all";

  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState(initialLevel);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [tmdbGenres, setTmdbGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedRating, setSelectedRating] = useState("all");

  const loadMoreRef = useRef(null);
  const API = process.env.NEXT_PUBLIC_TMDB_API_KEY;

  useEffect(() => {
    const paramLevel = searchParams.get("level") || "all";
    const valid = LEVEL_FILTERS.some((f) => f.key === paramLevel)
      ? paramLevel
      : "all";
    setLevelFilter((prev) => (prev === valid ? prev : valid));
  }, [searchParams]);

  useEffect(() => {
    const paramGenre = searchParams.get("genre") || "all";
    setSelectedGenre((prev) => (prev === paramGenre ? prev : paramGenre));
  }, [searchParams]);

  useEffect(() => {
    if (!API) return;
    let active = true;
    fetch(`https://api.themoviedb.org/3/genre/movie/list?api_key=${API}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.genres)) {
          setTmdbGenres(data.genres);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [API]);

  const handleLevelChange = useCallback((key) => {
    setLevelFilter((prev) => (prev === key ? prev : key));
    updateSearchParam("level", key);
  }, []);

  const handleGenreChange = useCallback((value) => {
    setSelectedGenre(value);
    updateSearchParam("genre", value);
  }, []);

  const resetExtraFilters = useCallback(() => {
    handleGenreChange("all");
    setSelectedYear("all");
    setSelectedRating("all");
  }, [handleGenreChange]);

  const resetAllFilters = useCallback(() => {
    setSearch("");
    handleLevelChange("all");
    resetExtraFilters();
  }, [handleLevelChange, resetExtraFilters]);

  const retry = useCallback(() => setReloadKey((k) => k + 1), []);

  const fetchBatch = useCallback(
    async (pageIndex, isReset, activeLevel) => {
      const from = pageIndex * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from("movies")
        .select("tmdb_id, sort_order, level", { count: "exact" })
        .order("sort_order", { ascending: true, nullsFirst: false })
        .order("tmdb_id", { ascending: true });

      const levelObj = LEVEL_FILTERS.find((f) => f.key === activeLevel);
      if (levelObj?.levels) {
        query = query.in("level", levelObj.levels);
      }

      const {
        data: dbMovies,
        error: dbError,
        count,
      } = await query.range(from, to);
      if (dbError) throw dbError;

      const moviesData = await Promise.all(
        (dbMovies || []).map(async (m) => {
          const res = await fetch(
            `https://api.themoviedb.org/3/movie/${m.tmdb_id}?api_key=${API}`,
          );
          if (!res.ok) return null;
          const data = await res.json();
          return { ...data, sort_order: m.sort_order, level: m.level };
        }),
      );

      const validMovies = moviesData.filter(Boolean);

      setMovies((prev) => (isReset ? validMovies : [...prev, ...validMovies]));
      setHasMore(to + 1 < (count || 0));
      setPage(pageIndex);
    },
    [API],
  );

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      setLoading(true);
      setError("");
      setHasMore(false);
      setPage(0);

      try {
        await fetchBatch(0, true, levelFilter);
      } catch (err) {
        console.error(err);
        if (active) setError("Could not load catalog. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadInitial();

    return () => {
      active = false;
    };
  }, [fetchBatch, reloadKey, levelFilter]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || loading || loadingMore || !hasMore || search.trim()) return;

    const observer = new IntersectionObserver(
      async (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        setLoadingMore(true);

        try {
          await fetchBatch(page + 1, false, levelFilter);
        } catch (err) {
          console.error(err);
          setError("Could not load more movies. Please try again.");
        } finally {
          setLoadingMore(false);
        }
      },
      { rootMargin: "300px" },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [loading, loadingMore, hasMore, page, search, fetchBatch, levelFilter]);

  const genreOptions = useMemo(() => {
    const ids = new Set();
    for (const movie of movies) {
      if (Array.isArray(movie.genres)) {
        for (const g of movie.genres) ids.add(g.id);
      } else if (Array.isArray(movie.genre_ids)) {
        for (const id of movie.genre_ids) ids.add(id);
      }
    }
    const list = tmdbGenres
      .filter((g) => ids.has(g.id))
      .map((g) => ({ value: String(g.id), label: g.name }));
    return [{ value: "all", label: "All Genres" }, ...list];
  }, [movies, tmdbGenres]);

  const yearOptions = useMemo(() => {
    const years = new Set();
    for (const movie of movies) {
      if (movie.release_date) {
        const y = new Date(movie.release_date).getFullYear();
        if (!Number.isNaN(y)) years.add(String(y));
      }
    }
    const list = Array.from(years)
      .sort((a, b) => Number(b) - Number(a))
      .map((y) => ({ value: y, label: y }));
    return [{ value: "all", label: "All Years" }, ...list];
  }, [movies]);

  const ratingOptions = useMemo(() => {
    const maxVote = movies.reduce(
      (max, m) => Math.max(max, Number(m.vote_average || 0)),
      0,
    );
    return RATING_THRESHOLDS.filter((r) => r.min === 0 || maxVote >= r.min).map(
      (r) => ({ value: r.key, label: r.label }),
    );
  }, [movies]);

  useEffect(() => {
    if (loading || !movies.length) return;
    if (
      selectedGenre !== "all" &&
      genreOptions.length > 1 &&
      !genreOptions.some((o) => o.value === String(selectedGenre))
    ) {
      handleGenreChange("all");
    }
  }, [loading, movies.length, genreOptions, selectedGenre, handleGenreChange]);

  useEffect(() => {
    if (loading || !movies.length) return;
    if (
      selectedYear !== "all" &&
      yearOptions.length > 1 &&
      !yearOptions.some((o) => o.value === String(selectedYear))
    ) {
      setSelectedYear("all");
    }
  }, [loading, movies.length, yearOptions, selectedYear]);

  useEffect(() => {
    if (loading || !movies.length) return;
    if (
      selectedRating !== "all" &&
      !ratingOptions.some((o) => o.value === selectedRating)
    ) {
      setSelectedRating("all");
    }
  }, [loading, movies.length, ratingOptions, selectedRating]);

  const activeExtraFilterCount =
    (selectedGenre !== "all" ? 1 : 0) +
    (selectedYear !== "all" ? 1 : 0) +
    (selectedRating !== "all" ? 1 : 0);

  const displayedMovies = useMemo(() => {
    const q = search.trim().toLowerCase();
    const minRating =
      RATING_THRESHOLDS.find((r) => r.key === selectedRating)?.min ?? 0;

    return movies.filter((movie) => {
      if (q && !(movie.title || "").toLowerCase().includes(q)) return false;

      if (selectedGenre !== "all") {
        const genreId = Number(selectedGenre);
        const movieGenreIds = Array.isArray(movie.genres)
          ? movie.genres.map((g) => g.id)
          : movie.genre_ids || [];
        if (!movieGenreIds.includes(genreId)) return false;
      }

      if (selectedYear !== "all") {
        const year = movie.release_date
          ? String(new Date(movie.release_date).getFullYear())
          : "";
        if (year !== selectedYear) return false;
      }

      if (minRating > 0 && Number(movie.vote_average || 0) < minRating) {
        return false;
      }

      return true;
    });
  }, [search, movies, selectedGenre, selectedYear, selectedRating]);

  return {
    search,
    setSearch,
    levelFilter,
    handleLevelChange,
    selectedGenre,
    handleGenreChange,
    selectedYear,
    setSelectedYear,
    selectedRating,
    setSelectedRating,
    genreOptions,
    yearOptions,
    ratingOptions,
    activeExtraFilterCount,
    resetExtraFilters,
    resetAllFilters,
    displayedMovies,
    loading,
    loadingMore,
    hasMore,
    error,
    retry,
    loadMoreRef,
  };
}
