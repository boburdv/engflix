"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/playerUtils";

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export default function PlayerControls({
  isPlaying,
  currentTime,
  duration,
  buffered,
  volume,
  isMuted,
  playbackRate,
  showControls,
  showSubtitles,
  hasSubtitles,
  onTogglePlay,
  onSeekTo,
  onChangeVolume,
  onToggleMute,
  onSelectRate,
  onToggleSubtitles,
}) {
  const [speedOpen, setSpeedOpen] = useState(false);
  const [volHover, setVolHover] = useState(false);
  const speedRef = useRef(null);

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPct = duration > 0 ? (buffered / duration) * 100 : 0;
  const volPct = isMuted ? 0 : Math.round(volume * 100);

  useEffect(() => {
    if (!speedOpen) return;
    const onDocClick = (e) => {
      if (speedRef.current && !speedRef.current.contains(e.target)) {
        setSpeedOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDocClick);
    return () => document.removeEventListener("pointerdown", onDocClick);
  }, [speedOpen]);

  useEffect(() => {
    if (!showControls) {
      setSpeedOpen(false);
      setVolHover(false);
    }
  }, [showControls]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-9 pb-[max(0.65rem,env(safe-area-inset-bottom))] px-3 sm:px-6 transition-opacity duration-300 ${
        showControls ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Progress slider */}
      <div className="group/seek relative mb-2 flex items-center h-4 sm:h-5 cursor-pointer touch-none">
        <div className="relative w-full h-1 group-hover/seek:h-1.5 rounded-full bg-[var(--border-subtle)] transition-all">
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-white/30"
            style={{ width: `${bufferedPct}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 rounded-full bg-[var(--lime)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <span
          style={{ left: `${progressPct}%` }}
          className="pointer-events-none absolute -translate-x-1/2 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[var(--lime)] shadow-[0_0_10px_var(--lime-shadow)] transition-transform group-hover/seek:scale-110"
        />

        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(e) => onSeekTo(Number(e.target.value))}
          aria-label="Seek"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          {/* Play / Pause */}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--lime)] hover:border-[var(--lime-border)] active:scale-95 transition cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 sm:w-5 sm:h-5 fill-current"
              >
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 sm:w-5 sm:h-5 fill-current translate-x-0.5"
              >
                <path d="M6 4.5v15l13-7.5-13-7.5z" />
              </svg>
            )}
          </button>

          {/* Volume */}
          <div
            onMouseEnter={() => setVolHover(true)}
            onMouseLeave={() => setVolHover(false)}
            className="flex items-center gap-1"
          >
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)] active:scale-95 transition cursor-pointer shrink-0"
            >
              {isMuted || volume === 0 ? (
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-5 sm:h-5 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 sm:w-5 sm:h-5 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>

            <div
              className={`hidden sm:flex relative items-center h-5 overflow-visible transition-all duration-200 ${
                volHover
                  ? "w-20 opacity-100 pr-1.5"
                  : "w-0 opacity-0 pointer-events-none"
              }`}
            >
              <div className="relative w-full h-1 rounded-full bg-[var(--border-subtle)]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[var(--lime)]"
                  style={{ width: `${volPct}%` }}
                />
              </div>
              <span
                style={{ left: `${volPct}%` }}
                className="pointer-events-none absolute -translate-x-1/2 w-3 h-3 rounded-full bg-[var(--lime)] shadow-[0_0_8px_var(--lime-shadow)]"
              />
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                aria-label="Volume"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          <span className="text-[11px] sm:text-xs text-[var(--muted)] tabular-nums select-none whitespace-nowrap">
            <span className="text-[var(--foreground)]">
              {formatTime(currentTime)}
            </span>{" "}
            / {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Speed popover */}
          <div ref={speedRef} className="relative">
            {speedOpen && (
              <div className="absolute bottom-11 right-0 z-40 w-24 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] p-1 shadow-2xl">
                {SPEED_OPTIONS.map((rate) => {
                  const active = playbackRate === rate;
                  return (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        onSelectRate?.(rate);
                        setSpeedOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium tabular-nums transition cursor-pointer ${
                        active
                          ? "bg-[var(--lime-soft)] text-[var(--lime)]"
                          : "text-[var(--foreground)] hover:bg-[var(--surface)]"
                      }`}
                    >
                      <span>{rate}x</span>
                      {active && <span>•</span>}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setSpeedOpen((v) => !v)}
              aria-label="Playback speed"
              className="h-7 sm:h-8 min-w-[2.75rem] sm:min-w-[3.25rem] px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-semibold tabular-nums text-[var(--foreground)] bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] hover:border-[var(--lime-border)] active:scale-95 transition cursor-pointer"
            >
              {playbackRate}x
            </button>
          </div>

          {/* Subtitles CC */}
          {hasSubtitles && (
            <button
              type="button"
              onClick={onToggleSubtitles}
              aria-label="Toggle subtitles"
              className={`h-7 sm:h-8 px-2 sm:px-2.5 rounded-full text-[11px] sm:text-xs font-bold tracking-wider transition active:scale-95 cursor-pointer ${
                showSubtitles
                  ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                  : "bg-[var(--surface-elevated)]/90 text-[var(--muted)] border border-[var(--border-subtle)] hover:text-[var(--foreground)]"
              }`}
            >
              CC
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
