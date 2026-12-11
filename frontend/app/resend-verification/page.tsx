"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

export default function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    // First check whether the email is registered.
    let exists = false;
    let verified = false;
    try {
      const res = await fetch("/api/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      exists = !!data.exists;
      verified = !!data.verified;
    } catch {
      setError("Could not verify email. Try again.");
      setLoading(false);
      return;
    }

    if (!exists) {
      setError("No account found with this email. Please sign up first.");
      setLoading(false);
      return;
    }
    if (verified) {
      setMessage("This email is already verified. You can log in.");
      setLoading(false);
      return;
    }

    // Email exists and is unverified → send the verification link to that email.
    await authClient.sendVerificationEmail({ email, callbackURL: "/dashboard" });
    setLoading(false);
    setMessage("Verification link sent to " + email + ". Check your inbox (and spam folder).");
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 border rounded-lg p-6 shadow">
        <h1 className="text-2xl font-bold">Resend verification email</h1>
        {message && <p className="text-green-600 text-sm">{message}</p>}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border rounded px-3 py-2"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white rounded py-2 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send verification link"}
        </button>
        <p className="text-sm text-center">
          <Link href="/login" className="underline">Back to log in</Link>
        </p>
      </form>
    </main>
  );
}