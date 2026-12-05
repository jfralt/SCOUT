"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<"bulanan" | "tahunan">("tahunan");

  const plans = [
    {
      name: "Free",
      priceMonthly: "Rp 0",
      priceYearly: "Rp 0",
      period: "/ selamanya",
      desc: "Tahap cek sendiri: daftar, isi profil, upload dokumen, lalu lihat skor dan checklist awal.",
      badge: null,
      highlighted: false,
      buttonText: "Mulai Gratis",
      buttonLink: "/register",
      features: [
        "Isi profil & upload dokumen dasar",
        "Skor kesiapan & checklist awal",
        "Lihat katalog penyelenggara (detail terkunci)",
        "Panduan Dasar POJK No. 57/2020",
      ],
    },
    {
      name: "Pro",
      priceMonthly: "Rp 299.000",
      priceYearly: "Rp 249.000",
      period: "/ bulan",
      desc: "Tahap dibantu sistem: detail penyelenggara, kecocokan, dan saran perbaikan terbuka setelah pembayaran.",
      badge: "Paling Populer",
      highlighted: true,
      buttonText: "Pilih Pro",
      buttonLink: "/register",
      features: [
        "Semua fitur paket Free",
        "Saran perbaikan dari sistem",
        "Rekomendasi kecocokan penyelenggara",
        "Detail persyaratan & estimasi biaya penyelenggara",
        "Panduan Pembuatan Prospektus Siap Kurasi",
        "Dukungan teknis prioritas",
      ],
    },
    {
      name: "Konsultan",
      priceMonthly: "Rp 899.000",
      priceYearly: "Rp 749.000",
      period: "/ bulan",
      desc: "Tahap didampingi: semua fitur Pro ditambah review 1-on-1 sampai siap diajukan.",
      badge: null,
      highlighted: false,
      buttonText: "Pilih Konsultan",
      buttonLink: "/register",
      features: [
        "Semua fitur Pro",
        "Review dokumen & legalitas 1-on-1",
        "Review keuangan & prospektus",
        "Review pitch deck sebelum diajukan",
        "Pendamping khusus sampai siap diajukan",
      ],
    },
  ];

  const compareMatrix = [
    { feature: "Document Tracking & Versioning", basic: true, pro: true, enterprise: true },
    { feature: "Kalkulasi SCF Readiness Score", basic: true, pro: true, enterprise: true },
    { feature: "AI Deteksi Rasio Keuangan SAK EMKM", basic: false, pro: true, enterprise: true },
    { feature: "Rekomendasi Platform Berizin OJK", basic: "Maks 3", pro: "Tanpa Batas", enterprise: "Prioritas Kurasi" },
    { feature: "Simulasi Prospektus & Dokumen Emisi", basic: false, pro: true, enterprise: true },
    { feature: "Pendampingan Due Diligence Langsung", basic: false, pro: false, enterprise: true },
    { feature: "SLA Dukungan Tim Pendamping", basic: "Komunitas", pro: "24 Jam", enterprise: "Prioritas 1-on-1" },
  ];

  return (
    <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-blue-50/20 to-transparent border-t border-slate-200/60 scroll-mt-16">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-4 py-1.5 text-xs font-semibold text-[#5170FF] mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Paket Free, Pro, dan Konsultan
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
            Transparan, Terukur & Sesuai <span className="text-[#5170FF]">Kebutuhan UKM</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600">
            Perjalanannya jelas: Free cek sendiri, Pro dibantu sistem setelah pembayaran, Konsultan didampingi 1-on-1 sampai siap diajukan.
          </p>

          <div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-xs font-black text-slate-900">1. Free — Cek sendiri</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Daftar → isi profil → upload dokumen → skor & checklist. Detail penyelenggara terkunci.</p></div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4"><p className="text-xs font-black text-slate-900">2. Pro — Dibantu sistem</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Bayar → detail penyelenggara terbuka → rekomendasi kecocokan & saran perbaikan.</p></div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4"><p className="text-xs font-black text-slate-900">3. Konsultan — Didampingi</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Semua fitur Pro → review 1-on-1 → siap diajukan ke penyelenggara.</p></div>
          </div>

          {/* Billing Switcher */}
          <div className="mt-8 inline-flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setBillingCycle("bulanan")}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                billingCycle === "bulanan"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Penagihan Bulanan
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("tahunan")}
              className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                billingCycle === "tahunan"
                  ? "bg-white text-[#5170FF] shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Penagihan Tahunan</span>
              <span className="text-[10px] bg-[#5170FF] text-white px-2 py-0.5 rounded-full font-extrabold">
                Hemat 20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid (Persis Desain Halaman 4 PDF) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-20">
          {plans.map((plan) => {
            const price = billingCycle === "tahunan" ? plan.priceYearly : plan.priceMonthly;
            return (
              <div
                key={plan.name}
                className={`relative rounded-3xl p-8 sm:p-9 flex flex-col justify-between transition-all duration-300 ${
                  plan.highlighted
                    ? "bg-white border-2 border-[#5170FF] shadow-2xl shadow-blue-500/15 lg:-translate-y-2"
                    : "bg-white border border-slate-200/90 shadow-sm hover:border-slate-300 hover:shadow-md"
                }`}
              >
                {/* Floating "Most Popular" Pill */}
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-[#5170FF] px-4 py-1 text-xs font-black text-white uppercase tracking-wider shadow-md shadow-[#5170FF]/30">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  <div className="mb-4">
                    <h3 className="text-xl font-black text-slate-900">{plan.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 min-h-[36px]">{plan.desc}</p>
                  </div>

                  {/* Price */}
                  <div className="py-4 border-y border-slate-100 flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900">{price}</span>
                    <span className="text-xs text-slate-400 font-semibold">{plan.period}</span>
                  </div>

                  {/* Features List */}
                  <div className="py-6 space-y-3">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Fitur Termasuk:</p>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <span className="w-4 h-4 rounded-full bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                          ✓
                        </span>
                        <span className="leading-relaxed">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <Link
                    href={plan.buttonLink}
                    className={`w-full py-3.5 px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center transition-all ${
                      plan.highlighted
                        ? "bg-[#5170FF] text-white shadow-md shadow-[#5170FF]/25 hover:bg-[#3d57e8] hover:shadow-lg"
                        : "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    {plan.buttonText}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compare Features Section (Persis Desain Halaman 4 PDF) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              Bandingkan Seluruh Fitur
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Rincian komparasi kapabilitas di setiap paket pendampingan kurasi SCOUT.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 font-bold text-slate-700">Fitur & Layanan</th>
                  <th className="py-3.5 font-bold text-center">Free</th>
                  <th className="py-3.5 font-bold text-center text-[#5170FF]">Pro</th>
                  <th className="py-3.5 font-bold text-center">Konsultan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {compareMatrix.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 font-semibold text-slate-800 pr-4">{item.feature}</td>
                    
                    <td className="py-3.5 text-center">
                      {typeof item.basic === "boolean" ? (
                        item.basic ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-blue-50 text-[#5170FF] items-center justify-center font-bold text-xs mx-auto">✓</span>
                        ) : (
                          <span className="text-slate-300 font-bold">—</span>
                        )
                      ) : (
                        <span className="font-semibold text-slate-600">{item.basic}</span>
                      )}
                    </td>

                    <td className="py-3.5 text-center bg-blue-50/20">
                      {typeof item.pro === "boolean" ? (
                        item.pro ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-[#5170FF] text-white items-center justify-center font-bold text-xs mx-auto shadow-xs">✓</span>
                        ) : (
                          <span className="text-slate-300 font-bold">—</span>
                        )
                      ) : (
                        <span className="font-bold text-[#5170FF]">{item.pro}</span>
                      )}
                    </td>

                    <td className="py-3.5 text-center">
                      {typeof item.enterprise === "boolean" ? (
                        item.enterprise ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-blue-50 text-[#5170FF] items-center justify-center font-bold text-xs mx-auto">✓</span>
                        ) : (
                          <span className="text-slate-300 font-bold">—</span>
                        )
                      ) : (
                        <span className="font-semibold text-slate-800">{item.enterprise}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}
