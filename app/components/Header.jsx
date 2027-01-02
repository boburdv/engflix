"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/trailers", label: "Trailers" },
  { href: "/profile", label: "Profile" },
];

const SIGN_IN_CLASS =
  "inline-flex items-center justify-center py-1.5 px-4 md:px-5 rounded-full bg-[var(--surface)]/70 backdrop-blur-md border border-white/20 text-white/90 text-xs font-medium tracking-wider uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:bg-[var(--lime)] hover:text-[var(--lime-ink)] hover:border-[var(--lime)] hover:shadow-[0_0_20px_var(--lime-shadow)] active:scale-[0.97] whitespace-nowrap cursor-pointer";

function getDisplayName(user) {
  const meta = user?.user_metadata || {};
  const fullName = meta.full_name || meta.name || meta.preferred_username || "";
  if (fullName.trim()) {
    return fullName.trim().split(/\s+/)[0];
  }
  return user?.email?.split("@")[0] || "Account";
}

function getAvatarUrl(user) {
  const meta = user?.user_metadata || {};
  return meta.avatar_url || meta.picture || "";
}

export default function Header() {
  const [showBlur, setShowBlur] = useState(false);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setShowBlur(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (active) setUser(data?.user || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [menuOpen]);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const displayName = user ? getDisplayName(user) : "";
  const avatarUrl = user ? getAvatarUrl(user) : "";
  const initial = displayName.slice(0, 1).toUpperCase() || "U";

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

        {user ? (
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-2 sm:gap-2.5 py-1 sm:py-1.5 pl-1 sm:pl-1.5 pr-3 sm:pr-3.5 rounded-full bg-[var(--surface)]/75 backdrop-blur-md border border-white/20 text-white/90 text-xs font-medium tracking-wide shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 hover:border-[var(--lime-border)] hover:bg-white/10 active:scale-[0.98] cursor-pointer"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-[var(--lime-border)]"
                />
              ) : (
                <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--lime)] text-[var(--lime-ink)] text-[11px] sm:text-xs font-bold">
                  {initial}
                </span>
              )}
              <span className="max-w-[96px] sm:max-w-[120px] truncate">
                {displayName}
              </span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-48 sm:w-56 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[var(--border-subtle)] p-1.5 sm:p-2 shadow-[0_18px_45px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-1"
              >
                <div className="px-3 py-2 border-b border-white/10 mb-1">
                  <p className="text-xs font-semibold text-white truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-white/50 truncate">
                    {user?.email}
                  </p>
                </div>

                <Link
                  role="menuitem"
                  href="/profile?tab=watchlist"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium text-white/85 hover:text-[var(--lime)] hover:bg-white/10 transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Watchlist</span>
                </Link>

                <Link
                  role="menuitem"
                  href="/profile?tab=vocabulary"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium text-white/85 hover:text-[var(--lime)] hover:bg-white/10 transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                  <span>Vocabulary</span>
                </Link>

                <Link
                  role="menuitem"
                  href="/profile?settings=1"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 sm:gap-3 px-3 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium text-white/85 hover:text-[var(--lime)] hover:bg-white/10 transition"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <span>Settings</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <Link href="/auth" prefetch className={SIGN_IN_CLASS}>
            SIGN IN
          </Link>
        )}
      </div>
    </header>
  );
}
