"use client";

import { useEffect, useState } from "react";
import { useStudyPlayer } from "@/lib/useStudyPlayer";
import PlayerControls from "./PlayerControls";
import PlayerSubtitles from "./PlayerSubtitles";

const GUIDE_ITEMS = [
  { label: "Play / Pause", shortcut: "Space / K" },
  { label: "Seek -5s / +5s", shortcut: "← / → · Double tap" },
  { label: "Mute / Unmute", shortcut: "M" },
  { label: "Subtitles", shortcut: "C" },
  { label: "Exit player", shortcut: "Esc" },
];

export default function StudyPlayer({ videoUrl, subtitleUrl, title, onClose }) {
  const {
    containerRef,
    videoRef,
    videoEvents,
    isPlaying,
    isBuffering,
    isOffline,
    currentTime,
    duration,
    buffered,
    volume,
    isMuted,
    playbackRate,
    showControls,
    showSubtitles,
    hasSubtitles,
    activeCue,
    seekFeedback,
    error,
    actions,
  } = useStudyPlayer({ videoUrl, subtitleUrl, onClose });

  const [arrowMove, setArrowMove] = useState(false);
  const [seekBgVisible, setSeekBgVisible] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpMounted, setHelpMounted] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  useEffect(() => {
    const syncOrientation = () => {
      const orientationType = window.screen?.orientation?.type || "";
      const angle = window.screen?.orientation?.angle;
      const isTypeLandscape = orientationType.startsWith("landscape");
      const isAngleLandscape =
        typeof angle === "number" && Math.abs(angle) === 90;
      const isAspectLandscape = window.innerWidth > window.innerHeight;
      const isFs =
        Boolean(document.fullscreenElement) ||
        Boolean(document.webkitFullscreenElement);
      setIsLandscape(
        isTypeLandscape || isAngleLandscape || (isFs && isAspectLandscape),
      );
    };

    syncOrientation();
    window.addEventListener("resize", syncOrientation);
    window.addEventListener("orientationchange", syncOrientation);
    window.screen?.orientation?.addEventListener?.("change", syncOrientation);
    document.addEventListener("fullscreenchange", syncOrientation);
    document.addEventListener("webkitfullscreenchange", syncOrientation);

    return () => {
      window.removeEventListener("resize", syncOrientation);
      window.removeEventListener("orientationchange", syncOrientation);
      window.screen?.orientation?.removeEventListener?.(
        "change",
        syncOrientation,
      );
      document.removeEventListener("fullscreenchange", syncOrientation);
      document.removeEventListener("webkitfullscreenchange", syncOrientation);
    };
  }, []);

  useEffect(() => {
    if (!seekFeedback) {
      setSeekBgVisible(false);
      setArrowMove(false);
      return;
    }

    setArrowMove(false);
    setSeekBgVisible(true);

    const raf = requestAnimationFrame(() => {
      setArrowMove(true);
    });
    const fadeTimer = setTimeout(() => setSeekBgVisible(false), 780);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(fadeTimer);
    };
  }, [seekFeedback]);

  useEffect(() => {
    if (helpOpen) {
      setHelpMounted(true);
      const raf = requestAnimationFrame(() => setHelpVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    setHelpVisible(false);
    const timer = setTimeout(() => setHelpMounted(false), 180);
    return () => clearTimeout(timer);
  }, [helpOpen]);

  useEffect(() => {
    if (!helpOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setHelpOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [helpOpen]);

  const handleClosePlayer = async () => {
    try {
      screen.orientation?.unlock?.();
    } catch {}
    try {
      const isFs =
        Boolean(document.fullscreenElement) ||
        Boolean(document.webkitFullscreenElement);
      if (isFs) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      }
    } catch {
    } finally {
      onClose?.();
    }
  };

  const handleToggleLandscape = async () => {
    await actions.toggleLandscape?.();
    if (isLandscape) {
      try {
        screen.orientation?.unlock?.();
      } catch {}
      try {
        const isFs =
          Boolean(document.fullscreenElement) ||
          Boolean(document.webkitFullscreenElement);
        if (isFs) {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            await document.webkitExitFullscreen();
          }
        }
      } catch {}
    }
  };

  const isLeftSeek = seekFeedback?.side === "left";
  const controlsVisible = (showControls || menuOpen) && !helpOpen;

  return (
    <div
      ref={containerRef}
      onPointerMove={helpOpen ? undefined : actions.handlePointerMove}
      onClick={helpOpen ? undefined : actions.handleSurfaceClick}
      className="fixed inset-0 z-[100] bg-black overflow-hidden select-none touch-manipulation"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        playsInline
        crossOrigin="anonymous"
        preload="metadata"
        className="w-full h-full object-contain"
        {...videoEvents}
      />

      <div
        className={`pointer-events-none absolute inset-0 z-10 bg-black/55 transition-opacity duration-350 ease-out ${
          !isPlaying && !isBuffering && !error ? "opacity-100" : "opacity-0"
        }`}
      />

      {seekFeedback && (
        <div
          key={`grad-${seekFeedback.id}`}
          className={`pointer-events-none absolute inset-y-0 z-15 w-1/3 transition-opacity duration-500 ease-out ${
            isLeftSeek
              ? "left-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent"
              : "right-0 bg-gradient-to-l from-black/75 via-black/30 to-transparent"
          } ${seekBgVisible ? "opacity-100" : "opacity-0"}`}
        />
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 top-0 z-20 flex items-center gap-2.5 bg-gradient-to-b from-black/90 via-black/45 to-transparent px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-8 transition-all duration-350 ease-out ${
          controlsVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={handleClosePlayer}
          aria-label="Back"
          className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)] active:scale-95 transition-colors duration-150 cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 sm:w-5 sm:h-5 fill-none stroke-current"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {title && (
          <p className="text-xs sm:text-sm font-medium text-[var(--foreground)] truncate">
            {title}
          </p>
        )}
      </div>

      <div
        className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-all duration-350 ease-out ${
          controlsVisible && !isBuffering && !error && !isOffline
            ? "opacity-100 scale-100"
            : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            actions.togglePlay();
          }}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="pointer-events-auto flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[var(--lime)] text-[var(--lime-ink)] border border-[var(--lime)] active:scale-95 transition-transform duration-150 cursor-pointer"
        >
          {isPlaying ? (
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 sm:w-7 sm:h-7 fill-current"
            >
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 sm:w-7 sm:h-7 fill-current translate-x-0.5"
            >
              <path d="M6 4.5v15l13-7.5-13-7.5z" />
            </svg>
          )}
        </button>
      </div>

      {seekFeedback && (
        <div
          key={seekFeedback.id}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 z-20 flex items-center gap-2 px-2 py-1 text-[var(--white)] transition-opacity duration-500 ease-out ${
            isLeftSeek ? "left-6 sm:left-14" : "right-6 sm:right-14"
          } ${seekBgVisible ? "opacity-100" : "opacity-0"}`}
        >
          {isLeftSeek ? (
            <>
              <svg
                viewBox="0 0 24 24"
                className={`w-6 h-6 sm:w-7 sm:h-7 fill-none stroke-current transition-transform duration-500 ease-out ${
                  arrowMove ? "-translate-x-3" : "translate-x-0"
                }`}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span className="text-lg sm:text-2xl font-bold tabular-nums">
                -{seekFeedback.amount}s
              </span>
            </>
          ) : (
            <>
              <span className="text-lg sm:text-2xl font-bold tabular-nums">
                +{seekFeedback.amount}s
              </span>
              <svg
                viewBox="0 0 24 24"
                className={`w-6 h-6 sm:w-7 sm:h-7 fill-none stroke-current transition-transform duration-500 ease-out ${
                  arrowMove ? "translate-x-3" : "translate-x-0"
                }`}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </>
          )}
        </div>
      )}

      {(isBuffering || isOffline) && !error && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5">
          <div className="w-8 h-8 sm:w-10 sm:h-10 border-4 border-[var(--lime)] border-t-transparent rounded-full animate-spin" />
          {isOffline && (
            <p className="rounded-full bg-black/75 px-3 py-1 text-xs text-white/85">
              Connection lost. Reconnecting...
            </p>
          )}
        </div>
      )}

      {error && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/90 px-6 text-center"
        >
          <p className="text-xs sm:text-sm text-[var(--foreground)]">{error}</p>
          <button
            type="button"
            onClick={handleClosePlayer}
            className="rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold bg-[var(--lime)] text-[var(--lime-ink)] cursor-pointer"
          >
            Back
          </button>
        </div>
      )}

      <PlayerSubtitles cue={activeCue} isLandscape={isLandscape} />

      <PlayerControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        buffered={buffered}
        volume={volume}
        isMuted={isMuted}
        playbackRate={playbackRate}
        showControls={controlsVisible}
        showSubtitles={showSubtitles}
        hasSubtitles={hasSubtitles}
        isLandscape={isLandscape}
        onTogglePlay={actions.togglePlay}
        onSeekTo={actions.seekTo}
        onChangeVolume={actions.changeVolume}
        onToggleMute={actions.toggleMute}
        onSelectRate={actions.setPlaybackRate}
        onToggleSubtitles={actions.toggleSubtitles}
        onToggleLandscape={handleToggleLandscape}
        onOpenHelp={() => setHelpOpen(true)}
        onSettingsOpenChange={setMenuOpen}
      />

      {helpMounted && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            setHelpOpen(false);
          }}
          className={`fixed inset-0 z-[120] flex items-center justify-center px-3 sm:px-4 transition-opacity duration-200 ${
            helpVisible
              ? "bg-black/75 opacity-100"
              : "bg-black/0 opacity-0 pointer-events-none"
          }`}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[92vw] sm:max-w-sm rounded-2xl bg-[var(--surface-elevated)]/95 border border-[var(--lime-border)]/40 p-4 sm:p-5 shadow-2xl transition-all duration-200 ease-out ${
              helpVisible
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-95 translate-y-2"
            }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-sm sm:text-base font-semibold tracking-tight text-[var(--foreground)]">
                Controls guide
              </h2>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] text-xs sm:text-[13px]">
              {GUIDE_ITEMS.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="text-[var(--muted)]">{item.label}</span>
                  <span className="rounded-md bg-[var(--surface)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] sm:text-xs text-[var(--lime)] whitespace-nowrap">
                    {item.shortcut}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
