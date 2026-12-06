"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function GlobalError({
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
    console.error("SCOUT global boundary caught error:", error);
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
    <html lang="id">
      <body className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans flex items-center justify-center p-4">
        <div
          role="alert"
          className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 text-center space-y-5"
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
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1">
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
      </body>
    </html>
  );
}
