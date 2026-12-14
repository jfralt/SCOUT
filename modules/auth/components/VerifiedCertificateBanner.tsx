"use client";

import React from "react";
import Link from "next/link";
import type { ServiceTierCode } from "../types";
import { formatTierDisplayName } from "../utils/packages";

interface Props {
  isConsultingOrHigher?: boolean;
  userTier?: ServiceTierCode;
  contextLabel: string;
}

export default function VerifiedCertificateBanner({
  isConsultingOrHigher = false,
  userTier = "FREE",
  contextLabel,
}: Props) {
  const tierLabel = formatTierDisplayName(userTier);

  return (
    <div
      className={`rounded-3xl border p-6 sm:p-7 shadow-sm ${
        isConsultingOrHigher
          ? "border-[#5170FF]/40 bg-gradient-to-br from-white via-blue-50/40 to-emerald-50/30"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider border ${
                isConsultingOrHigher
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-blue-50 text-[#5170FF] border-blue-200"
              }`}
            >
              {isConsultingOrHigher ? "✓ Terbuka · Eksklusif CONSULTING & FULL-SERVICE" : "🔒 Eksklusif CONSULTING & FULL-SERVICE"}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {contextLabel} · Paket Anda: <strong className="text-[#0D2063]">{tierLabel}</strong>
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-black text-[#0D2063]">
            Sertifikat &amp; Laporan Kesiapan Terverifikasi SCOUT
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {isConsultingOrHigher
              ? "Dokumen terverifikasi SCOUT yang merangkum SCF Readiness Score AI, status kelengkapan berkas, dan rekomendasi kecocokan penyelenggara SCF berizin OJK siap dibuka dan diunduh."
              : "Dapatkan sertifikat dan laporan pra-kurasi terverifikasi SCOUT yang memuat skor kelayakan AI serta hasil kecocokan penyelenggara SCF resmi. Tersedia khusus pada paket CONSULTING dan FULL-SERVICE."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isConsultingOrHigher ? (
            <>
              <Link
                href="/laporan-terverifikasi"
                className="px-5 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition shadow-xs"
              >
                Lihat Sertifikat
              </Link>
              <a
                href="/api/report/verified"
                className="px-5 py-3 rounded-xl border border-[#5170FF] bg-white hover:bg-blue-50 text-[#5170FF] text-xs font-bold transition"
              >
                Unduh PDF
              </a>
            </>
          ) : (
            <Link
              href="/paket"
              className="px-5 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition shadow-xs"
            >
              Upgrade ke CONSULTING / FULL-SERVICE
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
