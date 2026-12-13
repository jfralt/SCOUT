"use client";

import React from "react";
import Link from "next/link";
import type { AssessmentReportData } from "../types";
import { formatTanggalID } from "../utils/progress";

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function reportHtml(report: AssessmentReportData): string {
  const tanggal = formatTanggalID(report.dibuatPada) || "";
  const aspek = report.aspek
    .map(
      (a) =>
        `<tr><td>${esc(a.namaKategori)}</td><td>${a.skorDokumen}/100</td><td>${esc(a.statusDokumen)}</td><td>${esc(a.temuan || "-")}</td><td>${esc(a.saran || "-")}</td></tr>`
    )
    .join("");
  const dokumen = report.dokumen
    .map(
      (d) =>
        `<tr><td>${esc(d.nama)}</td><td>${esc(d.kategori)}</td><td>${d.wajib ? "Wajib" : "Opsional"}</td><td>${esc(d.status)}</td><td>${esc(d.namaFile || "-")}</td></tr>`
    )
    .join("");
  const kekurangan =
    report.kekurangan.length > 0
      ? `<ul>${report.kekurangan.map((k) => `<li>${esc(k)}</li>`).join("")}</ul>`
      : "<p>Tidak ada kekurangan. Seluruh dokumen sudah lengkap &amp; valid.</p>";
  const langkah = report.langkah
    .map((l, i) => `<li><strong>${i + 1}. ${esc(l.judul)}</strong><br>${esc(l.detail)}</li>`)
    .join("");
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<title>Report Penilaian AI SCOUT - ${esc(report.namaBisnis)}</title>
<style>
body{font-family:Arial,Helvetica,sans-serif;color:#0f172a;max-width:820px;margin:32px auto;padding:0 20px;line-height:1.55}
h1{color:#0D2063;margin-bottom:4px}h2{color:#0D2063;margin-top:28px;border-bottom:2px solid #5170FF;padding-bottom:6px}
.skor{font-size:44px;font-weight:800;color:#5170FF}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;vertical-align:top}
th{background:#eff4ff}.meta{color:#475569;font-size:13px}li{margin-bottom:10px}
.footer{margin-top:36px;font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:12px}
</style></head><body>
<h1>Report Penilaian AI SCOUT</h1>
<p class="meta">${esc(report.namaBisnis)} &middot; Pemilik: ${esc(report.pemilik)} &middot; Sektor: ${esc(report.sektor)} &middot; Badan hukum: ${esc(report.badanHukum)}<br>
Target pendanaan: Rp${report.targetDana.toLocaleString("id-ID")} &middot; Report dibuat ${esc(tanggal)}</p>
<p><span class="skor">${report.skor}/100</span> <strong>${esc(report.kategori)}</strong></p>
<p>${esc(report.penjelasanSkor)}</p>
<h2>Penjelasan per Aspek</h2>
<table><tr><th>Aspek</th><th>Skor</th><th>Status</th><th>Temuan</th><th>Saran</th></tr>${aspek}</table>
<h2>Status Dokumen</h2>
<table><tr><th>Dokumen</th><th>Kategori</th><th>Sifat</th><th>Status</th><th>Berkas</th></tr>${dokumen}</table>
<h2>Kekurangan yang Perlu Dilengkapi</h2>
${kekurangan}
<h2>Langkah yang Harus Dilakukan (Berurutan)</h2>
<ol style="list-style:none;padding-left:0">${langkah}</ol>
<p class="footer">Skor ini bersifat indikatif berdasarkan analisis AI terhadap kelengkapan dan format dokumen, bukan jaminan kelolosan penelaahan penyelenggara SCF. Report dihasilkan otomatis oleh SCOUT dari data profil dan dokumen Anda.</p>
</body></html>`;
}

export default function AssessmentReportView({
  report,
  isPremium,
  hasAssessment,
}: {
  report: AssessmentReportData | null;
  isPremium: boolean;
  hasAssessment: boolean;
}) {
  const download = () => {
    if (!report) return;
    const blob = new Blob([reportHtml(report)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-penilaian-ai-scout-${report.namaBisnis.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F0F4FA] font-sans text-slate-800">
      <style>{`@media print { .no-print { display: none !important; } body { background: #fff; } }`}</style>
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
              <div className="no-print flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={download}
                  className="rounded-2xl bg-[#5170FF] px-5 py-3 text-sm font-bold text-white hover:bg-blue-600 cursor-pointer"
                >
                  Unduh Report
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cetak / Simpan PDF
                </button>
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
