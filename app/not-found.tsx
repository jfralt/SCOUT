import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-200/80 px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <img src="/logo.png" alt="SCOUT Logo" className="h-7 w-auto object-contain" />
            <span className="text-slate-300 hidden sm:inline">|</span>
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase hidden sm:inline">
              SCF ACCELERATOR
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xs p-8 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#EEF2FB] text-[#5170FF] text-2xl font-black">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0D2063]">
              Halaman tidak ditemukan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Alamat yang Anda tuju tidak ditemukan.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs sm:text-sm font-bold transition shadow-xs"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
