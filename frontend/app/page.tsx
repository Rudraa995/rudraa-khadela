import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-3xl font-bold">Better Auth + JWT Demo</h1>
      <p className="text-gray-600">Next.js frontend, FastAPI backend, JWT via Better Auth JWKS.</p>
      <div className="flex gap-3">
        <Link href="/login" className="border rounded px-4 py-2">Log in</Link>
        <Link href="/signup" className="bg-black text-white rounded px-4 py-2">Sign up</Link>
      </div>
    </main>
  );
}