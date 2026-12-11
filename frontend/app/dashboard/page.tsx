"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [backendMsg, setBackendMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const session = await authClient.getSession();
      if (!session?.data?.user) {
        window.location.href = "/login";
        return;
      }
      setUser(session.data.user);

      // Get a JWT and call the FastAPI backend
      const { data: tokenData, error: tokenErr } = await authClient.token();
      if (tokenErr || !tokenData?.token) {
        setError("Could not get JWT: " + (tokenErr?.message || ""));
        return;
      }
      try {
        const res = await fetch(`${BACKEND}/api/me`, {
          headers: { Authorization: `Bearer ${tokenData.token}` },
        });
        if (!res.ok) throw new Error(await res.text());
        const json = await res.json();
        setBackendMsg(JSON.stringify(json, null, 2));
      } catch (e: any) {
        setError("Backend call failed: " + e.message);
      }
    })();
  }, []);

  async function signOut() {
    await authClient.signOut();
    window.location.href = "/login";
  }

  return (
    <main className="min-h-screen p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button onClick={signOut} className="border rounded px-3 py-1">
          Sign out
        </button>
      </div>
      {user && (
        <pre className="bg-gray-100 p-4 rounded text-sm">{JSON.stringify(user, null, 2)}</pre>
      )}
      <section>
        <h2 className="font-semibold mb-2">Response from FastAPI backend (verified JWT)</h2>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {backendMsg && <pre className="bg-gray-100 p-4 rounded text-sm">{backendMsg}</pre>}
      </section>
    </main>
  );
}