"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/movies", label: "Movies", icon: "movies" },
  { href: "/trailers", label: "Trailers", icon: "trailers" },
<<<<<<< HEAD
  { href: "/profile", label: "Profile", icon: "profile" },
=======
  { href: "/requests", label: "Request", icon: "request" },
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
];

function NavIcon({ name }) {
  const baseClass = "w-[18px] h-[18px]";

  switch (name) {
    case "home":
      return (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={baseClass}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case "movies":
      return (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={baseClass}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4" />
        </svg>
      );
    case "trailers":
      return (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={baseClass}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
        </svg>
      );
<<<<<<< HEAD
    case "profile":
=======
    case "request":
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={baseClass}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
<<<<<<< HEAD
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
=======
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
        </svg>
      );
  }
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-50 md:hidden border-t border-[var(--border-subtle)] bg-[#07080b]/92 backdrop-blur-md shadow-[0_-8px_30px_rgba(0,0,0,0.45)] pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex items-center justify-around h-16 px-2.5">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.href);

          return (
            <li key={item.href} className="flex-1 flex justify-center">
              <Link
                href={item.href}
                prefetch
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[64px] py-1.5 px-3 rounded-full border text-[10px] font-medium tracking-wide transition-all duration-200 active:scale-95 ${
                  isActive
                    ? "bg-[var(--lime-soft)] border-[var(--lime-border)] text-[var(--lime)] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                    : "border-transparent text-white/55 hover:text-white/85"
                }`}
              >
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
