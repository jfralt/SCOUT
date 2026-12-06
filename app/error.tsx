"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    // Detail teknis hanya dicatat di sistem, tidak ditampilkan ke pengguna (US-23 AC2)
    console.error("SCOUT route boundary caught error:", error);
  }, [error]);

  const handleRetry = () => {
    if (isRetrying) return;
    setIsRetrying(true);
    try {
      if (typeof retry === "function") {
        retry();
      } else if (typeof reset === "function") {
        reset();
      } else {
        window.location.reload();
      }
    } finally {
      setTimeout(() => setIsRetrying(false), 600);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-200/80 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <img src="/logo.png" alt="SCOUT Logo" className="h-7 w-auto object-contain" />
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div
          role="alert"
          className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xs p-8 sm:p-10 text-center space-y-5"
        >
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto text-2xl font-bold">
            ⚠
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold text-[#0D2063]">Terjadi kendala</h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Kami belum bisa menampilkan halaman ini. Silakan coba lagi.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              disabled={isRetrying}
              onClick={handleRetry}
              className="px-6 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              {isRetrying ? "Memuat ulang..." : "Coba Lagi"}
            </button>
            <Link
              href="/"
              className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
