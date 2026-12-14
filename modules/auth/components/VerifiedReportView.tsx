"use client";

import React from "react";
import Link from "next/link";
import type { VerifiedReportData } from "../types";
import { formatTargetDanaShort, formatTierDisplayName } from "../utils/packages";

interface Props {
  data: VerifiedReportData;
}

export default function VerifiedReportView({ data }: Props) {
  const tierName = formatTierDisplayName(data.userTier);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F0F4FA] text-slate-800 pb-16 font-sans">
      {/* Top Bar (disembunyikan saat cetak) */}
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#5170FF] transition"
          >
            <span>&lt;</span>
            <span>Kembali ke Dasbor</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#0D2063] border border-blue-200">
              Paket {tierName}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Status Terkunci (FREE / PREMIUM) */}
        {!data.isUnlocked && (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 text-[#5170FF] border border-blue-200 flex items-center justify-center mx-auto text-2xl font-black">
              🔒
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#5170FF]">
                Fitur Eksklusif CONSULTING &amp; FULL-SERVICE
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#0D2063] tracking-tight">
                Sertifikat &amp; Laporan Terverifikasi SCOUT Terkunci
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Laporan &amp; sertifikat pra-kurasi resmi SCOUT yang memuat <strong>SCF Readiness Score</strong> beserta{" "}
                <strong>rekomendasi kecocokan penyelenggara SCF OJK</strong> tersedia eksklusif untuk paket{" "}
                <strong>CONSULTING</strong> dan <strong>FULL-SERVICE</strong>.
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Paket Anda saat ini: <strong className="text-[#0D2063]">{tierName}</strong>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/paket"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold uppercase tracking-wider shadow-sm transition"
              >
                Upgrade ke CONSULTING / FULL-SERVICE
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider transition"
              >
                Kembali ke Dasbor
              </Link>
            </div>
          </div>
        )}

        {/* Terbuka tetapi Profil / Asesmen belum lengkap */}
        {data.isUnlocked && (!data.isProfileComplete || !data.hasAssessment) && (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto text-2xl font-black">
              !
            </div>
            <div className="space-y-2 max-w-xl mx-auto">
              <h1 className="text-2xl font-black text-[#0D2063] tracking-tight">
                Lengkapi Data Sebelum Penerbitan Sertifikat
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Paket <strong>{tierName}</strong> Anda sudah aktif. Agar Sertifikat &amp; Laporan Terverifikasi SCOUT memuat skor AI dan kecocokan SCF yang valid, pastikan profil usaha dan penilaian dokumen AI sudah selesai dijalankan.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {!data.isProfileComplete && (
                <Link
                  href="/profile"
                  className="px-7 py-3.5 rounded-2xl bg-[#5170FF] hover:bg-[#3d57e8] text-white text-xs font-bold uppercase tracking-wider transition"
                >
                  Lengkapi Profil Bisnis →
                </Link>
              )}
              {data.isProfileComplete && !data.hasAssessment && (
                <Link
                  href="/assessment"
                  className="px-7 py-3.5 rounded-2xl bg-[#5170FF] hover:bg-[#3d57e8] text-white text-xs font-bold uppercase tracking-wider transition"
                >
                  Jalankan Penilaian AI →
                </Link>
              )}
              <Link
                href="/dashboard"
                className="px-7 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 text-xs font-bold uppercase tracking-wider transition"
              >
                Kembali ke Dasbor
              </Link>
            </div>
          </div>
        )}

        {/* Sertifikat & Laporan Resmi Terverifikasi SCOUT */}
        {data.isUnlocked && data.isProfileComplete && data.hasAssessment && data.assessment && (
          <>
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#0D2063] tracking-tight">
                  Sertifikat &amp; Laporan Terverifikasi SCOUT
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Dokumen ringkasan pra-kurasi SCF resmi untuk paket <strong>{tierName}</strong>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href="/api/report/verified"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold shadow-sm transition cursor-pointer"
                >
                  <span>Unduh PDF Resmi</span>
                </a>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0D2063] transition cursor-pointer"
                >
                  Cetak Sertifikat
                </button>
              </div>
            </div>

            {/* Lembar Sertifikat / Laporan */}
            <article className="bg-white rounded-3xl border-2 border-[#5170FF]/30 shadow-xl overflow-hidden print:shadow-none print:border-slate-300">
              {/* Header Sertifikat */}
              <div className="bg-gradient-to-r from-[#0D2063] via-[#17328B] to-[#5170FF] text-white px-6 sm:px-10 py-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>Terverifikasi Sistem SCOUT · Paket {tierName}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                      Sertifikat &amp; Laporan Kesiapan SCF
                    </h2>
                    <p className="text-xs text-blue-100">
                      Evaluasi Kelayakan Dokumen AI &amp; Pemetaan Penyelenggara Securities Crowdfunding
                    </p>
                  </div>
                  <div className="bg-white/10 border border-white/20 rounded-2xl px-4 py-3 text-left sm:text-right shrink-0">
                    <div className="text-[10px] uppercase tracking-wider text-blue-200 font-bold">
                      Nomor Sertifikat
                    </div>
                    <div className="text-xs sm:text-sm font-black font-mono mt-0.5">{data.certificateNo}</div>
                    <div className="text-[10px] text-blue-200 mt-1">
                      Kode Verifikasi: <span className="font-mono font-bold text-white">{data.verificationHash}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-10 space-y-8">
                {/* 1. Identitas Penerbit & Ringkasan Skor */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                  <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Identitas Usaha Terverifikasi
                    </p>
                    <h3 className="text-lg sm:text-xl font-black text-[#0D2063]">
                      {data.profile?.nama_bisnis || data.user.nama}
                    </h3>
                    <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                      <div>
                        <span className="text-slate-400 block text-[11px]">Penanggung Jawab</span>
                        <strong className="text-slate-800">{data.user.nama}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Badan Hukum</span>
                        <strong className="text-slate-800">{data.profile?.badan_hukum || "-"}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Sektor Usaha</span>
                        <strong className="text-slate-800 capitalize">{data.profile?.sektor || "-"}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Target Pendanaan</span>
                        <strong className="text-[#0D2063]">
                          {formatTargetDanaShort(data.profile?.kebutuhan_dana || 0)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Preferensi Efek</span>
                        <strong className="text-slate-800">{data.profile?.jenis_efek || "Sesuai kecocokan"}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[11px]">Tanggal Terbit</span>
                        <strong className="text-slate-800">{data.issuedAtLabel}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Skor Kesiapan */}
                  <div className="md:col-span-5 rounded-2xl border-2 border-blue-100 bg-blue-50/40 p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5170FF]">
                        SCF Readiness Score
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black border ${
                          data.assessment.skor >= 75
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : data.assessment.skor >= 50
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {data.assessment.kategori}
                      </span>
                    </div>
                    <div className="py-4 flex items-baseline gap-2">
                      <span className="text-5xl font-black text-[#0D2063]">{data.assessment.skor}</span>
                      <span className="text-base font-bold text-slate-400">/ 100</span>
                    </div>
                    <div className="text-xs text-slate-600 pt-2 border-t border-blue-100 flex items-center justify-between">
                      <span>Kelengkapan Berkas</span>
                      <strong className="text-[#0D2063]">
                        {data.documentSummary.lengkap}/{data.documentSummary.total} Sesuai
                      </strong>
                    </div>
                  </div>
                </div>

                {/* 2. Rincian Evaluasi AI per Kategori Dokumen */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#0D2063]">
                      Ringkasan Penilaian Dokumen oleh AI
                    </h3>
                    <Link href="/readiness-score" className="text-xs font-bold text-[#5170FF] hover:underline print:hidden">
                      Lihat Rincian Skor →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {data.assessment.details.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-extrabold text-slate-900">{item.namaKategori}</p>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            {item.temuan || "Telah dievaluasi terhadap kelengkapan standar pra-kurasi SCF."}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-[#0D2063]">{item.skorDokumen}/100</div>
                          <span
                            className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.statusDokumen === "Sesuai"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {item.statusDokumen}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 3. Hasil Kecocokan Penyelenggara SCF OJK */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black uppercase tracking-wider text-[#0D2063]">
                      Rekomendasi Kecocokan Penyelenggara SCF Berizin OJK
                    </h3>
                    <Link href="/matchmaking" className="text-xs font-bold text-[#5170FF] hover:underline print:hidden">
                      Lihat Semua Kecocokan →
                    </Link>
                  </div>
                  <div className="space-y-2.5">
                    {data.topMatchmaking.map((m) => (
                      <div
                        key={m.id}
                        className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          m.isPalingCocok ? "border-[#5170FF]/50 bg-blue-50/30" : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-black text-slate-400">#{m.peringkat}</span>
                            <span className="text-sm font-black text-[#0D2063]">{m.nama}</span>
                            {m.isPalingCocok && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#5170FF] text-white">
                                Paling Cocok
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">{m.alasanSingkat}</p>
                        </div>
                        <div className="sm:text-right shrink-0">
                          <div className="text-base font-black text-[#0D2063]">
                            {m.persentaseKecocokan}% ({m.tingkatKompatibilitas})
                          </div>
                          <div className="text-[11px] text-slate-500">{m.estimasiBiayaTeks}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Stempel Verifikasi & Batas Layanan */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <div className="text-xs font-extrabold text-[#0D2063]">
                      Batas Layanan &amp; Penjelasan Verifikasi (POJK No. 57/POJK.04/2020)
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Laporan ini diverifikasi oleh sistem pra-kurasi SCOUT sebagai rujukan persiapan pengajuan efek UKM bagi pengguna paket <strong>{tierName}</strong>. Keputusan final kelolosan dan penerbitan efek sepenuhnya menjadi kewenangan komite kurasi masing-masing penyelenggara SCF berizin OJK.
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-50 px-4 py-2.5 text-center shrink-0">
                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-700">
                      TERVERIFIKASI SCOUT
                    </div>
                    <div className="text-[11px] font-mono font-bold text-slate-700 mt-0.5">
                      {data.verificationHash}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </>
        )}
      </main>
    </div>
  );
}
