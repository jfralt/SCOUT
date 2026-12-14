"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CertificateEligibility, CertificateRecord } from "../types";
import { advanceCertificateAction, submitCertificateAction } from "../actions";
import { formatTanggalID } from "../utils/progress";

function esc(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function certificateHtml(cert: CertificateRecord): string {
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<title>Sertifikat Kesiapan SCF SCOUT - ${esc(cert.nomor)}</title>
<style>
body{font-family:Georgia,serif;background:#F0F4FA;margin:0;padding:40px 16px}
.cert{max-width:820px;margin:0 auto;background:#fff;border:6px double #5170FF;border-radius:16px;padding:56px 48px;text-align:center;color:#0f172a}
.brand{font-family:Arial,sans-serif;font-weight:800;letter-spacing:4px;color:#5170FF}
h1{color:#0D2063;margin:12px 0 4px;font-size:34px}
.nomor{font-family:Arial,sans-serif;color:#475569;font-size:13px}
.nama{font-size:32px;font-weight:bold;color:#0D2063;margin:28px 0 8px}
p{line-height:1.6}.skor{font-family:Arial,sans-serif;font-size:15px}
.footer{margin-top:36px;font-family:Arial,sans-serif;font-size:12px;color:#64748b}
</style></head><body>
<div class="cert">
<div class="brand">SCOUT</div>
<h1>Sertifikat Kesiapan SCF</h1>
<p class="nomor">Nomor: ${esc(cert.nomor)}</p>
<p>Sertifikat ini menyatakan bahwa UKM</p>
<div class="nama">${esc(cert.namaBisnis)}</div>
<p>telah menyelesaikan Penilaian AI SCOUT dengan kategori <strong>${esc(cert.kategori)}</strong>
dan dinyatakan siap diajukan ke penyelenggara Securities Crowdfunding (SCF)${cert.platformTujuan ? `, dengan tujuan ${esc(cert.platformTujuan)}` : ""}.</p>
<p class="skor">Skor Kesiapan: <strong>${cert.skor}/100</strong></p>
<p>Diajukan pada ${esc(formatTanggalID(cert.diajukanPada) || "-")}<br>
Diterbitkan pada ${esc(formatTanggalID(cert.diterbitkanPada) || "-")}</p>
<p class="footer">Sertifikat kesiapan indikatif dari SCOUT berdasarkan kelengkapan dokumen dan skor penilaian AI.
Bukan merupakan persetujuan pendanaan dari penyelenggara SCF maupun OJK.</p>
</div></body></html>`;
}

const STATUS_LABEL: Record<CertificateRecord["status"], string> = {
  diajukan: "Diajukan",
  diproses: "Diproses (verifikasi)",
  terbit: "Terbit",
};

export default function CertificateView({
  eligibility,
  initialCertificate,
  namaBisnis,
}: {
  eligibility: CertificateEligibility;
  initialCertificate: CertificateRecord | null;
  namaBisnis: string;
}) {
  const [certificate, setCertificate] = useState<CertificateRecord | null>(initialCertificate);
  const [message, setMessage] = useState<string>("");
  const [reasons, setReasons] = useState<CertificateEligibility["reasons"]>([]);
  const [busy, setBusy] = useState(false);
  const advancing = useRef(false);

  // Verifikasi otomatis demo: majukan status sampai terbit, persisten per tahap.
  useEffect(() => {
    if (!certificate || certificate.status === "terbit" || advancing.current) return;
    advancing.current = true;
    const timer = setTimeout(async () => {
      try {
        const res = await advanceCertificateAction();
        if (res.certificate) setCertificate(res.certificate);
      } catch {}
      advancing.current = false;
    }, 1800);
    return () => {
      clearTimeout(timer);
      advancing.current = false;
    };
  }, [certificate]);

  const submit = async () => {
    setBusy(true);
    setMessage("");
    setReasons([]);
    try {
      const res = await submitCertificateAction();
      setMessage(res.message);
      if (res.certificate) setCertificate(res.certificate);
      if (res.reasons) setReasons(res.reasons);
    } catch {
      setMessage("Pengajuan gagal dikirim. Silakan coba lagi.");
    }
    setBusy(false);
  };

  const download = () => {
    if (!certificate) return;
    const blob = new Blob([certificateHtml(certificate)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sertifikat-kesiapan-scf-${certificate.nomor.toLowerCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shownReasons = reasons.length > 0 ? reasons : eligibility.reasons;

  return (
    <div className="min-h-screen bg-[#F0F4FA] font-sans text-slate-800">
      <style>{`@media print { .no-print { display: none !important; } }`}</style>
      <header className="no-print w-full bg-white border-b border-slate-200/80 px-6 sm:px-12 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <Link href="/dashboard" className="inline-flex items-center gap-3">
          <img src="/logo.png" alt="SCOUT Logo" className="h-8 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/timeline" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Timeline Progress
          </Link>
          <Link href="/dashboard" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Kembali ke Dasbor
          </Link>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#5170FF]">Sertifikat SCOUT</p>
          <h1 className="text-3xl font-extrabold text-[#0D2063]">Pengajuan Sertifikat Kesiapan SCF</h1>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Untuk UKM yang sudah discoring kategori Siap Mendaftar (skor 75+) dan dokumen wajibnya
            lengkap, sebagai bukti siap diajukan ke penyelenggara SCF.
          </p>
        </div>

        {certificate ? (
          <>
            <section className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">Nomor sertifikat</p>
                  <p className="text-base font-extrabold text-[#0D2063]">{certificate.nomor}</p>
                </div>
                <span
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold ${
                    certificate.status === "terbit"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-amber-100 text-amber-800 border border-amber-200"
                  }`}
                >
                  Status: {STATUS_LABEL[certificate.status]}
                </span>
              </div>
              <div className="mt-5 flex items-center gap-2 text-[11px] font-bold">
                {(["diajukan", "diproses", "terbit"] as const).map((step, i) => {
                  const order = ["diajukan", "diproses", "terbit"];
                  const active = order.indexOf(certificate.status) >= i;
                  return (
                    <React.Fragment key={step}>
                      {i > 0 && <div className={`h-1 flex-1 rounded-full ${active ? "bg-[#5170FF]" : "bg-slate-200"}`} />}
                      <span className={`px-2.5 py-1 rounded-full ${active ? "bg-[#5170FF] text-white" : "bg-slate-100 text-slate-500"}`}>
                        {STATUS_LABEL[step]}
                      </span>
                    </React.Fragment>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 mt-4">
                Diajukan {formatTanggalID(certificate.diajukanPada)}
                {certificate.diterbitkanPada
                  ? ` · Diterbitkan ${formatTanggalID(certificate.diterbitkanPada)}`
                  : " · Verifikasi otomatis sedang berjalan, halaman ini akan memperbarui statusnya."}
              </p>
              {message && <p className="text-xs font-semibold text-[#5170FF] mt-2">{message}</p>}
            </section>

            {certificate.status === "terbit" && (
              <>
                <section className="bg-white rounded-2xl border-[6px] border-double border-[#5170FF] p-8 sm:p-12 text-center shadow-sm space-y-3">
                  <p className="text-xs font-black tracking-[0.35em] text-[#5170FF]">SCOUT</p>
                  <h2 className="text-3xl font-extrabold text-[#0D2063]">Sertifikat Kesiapan SCF</h2>
                  <p className="text-xs text-slate-500">Nomor: {certificate.nomor}</p>
                  <p className="text-sm text-slate-600 pt-4">Sertifikat ini menyatakan bahwa UKM</p>
                  <p className="text-3xl font-black text-[#0D2063]">{certificate.namaBisnis}</p>
                  <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                    telah menyelesaikan Penilaian AI SCOUT dengan kategori{" "}
                    <strong>{certificate.kategori}</strong> dan dinyatakan siap diajukan ke
                    penyelenggara Securities Crowdfunding (SCF)
                    {certificate.platformTujuan ? `, dengan tujuan ${certificate.platformTujuan}` : ""}.
                  </p>
                  <p className="text-sm font-bold text-slate-700">
                    Skor Kesiapan: <span className="text-[#5170FF]">{certificate.skor}/100</span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Diajukan {formatTanggalID(certificate.diajukanPada)} · Diterbitkan{" "}
                    {formatTanggalID(certificate.diterbitkanPada)}
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-md mx-auto pt-2">
                    Sertifikat kesiapan indikatif dari SCOUT berdasarkan kelengkapan dokumen dan skor
                    penilaian AI. Bukan persetujuan pendanaan dari penyelenggara SCF maupun OJK.
                  </p>
                </section>
                <div className="no-print flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={download}
                    className="rounded-2xl bg-[#5170FF] px-6 py-3 text-sm font-bold text-white hover:bg-blue-600 cursor-pointer"
                  >
                    Unduh Sertifikat
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cetak / Simpan PDF
                  </button>
                  <Link
                    href="/timeline"
                    className="rounded-2xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Lihat Timeline
                  </Link>
                </div>
              </>
            )}
          </>
        ) : (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-2xl font-black text-[#0D2063]">
                  {eligibility.hasAssessment ? eligibility.skor : "-"}
                </p>
                <p className="text-[11px] font-bold text-slate-500">Skor Kesiapan</p>
              </div>
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-sm font-black text-[#0D2063] pt-1.5">{eligibility.kategori}</p>
                <p className="text-[11px] font-bold text-slate-500">Kategori</p>
              </div>
              <div className="rounded-2xl bg-blue-50 p-4">
                <p className="text-2xl font-black text-[#0D2063]">
                  {eligibility.dokumenWajibLengkap}/{eligibility.dokumenWajibTotal}
                </p>
                <p className="text-[11px] font-bold text-slate-500">Dokumen Wajib Lengkap</p>
              </div>
            </div>

            {eligibility.eligible ? (
              <div className="space-y-4 text-center">
                <p className="text-sm text-emerald-700 font-semibold">
                  Selamat{namaBisnis ? `, ${namaBisnis}` : ""}! UKM Anda memenuhi syarat pengajuan
                  sertifikat kesiapan SCF.
                </p>
                <button
                  type="button"
                  onClick={submit}
                  disabled={busy}
                  className="rounded-2xl bg-[#5170FF] px-8 py-3.5 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-60 cursor-pointer"
                >
                  {busy ? "Mengirim Pengajuan..." : "Ajukan Sertifikat Sekarang"}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-bold text-[#0D2063]">
                  Pengajuan belum bisa dilakukan. Yang masih kurang:
                </p>
                <ul className="space-y-3">
                  {shownReasons.map((r) => (
                    <li
                      key={r.text}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4"
                    >
                      <span className="text-xs text-amber-900 flex-1 min-w-[220px]">{r.text}</span>
                      <Link
                        href={r.href}
                        className="rounded-xl bg-[#0D2063] px-4 py-2 text-xs font-bold text-white hover:bg-[#081545]"
                      >
                        {r.cta}
                      </Link>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={submit}
                  disabled={busy}
                  className="w-full rounded-2xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
                >
                  {busy ? "Memeriksa..." : "Periksa Lagi Syarat Pengajuan"}
                </button>
              </div>
            )}
            {message && <p className="text-xs font-semibold text-[#5170FF] text-center">{message}</p>}
          </section>
        )}
      </main>
    </div>
  );
}
