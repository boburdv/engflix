"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, findActiveCue, parseVTT } from "./playerUtils";

const RATES = [0.75, 1, 1.25, 1.5];
const SKIP_SECONDS = 5;
const CONTROLS_HIDE_DELAY = 2600;

export function useStudyPlayer({ videoUrl, subtitleUrl, onClose }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const lastTimeRef = useRef(0);
  const hideTimerRef = useRef(null);
  const tapTimerRef = useRef(null);
  const lastTapRef = useRef({ time: 0, side: null });
  const seekFeedbackTimerRef = useRef(null);
  const seekSeqRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [cues, setCues] = useState([]);
  const [seekFeedback, setSeekFeedback] = useState(null);
  const [error, setError] = useState(null);

  const activeCue = showSubtitles ? findActiveCue(cues, currentTime) : null;

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHideTimer = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      const v = videoRef.current;
      if (v && !v.paused && !v.ended) {
        setShowControls(false);
      }
    }, CONTROLS_HIDE_DELAY);
  }, [clearHideTimer]);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    scheduleHideTimer();
  }, [scheduleHideTimer]);

  useEffect(() => {
    if (!subtitleUrl) {
      setCues([]);
      return;
    }
    let active = true;
    fetch(subtitleUrl)
      .then((res) => {
        if (!res.ok) throw new Error("Subtitle load failed");
        return res.text();
      })
      .then((text) => {
        if (active) setCues(parseVTT(text));
      })
      .catch(() => {
        if (active) setCues([]);
      });

    return () => {
      active = false;
    };
  }, [subtitleUrl]);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setIsBuffering(true);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setError(null);
      const v = videoRef.current;
      if (!v) return;

      const resumeAt = lastTimeRef.current;
      v.load();

      const onLoaded = () => {
        if (resumeAt > 0 && Number.isFinite(v.duration)) {
          v.currentTime = clamp(resumeAt, 0, v.duration);
        }
        v.play().catch(() => {});
        v.removeEventListener("loadedmetadata", onLoaded);
      };

      v.addEventListener("loadedmetadata", onLoaded);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    let wasFullscreen =
      Boolean(document.fullscreenElement) ||
      Boolean(document.webkitFullscreenElement);

    const enterFs = async () => {
      try {
        if (el?.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el?.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      } catch {}
    };

    enterFs();

    const handleFsChange = () => {
      const isFs =
        Boolean(document.fullscreenElement) ||
        Boolean(document.webkitFullscreenElement);
      setIsFullscreen(isFs);

      if (wasFullscreen && !isFs) {
        try {
          screen.orientation?.unlock?.();
        } catch {}
        onClose?.();
      }
      wasFullscreen = isFs;
    };

    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
      try {
        screen.orientation?.unlock?.();
      } catch {}
      document.body.style.overflow = prevOverflow;
      clearHideTimer();
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
      if (seekFeedbackTimerRef.current)
        clearTimeout(seekFeedbackTimerRef.current);
    };
  }, [clearHideTimer, onClose]);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    const isFs =
      Boolean(document.fullscreenElement) ||
      Boolean(document.webkitFullscreenElement);

    try {
      if (!isFs) {
        if (el?.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el?.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      } else {
        try {
          screen.orientation?.unlock?.();
        } catch {}
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      }
    } catch {}
    resetHideTimer();
  }, [resetHideTimer]);

  const toggleLandscape = useCallback(async () => {
    const el = containerRef.current;
    const isFs =
      Boolean(document.fullscreenElement) ||
      Boolean(document.webkitFullscreenElement);

    try {
      if (!isFs) {
        if (el?.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el?.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      }
      const type = screen.orientation?.type || "";
      if (type.startsWith("landscape")) {
        screen.orientation?.unlock?.();
      } else {
        await screen.orientation?.lock?.("landscape");
      }
    } catch {}
    resetHideTimer();
  }, [resetHideTimer]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const seekBy = useCallback(
    (delta) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;
      const next = clamp(video.currentTime + delta, 0, video.duration);
      video.currentTime = next;
      lastTimeRef.current = next;
      setCurrentTime(next);

      const side = delta < 0 ? "left" : "right";
      const amount = Math.abs(delta);
      seekSeqRef.current += 1;

      setSeekFeedback((prev) => ({
        id: seekSeqRef.current,
        side,
        amount: prev && prev.side === side ? prev.amount + amount : amount,
      }));

      if (seekFeedbackTimerRef.current)
        clearTimeout(seekFeedbackTimerRef.current);
      seekFeedbackTimerRef.current = setTimeout(() => {
        setSeekFeedback(null);
      }, 1250);

      resetHideTimer();
    },
    [resetHideTimer],
  );

  const seekTo = useCallback(
    (time) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;
      const next = clamp(time, 0, video.duration);
      video.currentTime = next;
      lastTimeRef.current = next;
      setCurrentTime(next);
      resetHideTimer();
    },
    [resetHideTimer],
  );

  const changeVolume = useCallback(
    (val) => {
      const video = videoRef.current;
      if (!video) return;
      const next = clamp(val, 0, 1);
      video.volume = next;
      video.muted = next === 0;
      setVolume(next);
      setIsMuted(next === 0);
      resetHideTimer();
    },
    [resetHideTimer],
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 0.5;
      setVolume(0.5);
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const setPlaybackRate = useCallback(
    (rate) => {
      const next = RATES.includes(rate) ? rate : 1;
      const video = videoRef.current;
      if (video) {
        video.playbackRate = next;
      }
      setPlaybackRateState(next);
      resetHideTimer();
    },
    [resetHideTimer],
  );

  const cyclePlaybackRate = useCallback(() => {
    const idx = RATES.indexOf(playbackRate);
    const nextRate = RATES[(idx + 1) % RATES.length];
    setPlaybackRate(nextRate);
  }, [playbackRate, setPlaybackRate]);

  const toggleSubtitles = useCallback(() => {
    setShowSubtitles((v) => !v);
    resetHideTimer();
  }, [resetHideTimer]);

  const handlePointerMove = useCallback(
    (e) => {
      if (e.pointerType !== "mouse") return;
      resetHideTimer();
    },
    [resetHideTimer],
  );

  const handleSurfaceClick = useCallback(
    (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const side =
        x < rect.width * 0.42
          ? "left"
          : x > rect.width * 0.58
            ? "right"
            : "center";
      const now = Date.now();
      const isDoubleTap =
        side !== "center" &&
        lastTapRef.current.side === side &&
        now - lastTapRef.current.time < 280;

      if (isDoubleTap) {
        if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
        lastTapRef.current = { time: 0, side: null };
        seekBy(side === "left" ? -SKIP_SECONDS : SKIP_SECONDS);
        return;
      }

      lastTapRef.current = { time: now, side };
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
      tapTimerRef.current = setTimeout(() => {
        setShowControls((prev) => {
          const next = !prev;
          if (next) {
            scheduleHideTimer();
          } else {
            clearHideTimer();
          }
          return next;
        });
      }, 220);
    },
    [clearHideTimer, scheduleHideTimer, seekBy],
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        onClose?.();
        return;
      }
      if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        seekBy(-SKIP_SECONDS);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seekBy(SKIP_SECONDS);
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        toggleSubtitles();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, seekBy, toggleMute, togglePlay, toggleSubtitles]);

  const videoEvents = {
    onPlay: () => {
      setIsPlaying(true);
      setError(null);
      scheduleHideTimer();
    },
    onPause: () => {
      setIsPlaying(false);
      setShowControls(true);
      clearHideTimer();
    },
    onWaiting: () => setIsBuffering(true),
    onCanPlay: () => setIsBuffering(false),
    onLoadedMetadata: (e) => {
      setDuration(e.currentTarget.duration || 0);
      e.currentTarget.playbackRate = playbackRate;
      setIsBuffering(false);
      e.currentTarget.play().catch(() => {});
    },
    onTimeUpdate: (e) => {
      const v = e.currentTarget;
      setCurrentTime(v.currentTime);
      if (v.currentTime > 0) {
        lastTimeRef.current = v.currentTime;
      }
      if (v.buffered.length > 0 && v.duration > 0) {
        setBuffered(v.buffered.end(v.buffered.length - 1));
      }
    },
    onError: () => {
      setIsBuffering(false);
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        setIsOffline(true);
        return;
      }
      setError("Failed to load video. Check the link.");
    },
  };

  return {
    containerRef,
    videoRef,
    videoUrl,
    videoEvents,
    isPlaying,
    isBuffering,
    isOffline,
    isFullscreen,
    currentTime,
    duration,
    buffered,
    volume,
    isMuted,
    playbackRate,
    showControls,
    showSubtitles,
    hasSubtitles: cues.length > 0,
    activeCue,
    seekFeedback,
    error,
    actions: {
      togglePlay,
      seekTo,
      seekBy,
      changeVolume,
      toggleMute,
      setPlaybackRate,
      cyclePlaybackRate,
      toggleSubtitles,
      toggleFullscreen,
      toggleLandscape,
      resetHideTimer,
      handlePointerMove,
      handleSurfaceClick,
    },
  };
}
