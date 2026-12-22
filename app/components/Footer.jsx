"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Catalog" },
  { href: "/requests", label: "Request" },
  { href: "/contact", label: "Contact" },
];

const SOCIALS = [
  {
    name: "Telegram",
    href: "https://t.me/engflixTV",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-4 h-4 fill-current"
        aria-hidden="true"
      >
        <path d="M21.5 4.6 2.9 11.8c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 11.1-7c.5-.3 1-.1.6.2l-9 8.1-.3 4.9c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.3-1.5Z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com/engflixTV",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-4 h-4 fill-current"
        aria-hidden="true"
      >
        <path d="M21.6 7.2a2.9 2.9 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.9 2.9 0 0 0-2 2A30 30 0 0 0 2 12a30 30 0 0 0 .4 4.8 2.9 2.9 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.9 2.9 0 0 0 2-2A30 30 0 0 0 22 12a30 30 0 0 0-.4-4.8ZM10 15.3V8.7l5.7 3.3-5.7 3.3Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://instagram.com/engflix.tv",
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="w-4 h-4 fill-none stroke-current stroke-[1.8]"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
      </svg>
    ),
  },
];

export default function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/trailers")) {
    return null;
  }

  const year = new Date().getFullYear();

  return (
    <footer className="relative md:mt-8 pb-20 md:pb-0 border-t border-white/10 bg-gradient-to-b from-[#0a0c0f]/95 to-[#07080b] backdrop-blur-md text-white overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[min(760px,90%)] h-px bg-gradient-to-r from-transparent via-[var(--lime)]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-32 rounded-full bg-[var(--lime)]/[0.04] blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 sm:gap-8 pb-7 sm:pb-8 border-b border-white/10">
          <div>
            <Link
              href="/"
              prefetch
              className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/60 rounded-lg"
            >
              <img
                src="/engflix-logo.png"
                alt="Engflix"
                className="h-7 sm:h-8 w-auto object-contain grayscale opacity-75 transition-all duration-200 group-hover:grayscale-0 group-hover:opacity-100"
              />
            </Link>
            <p className="mt-2.5 max-w-xs text-xs sm:text-sm text-white/60 leading-relaxed">
              Learn English through curated movies.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
            <nav className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2.5 text-xs sm:text-sm">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch
                    className={`py-1 transition-colors duration-200 focus:outline-none focus-visible:text-[var(--lime)] ${
                      isActive
                        ? "text-[var(--lime)] font-medium"
                        : "text-white/75 hover:text-[var(--lime)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2.5">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  title={s.name}
                  className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#14171c]/85 border border-white/15 text-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-all duration-200 hover:-translate-y-0.5 active:scale-95 hover:text-[#0c0e11] hover:bg-[var(--lime)] hover:border-[var(--lime)] hover:shadow-[0_0_18px_rgba(204,255,0,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--lime)]/70"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-5 sm:pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] sm:text-xs text-white/50">
          <p className="max-w-2xl leading-relaxed">
            Content is shared for viewing only; all rights remain with their
            owners and materials are removed upon request.
          </p>

          <div className="flex items-center gap-4 shrink-0">
            <p>© {year} Engflix. All rights reserved.</p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 bg-[#14171c]/80 border border-white/15 text-white/70 transition-all duration-200 hover:text-[var(--lime)] hover:border-[var(--lime)]/55 active:scale-95 cursor-pointer"
            >
              <span>Top</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
