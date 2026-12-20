"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [showBlur, setShowBlur] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setShowBlur(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = (path) =>
    pathname === path
      ? "text-[var(--lime)] font-medium"
      : "text-white/80 hover:text-[var(--lime)] transition-colors duration-200";

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/movies", label: "Movies" },
    { href: "/trailers", label: "Trailers" },
    { href: "/requests", label: "Request" },
  ];

  const signInClass =
    "rounded-full bg-[#14171c]/75 backdrop-blur-md border border-[var(--lime)]/60 text-white text-xs sm:text-sm font-medium tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-black hover:border-[var(--lime)] hover:shadow-[0_0_20px_rgba(204,255,0,0.28)] whitespace-nowrap";

  return (
    <header className="fixed top-0 left-0 z-50 w-full">
      <div
        className={`absolute inset-0 backdrop-blur-xl bg-[#0a0c0f]/80 border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.35)] transition-opacity duration-300 pointer-events-none ${
          showBlur ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Top bar */}
      <div className="relative z-10 max-w-7xl mx-auto flex items-center justify-between py-3 sm:py-3.5 px-4 sm:px-6 text-[15px]">
        {/* Logo */}
        <Link href="/" prefetch className="flex items-center group shrink-0">
          <img
            src="/engflix-logo.png"
            alt="ENGFLIX"
            className="w-[88px] sm:w-24 md:w-[104px] opacity-90 transition-all duration-200 group-hover:opacity-100 group-hover:drop-shadow-[0_0_12px_rgba(204,255,0,0.25)]"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:block">
          <ul className="flex items-center gap-4 lg:gap-7 uppercase text-[12px] lg:text-[13px] tracking-wider">
            {navLinks.map((l, i) => (
              <li key={l.href} className="flex items-center gap-4 lg:gap-7">
                <Link href={l.href} prefetch className={linkClass(l.href)}>
                  {l.label}
                </Link>
                {i !== navLinks.length - 1 && (
                  <span className="text-white/10 select-none">|</span>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Sign In button (Desktop & Mobile) */}
        <Link
          href=""
          prefetch
          className={`inline-flex items-center justify-center py-2 px-4 md:px-5 ${signInClass}`}
        >
          SIGN IN
        </Link>
      </div>
    </header>
  );
}
