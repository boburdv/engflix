"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  SPEEDS,
  SPEED_STORAGE_KEY,
  VOCAB_STORAGE_KEY,
  decodeHtmlEntities,
  isTimeBuffered,
  parseVttCues,
  translateWordEnToUz,
} from "@/lib/playerUtils";

export default function useStudyPlayer({ videoUrl, subtitleUrl, onClose }) {
  const playerWrapRef = useRef(null);
  const videoRef = useRef(null);
  const speedWrapRef = useRef(null);
  const vocabWrapRef = useRef(null);
  const vocabBtnRef = useRef(null);
  const helpWrapRef = useRef(null);
  const hideControlsTimer = useRef(null);
  const enteredNativeFsRef = useRef(false);

  const hoverPausedRef = useRef(false);
  const wordPausedRef = useRef(false);

  const singleTapTimerRef = useRef(null);
  const lastTapRef = useRef({ time: 0, side: null });
  const seekRippleTimerRef = useRef(null);
  const seekFadeTimerRef = useRef(null);
  const seekRippleSideRef = useRef(null);
  const vocabPulseTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [networkNotice, setNetworkNotice] = useState("");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [ccEnabled, setCcEnabled] = useState(true);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showVocab, setShowVocab] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [seekRipple, setSeekRipple] = useState(null);
  const [seekLeaving, setSeekLeaving] = useState(false);
  const [seekSeq, setSeekSeq] = useState(0);
  const [seekAccum, setSeekAccum] = useState(0);
  const [hoverTime, setHoverTime] = useState(null);
  const [hoverX, setHoverX] = useState(0);

  const [cues, setCues] = useState([]);
  const [activeCue, setActiveCue] = useState(null);
  const [selectedWord, setSelectedWord] = useState(null);
  const [selectedWordIdx, setSelectedWordIdx] = useState(null);
  const [translation, setTranslation] = useState("");
  const [translating, setTranslating] = useState(false);
  const [savedWords, setSavedWords] = useState([]);
  const [flyingWords, setFlyingWords] = useState([]);
  const [vocabPulse, setVocabPulse] = useState(false);

  // Saqlangan tezlik va lug'atni yuklash
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(SPEED_STORAGE_KEY));
      if (SPEEDS.includes(saved)) setPlaybackRate(saved);
    } catch {}

    try {
      const raw = localStorage.getItem(VOCAB_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedWords(
            parsed.map((item) => ({
              ...item,
              translation: decodeHtmlEntities(item.translation || ""),
            })),
          );
        }
      }
    } catch {}
  }, []);

  const persistVocab = useCallback((nextList) => {
    setSavedWords(nextList);
    try {
      localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
  }, []);

  // Fullscreen ochish va scrollni bloklash
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const wrap = playerWrapRef.current;
    if (wrap) {
      try {
        if (wrap.requestFullscreen && !document.fullscreenElement) {
          wrap
            .requestFullscreen()
            .then(() => {
              enteredNativeFsRef.current = true;
              if (screen.orientation?.lock) {
                screen.orientation.lock("landscape").catch(() => {});
              }
            })
            .catch(() => {});
        } else if (
          wrap.webkitRequestFullscreen &&
          !document.webkitFullscreenElement
        ) {
          wrap.webkitRequestFullscreen();
          enteredNativeFsRef.current = true;
        }
      } catch {}
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Subtitr faylini yuklab parse qilish
  useEffect(() => {
    setCues([]);
    setActiveCue(null);
    if (!subtitleUrl) return;

    let active = true;
    const controller = new AbortController();

    fetch(subtitleUrl, { signal: controller.signal, cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.text();
      })
      .then((txt) => {
        if (active) setCues(parseVttCues(txt));
      })
      .catch((err) => {
        if (err?.name !== "AbortError" && active) setCues([]);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [subtitleUrl]);

  // Joriy vaqtga mos subtitr qatorini topish
  useEffect(() => {
    if (!ccEnabled) {
      setActiveCue(null);
      return;
    }
    if (cues.length > 0) {
      setActiveCue(
        cues.find((c) => currentTime >= c.start && currentTime <= c.end) ||
          null,
      );
      return;
    }
    const track = videoRef.current?.textTracks?.[0];
    const activeTrackCue = track?.activeCues?.[0];
    setActiveCue(
      activeTrackCue?.text
        ? {
            start: activeTrackCue.startTime,
            end: activeTrackCue.endTime,
            text: decodeHtmlEntities(activeTrackCue.text),
          }
        : null,
    );
  }, [ccEnabled, cues, currentTime]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (speedWrapRef.current && !speedWrapRef.current.contains(e.target)) {
        setSpeedMenuOpen(false);
      }
      if (vocabWrapRef.current && !vocabWrapRef.current.contains(e.target)) {
        setShowVocab(false);
      }
      if (helpWrapRef.current && !helpWrapRef.current.contains(e.target)) {
        setShowHelp(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const closeWordPopover = useCallback((resumeIfNeeded = true) => {
    setSelectedWord(null);
    setSelectedWordIdx(null);
    setTranslation("");
    setTranslating(false);
    const shouldResume = wordPausedRef.current;
    wordPausedRef.current = false;
    hoverPausedRef.current = false;
    const vid = videoRef.current;
    if (resumeIfNeeded && shouldResume && vid?.paused) {
      vid.play().catch(() => {});
    }
  }, []);

  const closePlayer = useCallback(() => {
    [
      singleTapTimerRef,
      seekRippleTimerRef,
      seekFadeTimerRef,
      hideControlsTimer,
      vocabPulseTimerRef,
    ].forEach((ref) => {
      if (ref.current) clearTimeout(ref.current);
    });

    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }

    try {
      if (screen.orientation?.unlock) screen.orientation.unlock();
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if (
        document.webkitFullscreenElement &&
        document.webkitExitFullscreen
      ) {
        document.webkitExitFullscreen();
      }
    } catch {}

    onClose();
  }, [onClose]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(
        document.fullscreenElement || document.webkitFullscreenElement,
      );
      if (active) enteredNativeFsRef.current = true;
      else if (enteredNativeFsRef.current) closePlayer();
    };
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFsChange);
      document.removeEventListener("webkitfullscreenchange", onFsChange);
    };
  }, [closePlayer]);

  const bumpControls = useCallback(() => {
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    if (
      isPlaying &&
      !speedMenuOpen &&
      !showHelp &&
      !showVocab &&
      !selectedWord
    ) {
      hideControlsTimer.current = setTimeout(() => {
        setShowControls(false);
      }, 4500);
    }
  }, [isPlaying, speedMenuOpen, showHelp, showVocab, selectedWord]);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (selectedWord) {
      closeWordPopover(true);
      bumpControls();
      return;
    }
    hoverPausedRef.current = false;
    wordPausedRef.current = false;
    if (vid.paused) vid.play().catch(() => {});
    else vid.pause();
    bumpControls();
  }, [selectedWord, closeWordPopover, bumpControls]);

  const seekBy = useCallback(
    (delta, sideOverride = null) => {
      const vid = videoRef.current;
      if (!vid) return;
      const next = Math.max(
        0,
        Math.min(vid.duration || 0, vid.currentTime + delta),
      );
      vid.currentTime = next;
      setCurrentTime(next);
      setIsBuffering(!isTimeBuffered(vid, next));

      const side = sideOverride || (delta < 0 ? "left" : "right");
      const sameSide = seekRippleSideRef.current === side;
      seekRippleSideRef.current = side;
      setSeekRipple(side);
      setSeekLeaving(false);
      setSeekSeq((n) => n + 1);
      setSeekAccum((prev) =>
        sameSide ? prev + Math.abs(delta) : Math.abs(delta),
      );

      if (seekRippleTimerRef.current) clearTimeout(seekRippleTimerRef.current);
      if (seekFadeTimerRef.current) clearTimeout(seekFadeTimerRef.current);

      seekRippleTimerRef.current = setTimeout(() => {
        setSeekLeaving(true);
        seekFadeTimerRef.current = setTimeout(() => {
          seekRippleSideRef.current = null;
          setSeekRipple(null);
          setSeekLeaving(false);
          setSeekAccum(0);
        }, 300);
      }, 650);

      bumpControls();
    },
    [bumpControls],
  );

  const handleSurfaceClick = useCallback(
    (e) => {
      if (showHelp) return setShowHelp(false);
      if (showVocab) return setShowVocab(false);
      if (speedMenuOpen) return setSpeedMenuOpen(false);
      if (selectedWord) {
        closeWordPopover(true);
        bumpControls();
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
      const side = ratio < 0.36 ? "left" : ratio > 0.64 ? "right" : "center";

      const now = Date.now();
      const isDouble =
        now - lastTapRef.current.time < 280 &&
        lastTapRef.current.side === side &&
        side !== "center";
      lastTapRef.current = { time: now, side };

      if (isDouble) {
        if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
        seekBy(side === "left" ? -5 : 5, side);
        return;
      }

      if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = setTimeout(() => {
        if (side === "center") togglePlay();
        else {
          setShowControls((prev) => {
            const next = !prev;
            if (next && hideControlsTimer.current) {
              clearTimeout(hideControlsTimer.current);
            }
            return next;
          });
        }
      }, 240);
    },
    [
      showHelp,
      showVocab,
      speedMenuOpen,
      selectedWord,
      closeWordPopover,
      bumpControls,
      seekBy,
      togglePlay,
    ],
  );

  const handleSubtitleMouseEnter = useCallback(() => {
    const vid = videoRef.current;
    if (vid && !vid.paused && !wordPausedRef.current) {
      hoverPausedRef.current = true;
      vid.pause();
    }
  }, []);

  const handleSubtitleMouseLeave = useCallback(() => {
    const vid = videoRef.current;
    if (hoverPausedRef.current && !selectedWord && vid?.paused) {
      hoverPausedRef.current = false;
      vid.play().catch(() => {});
    }
  }, [selectedWord]);

  const handleVolumeChange = useCallback(
    (nextVol) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      setVolume(clamped);
      const vid = videoRef.current;
      if (vid) {
        vid.volume = clamped;
        vid.muted = clamped === 0;
      }
      setIsMuted(clamped === 0);
      bumpControls();
    },
    [bumpControls],
  );

  const toggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.muted || vid.volume === 0) {
      const restore = volume > 0 ? volume : 0.7;
      vid.muted = false;
      vid.volume = restore;
      setVolume(restore);
      setIsMuted(false);
    } else {
      vid.muted = true;
      setIsMuted(true);
    }
    bumpControls();
  }, [volume, bumpControls]);

  const handleSpeedChange = useCallback(
    (rate) => {
      setPlaybackRate(rate);
      if (videoRef.current) videoRef.current.playbackRate = rate;
      try {
        localStorage.setItem(SPEED_STORAGE_KEY, String(rate));
      } catch {}
      setSpeedMenuOpen(false);
      bumpControls();
    },
    [bumpControls],
  );

  const syncTracks = useCallback(
    (enabled) => {
      const vid = videoRef.current;
      if (!vid?.textTracks) return;
      for (let i = 0; i < vid.textTracks.length; i += 1) {
        vid.textTracks[i].mode =
          enabled && cues.length === 0 ? "showing" : "hidden";
      }
      if (!enabled) setActiveCue(null);
    },
    [cues.length],
  );

  const toggleSubtitles = useCallback(() => {
    const next = !ccEnabled;
    setCcEnabled(next);
    syncTracks(next);
    if (!next) closeWordPopover(true);
    bumpControls();
  }, [ccEnabled, syncTracks, closeWordPopover, bumpControls]);

  const triggerFlyToVocab = useCallback((word, sourceEl) => {
    const targetEl = vocabBtnRef.current;
    if (!sourceEl || !targetEl) return;

    const startRect = sourceEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const dx = targetRect.left + targetRect.width / 2 - startX;
    const dy = targetRect.top + targetRect.height / 2 - startY;
    const flyId = `${Date.now()}-${Math.random()}`;

    setFlyingWords((prev) => [
      ...prev,
      { id: flyId, word, startX, startY, dx, dy },
    ]);

    setTimeout(() => {
      setVocabPulse(true);
      if (vocabPulseTimerRef.current) clearTimeout(vocabPulseTimerRef.current);
      vocabPulseTimerRef.current = setTimeout(() => setVocabPulse(false), 380);
    }, 520);

    setTimeout(() => {
      setFlyingWords((prev) => prev.filter((item) => item.id !== flyId));
    }, 680);
  }, []);

  const handleWordClick = useCallback(
    async (rawWord, idx, e) => {
      const clean = rawWord.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "").trim();
      if (!clean) return;

      const vid = videoRef.current;
      if (!selectedWord) {
        wordPausedRef.current =
          Boolean(vid && !vid.paused) || hoverPausedRef.current;
      }
      hoverPausedRef.current = false;
      if (vid && !vid.paused) vid.pause();

      setSelectedWord(clean);
      setSelectedWordIdx(idx);
      setTranslation("");
      setTranslating(true);
      triggerFlyToVocab(clean, e?.currentTarget);

      const resolved = await translateWordEnToUz(clean);
      setTranslation(resolved);
      setTranslating(false);

      setSavedWords((prev) => {
        const key = clean.toLowerCase();
        const entry = {
          word: clean,
          translation: resolved,
          time: Math.floor(videoRef.current?.currentTime || 0),
        };
        const next = [
          entry,
          ...prev.filter((item) => item.word.toLowerCase() !== key),
        ];
        try {
          localStorage.setItem(VOCAB_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [selectedWord, triggerFlyToVocab],
  );

  const handleRemoveSavedWord = useCallback(
    (wordToRemove) => {
      persistVocab(
        savedWords.filter(
          (item) => item.word.toLowerCase() !== wordToRemove.toLowerCase(),
        ),
      );
    },
    [savedWords, persistVocab],
  );

  const handleSeekInput = useCallback((next) => {
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = next;
      setIsBuffering(!isTimeBuffered(vid, next));
    }
    setCurrentTime(next);
  }, []);

  const handleSeekHover = useCallback((time, x) => {
    setHoverTime(time);
    setHoverX(x);
  }, []);

  const toggleSpeedMenu = useCallback(() => {
    setShowVocab(false);
    setShowHelp(false);
    setSpeedMenuOpen((o) => !o);
  }, []);

  const toggleHelpMenu = useCallback(() => {
    setShowVocab(false);
    setSpeedMenuOpen(false);
    setShowHelp((v) => !v);
  }, []);

  const toggleVocabMenu = useCallback(() => {
    setShowHelp(false);
    setSpeedMenuOpen(false);
    setShowVocab((v) => !v);
  }, []);

  const shortcuts = useMemo(
    () => [
      {
        label: "Play / Pause",
        hint: "Space",
        keyId: "play",
        action: togglePlay,
      },
      {
        label: "Back 5s",
        hint: "←",
        keyId: "back",
        action: () => {
          seekBy(-5, "left");
          setShowHelp(false);
        },
      },
      {
        label: "Forward 5s",
        hint: "→",
        keyId: "forward",
        action: () => {
          seekBy(5, "right");
          setShowHelp(false);
        },
      },
      { label: "Mute", hint: "M", keyId: "mute", action: toggleMute },
      { label: "Subtitles", hint: "C", keyId: "cc", action: toggleSubtitles },
      { label: "Exit", hint: "Esc", keyId: "exit", action: closePlayer },
    ],
    [togglePlay, seekBy, toggleMute, toggleSubtitles, closePlayer],
  );

  // Klaviatura boshqaruvi
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (selectedWord) return closeWordPopover(true);
        if (showHelp) return setShowHelp(false);
        if (showVocab) return setShowVocab(false);
        if (speedMenuOpen) return setSpeedMenuOpen(false);
        return closePlayer();
      }
      const key = e.key.toLowerCase();
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight" || key === "l") {
        e.preventDefault();
        seekBy(5, "right");
      } else if (e.key === "ArrowLeft" || key === "j") {
        e.preventDefault();
        seekBy(-5, "left");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handleVolumeChange(volume + 0.1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        handleVolumeChange(volume - 0.1);
      } else if (key === "m") {
        e.preventDefault();
        toggleMute();
      } else if (key === "c") {
        e.preventDefault();
        toggleSubtitles();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedWord,
    showHelp,
    showVocab,
    speedMenuOpen,
    volume,
    closeWordPopover,
    closePlayer,
    togglePlay,
    seekBy,
    handleVolumeChange,
    toggleMute,
    toggleSubtitles,
  ]);

  useEffect(() => {
    return () => {
      [
        hideControlsTimer,
        singleTapTimerRef,
        seekRippleTimerRef,
        seekFadeTimerRef,
        vocabPulseTimerRef,
      ].forEach((ref) => {
        if (ref.current) clearTimeout(ref.current);
      });
    };
  }, []);

  const videoHandlers = useMemo(
    () => ({
      onLoadStart: () => {
        setIsBuffering(true);
        setNetworkNotice("");
      },
      onWaiting: (e) => {
        const vid = e.currentTarget;
        if (!isTimeBuffered(vid, vid.currentTime)) {
          setIsBuffering(true);
          setNetworkNotice("Loading...");
        }
      },
      onStalled: () => setNetworkNotice("Loading..."),
      onError: () => {
        setIsBuffering(false);
        setNetworkNotice("Connection lost.");
      },
      onCanPlay: (e) => {
        setIsBuffering(false);
        setNetworkNotice("");
        syncTracks(ccEnabled);
        if (e.currentTarget.buffered?.length > 0) {
          setBufferedEnd(
            e.currentTarget.buffered.end(e.currentTarget.buffered.length - 1),
          );
        }
      },
      onLoadedMetadata: (e) => {
        setDuration(e.currentTarget.duration || 0);
        e.currentTarget.playbackRate = playbackRate;
        e.currentTarget.volume = volume;
        syncTracks(ccEnabled);
      },
      onPlay: () => {
        setIsPlaying(true);
        setIsBuffering(false);
        setNetworkNotice("");
        bumpControls();
      },
      onPause: () => {
        setIsPlaying(false);
        if (!hoverPausedRef.current && !wordPausedRef.current) {
          setShowControls(true);
        }
      },
      onProgress: (e) => {
        const vid = e.currentTarget;
        if (vid.buffered?.length > 0) {
          setBufferedEnd(vid.buffered.end(vid.buffered.length - 1));
        }
      },
      onTimeUpdate: (e) => {
        const vid = e.currentTarget;
        setCurrentTime(vid.currentTime || 0);
        if (vid.buffered?.length > 0) {
          setBufferedEnd(vid.buffered.end(vid.buffered.length - 1));
        }
      },
      onEnded: () => {
        setIsPlaying(false);
        setShowControls(true);
      },
    }),
    [ccEnabled, playbackRate, volume, syncTracks, bumpControls],
  );

  const controlsVisible =
    showControls ||
    speedMenuOpen ||
    showHelp ||
    showVocab ||
    Boolean(selectedWord) ||
    (!isPlaying && !hoverPausedRef.current);

  return {
    refs: {
      playerWrapRef,
      videoRef,
      speedWrapRef,
      vocabWrapRef,
      vocabBtnRef,
      helpWrapRef,
    },
    state: {
      isPlaying,
      isBuffering,
      networkNotice,
      currentTime,
      duration,
      bufferedEnd,
      volume,
      isMuted,
      playbackRate,
      ccEnabled,
      speedMenuOpen,
      showHelp,
      showVocab,
      controlsVisible,
      seekRipple,
      seekLeaving,
      seekSeq,
      seekAccum,
      hoverTime,
      hoverX,
      activeCue,
      selectedWord,
      selectedWordIdx,
      translation,
      translating,
      savedWords,
      flyingWords,
      vocabPulse,
      hoverPaused: hoverPausedRef.current,
    },
    shortcuts,
    videoHandlers,
    actions: {
      bumpControls,
      togglePlay,
      handleSurfaceClick,
      handleSubtitleMouseEnter,
      handleSubtitleMouseLeave,
      handleVolumeChange,
      toggleMute,
      handleSpeedChange,
      toggleSubtitles,
      handleWordClick,
      handleRemoveSavedWord,
      handleSeekInput,
      handleSeekHover,
      toggleSpeedMenu,
      toggleHelpMenu,
      toggleVocabMenu,
    },
  };
}
