"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [showBlur, setShowBlur] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setShowBlur(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const linkClass = (path) =>
    pathname === path
      ? "text-[var(--lime)] font-medium"
      : "text-white/80 hover:text-[var(--lime)] transition-colors duration-200";

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/movies", label: "Movies" },
    { href: "/requests", label: "Request" },
    { href: "/contact", label: "Contact" },
  ];

  const signInClass =
    "rounded-full bg-[#14171c]/75 backdrop-blur-md border border-[var(--lime)]/60 text-white text-xs sm:text-sm font-medium tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-black hover:border-[var(--lime)] hover:shadow-[0_0_20px_rgba(204,255,0,0.28)] whitespace-nowrap";

  return (
    <>
      <header className="fixed top-0 left-0 z-50 w-full">
        <div
          className={`absolute inset-0 backdrop-blur-md bg-[var(--background)]/85 border-b border-white/10 transition-opacity duration-300 pointer-events-none ${
            showBlur || menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Top bar */}
        <div className="relative z-10 max-w-7xl mx-auto flex items-center justify-between py-3 sm:py-3.5 px-4 sm:px-6 text-[15px]">
          {/* Logo */}
          <Link
            href="/"
            prefetch
            onClick={() => setMenuOpen(false)}
            className="flex items-center group shrink-0"
          >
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

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="relative h-9 w-9 md:hidden inline-flex items-center justify-center rounded-lg bg-[#14171c]/70 border border-white/10 hover:border-[var(--lime)]/50 active:scale-95 transition"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            <span
              className={`absolute left-2 right-2 top-1/2 h-[2px] rounded-full bg-white transition-all duration-300 ${
                menuOpen ? "-rotate-45" : "-translate-y-[7px]"
              }`}
            />
            <span
              className={`absolute left-2 right-2 top-1/2 h-[2px] rounded-full bg-white transition-all duration-300 ${
                menuOpen
                  ? "-translate-x-2 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            />
            <span
              className={`absolute left-2 right-2 top-1/2 h-[2px] rounded-full bg-white transition-all duration-300 ${
                menuOpen ? "rotate-45" : "translate-y-[7px]"
              }`}
            />
          </button>

          {/* Desktop button */}
          <Link
            href=""
            prefetch
            className={`hidden md:inline-flex items-center justify-center py-2 px-5 ${signInClass}`}
          >
            SIGN IN
          </Link>
        </div>

        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-out border-b border-white/10 bg-[#0c0e11]/95 backdrop-blur-xl ${
            menuOpen
              ? "max-h-[420px] opacity-100 translate-y-0"
              : "max-h-0 opacity-0 -translate-y-2 border-b-transparent pointer-events-none"
          }`}
        >
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-6">
            <ul className="flex flex-col gap-1.5 uppercase text-[13px] tracking-wider">
              {navLinks.map((l) => {
                const isActive = pathname === l.href;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      prefetch
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between py-3 px-4 rounded-xl border transition-all duration-200 ${
                        isActive
                          ? "border-[var(--lime)]/40 bg-[var(--lime)]/10 text-[var(--lime)] font-medium"
                          : "border-transparent text-white/80 hover:border-white/10 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{l.label}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--lime)] shadow-[0_0_8px_rgba(204,255,0,0.8)]" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <Link
              href=""
              prefetch
              onClick={() => setMenuOpen(false)}
              className={`w-full mt-4 py-3.5 inline-flex items-center justify-center leading-none ${signInClass}`}
            >
              SIGN IN
            </Link>
          </nav>
        </div>
      </header>

      <div
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-40 md:hidden bg-black/60 backdrop-blur-xs transition-opacity duration-300 ${
          menuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />
    </>
  );
}
