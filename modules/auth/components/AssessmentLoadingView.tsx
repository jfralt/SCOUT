"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { triggerAiAssessmentAction } from "../actions";

export default function AssessmentLoadingView() {
  const router = useRouter();
  const [progress, setProgress] = useState(25);
  const [statusText, setStatusText] = useState("Memeriksa kelengkapan berkas...");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    let currentProgress = 25;
    const interval = setInterval(() => {
      if (!active) return;
      currentProgress += 20;
      if (currentProgress >= 95) {
        clearInterval(interval);
      } else {
        setProgress(currentProgress);
        if (currentProgress >= 50) {
          setStatusText("Menganalisis kesesuaian format dan regulasi OJK...");
        }
        if (currentProgress >= 75) {
          setStatusText("Menilai kualitas informasi dan proyeksi finansial...");
        }
      }
    }, 600);

    // Panggil server action penilaian AI
    triggerAiAssessmentAction()
      .then((res) => {
        if (!active) return;
        if (res.success) {
          setProgress(100);
          setTimeout(() => {
            router.push("/readiness-score");
          }, 1200);
        } else if (res.message === "CONSENT_REQUIRED") {
          router.push("/privacy-consent?next=/assessment");
        } else {
          clearInterval(interval);
          setErrorMsg("Penilaian belum berhasil. Silakan coba lagi.");
        }
      })
      .catch(() => {
        if (!active) return;
        clearInterval(interval);
        setErrorMsg("Penilaian belum berhasil. Silakan coba lagi.");
      });

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [router, retryKey]);

  return (
    <div className="min-h-screen bg-[#F0F4FA] flex flex-col justify-between font-sans text-slate-800">
      
      {/* Header Wizard Nav (Persis Mockup US-06) */}
      <header className="w-full bg-white border-b border-slate-200/80 px-6 sm:px-12 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <img
            src="/logo.png"
            alt="SCOUT Logo"
            className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Wizard Steps */}
        <div className="hidden md:flex items-center gap-8 text-xs">
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">
              ✓
            </div>
            <span className="font-semibold text-slate-700">Data Usaha</span>
          </div>

          <div className="w-12 h-[1.5px] bg-slate-300" />

          <div className="flex flex-col items-center gap-1 text-slate-500">
            <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">
              ✓
            </div>
            <span className="font-semibold text-slate-700">Akun Scout</span>
          </div>

          <div className="w-12 h-[1.5px] bg-slate-300" />

          <div className="flex flex-col items-center gap-1 text-[#5170FF]">
            <div className="w-6 h-6 rounded-full border-2 border-[#5170FF] bg-blue-50 text-[#5170FF] flex items-center justify-center text-[10px] font-extrabold">
              3
            </div>
            <span className="font-bold text-[#5170FF]">Penilaian Dokumen</span>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#5170FF] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="hidden sm:inline">Kembali ke Beranda</span>
        </Link>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Heading & 3D Illustration */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0D2063] leading-tight tracking-tight">
              Penilaian Dokumen dengan AI
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              Dapatkan analisis otomatis terhadap dokumen usaha Anda, sehingga Anda mengetahui seberapa siap dokumen Anda sebelum mendaftar ke penyelenggara.
            </p>

            {/* Ilustrasi AI 3D (Persis Mockup US-06) */}
            <div className="pt-4 flex justify-center lg:justify-start">
              <div className="relative w-64 sm:w-72 h-64 sm:h-72 bg-gradient-to-tr from-blue-100/70 to-indigo-50/50 rounded-3xl p-6 flex items-center justify-center border border-blue-100 shadow-inner">
                {/* Dokumen Utama */}
                <div className="relative z-10 bg-white rounded-2xl shadow-xl border border-blue-50 p-6 flex flex-col items-center gap-3 w-52 text-center">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="space-y-1 w-full">
                    <div className="h-2 w-32 bg-slate-200 rounded-full mx-auto" />
                    <div className="h-1.5 w-20 bg-slate-100 rounded-full mx-auto" />
                  </div>
                </div>

                {/* Chipset AI Biru */}
                <div className="absolute -bottom-2 -left-2 z-20 w-20 h-20 bg-gradient-to-br from-[#5170FF] to-blue-700 rounded-2xl shadow-lg shadow-blue-500/30 flex flex-col items-center justify-center text-white border-2 border-white font-black text-xl tracking-tighter">
                  <span>AI</span>
                </div>

                {/* Kaca Pembesar Verifikasi */}
                <div className="absolute -bottom-1 -right-1 z-20 w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl shadow-md text-white flex items-center justify-center border-2 border-white">
                  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Loading Analysis Card (Persis Mockup US-06) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/90 space-y-8">
              
              {/* Header Box Analisis */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xl">✨</span>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0D2063]">Analisis Dokumen oleh AI</h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                    Mohon tunggu sebentar, kami sedang menilai kelengkapan dan kualitas dokumen Anda...
                  </p>
                </div>
              </div>

              {/* Animasi Lingkaran Progres Tengah */}
              <div className="py-6 flex flex-col items-center justify-center text-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  {/* Lingkaran Berputar */}
                  <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
                  <div
                    className="absolute inset-0 rounded-full border-4 border-[#5170FF] border-t-transparent animate-spin"
                    style={{ animationDuration: "1.5s" }}
                  />
                  {/* Ikon Dokumen Tengah */}
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#5170FF] flex items-center justify-center shadow-inner">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>

                <div className="mt-5 space-y-1">
                  <div className="text-base font-extrabold text-[#0D2063]">Sedang Menganalisis ({progress}%)...</div>
                  <div className="text-xs text-slate-500">Proses ini hanya membutuhkan beberapa saat</div>
                  <div className="text-[11px] text-[#5170FF] font-semibold pt-1">{statusText}</div>
                </div>
              </div>

              {/* Bottom Checklist & Info Grid (Persis Mockup) */}
              <div className="rounded-2xl bg-blue-50/60 border border-blue-100 p-5 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-[#0D2063]">Yang akan dinilai oleh AI:</div>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                      <span>Kelengkapan Dokumen</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                      <span>Kesesuaian Format</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                      <span>Kualitas Informasi</span>
                    </div>
                  </div>
                </div>

                <div className="border-t md:border-t-0 md:border-l border-blue-200/80 pt-4 md:pt-0 md:pl-6 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#5170FF] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                    i
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Hasil penilaian akan berupa skor kesiapan dan rekomendasi perbaikan jika diperlukan.
                  </p>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-amber-50 text-amber-950 text-xs border border-amber-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="font-bold text-amber-600">⚠</span>
                    <span>{errorMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setProgress(25);
                      setStatusText("Memeriksa kelengkapan berkas...");
                      setRetryKey((k) => k + 1);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-white border border-amber-300 font-bold text-[#0D2063] hover:bg-amber-100/60 shrink-0 cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      </main>

      {/* Footer Gelap Sesuai Mockup UI */}
      <footer className="w-full bg-[#0D2063] text-white py-12 px-6 sm:px-12 mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-1 space-y-3">
            <div className="bg-white p-2 rounded-xl inline-block">
              <img src="/logo.png" alt="SCOUT Logo" className="h-6 w-auto object-contain" />
            </div>
            <p className="text-xs text-blue-200/90 leading-relaxed">
              Platform pendaftaran usaha yang membantu UMKM tumbuh lebih siap dan berkelanjutan.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white">Navigasi</h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/" className="hover:text-white transition">Beranda</Link></li>
              <li><Link href="/#about" className="hover:text-white transition">Tentang Kami</Link></li>
              <li><Link href="/#features" className="hover:text-white transition">Layanan</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white">Bantuan</h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/help" className="hover:text-white transition">Pusat Bantuan</Link></li>
              <li><Link href="/#faq" className="hover:text-white transition">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Kontak</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white">Legal</h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/privacy-consent" className="hover:text-white transition font-medium">Kebijakan Privasi</Link></li>
              <li><Link href="/terms" className="hover:text-white transition font-medium">Syarat & Ketentuan</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-blue-900/60 text-[11px] text-blue-300">
          © 2026 SCOUT. Hak cipta dilindungi.
        </div>
      </footer>
    </div>
  );
}
