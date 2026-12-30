"use client";

import { useEffect, useState } from "react";
import { useStudyPlayer } from "@/lib/useStudyPlayer";
import PlayerControls from "./PlayerControls";
import PlayerSubtitles from "./PlayerSubtitles";

export default function StudyPlayer({ videoUrl, subtitleUrl, title, onClose }) {
  const {
    containerRef,
    videoRef,
    videoEvents,
    isPlaying,
    isBuffering,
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
  const [textPop, setTextPop] = useState(false);
  const [seekBgVisible, setSeekBgVisible] = useState(false);

  useEffect(() => {
    if (!seekFeedback) {
      setSeekBgVisible(false);
      setArrowMove(false);
      return;
    }

    setArrowMove(false);
    setTextPop(true);
    setSeekBgVisible(true);

    const raf = requestAnimationFrame(() => {
      setArrowMove(true);
    });
    const popTimer = setTimeout(() => setTextPop(false), 180);
    const fadeTimer = setTimeout(() => setSeekBgVisible(false), 420);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(popTimer);
      clearTimeout(fadeTimer);
    };
  }, [seekFeedback]);

  const handleClosePlayer = async () => {
    try {
      const isFs =
        Boolean(document.fullscreenElement) ||
        Boolean(document.webkitFullscreenElement);
      if (isFs) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      }
    } catch {
      // ignore exit errors
    } finally {
      onClose?.();
    }
  };

  useEffect(() => {
    let wasFullscreen =
      Boolean(document.fullscreenElement) ||
      Boolean(document.webkitFullscreenElement);

    const onFsChange = () => {
      const isFs =
        Boolean(document.fullscreenElement) ||
        Boolean(document.webkitFullscreenElement);

      if (wasFullscreen && !isFs) {
        onClose?.();
      }
      wasFullscreen = isFs;
    };

    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, [onClose]);

  const isLeftSeek = seekFeedback?.side === "left";

  return (
    <div
      ref={containerRef}
      onMouseMove={actions.resetHideTimer}
      onTouchStart={actions.resetHideTimer}
      onClick={actions.handleSurfaceClick}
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

      {/* Pause payti qora dim */}
      <div
        className={`pointer-events-none absolute inset-0 z-10 bg-black/55 transition-opacity duration-300 ${
          !isPlaying && !isBuffering && !error ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 5s o'tkazilganda video chetiga qora gradient soya */}
      {seekFeedback && (
        <div
          key={`grad-${seekFeedback.id}`}
          className={`pointer-events-none absolute inset-y-0 z-15 w-1/3 transition-opacity duration-300 ${
            isLeftSeek
              ? "left-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent"
              : "right-0 bg-gradient-to-l from-black/75 via-black/30 to-transparent"
          } ${seekBgVisible ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {/* Top bar: ortga (←) + title */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 top-0 z-20 flex items-center gap-2.5 bg-gradient-to-b from-black/90 via-black/45 to-transparent px-3 sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-8 transition-opacity duration-300 ${
          showControls ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={handleClosePlayer}
          aria-label="Orqaga"
          className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-elevated)]/90 border border-[var(--border-subtle)] text-[var(--foreground)] hover:border-[var(--lime-border)] active:scale-95 transition cursor-pointer"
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

      {/* Markaziy Play tugmasi */}
      {!isPlaying && !isBuffering && !error && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              actions.togglePlay();
            }}
            aria-label="Play"
            className="pointer-events-auto group flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[var(--lime)] text-[var(--lime-ink)] border border-[var(--lime)] shadow-[0_0_24px_var(--lime-shadow)] hover:brightness-105 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 sm:w-7 sm:h-7 fill-current translate-x-0.5 transition-transform duration-200 group-hover:scale-110"
            >
              <path d="M6 4.5v15l13-7.5-13-7.5z" />
            </svg>
          </button>
        </div>
      )}

      {/* 5s bildirishnoma: fonsiz, to'liq oq, faqat icon 1 marta translateX */}
      {seekFeedback && (
        <div
          key={seekFeedback.id}
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 z-20 flex items-center gap-2 px-2 py-1 text-[var(--white)] transition-opacity duration-300 ${
            isLeftSeek ? "left-6 sm:left-14" : "right-6 sm:right-14"
          } ${seekBgVisible ? "opacity-100" : "opacity-0"}`}
        >
          {isLeftSeek ? (
            <>
              <svg
                viewBox="0 0 24 24"
                className={`w-6 h-6 sm:w-7 sm:h-7 fill-none stroke-current transition-transform duration-300 ease-out ${
                  arrowMove ? "-translate-x-3" : "translate-x-0"
                }`}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span
                className={`text-lg sm:text-2xl font-bold tabular-nums transition-transform duration-150 ${
                  textPop ? "scale-110" : "scale-100"
                }`}
              >
                -{seekFeedback.amount}s
              </span>
            </>
          ) : (
            <>
              <span
                className={`text-lg sm:text-2xl font-bold tabular-nums transition-transform duration-150 ${
                  textPop ? "scale-110" : "scale-100"
                }`}
              >
                +{seekFeedback.amount}s
              </span>
              <svg
                viewBox="0 0 24 24"
                className={`w-6 h-6 sm:w-7 sm:h-7 fill-none stroke-current transition-transform duration-300 ease-out ${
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

      {/* Buffering spinner */}
      {isBuffering && !error && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-8 h-8 sm:w-10 sm:h-10 border-4 border-[var(--lime)] border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error state */}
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
            Orqaga
          </button>
        </div>
      )}

      <PlayerSubtitles cue={activeCue} />

      <PlayerControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        buffered={buffered}
        volume={volume}
        isMuted={isMuted}
        playbackRate={playbackRate}
        showControls={showControls}
        showSubtitles={showSubtitles}
        hasSubtitles={hasSubtitles}
        onTogglePlay={actions.togglePlay}
        onSeekTo={actions.seekTo}
        onChangeVolume={actions.changeVolume}
        onToggleMute={actions.toggleMute}
        onSelectRate={actions.setPlaybackRate}
        onToggleSubtitles={actions.toggleSubtitles}
      />
    </div>
  );
}
