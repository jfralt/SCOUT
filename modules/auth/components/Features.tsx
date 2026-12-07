"use client";

import React from "react";
import Link from "next/link";
import Visual3DComposition from "./Visual3DComposition";

const FEATURES = [
  {
    badge: "DOCUMENT TRACKING",
    pilarNumber: "01",
    title: "Dasbor Pemantauan Siklus Hidup Berkas Terpusat",
    desc: "Kelola seluruh dokumen persyaratan SCF dalam satu dasbor terpadu. Pantau kelengkapan berkas legalitas, keuangan, perizinan OSS RBA, dan prospektus secara transparan tanpa risiko tertukar.",
    cta: "Kelola Berkas Usaha",
    ctaLink: "/checklist",
    visual: {
      type: "tracking",
      score: "100%",
      label: "Berkas Pokok Terunggah",
      items: [
        { name: "Akta Pendirian PT & SK Kemenkumham", ok: true },
        { name: "NIB Berbasis Risiko (OSS RBA)", ok: true },
        { name: "Laporan Arus Kas & Neraca 2 Tahun", ok: true },
      ],
    },
  },
  {
    badge: "AI ASSESSMENT",
    pilarNumber: "02",
    title: "Diagnosa Kelayakan Otomatis & SCF Readiness Score",
    desc: "Mesin diagnosa pintar yang mengevaluasi kepatuhan berkas terhadap regulasi OJK (POJK No. 57/POJK.04/2020) dan menerbitkan skor kelayakan objektif 0–100 disertai catatan korektif konkret.",
    cta: "Cek Readiness Score",
    ctaLink: "/assessment",
    visual: {
      type: "assessment",
      score: "88/100",
      label: "Status: Siap Kurasi",
      items: [
        { name: "Format Laporan SAK EMKM", ok: true },
        { name: "Rasio Utang terhadap Ekuitas (DER)", ok: true },
        { name: "Rencana Penggunaan Dana Emisi", ok: true },
      ],
    },
  },
  {
    badge: "PLATFORM MATCHMAKING",
    pilarNumber: "03",
    title: "Pencocokan Cerdas dengan 18 Penyelenggara SCF OJK",
    desc: "Algoritma pencocokan 4 kriteria yang membandingkan sektor bisnis, plafon dana, bentuk badan hukum, dan instrumen efek (saham, obligasi, atau sukuk) dengan 18 penyelenggara SCF resmi berizin OJK.",
    cta: "Lihat Rekomendasi Platform",
    ctaLink: "/matchmaking",
    visual: {
      type: "matchmaking",
      score: "95% Match",
      label: "Bizhare, Santara, SHAFIQ, ICX, +14 lainnya",
      items: [
        { name: "Sesuai Plafon Kebutuhan Dana", ok: true },
        { name: "Kesesuaian Sektor Industri Riil", ok: true },
        { name: "Instrumen Efek Saham / Sukuk", ok: true },
      ],
    },
  },
];

export default function Features() {
  return (
    <section id="fitur" className="py-20 px-4 sm:px-6 lg:px-8 bg-transparent scroll-mt-16">
      <div className="mx-auto max-w-7xl">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold text-[#5170FF] mb-3 shadow-xs backdrop-blur-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Tiga Solusi Inti SCOUT
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
            Teknologi Modern Mempersiapkan <span className="text-[#5170FF]">Penerbitan Efek</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            Dirancang khusus untuk memandu pelaku UKM melewati kurasi due diligence yang rumit menjadi langkah-langkah persiapan yang transparan dan terukur.
          </p>
        </div>

        {/* Alternating Feature Rows (Persis Desain Halaman 1 PDF) */}
        <div className="space-y-16 lg:space-y-24">
          {FEATURES.map((feat, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <div
                key={feat.pilarNumber}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center ${
                  isReversed ? "lg:flex-row-reverse" : ""
                }`}
              >
                {/* Text Content */}
                <div className={`lg:col-span-6 ${isReversed ? "lg:order-2" : "lg:order-1"}`}>
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5170FF] bg-blue-50 px-3.5 py-1 rounded-full mb-4 border border-blue-100">
                    {feat.badge}
                  </div>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
                    {feat.title}
                  </h3>
                  <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                    {feat.desc}
                  </p>
                  
                  <div className="mt-6 pt-6 border-t border-slate-200/70 space-y-2.5">
                    {feat.visual.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                        <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold">✓</span>
                        <span>{item.name}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8">
                    <Link
                      href={feat.ctaLink}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-xs sm:text-sm font-bold text-slate-800 shadow-xs hover:border-[#5170FF] hover:text-[#5170FF] hover:bg-blue-50/30 transition-all cursor-pointer"
                    >
                      <span>{feat.cta}</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>

                {/* Visual Card Representation */}
                <div className={`lg:col-span-6 ${isReversed ? "lg:order-1" : "lg:order-2"}`}>
                  <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-6 sm:p-8 shadow-xl shadow-slate-200/50 hover:shadow-2xl transition-all duration-300">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full bg-rose-400" />
                        <span className="w-3 h-3 rounded-full bg-amber-400" />
                        <span className="w-3 h-3 rounded-full bg-emerald-400" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Pilar #{feat.pilarNumber}
                      </span>
                    </div>

                    {/* 3D Visual Illustration Graphic */}
                    <div className="pt-2 pb-1 flex justify-center">
                      <Visual3DComposition
                        variant={feat.visual.type as "tracking" | "assessment" | "matchmaking"}
                        className="w-full max-h-56"
                      />
                    </div>

                    <div className="py-4">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <p className="text-xs text-slate-400 font-semibold uppercase">Metrik Hasil</p>
                          <p className="text-3xl sm:text-4xl font-black text-slate-900 mt-1">{feat.visual.score}</p>
                        </div>
                        <span className="rounded-xl bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-bold text-[#5170FF]">
                          {feat.visual.label}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-slate-100">
                      {feat.visual.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                          <span className="text-slate-600 font-medium">{item.name}</span>
                          <span className="font-bold text-emerald-600">Valid</span>
                        </div>
                      ))}
                    </div>

                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
