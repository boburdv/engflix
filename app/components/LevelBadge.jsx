"use client";

const LEVEL_STYLES = {
  A1: "bg-[var(--lime)]/15 text-[var(--lime)] border-[var(--lime)]/45",
  A2: "bg-[var(--lime)]/15 text-[var(--lime)] border-[var(--lime)]/45",
  B1: "bg-amber-400/15 text-amber-300 border-amber-300/40",
  B2: "bg-amber-400/15 text-amber-300 border-amber-300/40",
  C1: "bg-sky-400/15 text-sky-300 border-sky-300/40",
  C2: "bg-sky-400/15 text-sky-300 border-sky-300/40",
};

export default function LevelBadge({ level, className = "" }) {
  const normalized =
    typeof level === "string" ? level.trim().toUpperCase() : "";

  if (!normalized) {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-md border border-white/20 bg-white/10 text-white/80 text-[10px] sm:text-[11px] font-medium tracking-wide leading-tight shrink-0 ${className}`}
      >
        HD
      </span>
    );
  }

  const style =
    LEVEL_STYLES[normalized] || "bg-white/10 text-white/80 border-white/20";

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] sm:text-[11px] font-bold tracking-[0.08em] uppercase leading-tight shrink-0 ${style} ${className}`}
    >
      {normalized}
    </span>
  );
}
