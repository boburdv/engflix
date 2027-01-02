"use client";

import { useState } from "react";
import Link from "next/link";
import Select from "@/app/components/Select";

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

const FIELD_CLASS =
  "w-full rounded-xl bg-[var(--background)]/80 border border-[var(--border-subtle)] px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[var(--lime-border)] focus:ring-1 focus:ring-[var(--lime)]/40";

export default function RequestsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // Kino so‘rovini /api/request ga yuboradi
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
      if (!res.ok) throw new Error(data.error || "Failed to submit request.");

      setStatus("success");
      setForm(INITIAL_FORM);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Could not send request. Try again.");
    }
  }

  return (
    <main className="min-h-[calc(100svh-80px)] bg-[var(--background)] text-white pt-20 sm:pt-28 pb-12 sm:pb-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 sm:mb-8 text-left">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--lime)]">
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
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/65 backdrop-blur-xl p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-4 sm:space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label
                htmlFor="title"
                className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
              >
                Movie Title <span className="text-[var(--lime)]">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Interstellar"
                className={FIELD_CLASS}
              />
            </div>

            <Select
              id="quality"
              label="Audio / Language"
              value={form.quality}
              options={QUALITY_OPTIONS}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, quality: value }))
              }
            />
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
              className={FIELD_CLASS}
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
              className={`${FIELD_CLASS} resize-none`}
            />
          </div>

          {status === "error" && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-300">
              {errorMsg}
            </div>
          )}

          {status === "success" && (
            <div className="rounded-xl border border-[var(--lime-border)] bg-[var(--lime-soft)] px-4 py-3 text-xs sm:text-sm text-[var(--lime)]">
              Request sent! We&apos;ll review it and add it to the catalog soon.
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
            <button
              type="submit"
              disabled={status === "loading"}
              className="group inline-flex items-center justify-center gap-2 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[var(--lime-ink)] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_20px_var(--lime-shadow)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_28px_var(--lime-shadow)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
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
              prefetch
              className="inline-flex items-center justify-center rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-medium tracking-wide text-white/85 bg-[var(--surface)]/65 backdrop-blur-md border border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-white/45 hover:bg-white/10 active:scale-[0.98]"
            >
              CATALOG
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
