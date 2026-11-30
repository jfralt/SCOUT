"use client";

import React from "react";
import Link from "next/link";

export default function CTASection() {
  const scrollToDiagnosa = () => {
    const el = document.getElementById("diagnosa");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="cta-section" className="py-20 px-4 sm:px-6 lg:px-8 bg-transparent border-t border-slate-100">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-white via-blue-50/20 to-indigo-50/30 p-8 sm:p-14 shadow-xl shadow-slate-200/50">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-1.5 text-xs font-semibold text-[#5170FF] shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
                Mulai Langkah Persiapan Emisi Hari Ini
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Siap Menembus Kurasi <span className="text-[#5170FF]">Pendanaan SCF?</span>
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
                Buat akun SCOUT gratis untuk mengelola profil bisnis, melacak kelengkapan dokumen, dan mencocokkan target permodalan dengan platform SCF berizin OJK.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#5170FF] px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-[#5170FF]/25 transition hover:bg-[#3d57e8] hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>Daftar Akun Gratis</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:bg-slate-50 transition"
                >
                  Masuk ke Akun
                </Link>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={scrollToDiagnosa}
                  className="text-xs text-slate-500 hover:text-[#5170FF] underline transition cursor-pointer"
                >
                  Atau coba simulasi kalkulator diagnosa mandiri terlebih dahulu
                </button>
              </div>
            </div>

            {/* Right Column: Visual Showcase Badge */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-sm rounded-3xl bg-white p-6 sm:p-7 border border-slate-200/90 shadow-lg space-y-4 text-left">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center font-bold text-xs">
                      SC
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Garansi Kesiapan Pra-Kurasi</h4>
                      <p className="text-[10px] text-slate-400">POJK No. 57 Terakreditasi</p>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Batas Emisi UKM</span>
                    <span className="font-bold text-slate-900">Rp 10.000.000.000</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Pilihan Efek</span>
                    <span className="font-bold text-[#5170FF]">Saham & Sukuk</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Mitra Platform</span>
                    <span className="font-bold text-emerald-600">30+ Penyelenggara OJK</span>
                  </div>
                </div>

                <div className="pt-2 text-center">
                  <span className="text-[11px] font-semibold text-slate-400">
                    Gratis • Tanpa Komitmen Awal • 100% Data Aman
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
