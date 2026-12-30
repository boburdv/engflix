"use client";

import { useEffect, useRef, useState } from "react";

export default function Select({
  id,
  label,
  value,
  options = [],
  onChange,
  placeholder = "Select...",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const selected = options.find((opt) => String(opt.value) === String(value));

  return (
    <div ref={wrapRef} className="relative">
      {label && (
        <span className="block text-[11px] font-medium tracking-wider uppercase text-white/70 mb-1.5">
          {label}
        </span>
      )}

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between rounded-xl bg-[#0c0e11]/85 border px-3.5 py-2.5 text-sm outline-none transition backdrop-blur-md active:scale-[0.99] ${
          disabled
            ? "opacity-50 cursor-not-allowed border-white/10 text-white/50"
            : open
              ? "border-[#CCFF00]/70 ring-1 ring-[#CCFF00]/40 text-white cursor-pointer"
              : "border-white/15 hover:border-white/30 text-white cursor-pointer"
        }`}
      >
        <span className={`truncate ${selected ? "" : "text-white/40"}`}>
          {selected?.label ?? placeholder}
        </span>
        <svg
          className={`h-4 w-4 shrink-0 ml-2 text-white/60 transition-transform duration-200 ${
            open ? "rotate-180 text-[#CCFF00]" : ""
          }`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 8 4 4 4-4" />
        </svg>
      </button>

      {open && !disabled && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-white/15 bg-[#12151a]/95 backdrop-blur-xl p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm transition cursor-pointer ${
                  isSelected
                    ? "bg-[#CCFF00]/15 text-[#CCFF00] font-medium"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#CCFF00]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
