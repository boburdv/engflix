"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/trailers", label: "Trailers" },
  { href: "/requests", label: "Request" },
];

const SIGN_IN_CLASS =
  "inline-flex items-center justify-center py-1.5 px-4 md:px-5 rounded-full bg-[var(--surface)]/70 backdrop-blur-md border border-white/20 text-white/90 text-xs font-medium tracking-wider uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[var(--lime-ink)] hover:border-[var(--lime)] hover:shadow-[0_0_20px_var(--lime-shadow)] active:scale-[0.97] whitespace-nowrap cursor-pointer";

export default function Header() {
  const [showBlur, setShowBlur] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setShowBlur(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  return (
    <header className="fixed top-0 left-0 z-50 w-full">
      <div
        className={`absolute inset-0 backdrop-blur-xl bg-[#0a0c0f]/80 border-b border-[var(--border-subtle)] shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-opacity duration-300 pointer-events-none ${
          showBlur ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="relative z-10 max-w-7xl mx-auto flex items-center justify-between py-3 sm:py-3.5 px-4 sm:px-6 text-[15px]">
        <Link href="/" prefetch className="flex items-center group shrink-0">
          <img
            src="/engflix-logo.png"
            alt="ENGFLIX"
            className="w-[88px] sm:w-24 md:w-[104px] opacity-95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] transition-all duration-200 group-hover:opacity-100 group-hover:drop-shadow-[0_0_12px_var(--lime-shadow)]"
          />
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-4 lg:gap-7 uppercase text-[12px] lg:text-[13px] tracking-wider">
            {NAV_LINKS.map((link, i) => {
              const active = isActive(link.href);

              return (
                <li
                  key={link.href}
                  className="flex items-center gap-4 lg:gap-7"
                >
                  <Link
                    href={link.href}
                    prefetch
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "text-[var(--lime)] font-medium"
                        : "text-white/80 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] hover:text-[var(--lime)] transition-colors duration-200"
                    }
                  >
                    {link.label}
                  </Link>
                  {i !== NAV_LINKS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="text-white/15 select-none"
                    >
                      |
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <button type="button" className={SIGN_IN_CLASS}>
          SIGN IN
        </button>
      </div>
    </header>
  );
}
