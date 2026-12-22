"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const INITIAL_FORM = {
  title: "",
  quality: "English + Subtitles",
  contact: "",
  note: "",
};

const QUALITY_OPTIONS = [
  { value: "English + Subtitles", label: "English + Subtitles" },
  { value: "English Only", label: "English Only" },
];

export default function RequestsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSelectQuality(value) {
    setForm((prev) => ({ ...prev, quality: value }));
    setDropdownOpen(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setStatus("error");
      setErrorMsg("Please enter a movie title.");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit request.");
      }

      setStatus("success");
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Could not send request. Try again.");
    }
  }

  const selectedOption =
    QUALITY_OPTIONS.find((opt) => opt.value === form.quality) ||
    QUALITY_OPTIONS[0];

  return (
    <main className="min-h-[calc(100svh-80px)] bg-[#0c0e11] text-white pt-20 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 sm:mb-8 text-left">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#CCFF00]">
            Request a Title
          </p>
          <h1 className="mt-1.5 sm:mt-2 text-2xl sm:text-4xl font-bold tracking-tight">
            Can&apos;t find a movie?
          </h1>
          <p className="mt-2 sm:mt-2.5 text-sm sm:text-base text-white/60 leading-relaxed">
            Send us the title and we&apos;ll add it to the Engflix catalog as
            soon as possible.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-[#14171c]/65 backdrop-blur-xl p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-4 sm:space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="title"
                className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
              >
                Movie Title <span className="text-[#CCFF00]">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Interstellar"
                className="w-full rounded-xl bg-[#0c0e11]/80 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#CCFF00]/70 focus:ring-1 focus:ring-[#CCFF00]/40"
              />
            </div>

            <div ref={dropdownRef} className="relative">
              <span className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2">
                Audio / Language
              </span>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                className={`w-full flex items-center justify-between rounded-xl bg-[#0c0e11]/80 border px-4 py-3 text-sm text-white outline-none transition backdrop-blur-md active:scale-[0.99] ${
                  dropdownOpen
                    ? "border-[#CCFF00]/70 ring-1 ring-[#CCFF00]/40"
                    : "border-white/15 hover:border-white/30"
                }`}
              >
                <span>{selectedOption.label}</span>
                <svg
                  className={`h-4 w-4 text-white/60 transition-transform duration-200 ${
                    dropdownOpen ? "rotate-180 text-[#CCFF00]" : ""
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

              {dropdownOpen && (
                <div
                  role="listbox"
                  className="absolute left-0 right-0 z-30 mt-2 rounded-xl border border-white/15 bg-[#12151a]/90 backdrop-blur-xl p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)]"
                >
                  {QUALITY_OPTIONS.map((option) => {
                    const isSelected = option.value === form.quality;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelectQuality(option.value)}
                        className={`w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm transition ${
                          isSelected
                            ? "bg-[#CCFF00]/15 text-[#CCFF00] font-medium"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span>{option.label}</span>
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#CCFF00]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="contact"
              className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
            >
              Telegram or Email{" "}
              <span className="text-white/35 normal-case">(optional)</span>
            </label>
            <input
              id="contact"
              name="contact"
              type="text"
              value={form.contact}
              onChange={handleChange}
              placeholder="@username or email"
              className="w-full rounded-xl bg-[#0c0e11]/80 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#CCFF00]/70 focus:ring-1 focus:ring-[#CCFF00]/40"
            />
          </div>

          <div>
            <label
              htmlFor="note"
              className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
            >
              Extra Details{" "}
              <span className="text-white/35 normal-case">(optional)</span>
            </label>
            <textarea
              id="note"
              name="note"
              rows={3}
              value={form.note}
              onChange={handleChange}
              placeholder="IMDb link, release year, director, or any helpful note..."
              className="w-full rounded-xl bg-[#0c0e11]/80 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none transition resize-none focus:border-[#CCFF00]/70 focus:ring-1 focus:ring-[#CCFF00]/40"
            />
          </div>

          {status === "error" && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-300">
              {errorMsg}
            </div>
          )}

          {status === "success" && (
            <div className="rounded-xl border border-[#CCFF00]/35 bg-[#CCFF00]/10 px-4 py-3 text-xs sm:text-sm text-[#CCFF00]">
              Request sent! We&apos;ll review it and add it to the catalog soon.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
            <button
              type="submit"
              disabled={status === "loading"}
              className="group inline-flex items-center justify-center gap-2 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[#0c0e11] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_20px_rgba(204,255,0,0.24)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_28px_rgba(204,255,0,0.38)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
            >
              {status === "loading" ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    className="w-4 h-4 animate-spin"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeOpacity="0.3"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>SENDING...</span>
                </>
              ) : (
                <>
                  <span>SUBMIT REQUEST</span>
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </>
              )}
            </button>

            <Link
              href="/movies"
              className="inline-flex items-center justify-center rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-medium tracking-wide text-white/85 bg-[#14171c]/65 backdrop-blur-md border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-white/45 hover:bg-white/10 active:scale-[0.98]"
            >
              BROWSE CATALOG
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
