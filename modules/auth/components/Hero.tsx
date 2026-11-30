"use client";

import React, { useState } from "react";
import Link from "next/link";
import Visual3DComposition from "./Visual3DComposition";

export default function Hero() {
  const [activeTab, setActiveTab] = useState<"saham" | "sukuk">("saham");
  const [viewMode, setViewMode] = useState<"visual3d" | "growth" | "simulator">("visual3d");
  const [targetDana, setTargetDana] = useState<number>(2500000000); // 2.5 M default

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const partnerLogos = [
    { name: "Santara SCF", label: "SANTARA", ojk: "Berizin OJK" },
    { name: "Bizhare SCF", label: "BIZHARE", ojk: "Berizin OJK" },
    { name: "Shafiq Syariah", label: "SHAFIQ", ojk: "Berizin OJK & DSN" },
    { name: "LandX SCF", label: "LANDX", ojk: "Berizin OJK" },
    { name: "ALUDI", label: "ALUDI", ojk: "Asosiasi Resmi" },
  ];

  return (
    <section id="hero" className="relative overflow-hidden pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 bg-transparent text-black">
      {/* Background Soft Glow Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] bg-gradient-to-b from-[#5170FF]/5 via-blue-50/20 to-transparent pointer-events-none -z-10" />
      <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#5170FF]/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Value Proposition */}
          <div className="lg:col-span-7 text-center lg:text-left">
            {/* Regulatory Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-4 py-1.5 text-xs font-semibold text-[#5170FF] mb-6 shadow-xs">
              <span className="flex h-2 w-2 rounded-full bg-[#5170FF] animate-pulse" />
              <span>Pendamping Resmi Pra-Kurasi SCF • POJK No. 57/POJK.04/2020</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight leading-[1.12] text-slate-900">
              Akselerasi Penggalangan Dana UKM Melalui{" "}
              <span className="text-[#5170FF] relative inline-block">
                Securities Crowdfunding
                <svg className="absolute -bottom-1 left-0 w-full h-2 text-[#5170FF]/30 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0,8 Q50,0 100,8" stroke="currentColor" strokeWidth="4" fill="none" />
                </svg>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mt-6 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              SCOUT memandu bisnis UKM mengelola berkas legalitas, mengevaluasi kelayakan via <em>SCF Readiness Score</em>, dan mencocokkan profil usaha dengan platform penyelenggara SCF berizin OJK.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                onClick={() => scrollToSection("diagnosa")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#5170FF] px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-[#5170FF]/20 transition-all duration-200 hover:bg-[#3d57e8] hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Mulai Konsultasi Gratis</span>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>

              <button
                onClick={() => scrollToSection("cara-kerja")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-black transition cursor-pointer"
              >
                <span>Pelajari Cara Kerja</span>
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Trust Metrics */}
            <div className="mt-12 pt-8 border-t border-slate-100 grid grid-cols-3 gap-6 text-center sm:text-left">
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900">Rp 10 M</p>
                <p className="text-xs text-slate-500 mt-1">Maks. Emisi per 12 Bulan</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-[#5170FF]">30+</p>
                <p className="text-xs text-slate-500 mt-1">Platform SCF Mitra</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900">85%+</p>
                <p className="text-xs text-slate-500 mt-1">Rasio Lolos Kurasi</p>
              </div>
            </div>
          </div>

          {/* Right Column: Visual SaaS 3D & Simulator Preview */}
          <div className="lg:col-span-5 relative flex flex-col items-center">
            
            {/* View Mode Switcher (Givingly & Lando Style) */}
            <div className="mb-4 inline-flex items-center bg-white/90 backdrop-blur-md p-1 rounded-2xl border border-slate-200 shadow-sm z-20">
              <button
                type="button"
                onClick={() => setViewMode("visual3d")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  viewMode === "visual3d" ? "bg-[#5170FF] text-white shadow-xs" : "text-slate-600 hover:text-black"
                }`}
              >
                3D Ekosistem
              </button>
              <button
                type="button"
                onClick={() => setViewMode("growth")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  viewMode === "growth" ? "bg-[#5170FF] text-white shadow-xs" : "text-slate-600 hover:text-black"
                }`}
              >
                Pertumbuhan UKM
              </button>
              <button
                type="button"
                onClick={() => setViewMode("simulator")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  viewMode === "simulator" ? "bg-[#5170FF] text-white shadow-xs" : "text-slate-600 hover:text-black"
                }`}
              >
                Simulasi Dana
              </button>
            </div>

            {/* 1. Visual 3D Hero Mode */}
            {viewMode === "visual3d" && (
              <div className="w-full flex justify-center">
                <Visual3DComposition variant="hero" />
              </div>
            )}

            {/* 2. Visual 3D UKM Growth Mode */}
            {viewMode === "growth" && (
              <div className="w-full flex justify-center">
                <Visual3DComposition variant="growth" />
              </div>
            )}

            {/* 3. Interactive Simulator Mode */}
            {viewMode === "simulator" && (
              <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-300">
                
                {/* Card Header & Switcher */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-[#5170FF]/10 flex items-center justify-center text-[#5170FF] font-black text-sm">
                      SC
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Kalkulator Cepat Emisi</h4>
                      <p className="text-xs text-slate-400">Plafon & Rekomendasi Efek</p>
                    </div>
                  </div>

                  {/* Tab Switcher */}
                  <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setActiveTab("saham")}
                      className={`px-2.5 py-1 rounded-lg transition ${
                        activeTab === "saham" ? "bg-white text-[#5170FF] shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Saham
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("sukuk")}
                      className={`px-2.5 py-1 rounded-lg transition ${
                        activeTab === "sukuk" ? "bg-white text-[#5170FF] shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      Sukuk
                    </button>
                  </div>
                </div>

                {/* Interactive Slider */}
                <div className="py-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">Target Kebutuhan Dana:</span>
                    <span className="font-black text-sm text-[#5170FF]">
                      Rp {(targetDana / 1000000000).toFixed(1)} Miliar
                    </span>
                  </div>
                  <input
                    type="range"
                    min={500000000}
                    max={10000000000}
                    step={250000000}
                    value={targetDana}
                    onChange={(e) => setTargetDana(Number(e.target.value))}
                    className="w-full mt-2 accent-[#5170FF] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>Rp 500 Jt</span>
                    <span>Rp 5 M</span>
                    <span>Rp 10 M (Maks. OJK)</span>
                  </div>
                </div>

                {/* Score Display */}
                <div className="py-3 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      SCF Readiness Score
                    </p>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 border border-emerald-200">
                      Siap Kurasi
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-4xl font-black text-slate-900">
                      {activeTab === "saham" ? "88" : "92"}
                    </span>
                    <span className="text-slate-400 font-bold text-base">/ 100</span>
                    <span className="ml-auto text-xs font-bold text-[#5170FF]">
                      {activeTab === "saham" ? "Instrumen: Saham Biasa" : "Instrumen: Sukuk Mudharabah"}
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden mt-3">
                    <div
                      className="bg-gradient-to-r from-[#5170FF] to-blue-400 h-full rounded-full transition-all duration-500"
                      style={{ width: activeTab === "saham" ? "88%" : "92%" }}
                    />
                  </div>
                </div>

                {/* Matched Platform Teaser */}
                <div className="mt-4 rounded-2xl bg-blue-50/70 p-3.5 border border-blue-100 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-slate-500 font-medium">Platform Paling Cocok</p>
                    <p className="text-xs font-bold text-slate-900 mt-0.5">
                      {activeTab === "saham" ? "Bizhare & Santara (95%)" : "Shafiq Syariah (98%)"}
                    </p>
                  </div>
                  <Link
                    href="/register"
                    className="rounded-xl bg-[#5170FF] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#3d57e8] shadow-xs transition"
                  >
                    Daftar
                  </Link>
                </div>

              </div>
            )}

          </div>

        </div>

        {/* Logo Ticker / Trusted By Section (Persis Desain Halaman 1 PDF) */}
        <div className="mt-16 sm:mt-20 pt-8 sm:pt-10 border-t border-slate-100">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
            Terhubung & Selaras dengan Ekosistem Penyelenggara SCF Berizin OJK
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 opacity-75 grayscale hover:grayscale-0 transition-all duration-300">
            {partnerLogos.map((logo) => (
              <div
                key={logo.name}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-blue-300 transition"
              >
                <div className="w-2 h-2 rounded-full bg-[#5170FF]" />
                <span className="text-xs font-black tracking-wider text-slate-800">{logo.label}</span>
                <span className="text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-100 font-medium">
                  {logo.ojk}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

