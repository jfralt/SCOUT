"use client";

import React, { useState } from "react";
import Link from "next/link";
import DisclaimerBanner from "./DisclaimerBanner";

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState<number>(1);

  const steps = [
    {
      number: 1,
      stage: "PREPARE",
      title: "Persiapan & Inventarisasi Dokumen",
      desc: "Unggah berkas legalitas (Akta PT, NIB OSS RBA) dan laporan keuangan 2 tahun terakhir ke dasbor terpusat.",
      detail: "Sistem secara otomatis mendeteksi format file (PDF/JPG/PNG max 5MB) dan menyusun kelengkapan berkas legalitas sesuai ketentuan POJK No. 57.",
    },
    {
      number: 2,
      stage: "ASSESS",
      title: "Evaluasi & AI Readiness Score",
      desc: "Mesin Document Assessment menganalisis kelayakan dan menerbitkan skor 0-100 disertai catatan korektif.",
      detail: "Dapatkan diagnosa instan terhadap kesehatan rasio keuangan dan rekomendasi perbaikan sebelum berkas ditinjau oleh tim kurasi platform.",
    },
    {
      number: 3,
      stage: "MATCH",
      title: "Pencocokan Platform SCF Mitra",
      desc: "Algoritma SCOUT mencocokkan sektor bisnis dan plafon dana Anda dengan platform berizin OJK yang paling kompatibel.",
      detail: "Bandingkan persentase kecocokan, batas minimum emisi, dan spesialisasi platform (saham maupun sukuk syariah).",
    },
    {
      number: 4,
      stage: "ONBOARD",
      title: "Pengajuan Resmi Kurasi Efek",
      desc: "Langkah akhir persiapan prospektus bisnis untuk diserahkan ke platform SCF pilihan guna memulai due diligence.",
      detail: "Dengan berkas yang rapi dan terstandarisasi, proses due diligence di penyelenggara SCF berjalan jauh lebih cepat dan minim revisi berulang.",
    },
  ];

  return (
    <section id="cara-kerja" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50/70 border-t border-slate-100 scroll-mt-16">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-1.5 text-xs font-semibold text-[#5170FF] mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Empat Tahap Layanan Terstruktur
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
            Empat Langkah Menuju <span className="text-[#5170FF]">Kelolosan Kurasi SCF</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Proses pendampingan terstruktur: PREPARE, ASSESS, MATCH, dan ONBOARD untuk mengakselerasi penerbitan efek UKM.
          </p>
        </div>

        {/* 2-Column Interactive Card Layout (Persis Desain Halaman 1 PDF) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 lg:p-12 shadow-xl shadow-slate-200/40 mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Visual Highlight & Action */}
            <div className="lg:col-span-5 flex flex-col justify-between h-full space-y-6">
              <div>
                <div className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#5170FF] text-xs font-bold mb-4">
                  Panduan Tahapan
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Bagaimana SCOUT Membantu Anda Siap Terbit?
                </h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Ikuti 4 langkah sederhana dari penyiapan berkas hingga penyerahan prospektus ke penyelenggara SCF berizin OJK.
                </p>
              </div>

              {/* 3D Visual Accent Card */}
              <div className="rounded-2xl bg-gradient-to-br from-[#5170FF]/10 via-blue-50 to-indigo-50/50 p-6 border border-blue-100/80">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#5170FF] text-white flex items-center justify-center font-bold text-lg shadow-sm">
                    {activeStep}
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5170FF]">
                      Fokus Saat Ini: {steps[activeStep - 1].stage}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">
                      {steps[activeStep - 1].title}
                    </h4>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {steps[activeStep - 1].detail}
                </p>
              </div>

              <div>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5170FF] px-7 py-3 text-sm font-bold text-white shadow-md shadow-[#5170FF]/25 hover:bg-[#3d57e8] transition cursor-pointer"
                >
                  <span>Mulai Tahap 1 Sekarang</span>
                  <span>→</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Stacked Step Cards */}
            <div className="lg:col-span-7 space-y-3.5">
              {steps.map((step) => {
                const isActive = activeStep === step.number;
                return (
                  <div
                    key={step.number}
                    onClick={() => setActiveStep(step.number)}
                    className={`rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "border-[#5170FF] bg-blue-50/40 shadow-sm"
                        : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                            isActive
                              ? "bg-[#5170FF] text-white shadow-xs"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {step.number}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900">
                              {step.title}
                            </h4>
                            <span className="text-[10px] font-bold text-[#5170FF] bg-blue-100/60 px-2 py-0.5 rounded-full">
                              {step.stage}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                      <span className="text-slate-400 text-xs font-bold pt-1">
                        {isActive ? "▼" : "▶"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Pernyataan Resmi: SCOUT Bukan Penyelenggara SCF (US-14 AC4 & US-18) */}
        <div className="max-w-4xl mx-auto">
          <DisclaimerBanner />
        </div>

      </div>
    </section>
  );
}
