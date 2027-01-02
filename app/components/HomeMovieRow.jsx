"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Card from "./Card";
import CardSkeleton from "./CardSkeleton";

const getMovieKey = (movie) => String(movie.tmdb_id ?? movie.id);

const CARD_ITEM_CLASS =
  "shrink-0 snap-start w-[46%] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-4.5rem)/4)] xl:w-[calc((100%-6rem)/5)]";

const SLIDE_BTN_CLASS =
  "hidden sm:flex absolute top-[40%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[var(--background)]/85 backdrop-blur-md border border-white/25 text-white/95 shadow-[0_8px_24px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[var(--lime-ink)] hover:border-[var(--lime)] hover:shadow-[0_0_22px_var(--lime-shadow)] active:scale-95 items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/70";

export default function HomeMovieRow({
  subtitle,
  title,
  movies,
  loading,
  skeletonCount = 5,
  href = "/movies",
}) {
  const rowRef = useRef(null);
  const headingId = useId();
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener("resize", updateScrollButtons);
    return () => window.removeEventListener("resize", updateScrollButtons);
  }, [movies, loading, updateScrollButtons]);

  if (!loading && movies.length === 0) return null;

  const slide = (direction) => {
    if (!rowRef.current) return;
    const distance = rowRef.current.clientWidth * 0.8;
    rowRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-labelledby={headingId}
      className="mt-10 sm:mt-12 lg:mt-14 first:mt-8 sm:first:mt-10 lg:first:mt-12"
    >
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-6 border-b border-[var(--border-subtle)] pb-3.5 sm:pb-4 lg:pb-5">
        <div className="min-w-0">
          {subtitle && (
            <p className="text-[var(--lime)] text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] font-medium">
              {subtitle}
            </p>
          )}
          <h2
            id={headingId}
            className="text-xl sm:text-3xl font-semibold tracking-tight mt-1 sm:mt-2 text-white"
          >
            {title}
          </h2>
        </div>

        <Link
          href={href}
          prefetch
          className="group inline-flex shrink-0 items-center gap-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-white/75 hover:text-[var(--lime)] transition-colors py-1 focus:outline-none focus-visible:text-[var(--lime)]"
        >
          Browse All
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>

      <div className="relative">
        {!loading && canScrollLeft && (
          <button
            type="button"
            onClick={() => slide("left")}
            aria-label="Scroll left"
            className={`${SLIDE_BTN_CLASS} left-2`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        )}

        <div
          ref={rowRef}
          onScroll={updateScrollButtons}
          className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-5 lg:gap-6 scroll-smooth no-scrollbar"
        >
          {loading
            ? Array.from({ length: skeletonCount }).map((_, i) => (
                <div key={i} className={CARD_ITEM_CLASS}>
                  <CardSkeleton />
                </div>
              ))
            : movies.map((movie) => (
                <div key={getMovieKey(movie)} className={CARD_ITEM_CLASS}>
                  <Card movie={movie} />
                </div>
              ))}
        </div>

        {!loading && canScrollRight && (
          <button
            type="button"
            onClick={() => slide("right")}
            aria-label="Scroll right"
            className={`${SLIDE_BTN_CLASS} right-2`}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}
