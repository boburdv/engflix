import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: dbMovies, error } = await supabase
      .from("movies")
      .select("tmdb_id, sort_order, level")
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("tmdb_id", { ascending: true });

    if (error) throw error;

    const movies = await Promise.all(
      (dbMovies || []).map(async (movie) => {
        const res = await fetch(
          `https://api.themoviedb.org/3/movie/${movie.tmdb_id}?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}`,
        );
        const data = await res.json();
        return { ...data, sort_order: movie.sort_order, level: movie.level };
      }),
    );

    movies.sort((a, b) => (a.sort_order ?? 9999) - (b.sort_order ?? 9999));

    return NextResponse.json(movies);
  } catch (err) {
    console.error("API Error:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
