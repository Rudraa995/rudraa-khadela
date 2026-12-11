"use client";

import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resending, setResending] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("registered")) {
      setInfo("Account created. Check your email to verify, then log in.");
    }
    if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("verified")) {
      setInfo("Email verified. You can now log in.");
    }
  }, []);

  async function signInSocial(provider: "google" | "github") {
    setError("");
    setLoading(true);
    try {
      const { error } = await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
      if (error) {
        setError(
          `${provider === "google" ? "Google" : "GitHub"} login is not configured yet. Add the client ID and secret to frontend/.env.local and restart.`
        );
      }
    } catch {
      setError(
        `${provider === "google" ? "Google" : "GitHub"} login is not configured yet. Add the client ID and secret to frontend/.env.local and restart.`
      );
    }
    setLoading(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNeedsVerification(false);
    setLoading(true);
    const { error } = await authClient.signIn.email({ email, password });
    setLoading(false);
    if (error) {
      const msg = error.message || "Login failed";
      // Check whether the email is even registered, to give a clearer message.
      try {
        const res = await fetch("/api/check-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!data.exists) {
          setError("No account found with this email. Please sign up first.");
          setNeedsVerification(false);
          return;
        }
        if (!data.verified || error.status === 403 || /verif/i.test(msg)) {
          setNeedsVerification(true);
          setError("Please verify your email before logging in.");
          return;
        }
      } catch {
        // fall through to generic error
      }
      setError(msg);
      return;
    }
    window.location.href = "/dashboard";
  }

  async function resendVerification() {
    if (!email) {
      setError("Enter your email first.");
      return;
    }
    setResending(true);
    await authClient.sendVerificationEmail({ email, callbackURL: "/dashboard" });
    setResending(false);
    setInfo("Verification email sent. Check your inbox.");
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 border rounded-lg p-6 shadow">
        <h1 className="text-2xl font-bold">Log in</h1>
        {info && <p className="text-green-600 text-sm">{info}</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {needsVerification && (
          <button
            type="button"
            onClick={resendVerification}
            disabled={resending}
            className="w-full border rounded py-2 text-sm disabled:opacity-50"
          >
            {resending ? "Sending..." : "Resend verification email"}
          </button>
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border rounded px-3 py-2"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border rounded px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white rounded py-2 disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => signInSocial("google")}
            disabled={loading}
            className="flex-1 border rounded py-2 text-sm disabled:opacity-50"
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => signInSocial("github")}
            disabled={loading}
            className="flex-1 border rounded py-2 text-sm disabled:opacity-50"
          >
            GitHub
          </button>
        </div>
        <p className="text-sm text-center">
          No account? <Link href="/signup" className="underline">Sign up</Link>
        </p>
        <p className="text-sm text-center">
          Didn't receive verification email?{" "}
          <Link href="/resend-verification" className="underline">Resend</Link>
        </p>
      </form>
    </main>
  );
}