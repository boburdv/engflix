import { supabase } from "@/lib/supabase";

export const revalidate = 3600;

const SITE_URL = "https://engflix.uz";

export default async function sitemap() {
  const staticRoutes = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/movies`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/requests`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.4 },
  ];

  const { data: dbMovies, error } = await supabase
    .from("movies")
    .select("tmdb_id");

  if (error || !dbMovies?.length) {
    return staticRoutes;
  }

  const movieRoutes = dbMovies
    .filter((m) => m?.tmdb_id)
    .map((m) => ({
      url: `${SITE_URL}/watch/${m.tmdb_id}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticRoutes, ...movieRoutes];
}
