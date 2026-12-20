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

  // /trailers va uning ichki sahifalarida (masalan /trailers/123) footerni yashirish
  if (pathname?.startsWith("/trailers")) {
    return null;
  }

  const year = new Date().getFullYear();

  return (
    <footer className="md:mt-8 pb-20 md:pb-0 border-t border-white/10 bg-[#0a0c0f]/90 backdrop-blur-md text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 sm:gap-8 pb-7 sm:pb-8 border-b border-white/10">
          {/* Brand */}
          <div className="max-w-sm">
            <Link
              href="/"
              prefetch
              className="group inline-flex items-center gap-2.5"
            >
              <img
                src="/engflix-logo.png"
                alt="Engflix"
                className="h-7 sm:h-8 w-auto object-contain grayscale opacity-70 transition-all duration-300 group-hover:grayscale-0 group-hover:opacity-100 group-hover:drop-shadow-[0_0_12px_rgba(204,255,0,0.28)]"
              />
            </Link>
            <p className="mt-2.5 text-xs sm:text-sm text-white/60 leading-relaxed">
              Stream curated HD movies and request your favorites.
            </p>
          </div>

          {/* Nav + Socials */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8">
            <nav className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2.5 text-xs sm:text-sm text-white/75">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  className="py-0.5 hover:text-[var(--lime)] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="inline-flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#14171c]/80 border border-white/15 text-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] transition-all duration-200 active:scale-95 hover:text-[var(--lime)] hover:border-[var(--lime)]/65 hover:shadow-[0_0_16px_rgba(204,255,0,0.22)]"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom disclaimer */}
        <div className="pt-5 sm:pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-white/50">
          <p className="max-w-2xl leading-relaxed">
            Content is shared for viewing only; all rights remain with their
            owners and materials are removed upon request.
          </p>
          <p className="shrink-0">© {year} Engflix. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
