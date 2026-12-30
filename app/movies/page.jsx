"use client";

import { Suspense } from "react";
import Link from "next/link";
import CardSkeleton from "@/app/components/CardSkeleton";
import MoviesToolbar from "@/app/components/MoviesToolbar";
import MoviesGrid from "@/app/components/MoviesGrid";
import useMoviesCatalog from "@/lib/useMoviesCatalog";

function MoviesContent() {
<<<<<<< HEAD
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

  const [filterOpen, setFilterOpen] = useState(false);
  const [tmdbGenres, setTmdbGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedRating, setSelectedRating] = useState("all");

  const inputRef = useRef(null);
  const loadMoreRef = useRef(null);
  const filterWrapRef = useRef(null);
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

  useEffect(() => {
    if (!filterOpen) return;
    const onPointerDown = (e) => {
      if (filterWrapRef.current && !filterWrapRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setFilterOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filterOpen]);

  const handleLevelChange = (key) => {
    if (key === levelFilter) return;
    setLevelFilter(key);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (key === "all") {
        url.searchParams.delete("level");
      } else {
        url.searchParams.set("level", key);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  };

  const handleGenreChange = (value) => {
    setSelectedGenre(value);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (value === "all") {
        url.searchParams.delete("genre");
      } else {
        url.searchParams.set("genre", value);
      }
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  };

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
        const nextPage = page + 1;

        try {
          await fetchBatch(nextPage, false, levelFilter);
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
  }, [loading, movies.length, genreOptions, selectedGenre]);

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
      if (q && !(movie.title || "").toLowerCase().includes(q)) {
        return false;
      }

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

  const handleClearSearch = () => {
    setSearch("");
    inputRef.current?.focus();
  };

  const resetExtraFilters = () => {
    handleGenreChange("all");
    setSelectedYear("all");
    setSelectedRating("all");
  };
=======
  const catalog = useMoviesCatalog();
  const hasActiveFilters =
    Boolean(catalog.search) ||
    catalog.levelFilter !== "all" ||
    catalog.activeExtraFilterCount > 0;
>>>>>>> 79256a6 (refactor(player): modularize study player and align UI overlays)

  return (
    <main className="min-h-screen bg-[var(--background)] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-16 lg:pb-20">
        <MoviesToolbar
          search={catalog.search}
          onSearchChange={catalog.setSearch}
          levelFilter={catalog.levelFilter}
          onLevelChange={catalog.handleLevelChange}
          selectedGenre={catalog.selectedGenre}
          onGenreChange={catalog.handleGenreChange}
          selectedYear={catalog.selectedYear}
          onYearChange={catalog.setSelectedYear}
          selectedRating={catalog.selectedRating}
          onRatingChange={catalog.setSelectedRating}
          genreOptions={catalog.genreOptions}
          yearOptions={catalog.yearOptions}
          ratingOptions={catalog.ratingOptions}
          activeExtraFilterCount={catalog.activeExtraFilterCount}
          onResetExtraFilters={catalog.resetExtraFilters}
        />

        <MoviesGrid
          movies={catalog.displayedMovies}
          loading={catalog.loading}
          loadingMore={catalog.loadingMore}
          hasMore={catalog.hasMore}
          error={catalog.error}
          search={catalog.search}
          hasActiveFilters={hasActiveFilters}
          loadMoreRef={catalog.loadMoreRef}
          onRetry={catalog.retry}
          onResetAll={catalog.resetAllFilters}
        />

        {(catalog.loading || catalog.displayedMovies.length > 0) && (
          <div className="flex justify-center mt-12 sm:mt-14 lg:mt-16">
            <Link
              href="/requests"
              prefetch
              className="group w-full max-w-[260px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-2 rounded-full px-7 py-2.5 text-xs sm:text-sm font-medium uppercase tracking-wider text-white/90 bg-[var(--surface)]/70 backdrop-blur-md border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[var(--lime-ink)] hover:border-[var(--lime)] hover:shadow-[0_0_22px_var(--lime-shadow)] active:scale-[0.98]"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="w-4 h-4 transition-transform duration-400 group-hover:rotate-90"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>Request a Movie</span>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default function MoviesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[var(--background)] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-14 lg:pb-16">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          </div>
        </main>
      }
    >
      <MoviesContent />
    </Suspense>
  );
}
