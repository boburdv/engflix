"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ReelCard from "@/app/components/ReelCard";
import { loadYouTubeAPI } from "@/lib/trailers";

export default function ReelsFeed({ items = [] }) {
  const containerRef = useRef(null);
  const itemRefs = useRef([]);
  const playerRef = useRef(null);
  const hostRef = useRef(null);

  const [cycles, setCycles] = useState(2);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [brokenIds, setBrokenIds] = useState(() => new Set());

  const mutedRef = useRef(muted);
  const pausedRef = useRef(paused);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const feedItems = useMemo(() => {
    if (!items.length) return [];
    const list = [];
    for (let c = 0; c < cycles; c++) {
      for (let i = 0; i < items.length; i++) {
        list.push({
          ...items[i],
          reelKey: `${items[i].tmdb_id}-${c}-${i}`,
        });
      }
    }
    return list;
  }, [items, cycles]);

  const currentItem = feedItems[activeIndex];

  // Ko'rinayotgan kartani aniqlab, oxiriga yaqinlashganda siklni ko'paytiradi
  useEffect(() => {
    const root = containerRef.current;
    if (!root || !feedItems.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry = null;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (!bestEntry || e.intersectionRatio > bestEntry.intersectionRatio) {
            bestEntry = e;
          }
        }
        if (!bestEntry) return;

        const idx = Number(bestEntry.target.dataset.index);
        if (Number.isNaN(idx)) return;

        setActiveIndex(idx);
        setPaused(false);
        if (idx >= feedItems.length - 2) {
          setCycles((c) => c + 1);
        }
      },
      { root, threshold: [0.65, 0.85] },
    );

    itemRefs.current.forEach((el, i) => {
      if (el && i < feedItems.length) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [feedItems.length]);

  // Faol treyler uchun YouTube player'ni yaratadi
  useEffect(() => {
    let cancelled = false;
    setPlayerReady(false);

    if (!currentItem?.trailerKey) return;
    if (brokenIds.has(currentItem.tmdb_id)) return;

    (async () => {
      const YT = await loadYouTubeAPI();
      if (cancelled || !YT?.Player || !hostRef.current) return;

      playerRef.current?.destroy?.();
      playerRef.current = null;
      hostRef.current.innerHTML = "";

      const el = document.createElement("div");
      el.className = "w-full h-full";
      hostRef.current.appendChild(el);

      playerRef.current = new YT.Player(el, {
        videoId: currentItem.trailerKey,
        playerVars: {
          autoplay: 1,
          mute: mutedRef.current ? 1 : 0,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          iv_load_policy: 3,
          playsinline: 1,
          disablekb: 1,
          fs: 0,
          cc_load_policy: 0,
        },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            if (mutedRef.current) {
              e.target.mute();
            } else {
              e.target.unMute();
              e.target.setVolume?.(100);
            }
            if (!pausedRef.current) {
              e.target.playVideo();
            }
          },
          onStateChange: (e) => {
            if (cancelled) return;
            if (e.data === YT.PlayerState.PLAYING) setPlayerReady(true);
            if (e.data === YT.PlayerState.BUFFERING) setPlayerReady(false);
            if (e.data === YT.PlayerState.ENDED) {
              e.target.seekTo(0, true);
              if (!pausedRef.current) e.target.playVideo();
            }
          },
          onError: () => {
            if (cancelled) return;
            setBrokenIds((prev) => {
              const next = new Set(prev);
              next.add(currentItem.tmdb_id);
              return next;
            });
          },
        },
      });
    })();

    return () => {
      cancelled = true;
      setPlayerReady(false);
      playerRef.current?.destroy?.();
      playerRef.current = null;
      if (hostRef.current) hostRef.current.innerHTML = "";
    };
  }, [currentItem?.tmdb_id, currentItem?.trailerKey, activeIndex, brokenIds]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p?.mute) return;
    if (muted) {
      p.mute();
    } else {
      p.unMute();
      p.setVolume?.(100);
    }
  }, [muted]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p?.playVideo) return;
    paused ? p.pauseVideo() : p.playVideo();
  }, [paused]);

  if (!feedItems.length) {
    return (
      <main className="h-[100dvh] flex items-center justify-center bg-[var(--background)] sm:bg-transparent text-white/60 text-sm uppercase tracking-wider">
        No trailers available yet.
      </main>
    );
  }

  return (
    <main
      ref={containerRef}
      className="h-[100dvh] w-full bg-[var(--background)] sm:bg-transparent overflow-y-scroll snap-y snap-mandatory no-scrollbar"
    >
      {feedItems.map((item, idx) => (
        <ReelCard
          key={item.reelKey}
          item={item}
          index={idx}
          isActive={idx === activeIndex}
          isBroken={brokenIds.has(item.tmdb_id)}
          playerReady={playerReady}
          muted={muted}
          paused={paused}
          hostRef={idx === activeIndex ? hostRef : null}
          sectionRef={(el) => {
            itemRefs.current[idx] = el;
          }}
          onTogglePause={() => setPaused((p) => !p)}
          onToggleMute={() => setMuted((m) => !m)}
        />
      ))}
    </main>
  );
}
