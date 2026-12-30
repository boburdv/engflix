import { supabase } from "@/lib/supabase";
import WatchClient from "./WatchClient";

const SITE_URL = "https://engflix.uz";
export const revalidate = 3600;

function extractId(rawId) {
  return String(rawId || "").split("-")[0];
}

async function getMovie(id) {
  const apiKey =
    process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!id || !apiKey) return null;

  const res = await fetch(
    `https://api.themoviedb.org/3/movie/${id}?api_key=${apiKey}`,
    { next: { revalidate: 3600 } },
  );
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }) {
  const { id: rawId } = await params;
  const id = extractId(rawId);

  const [movie, dbRes] = await Promise.all([
    getMovie(id),
    supabase
      .from("movies")
      .select("video_url, subtitle_url, level")
      .eq("tmdb_id", id)
      .maybeSingle(),
  ]);

  if (!movie?.title) {
    return {
      title: "Movie Not Found",
      robots: { index: false, follow: false },
    };
  }

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";
  const level = dbRes?.data?.level ? ` (${dbRes.data.level})` : "";
  const baseTitle = year ? `${movie.title} (${year})` : movie.title;

  const title = `${baseTitle}${level} — Ingliz tilida, English Subtitles`;
  const overviewShort = movie.overview ? movie.overview.slice(0, 115) : "";
  const description =
    `${baseTitle}${level} filmini ingliz tilida (original English), subtitr bilan ko'ring. ${overviewShort}`.trim();

  const poster = movie.poster_path
    ? `https://image.tmdb.org/t/p/w780${movie.poster_path}`
    : "/engflix-logo.png";

  return {
    title,
    description,
    keywords: [
      movie.title,
      `${movie.title} ingliz tilida`,
      `${movie.title} english`,
      `${movie.title} subtitr`,
      "ENGFLIX",
    ],
    robots: dbRes?.data?.video_url
      ? { index: true, follow: true }
      : { index: false, follow: true },
    alternates: { canonical: `/watch/${rawId}` },
    openGraph: {
      type: "video.movie",
      url: `${SITE_URL}/watch/${rawId}`,
      title: `${title} | ENGFLIX`,
      description,
      images: [{ url: poster, alt: movie.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ENGFLIX`,
      description,
      images: [poster],
    },
  };
}

export default async function WatchPage({ params }) {
  const { id: rawId } = await params;
  const id = extractId(rawId);

  const [movie, dbRes] = await Promise.all([
    getMovie(id),
    supabase.from("movies").select("level").eq("tmdb_id", id).maybeSingle(),
  ]);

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
        educationalLevel: dbRes?.data?.level || undefined,
        url: `${SITE_URL}/watch/${rawId}`,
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
