"use client";

export default function TrailerModal({ trailerKey, onClose }) {
  if (!trailerKey) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 px-3 sm:px-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[900px]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close trailer"
          className="mb-2 ml-auto flex items-center justify-center w-9 h-9 rounded-full bg-black/85 border border-white/15 hover:border-[var(--lime)] text-[var(--white)] text-sm transition active:scale-95 cursor-pointer"
        >
          ✕
        </button>
        <iframe
          src={`https://www.youtube.com/embed/${trailerKey}`}
          className="w-full aspect-video rounded-xl border border-white/10"
          allowFullScreen
        />
      </div>
    </div>
  );
}
