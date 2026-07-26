"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("Password salah");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gold-50 via-[#fbf7ec] to-navy-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-lg border border-gold-200 bg-white p-6 shadow-sm"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <Image src="/logo-icon.png" alt="Teman Umrohmu" width={471} height={300} className="mb-2 h-14 w-auto" priority />
          <h1 className="font-display text-xl font-bold text-navy-900">Teman Umrohmu</h1>
          <p className="text-sm text-navy-500">Masuk untuk mengakses buat paket umroh</p>
        </div>
        <label className="mb-4 block text-sm">
          <span className="mb-1 block text-navy-700">Password</span>
          <input
            type="password"
            autoFocus
            className="w-full rounded border border-navy-100 px-3 py-2 focus:border-gold-400 focus:outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-gold-500 px-3 py-2 font-medium text-navy-950 hover:bg-gold-600 disabled:opacity-50"
        >
          {loading ? "Memeriksa..." : "Masuk"}
        </button>
      </form>
    </div>
  );
}
