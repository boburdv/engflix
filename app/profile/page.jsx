"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Card from "@/app/components/Card";

const FIELD_CLASS =
  "w-full rounded-xl bg-[var(--background)]/80 border border-[var(--border-subtle)] px-4 py-2.5 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[var(--lime-border)] focus:ring-1 focus:ring-[var(--lime)]/40";

function getDisplayName(user) {
  const meta = user?.user_metadata || {};
  const fullName = meta.full_name || meta.name || meta.preferred_username || "";
  if (fullName.trim()) return fullName.trim();
  return user?.email?.split("@")[0] || "Learner";
}

function getAvatarUrl(user) {
  const meta = user?.user_metadata || {};
  return meta.avatar_url || meta.picture || "";
}

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("watchlist");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [savedMovies, setSavedMovies] = useState([]);
  const [removingMovieId, setRemovingMovieId] = useState(null);

  const [nameInput, setNameInput] = useState("");
  const [nameLoading, setNameLoading] = useState(false);
  const [nameStatus, setNameStatus] = useState({ type: "", text: "" });

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passLoading, setPassLoading] = useState(false);
  const [passStatus, setPassStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    const settingsParam = searchParams.get("settings");

    if (settingsParam === "1" || settingsParam === "true") {
      setSettingsOpen(true);
    } else {
      setSettingsOpen(false);
      if (tabParam === "vocabulary" || tabParam === "watchlist") {
        setActiveTab(tabParam);
      }
    }
  }, [searchParams]);

  const loadWatchlist = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from("watchlist")
      .select(
        "id, tmdb_id, title, poster_path, release_date, runtime, vote_average, level",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      setSavedMovies(data);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;

      if (!data?.user) {
        router.replace("/auth");
        return;
      }

      setUser(data.user);
      setNameInput(getDisplayName(data.user));
      await loadWatchlist(data.user.id);
      if (active) setLoading(false);
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!session?.user) {
        router.replace("/auth");
      } else {
        setUser(session.user);
        setNameInput(getDisplayName(session.user));
        await loadWatchlist(session.user.id);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, loadWatchlist]);

  useEffect(() => {
    if (!signOutModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !signingOut) {
        setSignOutModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [signOutModalOpen, signingOut]);

  const handleRemoveMovie = async (tmdbId) => {
    if (!user || removingMovieId) return;
    setRemovingMovieId(tmdbId);

    try {
      const { error } = await supabase
        .from("watchlist")
        .delete()
        .eq("user_id", user.id)
        .eq("tmdb_id", tmdbId);
      if (error) throw error;
      setSavedMovies((prev) => prev.filter((m) => m.tmdb_id !== tmdbId));
    } catch (err) {
      console.error("Remove movie error:", err);
    } finally {
      setRemovingMovieId(null);
    }
  };

  const handleConfirmSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      setSignOutModalOpen(false);
      router.replace("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    const clean = nameInput.trim();
    if (!clean) {
      setNameStatus({ type: "error", text: "Please enter your name." });
      return;
    }

    setNameLoading(true);
    setNameStatus({ type: "", text: "" });

    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: clean, name: clean },
      });
      if (error) throw error;
      if (data?.user) setUser(data.user);
      setNameStatus({ type: "success", text: "Name updated successfully." });
    } catch (err) {
      setNameStatus({
        type: "error",
        text: err?.message || "Could not update name.",
      });
    } finally {
      setNameLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPassStatus({ type: "", text: "" });

    if (newPassword.length < 6) {
      setPassStatus({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassStatus({ type: "error", text: "Passwords do not match." });
      return;
    }

    setPassLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      setNewPassword("");
      setConfirmPassword("");
      setPassStatus({
        type: "success",
        text: "Password updated successfully.",
      });
    } catch (err) {
      setPassStatus({
        type: "error",
        text: err?.message || "Could not update password.",
      });
    } finally {
      setPassLoading(false);
    }
  };

  const openTab = (tab) => {
    setSettingsOpen(false);
    setActiveTab(tab);
    router.replace(`/profile?tab=${tab}`, { scroll: false });
  };

  const toggleSettings = () => {
    const next = !settingsOpen;
    setSettingsOpen(next);
    router.replace(next ? "/profile?settings=1" : `/profile?tab=${activeTab}`, {
      scroll: false,
    });
  };

  if (loading) {
    return (
      <main className="min-h-[100svh] flex items-center justify-center bg-[var(--background)]">
        <div className="w-8 h-8 border-4 border-[var(--lime)] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  const displayName = getDisplayName(user);
  const avatarUrl = getAvatarUrl(user);
  const initial = displayName.slice(0, 1).toUpperCase() || "U";

  return (
    <main className="relative min-h-[calc(100svh-80px)] bg-[var(--background)] text-white pt-24 sm:pt-28 pb-16 px-4 sm:px-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(190,242,100,0.06),transparent_70%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto space-y-6 sm:space-y-8">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/65 backdrop-blur-xl p-5 sm:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border border-[var(--lime-border)] shrink-0"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--lime)] text-[var(--lime-ink)] flex items-center justify-center text-2xl sm:text-3xl font-bold shrink-0">
                {initial}
              </div>
            )}

            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--lime)]">
                Profile
              </p>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                {displayName}
              </h1>
              <p className="text-xs sm:text-sm text-white/55 truncate">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-5 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-white/10">
            <div className="flex items-center gap-5 text-center">
              <div>
                <p className="text-lg sm:text-xl font-bold tabular-nums text-white">
                  {savedMovies.length}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-white/45">
                  Movies
                </p>
              </div>
              <div className="w-px h-7 bg-white/10" />
              <div>
                <p className="text-lg sm:text-xl font-bold tabular-nums text-white">
                  0
                </p>
                <p className="text-[11px] uppercase tracking-wider text-white/45">
                  Words
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleSettings}
              aria-label="Account settings"
              aria-expanded={settingsOpen}
              title="Settings"
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer shrink-0 ${
                settingsOpen
                  ? "bg-[var(--lime)] text-[var(--lime-ink)] border-[var(--lime)]"
                  : "bg-[var(--background)]/80 text-white/85 border-[var(--border-subtle)] hover:border-[var(--lime-border)] hover:text-white"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </section>

        {settingsOpen ? (
          <div className="space-y-4">
            <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/65 backdrop-blur-xl p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-6">
              <form onSubmit={handleUpdateName} className="space-y-4">
                <div>
                  <label
                    htmlFor="display-name"
                    className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
                  >
                    Your Name <span className="text-[var(--lime)]">*</span>
                  </label>
                  <input
                    id="display-name"
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g. Bobur"
                    className={FIELD_CLASS}
                  />
                </div>

                {nameStatus.text && (
                  <div
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm border ${
                      nameStatus.type === "error"
                        ? "border-red-500/30 bg-red-500/10 text-red-300"
                        : "border-[var(--lime-border)] bg-[var(--lime-soft)] text-[var(--lime)]"
                    }`}
                  >
                    {nameStatus.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={nameLoading}
                  className="inline-flex items-center justify-center rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[var(--lime-ink)] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_20px_var(--lime-shadow)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <span>{nameLoading ? "SAVING..." : "SAVE NAME"}</span>
                </button>
              </form>

              <form
                onSubmit={handleUpdatePassword}
                className="pt-6 border-t border-white/10 space-y-4 sm:space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
                    >
                      New Password <span className="text-[var(--lime)]">*</span>
                    </label>
                    <input
                      id="new-password"
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className={FIELD_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
                    >
                      Confirm Password{" "}
                      <span className="text-[var(--lime)]">*</span>
                    </label>
                    <input
                      id="confirm-password"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className={FIELD_CLASS}
                    />
                  </div>
                </div>

                {passStatus.text && (
                  <div
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm border ${
                      passStatus.type === "error"
                        ? "border-red-500/30 bg-red-500/10 text-red-300"
                        : "border-[var(--lime-border)] bg-[var(--lime-soft)] text-[var(--lime)]"
                    }`}
                  >
                    {passStatus.text}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={passLoading}
                    className="inline-flex items-center justify-center rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[var(--lime-ink)] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_20px_var(--lime-shadow)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_28px_var(--lime-shadow)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>
                      {passLoading ? "UPDATING..." : "UPDATE PASSWORD"}
                    </span>
                  </button>
                </div>
              </form>
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSignOutModalOpen(true)}
                className="inline-flex items-center justify-center rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-medium tracking-wide text-red-300 bg-red-500/10 border border-red-500/30 transition-all duration-200 hover:bg-red-500/20 hover:border-red-400/50 hover:text-red-200 active:scale-[0.98] cursor-pointer"
              >
                <span>SIGN OUT</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="inline-flex gap-1 p-1 rounded-full bg-[var(--surface)]/65 backdrop-blur-md border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => openTab("watchlist")}
                  className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2 text-xs sm:text-sm font-medium rounded-full transition whitespace-nowrap cursor-pointer ${
                    activeTab === "watchlist"
                      ? "bg-[var(--lime)] text-[var(--lime-ink)] font-semibold"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Watchlist</span>
                </button>

                <button
                  type="button"
                  onClick={() => openTab("vocabulary")}
                  className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2 text-xs sm:text-sm font-medium rounded-full transition whitespace-nowrap cursor-pointer ${
                    activeTab === "vocabulary"
                      ? "bg-[var(--lime)] text-[var(--lime-ink)] font-semibold"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                  <span>Vocabulary</span>
                </button>
              </div>
            </div>

            {activeTab === "watchlist" &&
              (savedMovies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
                  {savedMovies.map((movie, index) => (
                    <div key={movie.tmdb_id} className="relative group/card">
                      <Card movie={movie} eager={index < 4} />
                      <button
                        type="button"
                        disabled={removingMovieId === movie.tmdb_id}
                        onClick={() => handleRemoveMovie(movie.tmdb_id)}
                        aria-label={`Remove ${movie.title} from watchlist`}
                        title="Remove"
                        className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-white/85 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover/card:opacity-100 hover:border-red-400/60 hover:text-red-300 transition cursor-pointer disabled:opacity-40"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                        >
                          <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/50 backdrop-blur-xl py-14 px-6 text-center">
                  <p className="text-sm sm:text-base font-medium text-white/85">
                    Your watchlist is empty
                  </p>
                  <p className="text-xs sm:text-sm text-white/50 mt-1.5 mb-5">
                    Save movies to watch and study later.
                  </p>
                  <Link
                    href="/movies"
                    className="inline-flex items-center justify-center rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[var(--lime-ink)] bg-[var(--lime)] shadow-[0_0_20px_var(--lime-shadow)] hover:brightness-105 transition"
                  >
                    BROWSE MOVIES
                  </Link>
                </div>
              ))}

            {activeTab === "vocabulary" && (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/50 backdrop-blur-xl py-14 px-6 text-center">
                <p className="text-sm sm:text-base font-medium text-white/85">
                  No saved words yet
                </p>
                <p className="text-xs sm:text-sm text-white/50 mt-1.5 mb-5">
                  Save words while watching to review them here.
                </p>
                <Link
                  href="/movies"
                  className="inline-flex items-center justify-center rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[var(--lime-ink)] bg-[var(--lime)] shadow-[0_0_20px_var(--lime-shadow)] hover:brightness-105 transition"
                >
                  START WATCHING
                </Link>
              </div>
            )}
          </>
        )}
      </div>

      {signOutModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-modal-title"
          onClick={() => !signingOut && setSignOutModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/95 backdrop-blur-xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-5"
          >
            <div className="space-y-1.5">
              <h2
                id="signout-modal-title"
                className="text-lg font-bold text-white"
              >
                Sign out?
              </h2>
              <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
                Are you sure you want to sign out of your account?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={signingOut}
                onClick={() => setSignOutModalOpen(false)}
                className="rounded-full px-4 py-2 text-xs sm:text-sm font-medium text-white/80 bg-[var(--background)]/80 border border-[var(--border-subtle)] hover:text-white transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleConfirmSignOut}
                className="rounded-full px-5 py-2 text-xs sm:text-sm font-semibold text-red-200 bg-red-500/20 border border-red-400/50 hover:bg-red-500/30 transition cursor-pointer disabled:opacity-50"
              >
                {signingOut ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[100svh] flex items-center justify-center bg-[var(--background)]">
          <div className="w-8 h-8 border-4 border-[var(--lime)] border-t-transparent rounded-full animate-spin" />
        </main>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
