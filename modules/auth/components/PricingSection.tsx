"use client";

import React from "react";
import Link from "next/link";
import {
  SCOUT_FEATURE_MATRIX,
  SCOUT_PACKAGES,
  TIER_ORDER,
  computeEstimatedCost,
} from "../utils/packages";

export default function PricingSection() {
  const defaultTarget = 2_500_000_000;

  return (
    <section
      id="pricing"
      className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-blue-50/20 to-transparent border-t border-slate-200/60 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-4 py-1.5 text-xs font-semibold text-[#5170FF] mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Paket FREE, PREMIUM, CONSULTING, dan FULL-SERVICE
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
            Transparan, Terukur & Sesuai <span className="text-[#5170FF]">Kebutuhan UKM</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-600">
            Mulai dari FREE untuk cek kesiapan awal, PREMIUM untuk penilaian AI lengkap & templat dokumen, CONSULTING untuk review konsultan, hingga FULL-SERVICE untuk pendampingan menyeluruh.
          </p>

          {/* Info Simulasi (Selaras US-38 AC5 & PRD Bagian 5) */}
          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-blue-200/80 bg-[#EEF2FB] px-4 py-2.5 text-xs text-slate-700 text-left">
            <span className="w-5 h-5 rounded-full border border-slate-400 text-slate-600 flex items-center justify-center text-[11px] font-bold shrink-0">
              i
            </span>
            <span>
              <strong className="text-[#0D2063]">Pembayaran nyata belum tersedia.</strong>{" "}
              Upgrade paket di platform ini bersifat simulasi tanpa pembayaran nyata.
            </span>
          </div>
        </div>

        {/* 4 Tier Cards (Sinkron Business Plan & /paket) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch mb-16">
          {SCOUT_PACKAGES.map((pkg) => {
            const pkgOrder = TIER_ORDER[pkg.kode];
            const includedFeatures = SCOUT_FEATURE_MATRIX.filter(
              (f) => pkgOrder >= TIER_ORDER[f.tingkatPenuh]
            );
            const est = computeEstimatedCost(pkg.kode, defaultTarget);

            return (
              <div
                key={pkg.kode}
                className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                  pkg.highlighted
                    ? "bg-white border-2 border-[#5170FF] shadow-2xl shadow-blue-500/15 xl:-translate-y-1.5"
                    : "bg-white border border-slate-200/90 shadow-sm hover:border-slate-300 hover:shadow-md"
                }`}
              >
                {pkg.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-[#5170FF] px-4 py-1 text-[11px] font-black text-white uppercase tracking-wider shadow-md shadow-[#5170FF]/30">
                      {pkg.badge}
                    </span>
                  </div>
                )}

                <div>
                  <div className="mb-4">
                    <h3 className="text-lg font-black text-[#0D2063] tracking-wider uppercase">
                      {pkg.nama}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 min-h-[34px] leading-relaxed">
                      {pkg.cocokUntuk}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="py-4 border-y border-slate-100">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900">
                        {pkg.priceMain}
                      </span>
                      {pkg.priceUnit && (
                        <span className="text-xs text-slate-500 font-semibold">
                          {pkg.priceUnit}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 min-h-[30px]">
                      {pkg.priceSub}
                    </p>
                  </div>

                  {/* Features */}
                  <div className="py-5 space-y-2.5">
                    <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                      Fitur Termasuk:
                    </p>
                    {includedFeatures.map((feat) => (
                      <div key={feat.kodeFitur} className="flex items-start gap-2 text-xs text-slate-600">
                        <span className="w-4 h-4 rounded-full bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                          ✓
                        </span>
                        <span className="leading-snug">{feat.namaFitur}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="text-[11px] text-slate-500 flex items-center justify-between gap-2">
                    <span>Simulasi target Rp2,5 M:</span>
                    <span className="font-extrabold text-[#0D2063]">{est.main}</span>
                  </div>
                  <Link
                    href="/register"
                    className={`w-full py-3 px-5 rounded-xl text-xs font-bold flex items-center justify-center transition-all ${
                      pkg.highlighted
                        ? "bg-[#5170FF] text-white shadow-md shadow-[#5170FF]/25 hover:bg-[#3d57e8]"
                        : "bg-[#0D2063] text-white hover:bg-[#081545]"
                    }`}
                  >
                    {pkg.ctaLandingLabel}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Compare Features Table (Persis Desain 4 Paket /paket) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              Bandingkan Seluruh Fitur
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Rincian komparasi kapabilitas dan simulasi biaya pada setiap paket SCOUT.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 font-bold text-slate-700 pr-4">Fitur &amp; Layanan</th>
                  {SCOUT_PACKAGES.map((pkg) => (
                    <th
                      key={pkg.kode}
                      className={`py-3.5 font-bold text-center px-3 ${
                        pkg.highlighted ? "text-[#5170FF]" : "text-slate-700"
                      }`}
                    >
                      {pkg.nama}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3.5 font-semibold text-slate-800 pr-4">Cocok untuk</td>
                  {SCOUT_PACKAGES.map((pkg) => (
                    <td key={pkg.kode} className="py-3.5 px-3 text-center text-[11px] text-slate-500">
                      {pkg.cocokUntuk}
                    </td>
                  ))}
                </tr>
                {SCOUT_FEATURE_MATRIX.map((feat) => {
                  const reqOrder = TIER_ORDER[feat.tingkatPenuh];
                  return (
                    <tr key={feat.kodeFitur} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 font-semibold text-slate-800 pr-4">
                        {feat.namaFitur}
                      </td>
                      {SCOUT_PACKAGES.map((pkg) => {
                        const included =
                          pkg.urutan >= reqOrder ||
                          (pkg.kode === "FREE" && feat.versiDasarFree);
                        return (
                          <td
                            key={pkg.kode}
                            className={`py-3.5 text-center px-3 ${
                              pkg.highlighted ? "bg-blue-50/20" : ""
                            }`}
                          >
                            {included ? (
                              <span className="inline-flex w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/70 items-center justify-center font-bold text-xs mx-auto">
                                ✓
                              </span>
                            ) : (
                              <span className="text-slate-300 font-bold">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                <tr className="bg-slate-50/70 border-t border-slate-200">
                  <td className="py-4 pr-4">
                    <div className="font-bold text-[#0D2063]">
                      Perkiraan biaya untuk target Rp2,5 miliar
                    </div>
                    <div className="text-[11px] text-slate-400">Indikatif, simulasi</div>
                  </td>
                  {SCOUT_PACKAGES.map((pkg) => {
                    const est = computeEstimatedCost(pkg.kode, defaultTarget);
                    return (
                      <td key={pkg.kode} className="py-4 px-3 text-center">
                        <div className="font-extrabold text-[#0D2063]">{est.main}</div>
                        {est.sub && (
                          <div className="text-[10px] text-slate-500 mt-0.5">{est.sub}</div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
