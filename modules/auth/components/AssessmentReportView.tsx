"use client";

import React from "react";
import Link from "next/link";
import type { AssessmentReportData } from "../types";
import { formatTanggalID } from "../utils/progress";

export default function AssessmentReportView({
  report,
  isPremium,
  hasAssessment,
}: {
  report: AssessmentReportData | null;
  isPremium: boolean;
  hasAssessment: boolean;
}) {
  return (
    <div className="min-h-screen bg-[#F0F4FA] font-sans text-slate-800">
      <header className="no-print w-full bg-white border-b border-slate-200/80 px-6 sm:px-12 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <Link href="/dashboard" className="inline-flex items-center gap-3">
          <img src="/logo.png" alt="SCOUT Logo" className="h-8 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/timeline" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Timeline Progress
          </Link>
          <Link href="/sertifikat" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Sertifikat
          </Link>
          <Link href="/dashboard" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Kembali ke Dasbor
          </Link>
        </div>
      </header>

      <main className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        {!hasAssessment ? (
          <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
            <h1 className="text-2xl font-extrabold text-[#0D2063]">Report Penilaian AI</h1>
            <p className="text-sm text-slate-600">
              Anda belum menjalankan Penilaian AI, jadi report belum bisa dibuat. Jalankan penilaian
              dulu agar skor dan saran perbaikan bisa disusun dari data Anda.
            </p>
            <Link
              href="/assessment"
              className="inline-flex rounded-2xl bg-[#5170FF] px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
            >
              Mulai Penilaian AI
            </Link>
          </section>
        ) : !isPremium || !report ? (
          <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
            <div className="text-4xl">🔒</div>
            <h1 className="text-2xl font-extrabold text-[#0D2063]">Report Detail Penilaian AI</h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Report detail berisi penjelasan skor per aspek, daftar kekurangan, dan langkah
              perbaikan berurutan yang bisa diunduh. Fitur ini tersedia di paket PREMIUM atau lebih
              tinggi. Paket FREE tetap bisa melihat skor dan status kategori di halaman Readiness
              Score.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/paket"
                className="inline-flex rounded-2xl bg-[#5170FF] px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
              >
                Lihat Paket Layanan
              </Link>
              <Link
                href="/readiness-score"
                className="inline-flex rounded-2xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Lihat Skor Saya
              </Link>
            </div>
          </section>
        ) : (
          <>
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#5170FF]">
                    Report Penilaian AI
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063]">{report.namaBisnis}</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Pemilik: {report.pemilik} · Sektor: {report.sektor} · Badan hukum: {report.badanHukum}
                    <br />
                    Target pendanaan: Rp{report.targetDana.toLocaleString("id-ID")} · Report dibuat{" "}
                    {formatTanggalID(report.dibuatPada)}
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-5xl font-black text-[#5170FF]">{report.skor}<span className="text-lg text-slate-400">/100</span></div>
                  <span className="inline-block mt-1 px-3 py-1 rounded-full bg-blue-50 text-[#0D2063] text-xs font-extrabold border border-blue-200">
                    {report.kategori}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{report.penjelasanSkor}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="/api/report/assessment"
                  className="inline-flex items-center rounded-2xl bg-[#5170FF] px-5 py-3 text-sm font-bold text-white hover:bg-blue-600 cursor-pointer transition"
                >
                  Unduh Report PDF
                </a>
                <Link
                  href="/sertifikat"
                  className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Pengajuan Sertifikat
                </Link>
              </div>
            </section>

            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-[#0D2063]">Penjelasan per Aspek</h2>
              <div className="space-y-3">
                {report.aspek.map((a) => (
                  <div key={a.id} className="rounded-2xl border border-slate-100 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#0D2063]">{a.namaKategori}</span>
                      <span className="text-xs font-bold text-slate-500">
                        {a.skorDokumen}/100 · {a.statusDokumen}
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-[#5170FF] rounded-full" style={{ width: `${a.skorDokumen}%` }} />
                    </div>
                    <p className="text-xs text-slate-600 mt-2">{a.temuan}</p>
                    {a.saran && <p className="text-xs text-slate-600 mt-1"><strong>Saran:</strong> {a.saran}</p>}
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-[#0D2063]">Status Dokumen</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-slate-500 border-b border-slate-100">
                      <th className="py-2 pr-3">Dokumen</th>
                      <th className="py-2 pr-3">Kategori</th>
                      <th className="py-2 pr-3">Sifat</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2">Berkas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.dokumen.map((d) => (
                      <tr key={d.nama} className="border-b border-slate-50">
                        <td className="py-2 pr-3 font-semibold text-slate-700">{d.nama}</td>
                        <td className="py-2 pr-3">{d.kategori}</td>
                        <td className="py-2 pr-3">{d.wajib ? "Wajib" : "Opsional"}</td>
                        <td className="py-2 pr-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${d.status === "Lengkap & Valid" ? "bg-emerald-50 text-emerald-700" : d.status === "Perlu Revisi" ? "bg-amber-100 text-amber-700" : "bg-rose-50 text-rose-700"}`}>
                            {d.status}
                          </span>
                        </td>
                        <td className="py-2 text-slate-500">{d.namaFile || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-amber-50/70 rounded-3xl p-6 sm:p-8 border border-amber-200/80 space-y-3">
              <h2 className="text-lg font-extrabold text-amber-900">Kekurangan yang Perlu Dilengkapi</h2>
              {report.kekurangan.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-amber-900">
                  {report.kekurangan.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-amber-900">
                  Tidak ada kekurangan. Seluruh dokumen sudah lengkap &amp; valid.
                </p>
              )}
            </section>

            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold text-[#0D2063]">Langkah yang Harus Dilakukan</h2>
              <ol className="space-y-4">
                {report.langkah.map((l, i) => (
                  <li key={l.judul} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5170FF] text-xs font-black text-white">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0D2063]">{l.judul}</p>
                      <p className="text-xs text-slate-600 leading-relaxed mt-0.5">{l.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="text-[11px] text-slate-500 border-t border-slate-100 pt-3">
                Skor ini bersifat indikatif berdasarkan analisis AI terhadap kelengkapan dan format
                dokumen, bukan jaminan kelolosan penelaahan penyelenggara SCF.
              </p>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
