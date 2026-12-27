import { supabase } from "@/lib/supabase";
import ReelsFeed from "./ReelsFeed";

export const metadata = {
  title: "Trailers — ENGFLIX",
  description: "Autoplay movie trailers in original English on ENGFLIX.",
  alternates: { canonical: "/trailers" },
};

export const revalidate = 3600;

async function getMovieWithTrailer(dbMovie, apiKey) {
  const tmdbId = dbMovie.tmdb_id;
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${apiKey}&append_to_response=videos`,
      { next: { revalidate: 86400 } },
    );
    if (!res.ok) return null;
    const movie = await res.json();

    const videos = movie?.videos?.results || [];
    const trailer =
      videos.find(
        (v) => v.site === "YouTube" && v.type === "Trailer" && v.official,
      ) ||
      videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
      videos.find((v) => v.site === "YouTube" && v.type === "Teaser");

    if (!trailer?.key) return null;

    return {
      tmdb_id: tmdbId,
      level: dbMovie.level || null,
      title: movie.title,
      year: movie.release_date ? movie.release_date.slice(0, 4) : "",
      rating: movie.vote_average ? movie.vote_average.toFixed(1) : "0.0",
      overview: movie.overview || "",
      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null,
      backdrop: movie.backdrop_path
        ? `https://image.tmdb.org/t/p/w780${movie.backdrop_path}`
        : null,
      trailerKey: trailer.key,
    };
  } catch {
    return null;
  }
}

export default async function TrailersPage() {
  const apiKey =
    process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;

  if (!apiKey) return <ReelsFeed items={[]} />;

  const { data: dbMovies, error } = await supabase
    .from("movies")
    .select("tmdb_id, sort_order, level")
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("tmdb_id", { ascending: true })
    .limit(30);

  if (error || !dbMovies?.length) return <ReelsFeed items={[]} />;

  const results = await Promise.all(
    dbMovies.map((m) => getMovieWithTrailer(m, apiKey)),
  );

  return <ReelsFeed items={results.filter(Boolean)} />;
}
