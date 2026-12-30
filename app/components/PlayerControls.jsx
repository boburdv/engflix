"use client";

import { SPEEDS, formatTime } from "@/lib/playerUtils";

function ShortcutIcon({ keyId }) {
  switch (keyId) {
    case "play":
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
          <path d="M8 5.5v13l11-6.5L8 5.5Z" />
        </svg>
      );
    case "back":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="w-4 h-4"
        >
          <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
        </svg>
      );
    case "forward":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="w-4 h-4"
        >
          <path d="M13 17l5-5-5-5M6 17l5-5-5-5" />
        </svg>
      );
    case "mute":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="w-4 h-4"
        >
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      );
    case "cc":
      return <span className="text-[11px] font-bold leading-none">CC</span>;
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          className="w-4 h-4"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
  }
}

export default function PlayerControls({
  visible,
  isPlaying,
  currentTime,
  duration,
  bufferedEnd,
  volume,
  isMuted,
  playbackRate,
  ccEnabled,
  hasSubtitles,
  speedMenuOpen,
  showHelp,
  hoverTime,
  hoverX,
  shortcuts,
  speedWrapRef,
  helpWrapRef,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onSeekInput,
  onSeekHover,
  onToggleSpeedMenu,
  onSpeedChange,
  onToggleSubtitles,
  onToggleHelpMenu,
}) {
  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const bufferedPct =
    duration > 0 ? Math.min(100, (bufferedEnd / duration) * 100) : 0;
  const volumePct = isMuted ? 0 : Math.min(100, Math.max(0, volume * 100));

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`fixed inset-x-0 bottom-0 z-30 px-3 sm:px-7 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-5 pt-10 bg-gradient-to-t from-black/95 via-black/55 to-transparent transition-all duration-200 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-2 pointer-events-none"
      }`}
    >
      <div
        onMouseMove={(e) => {
          if (!duration) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / rect.width),
          );
          onSeekHover(ratio * duration, e.clientX - rect.left);
        }}
        onMouseLeave={() => onSeekHover(null, 0)}
        className="group/bar relative h-5 flex items-center cursor-pointer mb-1.5 sm:mb-2"
      >
        {hoverTime !== null && duration > 0 && (
          <div
            style={{ left: `${hoverX}px` }}
            className="hidden sm:block pointer-events-none absolute -top-7 -translate-x-1/2 rounded-full bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--lime)]"
          >
            {formatTime(hoverTime)}
          </div>
        )}

        <div className="relative w-full h-[3px] group-hover/bar:h-[5px] rounded-full bg-white/20 transition-all duration-150">
          <div
            style={{ width: `${bufferedPct}%` }}
            className="absolute inset-y-0 left-0 rounded-full bg-white/35"
          />
          <div
            style={{ width: `${progressPct}%` }}
            className="relative h-full rounded-full bg-[var(--lime)]"
          >
            <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-[var(--lime)] shadow-[0_0_10px_var(--lime-shadow)] scale-0 group-hover/bar:scale-100 transition-transform duration-150" />
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          aria-label="Seek timeline"
          onChange={(e) => onSeekInput(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-3 text-white">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface)]/80 backdrop-blur-md border border-[var(--border-subtle)] hover:border-[var(--lime-border)] hover:text-[var(--lime)] active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M6.5 5h3.5v14H6.5zm7.5 0h3.5v14H14z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current ml-0.5">
                <path d="M8 5.5v13l11-6.5L8 5.5Z" />
              </svg>
            )}
          </button>

          <div className="group/vol flex items-center overflow-visible">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface)]/80 backdrop-blur-md border border-[var(--border-subtle)] text-white hover:border-[var(--lime-border)] hover:text-[var(--lime)] active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
            >
              {isMuted || volume === 0 ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4"
                >
                  <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                  <path d="m23 9-6 6M17 9l6 6" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4"
                >
                  <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                </svg>
              )}
            </button>
            <div className="hidden sm:flex items-center overflow-visible max-w-0 opacity-0 group-hover/vol:max-w-[78px] group-hover/vol:opacity-100 group-hover/vol:ml-2.5 group-hover/vol:mr-1.5 transition-all duration-300 ease-out">
              <div className="relative w-16 h-5 flex items-center overflow-visible cursor-pointer">
                <div className="relative w-full h-[3px] rounded-full bg-white/20 overflow-visible">
                  <div
                    style={{ width: `${volumePct}%` }}
                    className="relative h-full rounded-full bg-[var(--lime)] overflow-visible"
                  >
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3 h-3 rounded-full bg-[var(--lime)] shadow-[0_0_10px_var(--lime-shadow)]" />
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={isMuted ? 0 : volume}
                  aria-label="Volume"
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <span className="text-[11px] sm:text-xs tabular-nums text-white/90 ml-0.5 sm:ml-1 truncate">
            {formatTime(currentTime)}
            <span className="text-white/40 mx-1">/</span>
            <span className="text-white/55">{formatTime(duration)}</span>
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div ref={speedWrapRef} className="relative">
            <button
              type="button"
              onClick={onToggleSpeedMenu}
              className={`h-9 px-3 sm:px-3.5 rounded-full text-xs font-semibold tabular-nums border transition-all duration-200 active:scale-95 cursor-pointer ${
                playbackRate !== 1 || speedMenuOpen
                  ? "bg-[var(--lime-soft)] text-[var(--lime)] border-[var(--lime-border)]"
                  : "bg-[var(--surface)]/80 backdrop-blur-md text-white border-[var(--border-subtle)] hover:border-[var(--lime-border)] hover:text-[var(--lime)]"
              }`}
            >
              {playbackRate}x
            </button>
            {speedMenuOpen && (
              <div className="fixed right-[max(0.75rem,env(safe-area-inset-right))] bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:absolute sm:right-0 sm:bottom-full sm:mb-5 w-24 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[var(--border-subtle)] p-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] z-40">
                {SPEEDS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onSpeedChange(rate)}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-full text-xs transition-colors cursor-pointer ${
                      playbackRate === rate
                        ? "bg-[var(--lime-soft)] text-[var(--lime)] font-semibold"
                        : "text-white/85 hover:bg-white/10"
                    }`}
                  >
                    <span className="tabular-nums">{rate}x</span>
                    {playbackRate === rate && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--lime)]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {hasSubtitles && (
            <button
              type="button"
              onClick={onToggleSubtitles}
              aria-label="Toggle subtitles"
              title="Subtitles (C)"
              className={`h-9 px-3 sm:px-3.5 rounded-full text-xs font-bold border transition-all duration-200 active:scale-95 cursor-pointer ${
                ccEnabled
                  ? "bg-[var(--lime)] text-[var(--lime-ink)] border-[var(--lime)] shadow-[0_4px_15px_var(--lime-shadow)]"
                  : "bg-[var(--surface)]/80 backdrop-blur-md text-white/80 border-[var(--border-subtle)] hover:border-[var(--lime-border)] hover:text-[var(--lime)]"
              }`}
            >
              CC
            </button>
          )}

          <div ref={helpWrapRef} className="relative">
            <button
              type="button"
              onClick={onToggleHelpMenu}
              aria-label="Help"
              title="Controls"
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-200 active:scale-95 cursor-pointer ${
                showHelp
                  ? "bg-[var(--lime)] text-[var(--lime-ink)] border-[var(--lime)] shadow-[0_4px_15px_var(--lime-shadow)]"
                  : "bg-[var(--surface)]/80 backdrop-blur-md text-white/90 border-[var(--border-subtle)] hover:border-[var(--lime-border)] hover:text-[var(--lime)]"
              }`}
            >
              ?
            </button>

            {showHelp && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:absolute sm:inset-auto sm:right-0 sm:bottom-full sm:mb-5 sm:w-72 max-h-[68dvh] overflow-y-auto no-scrollbar rounded-2xl bg-[var(--surface)]/95 backdrop-blur-xl border border-[var(--border-subtle)] p-3 shadow-[0_18px_44px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] text-[13px] text-white z-40"
              >
                <p className="px-2 pb-2 text-[11px] uppercase tracking-wider font-semibold text-[var(--lime)] border-b border-[var(--border-subtle)] sticky top-0 bg-[var(--surface)]/95 z-10">
                  Controls
                </p>
                <div className="mt-1.5 space-y-1">
                  {shortcuts.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-xl hover:bg-white/10 transition cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-white/[0.06] border border-[var(--border-subtle)] text-[var(--lime)] flex items-center justify-center shrink-0">
                          <ShortcutIcon keyId={item.keyId} />
                        </span>
                        <span className="text-white font-medium truncate">
                          {item.label}
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-[var(--lime)] shrink-0">
                        {item.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
