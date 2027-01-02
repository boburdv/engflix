"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const FIELD_CLASS =
  "w-full rounded-xl bg-[var(--background)]/80 border border-[var(--border-subtle)] px-4 py-2.5 text-base sm:text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[var(--lime-border)] focus:ring-1 focus:ring-[var(--lime)]/40";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active && data?.session) {
        router.replace("/");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        router.replace("/");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function handleEmailSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        router.replace("/");
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) throw signUpError;

        if (data?.session) {
          router.replace("/");
        } else {
          setMessage("Confirmation link sent. Check your inbox.");
        }
      }
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setMessage("");
    setGoogleLoading(true);

    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err?.message || "Could not sign in with Google.");
      setGoogleLoading(false);
    }
  }

  return (
    <main className="relative min-h-[calc(100svh-80px)] bg-[var(--background)] text-white pt-24 pb-10 sm:py-16 px-4 sm:px-6 flex items-center justify-center overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_12%,rgba(190,242,100,0.065),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--background)]/90"
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-4 sm:mb-6 text-left">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--lime)]">
            {mode === "login" ? "Account" : "New Account"}
          </p>
          <h1 className="mt-1 text-2xl sm:text-4xl font-bold tracking-tight">
            {mode === "login" ? "Sign in" : "Create account"}
          </h1>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)]/65 backdrop-blur-xl p-4 sm:p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-4 sm:space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[var(--background)]/80 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setMessage("");
              }}
              className={`py-2 text-xs sm:text-sm font-medium rounded-full transition cursor-pointer ${
                mode === "login"
                  ? "bg-[var(--lime)] text-[var(--lime-ink)] font-semibold"
                  : "text-white/65 hover:text-white"
              }`}
            >
              SIGN IN
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
                setMessage("");
              }}
              className={`py-2 text-xs sm:text-sm font-medium rounded-full transition cursor-pointer ${
                mode === "signup"
                  ? "bg-[var(--lime)] text-[var(--lime-ink)] font-semibold"
                  : "text-white/65 hover:text-white"
              }`}
            >
              SIGN UP
            </button>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-full py-2.5 px-5 text-xs sm:text-sm font-medium tracking-wide text-white/90 bg-[var(--surface)]/65 border border-[var(--border-subtle)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:border-white/45 hover:bg-white/10 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
                transform="translate(0 -1.5)"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 19.6 7.4 23 12 23z"
              />
            </svg>
            <span>
              {googleLoading ? "REDIRECTING..." : "CONTINUE WITH GOOGLE"}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-[var(--border-subtle)]" />
            <span className="px-3 text-[11px] uppercase tracking-[0.2em] text-white/35">
              or
            </span>
            <div className="w-full border-t border-[var(--border-subtle)]" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium tracking-wider uppercase text-white/70 mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={FIELD_CLASS}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-300">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-[var(--lime-border)] bg-[var(--lime-soft)] px-4 py-3 text-xs sm:text-sm text-[var(--lime)]">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide text-[var(--lime-ink)] bg-[var(--lime)] border border-[var(--lime)] shadow-[0_0_20px_var(--lime-shadow)] transition-all duration-200 hover:brightness-105 hover:scale-[1.02] hover:shadow-[0_0_28px_var(--lime-shadow)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
            >
              {loading
                ? "PLEASE WAIT..."
                : mode === "login"
                  ? "SIGN IN"
                  : "CREATE ACCOUNT"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
