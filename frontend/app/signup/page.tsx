"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function signUpSocial(provider: "google" | "github") {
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
    setLoading(true);
    const { error } = await authClient.signUp.email({ name, email, password });
    setLoading(false);
    if (error) {
      setError(error.message || "Signup failed");
      return;
    }
    window.location.href = "/login?registered=1";
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 border rounded-lg p-6 shadow">
        <h1 className="text-2xl font-bold">Sign up</h1>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border rounded px-3 py-2"
        />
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
          placeholder="Password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className="w-full border rounded px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white rounded py-2 disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => signUpSocial("google")}
            disabled={loading}
            className="flex-1 border rounded py-2 text-sm disabled:opacity-50"
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => signUpSocial("github")}
            disabled={loading}
            className="flex-1 border rounded py-2 text-sm disabled:opacity-50"
          >
            GitHub
          </button>
        </div>
        <p className="text-sm text-center">
          Already have an account? <Link href="/login" className="underline">Log in</Link>
        </p>
      </form>
    </main>
  );
}