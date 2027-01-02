"use client";

const LEVEL_STYLES = {
  A1: "bg-[var(--level-a-bg)] text-[var(--level-a-text)] border-[var(--level-a-border)]",
  A2: "bg-[var(--level-a-bg)] text-[var(--level-a-text)] border-[var(--level-a-border)]",
  B1: "bg-[var(--level-b-bg)] text-[var(--level-b-text)] border-[var(--level-b-border)]",
  B2: "bg-[var(--level-b-bg)] text-[var(--level-b-text)] border-[var(--level-b-border)]",
  C1: "bg-[var(--level-c-bg)] text-[var(--level-c-text)] border-[var(--level-c-border)]",
  C2: "bg-[var(--level-c-bg)] text-[var(--level-c-text)] border-[var(--level-c-border)]",
};

const DEFAULT_BADGE_STYLE =
  "bg-[var(--level-default-bg)] text-[var(--level-default-text)] border-[var(--level-default-border)]";

export default function LevelBadge({ level, className = "" }) {
  const normalized =
    typeof level === "string" ? level.trim().toUpperCase() : "";
<<<<<<< HEAD
  const label = normalized || "HD";
  const style = normalized
    ? LEVEL_STYLES[normalized] || DEFAULT_BADGE_STYLE
    : DEFAULT_BADGE_STYLE;

  return (
    <span
      className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-bold tracking-[0.06em] uppercase leading-none shrink-0 ${style} ${className}`}
    >
      {label}
=======

  if (!normalized) {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-medium tracking-wide leading-tight shrink-0 ${DEFAULT_BADGE_STYLE} ${className}`}
      >
        HD
      </span>
    );
  }

  const style = LEVEL_STYLES[normalized] || DEFAULT_BADGE_STYLE;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-bold tracking-[0.08em] uppercase leading-tight shrink-0 ${style} ${className}`}
    >
      {normalized}
>>>>>>> 5139790592b6a2fc29523d7afdc61061cdf13d5d
    </span>
  );
}
