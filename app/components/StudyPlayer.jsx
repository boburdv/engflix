// app/components/StudyPlayer.jsx
"use client";

import LevelBadge from "@/app/components/LevelBadge";
import VocabDrawer from "@/app/components/VocabDrawer";
import PlayerSubtitles from "@/app/components/PlayerSubtitles";
import PlayerControls from "@/app/components/PlayerControls";
import useStudyPlayer from "@/lib/useStudyPlayer";

function SeekArrows({ direction }) {
  const isLeft = direction === "left";
  return (
    <div
      className={`flex items-center -space-x-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] ${
        isLeft ? "animate-seek-left" : "animate-seek-right"
      }`}
    >
      {[0, 1].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          className="w-7 h-7 sm:w-8 sm:h-8"
        >
          <path d={isLeft ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
        </svg>
      ))}
    </div>
  );
}

export default function StudyPlayer({
  movieTitle,
  posterBackdrop,
  videoUrl,
  subtitleUrl,
  level,
  onClose,
}) {
  const { refs, state, shortcuts, videoHandlers, actions } = useStudyPlayer({
    videoUrl,
    subtitleUrl,
    onClose,
  });

  const hasOverlayOpen =
    state.showVocab || state.showHelp || state.speedMenuOpen;

  return (
    <div
      ref={refs.playerWrapRef}
      onMouseMove={actions.bumpControls}
      onTouchStart={actions.bumpControls}
      className="fixed inset-0 z-[80] w-screen h-[100dvh] bg-black overflow-hidden select-none"
    >
      {state.flyingWords.map((item) => (
        <span
          key={item.id}
          style={{
            left: `${item.startX}px`,
            top: `${item.startY}px`,
            "--fly-x": `${item.dx}px`,
            "--fly-y": `${item.dy}px`,
          }}
          className="pointer-events-none fixed z-[95] rounded-full bg-[var(--lime)] text-[var(--lime-ink)] px-2.5 py-0.5 text-[11px] font-bold shadow-[0_6px_22px_var(--lime-shadow)] animate-fly-vocab whitespace-nowrap"
        >
          {item.word}
        </span>
      ))}

      <video
        ref={refs.videoRef}
        src={videoUrl}
        poster={posterBackdrop}
        autoPlay
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
        onContextMenu={(e) => e.preventDefault()}
        {...videoHandlers}
        className="w-full h-full object-contain bg-black"
      >
        {subtitleUrl && (
          <track
            kind="subtitles"
            src={subtitleUrl}
            srcLang="en"
            label="English"
            default={state.ccEnabled}
          />
        )}
      </video>

      <div
        onClick={actions.handleSurfaceClick}
        className="absolute inset-0 z-10 flex cursor-pointer"
      >
        <div className="relative h-full w-[34%] flex items-center justify-center">
          {state.seekRipple === "left" && (
            <div
              key={`left-${state.seekSeq}`}
              className={`flex flex-col items-center justify-center text-[var(--lime)] transition-opacity duration-300 ease-out ${
                state.seekLeaving ? "opacity-0" : "opacity-100"
              }`}
            >
              <SeekArrows direction="left" />
              <span className="text-xs sm:text-sm font-semibold tabular-nums text-white mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                -{state.seekAccum}s
              </span>
            </div>
          )}
        </div>
        <div className="h-full w-[32%]" />
        <div className="relative h-full w-[34%] flex items-center justify-center">
          {state.seekRipple === "right" && (
            <div
              key={`right-${state.seekSeq}`}
              className={`flex flex-col items-center justify-center text-[var(--lime)] transition-opacity duration-300 ease-out ${
                state.seekLeaving ? "opacity-0" : "opacity-100"
              }`}
            >
              <SeekArrows direction="right" />
              <span className="text-xs sm:text-sm font-semibold tabular-nums text-white mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                +{state.seekAccum}s
              </span>
            </div>
          )}
        </div>
      </div>

      <div
        className={`pointer-events-none fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-2.5 px-3 sm:px-6 pt-[max(env(safe-area-inset-top),0.625rem)] pb-3 bg-gradient-to-b from-black/80 via-black/30 to-transparent transition-all duration-200 ${
          state.controlsVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="pointer-events-auto flex items-center gap-2 min-w-0">
          <p className="text-xs sm:text-sm font-semibold tracking-tight text-white truncate drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            {movieTitle}
          </p>
          {level && <LevelBadge level={level} />}
        </div>

        <VocabDrawer
          vocabWrapRef={refs.vocabWrapRef}
          vocabBtnRef={refs.vocabBtnRef}
          vocabPulse={state.vocabPulse}
          showVocab={state.showVocab}
          onToggle={actions.toggleVocabMenu}
          savedWords={state.savedWords}
          onRemove={actions.handleRemoveSavedWord}
        />
      </div>

      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center gap-2">
        {state.isBuffering ? (
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/55 ring-1 ring-white/10 shadow-[0_4px_16px_rgba(0,0,0,0.45)] flex items-center justify-center">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full border-[3px] border-[var(--lime)] border-t-transparent animate-spin" />
          </div>
        ) : (
          !state.isPlaying &&
          !state.hoverPaused &&
          !hasOverlayOpen && (
            <button
              type="button"
              onClick={actions.togglePlay}
              aria-label="Play"
              className="pointer-events-auto w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center bg-[var(--lime)] text-[var(--lime-ink)] shadow-[0_4px_18px_rgba(0,0,0,0.45),0_0_24px_var(--lime-shadow)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-6 h-6 sm:w-7 sm:h-7 fill-current ml-0.5"
              >
                <path d="M8 5.5v13l11-6.5L8 5.5Z" />
              </svg>
            </button>
          )
        )}

        {state.networkNotice && (
          <div className="flex items-center gap-2 rounded-full bg-black/65 ring-1 ring-white/10 px-3 py-1 text-[11px] sm:text-xs font-medium text-white shadow-[0_4px_16px_rgba(0,0,0,0.45)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--lime)] animate-pulse" />
            <span>{state.networkNotice}</span>
          </div>
        )}
      </div>

      {state.ccEnabled && !hasOverlayOpen && (
        <PlayerSubtitles
          activeCue={state.activeCue}
          selectedWord={state.selectedWord}
          selectedWordIdx={state.selectedWordIdx}
          translation={state.translation}
          translating={state.translating}
          onWordClick={actions.handleWordClick}
          onMouseEnter={actions.handleSubtitleMouseEnter}
          onMouseLeave={actions.handleSubtitleMouseLeave}
        />
      )}

      <PlayerControls
        visible={state.controlsVisible}
        isPlaying={state.isPlaying}
        currentTime={state.currentTime}
        duration={state.duration}
        bufferedEnd={state.bufferedEnd}
        volume={state.volume}
        isMuted={state.isMuted}
        playbackRate={state.playbackRate}
        ccEnabled={state.ccEnabled}
        hasSubtitles={Boolean(subtitleUrl)}
        speedMenuOpen={state.speedMenuOpen}
        showHelp={state.showHelp}
        hoverTime={state.hoverTime}
        hoverX={state.hoverX}
        shortcuts={shortcuts}
        speedWrapRef={refs.speedWrapRef}
        helpWrapRef={refs.helpWrapRef}
        onTogglePlay={actions.togglePlay}
        onToggleMute={actions.toggleMute}
        onVolumeChange={actions.handleVolumeChange}
        onSeekInput={actions.handleSeekInput}
        onSeekHover={actions.handleSeekHover}
        onToggleSpeedMenu={actions.toggleSpeedMenu}
        onSpeedChange={actions.handleSpeedChange}
        onToggleSubtitles={actions.toggleSubtitles}
        onToggleHelpMenu={actions.toggleHelpMenu}
      />
    </div>
  );
}
