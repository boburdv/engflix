import { supabase } from "@/lib/supabase";
import WatchClient from "./WatchClient";

const SITE_URL = "https://engflix.uz";

async function getMovie(id) {
  const apiKey =
    process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!id || !apiKey) return null;

  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}`,
    { next: { revalidate: 86400 } },
  );
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const [movie, dbRes] = await Promise.all([
    getMovie(id),
    supabase.from("movies").select("drive_id").eq("tmdb_id", id).maybeSingle(),
  ]);

  if (!movie?.title) {
    return {
      title: "Movie Not Found",
      robots: { index: false, follow: false },
    };
  }

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";
  const title = year
    ? `${movie.title} (${year}) — Watch in English`
    : `${movie.title} — Watch in English`;
  const description = movie.overview
    ? `${movie.overview.slice(0, 145)} Original English audio & subtitles on ENGFLIX.`
    : `Watch ${movie.title} in original English with subtitles on ENGFLIX.`;
  const poster = movie.poster_path
    ? `https://image.tmdb.org/t/p/w780${movie.poster_path}`
    : "/engflix-logo.png";

  return {
    title,
    description,
    robots: dbRes?.data?.drive_id
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: { canonical: `/watch/${id}` },
    openGraph: {
      type: "video.movie",
      url: `${SITE_URL}/watch/${id}`,
      title,
      description,
      images: [{ url: poster, alt: movie.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [poster],
    },
  };
}

export default async function WatchPage({ params }) {
  const { id } = await params;
  const movie = await getMovie(id);

  const jsonLd = movie?.title
    ? {
        "@context": "https://schema.org",
        "@type": "Movie",
        name: movie.title,
        description: movie.overview || undefined,
        datePublished: movie.release_date || undefined,
        image: movie.poster_path
          ? `https://image.tmdb.org/t/p/w780${movie.poster_path}`
          : undefined,
        inLanguage: "en",
        url: `${SITE_URL}/watch/${id}`,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <WatchClient />
    </>
  );
}
