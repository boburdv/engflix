"use client";

import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/playerUtils";

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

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
  isLandscape,
  onTogglePlay,
  onSeekTo,
  onChangeVolume,
  onToggleMute,
  onSelectRate,
  onToggleSubtitles,
  onToggleLandscape,
  onOpenHelp,
  onSettingsOpenChange,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [desktopSpeedOpen, setDesktopSpeedOpen] = useState(false);
  const [volOpen, setVolOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const desktopSettingsRef = useRef(null);
  const mobileSettingsRef = useRef(null);
  const desktopSpeedRef = useRef(null);
  const volRef = useRef(null);
  const volCloseTimerRef = useRef(null);

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;
  const bufferedPct = duration > 0 ? (buffered / duration) * 100 : 0;
  const volPct = isMuted ? 0 : Math.round(volume * 100);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    onSettingsOpenChange?.(settingsOpen || desktopSpeedOpen || volOpen);
  }, [settingsOpen, desktopSpeedOpen, volOpen, onSettingsOpenChange]);

  useEffect(() => {
    if (!settingsOpen && !desktopSpeedOpen && !volOpen) return;
    const onDocClick = (e) => {
      const insideDesktopSettings = desktopSettingsRef.current?.contains(
        e.target,
      );
      const insideMobileSettings = mobileSettingsRef.current?.contains(
        e.target,
      );
      const insideDesktopSpeed = desktopSpeedRef.current?.contains(e.target);
      const insideVol = volRef.current?.contains(e.target);

      if (settingsOpen && !insideDesktopSettings && !insideMobileSettings) {
        setSettingsOpen(false);
      }
      if (desktopSpeedOpen && !insideDesktopSpeed) {
        setDesktopSpeedOpen(false);
      }
      if (volOpen && !insideVol) {
        setVolOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDocClick);
    return () => document.removeEventListener("pointerdown", onDocClick);
  }, [settingsOpen, desktopSpeedOpen, volOpen]);

  useEffect(() => {
    if (!showControls) {
      setSettingsOpen(false);
      setDesktopSpeedOpen(false);
      setVolOpen(false);
    }
  }, [showControls]);

  useEffect(() => {
    if (!volOpen) return;
    const timer = setTimeout(() => setVolOpen(false), 3500);
    return () => clearTimeout(timer);
  }, [volOpen, volume, isMuted]);

  useEffect(() => {
    return () => {
      if (volCloseTimerRef.current) clearTimeout(volCloseTimerRef.current);
    };
  }, []);

  const handleVolMouseEnter = () => {
    if (!isDesktop) return;
    if (volCloseTimerRef.current) clearTimeout(volCloseTimerRef.current);
    setSettingsOpen(false);
    setDesktopSpeedOpen(false);
    setVolOpen(true);
  };

  const handleVolMouseLeave = () => {
    if (!isDesktop) return;
    if (volCloseTimerRef.current) clearTimeout(volCloseTimerRef.current);
    volCloseTimerRef.current = setTimeout(() => setVolOpen(false), 260);
  };

  const handleVolButtonClick = () => {
    if (isDesktop) {
      onToggleMute?.();
      setVolOpen(true);
      return;
    }
    setSettingsOpen(false);
    setDesktopSpeedOpen(false);
    setVolOpen((v) => !v);
  };

  const showMobileControls = !isDesktop || isLandscape;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/60 to-transparent pt-8 pb-[max(0.6rem,env(safe-area-inset-bottom))] px-3 sm:px-6 transition-all duration-300 ease-out ${
        showControls
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-2 pointer-events-none"
      }`}
    >
      <div className="group/seek relative mb-2 flex items-center h-4 sm:h-5 cursor-pointer touch-none">
        <div className="relative w-full h-1 group-hover/seek:h-1.5 rounded-full bg-[var(--border-subtle)] transition-all duration-150">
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
          className="pointer-events-none absolute -translate-x-1/2 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-[var(--lime)]"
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

      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--lime)] hover:border-[var(--lime-border)] active:scale-95 transition-colors duration-150 cursor-pointer shrink-0"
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

          <div
            ref={volRef}
            onMouseEnter={handleVolMouseEnter}
            onMouseLeave={handleVolMouseLeave}
            className="flex items-center shrink-0"
          >
            <button
              type="button"
              onClick={handleVolButtonClick}
              aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)] active:scale-95 transition-colors duration-150 cursor-pointer shrink-0"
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
              className={`flex relative items-center h-5 transition-all duration-150 ${
                volOpen
                  ? "w-16 sm:w-20 ml-2 mr-2.5 px-2 opacity-100"
                  : "w-0 ml-0 mr-0 px-0 opacity-0 pointer-events-none overflow-hidden"
              }`}
            >
              <div className="relative w-full h-1 rounded-full bg-[var(--border-subtle)]">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-[var(--lime)]"
                  style={{ width: `${volPct}%` }}
                />
                <span
                  style={{ left: `${volPct}%` }}
                  className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[var(--lime)]"
                />
              </div>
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

          <span className="text-[10px] sm:text-xs text-[var(--muted)] tabular-nums select-none whitespace-nowrap">
            <span className="text-[var(--foreground)]">
              {formatTime(currentTime)}
            </span>{" "}
            / {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {!showMobileControls && (
            <div ref={desktopSpeedRef} className="relative">
              {desktopSpeedOpen && (
                <div className="absolute bottom-11 right-0 z-40 w-24 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] p-1 shadow-2xl">
                  {SPEED_OPTIONS.map((rate) => {
                    const active = playbackRate === rate;
                    return (
                      <button
                        key={rate}
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectRate?.(rate);
                          setDesktopSpeedOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                          active
                            ? "bg-[var(--lime-soft)] text-[var(--lime)]"
                            : "text-[var(--foreground)] hover:bg-[var(--surface)]"
                        }`}
                      >
                        <span>{rate}x</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  setVolOpen(false);
                  setDesktopSpeedOpen((v) => !v);
                }}
                aria-label="Playback speed"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold tracking-tight tabular-nums text-[var(--foreground)] bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] hover:border-[var(--lime-border)] active:scale-95 transition-colors duration-150 cursor-pointer"
              >
                {playbackRate}x
              </button>
            </div>
          )}

          {!showMobileControls && (
            <div ref={desktopSettingsRef} className="relative">
              {settingsOpen && (
                <div className="absolute bottom-11 right-0 z-40 w-44 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] p-1.5 shadow-2xl space-y-1">
                  {hasSubtitles && (
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSubtitles?.();
                        setSettingsOpen(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface)] transition-colors duration-150 cursor-pointer"
                    >
                      <span>Subtitles (CC)</span>
                      <span
                        className={
                          showSubtitles
                            ? "text-[var(--lime)]"
                            : "text-[var(--muted)]"
                        }
                      >
                        {showSubtitles ? "On" : "Off"}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSettingsOpen(false);
                      onOpenHelp?.();
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface)] transition-colors duration-150 cursor-pointer"
                  >
                    <span>Controls guide</span>
                    <span className="text-[var(--muted)]">?</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setDesktopSpeedOpen(false);
                  setVolOpen(false);
                  setSettingsOpen((v) => !v);
                }}
                aria-label="Player settings"
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)] active:scale-95 transition-colors duration-150 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>
            </div>
          )}

          {showMobileControls && (
            <button
              type="button"
              onClick={onToggleLandscape}
              aria-label={isLandscape ? "Back to reels" : "Rotate to landscape"}
              className={`flex h-8 w-8 items-center justify-center rounded-full border active:scale-95 transition-colors duration-150 cursor-pointer ${
                isLandscape
                  ? "bg-[var(--lime-soft)] border-[var(--lime-border)] text-[var(--lime)]"
                  : "bg-[var(--surface-elevated)]/90 border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)]"
              }`}
            >
              {isLandscape ? (
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="7" y="3" width="10" height="18" rx="2" />
                  <path d="M12 17h.01" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="6" width="18" height="12" rx="2" />
                  <path d="M16 3l3 3-3 3" />
                  <path d="M19 6h-5" />
                </svg>
              )}
            </button>
          )}

          {showMobileControls && (
            <div ref={mobileSettingsRef} className="relative">
              {settingsOpen && (
                <div className="absolute bottom-11 right-0 z-40 w-48 rounded-2xl bg-[var(--surface-elevated)] border border-[var(--border-subtle)] p-2 shadow-2xl space-y-2">
                  <div>
                    <p className="px-2 py-1 text-[10px] uppercase tracking-wider text-[var(--muted)]">
                      Speed
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {SPEED_OPTIONS.map((rate) => {
                        const active = playbackRate === rate;
                        return (
                          <button
                            key={rate}
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectRate?.(rate);
                              setSettingsOpen(false);
                            }}
                            className={`px-2 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                              active
                                ? "bg-[var(--lime-soft)] text-[var(--lime)]"
                                : "text-[var(--foreground)] hover:bg-[var(--surface)]"
                            }`}
                          >
                            {rate}x
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {hasSubtitles && (
                    <div className="border-t border-[var(--border-subtle)] pt-1.5">
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSubtitles?.();
                          setSettingsOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface)] transition-colors duration-150 cursor-pointer"
                      >
                        <span>Subtitles (CC)</span>
                        <span
                          className={
                            showSubtitles
                              ? "text-[var(--lime)]"
                              : "text-[var(--muted)]"
                          }
                        >
                          {showSubtitles ? "On" : "Off"}
                        </span>
                      </button>
                    </div>
                  )}

                  <div className="border-t border-[var(--border-subtle)] pt-1.5">
                    <button
                      type="button"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSettingsOpen(false);
                        onOpenHelp?.();
                      }}
                      className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface)] transition-colors duration-150 cursor-pointer"
                    >
                      <span>Controls guide</span>
                      <span className="text-[var(--muted)]">?</span>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setVolOpen(false);
                  setSettingsOpen((v) => !v);
                }}
                aria-label="Player settings"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)] active:scale-95 transition-colors duration-150 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-none stroke-current"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
