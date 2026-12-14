"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ServiceTierCode, UserProfile } from "../types";
import VerifiedCertificateBanner from "./VerifiedCertificateBanner";

export interface AssessmentDetailItem {
  id: string;
  namaKategori: string;
  skorDokumen: number;
  statusDokumen: "Sesuai" | "Perlu Diperbaiki";
  temuan?: string | null;
  saran?: string | null;
}

interface ReadinessScoreViewProps {
  user?: UserProfile;
  isPremium?: boolean;
  userTier?: ServiceTierCode;
  isConsultingOrHigher?: boolean;
  assessment: {
    skor: number;
    kategori: string;
    details: AssessmentDetailItem[];
    needsRevisionDoc?: {
      namaKategori: string;
      keterangan: string;
      rekomendasiAi: string;
    } | null;
  };
}

export default function ReadinessScoreView({
  isPremium = false,
  userTier = "FREE",
  isConsultingOrHigher = false,
  assessment,
}: ReadinessScoreViewProps) {
  const [selectedDetail, setSelectedDetail] = useState<AssessmentDetailItem | null>(null);

  return (
    <div className="min-h-screen bg-[#F0F4FA] flex flex-col justify-between font-sans text-slate-800">
      
      {/* 1. Header Wizard Nav (Persis Mockup US-32) */}
      <header className="w-full bg-white border-b border-slate-200/80 px-6 sm:px-12 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <img
            src="/logo.png"
            alt="SCOUT Logo"
            className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Wizard Steps */}
        <div className="hidden md:flex items-center gap-8 text-xs">
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">
              ✓
            </div>
            <span className="font-semibold text-slate-700">Data Usaha</span>
          </div>

          <div className="w-12 h-[1.5px] bg-slate-300" />

          <div className="flex flex-col items-center gap-1 text-slate-500">
            <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">
              ✓
            </div>
            <span className="font-semibold text-slate-700">Akun Scout</span>
          </div>

          <div className="w-12 h-[1.5px] bg-slate-300" />

          <div className="flex flex-col items-center gap-1 text-[#5170FF]">
            <div className="w-6 h-6 rounded-full border-2 border-[#5170FF] bg-blue-50 text-[#5170FF] flex items-center justify-center text-[10px] font-extrabold">
              3
            </div>
            <span className="font-bold text-[#5170FF]">Penilaian Dokumen</span>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#5170FF] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="hidden sm:inline">Kembali ke Beranda</span>
        </Link>
      </header>

      {/* 2. Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        
        {/* Top Header Card Section: Readiness Score & 3D Robot Illustration (Persis Mockup US-32) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Title & Score Card */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#5170FF] text-xs font-bold border border-blue-200/60">
              <span>✨</span>
              <span>Hasil Penilaian Dokumen</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0D2063] leading-tight tracking-tight">
              Readiness Score Anda
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-lg">
              Berikut adalah hasil penilaian otomatis dari AI terhadap dokumen yang Anda unggah.
            </p>

            {/* Score & Status Component Card */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-3">
              {/* Circular Gauge Score */}
              <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-blue-100"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#5170FF]"
                    strokeDasharray={`${assessment.skor}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black text-[#0D2063] tracking-tight">{assessment.skor}</span>
                  <span className="text-[10px] font-bold text-slate-400">/100</span>
                </div>
              </div>

              {/* Status Badge & Deskripsi */}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>{assessment.skor >= 75 ? "Siap Mendaftar" : assessment.skor >= 50 ? "Butuh Perbaikan" : "Belum Siap"}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm leading-relaxed">
                  {assessment.skor >= 75 ? "Dokumen Anda sudah cukup baik! Namun, masih ada beberapa bagian yang perlu diperbaiki." : assessment.skor >= 50 ? "Dokumen Anda hampir siap. Lengkapi bagian yang masih perlu diperbaiki." : "Dokumen Anda belum siap. Lengkapi profil dan unggah dokumen persyaratan."}
                </p>
              </div>
            </div>
          </div>

          {/* Right 3D Robot Illustration Banner (Persis Mockup US-32) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-72 sm:w-80 h-64 sm:h-72 bg-gradient-to-tr from-blue-100/60 to-indigo-50/40 rounded-3xl p-6 flex items-center justify-center border border-blue-100/80 shadow-inner">
              {/* Dokumen Checklist */}
              <div className="relative z-10 bg-white rounded-2xl shadow-xl border border-blue-50 p-5 flex flex-col gap-2.5 w-44">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                  <div className="h-2 w-20 bg-slate-200 rounded-full" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                  <div className="h-2 w-16 bg-slate-200 rounded-full" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                  <div className="h-2 w-24 bg-slate-200 rounded-full" />
                </div>
              </div>

              {/* Maskot Robot AI SCOUT */}
              <div className="absolute -top-3 -right-3 z-20 w-28 h-28 bg-white rounded-3xl shadow-xl border border-blue-100 p-2 flex flex-col items-center justify-center">
                <div className="w-16 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-xl">
                  🤖
                </div>
                <span className="text-[10px] font-extrabold text-[#5170FF] mt-1">AI Assistant</span>
              </div>

              {/* Perisai Proteksi Biru */}
              <div className="absolute -bottom-2 -left-2 z-20 w-16 h-16 bg-gradient-to-br from-[#5170FF] to-blue-700 rounded-2xl shadow-lg text-white flex items-center justify-center border-2 border-white">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom 2-Column Content Grid: Rincian Dokumen vs Rekomendasi (Persis Mockup US-32) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Kolom Kiri: Rincian Penilaian Dokumen */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-[#0D2063]">Rincian Penilaian Dokumen</h3>
            </div>

            <div className="space-y-3">
              {assessment.details.map((item) => (
                <div
                  key={item.id}
                  onClick={() => isPremium && setSelectedDetail(item)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    item.statusDokumen === "Perlu Diperbaiki"
                      ? "border-amber-200 bg-amber-50/20 hover:bg-amber-50/40"
                      : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        item.statusDokumen === "Perlu Diperbaiki"
                          ? "bg-amber-100 text-amber-600"
                          : "bg-emerald-100 text-emerald-600"
                      }`}
                    >
                      {item.statusDokumen === "Perlu Diperbaiki" ? "!" : "✓"}
                    </span>
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-[#0D2063]">
                        {item.namaKategori}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {item.temuan || "Dokumen lengkap dan sesuai format."}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                        item.statusDokumen === "Perlu Diperbaiki"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {item.statusDokumen}
                    </span>
                    <span className="text-slate-300 text-sm">›</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Yang Perlu Diperbaiki & Rekomendasi dari AI */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Box 1: Yang Perlu Diperbaiki */}
            <div className="bg-amber-50/70 rounded-3xl p-6 border border-amber-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-amber-800 font-extrabold text-sm">
                <span className="w-5 h-5 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center text-xs font-black">!</span>
                <span>Yang Perlu Diperbaiki</span>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-amber-200/60 shadow-xs flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#0D2063]">
                      {assessment.needsRevisionDoc?.namaKategori || "Rencana Usaha"}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {assessment.needsRevisionDoc?.keterangan || "Mohon lengkapi bagian strategi bisnis dan proyeksi keuangan secara lebih rinci."}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  className="py-2 px-3.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition shrink-0 cursor-pointer"
                >
                  Lihat Detail
                </Link>
              </div>
            </div>

            {/* Box 2: Rekomendasi dari AI */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-[#5170FF] font-extrabold text-sm">
                <span className="text-base">💡</span>
                <span>Rekomendasi dari AI</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                {isPremium ? (assessment.needsRevisionDoc?.rekomendasiAi || "Lengkapi detail pada dokumen Rencana Usaha untuk meningkatkan skor kesiapan Anda. Pastikan informasi mencakup strategi pemasaran, proyeksi pertumbuhan, dan rencana pengembangan usaha.") : "Rekomendasi korektif AI lengkap tersedia di paket PREMIUM atau lebih tinggi. Paket FREE hanya menampilkan skor kesiapan dan status kategori dokumen."}
              </p>
              {!isPremium && <Link href="/paket" className="inline-flex rounded-xl bg-[#0D2063] px-4 py-2 text-xs font-bold text-white">Buka Rekomendasi Lengkap</Link>}
            </div>

            {/* Disclaimer Legal Box (AC4 / BR-01) */}
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/60 flex items-start gap-3 text-xs text-[#0D2063]">
              <span className="w-5 h-5 rounded-full bg-[#5170FF] text-white flex items-center justify-center shrink-0 font-bold text-xs">i</span>
              <span>
                Skor ini bersifat indikatif berdasarkan analisis AI terhadap format dan kelengkapan dokumen, bukan merupakan skor investasi maupun jaminan kelolosan penelaahan platform SCF mitra.
              </span>
            </div>

          </div>

        </div>

        {/* Sertifikat & Laporan Terverifikasi SCOUT (USP CONSULTING & FULL-SERVICE) */}
        <VerifiedCertificateBanner
          isConsultingOrHigher={isConsultingOrHigher}
          userTier={userTier}
          contextLabel="Hasil Penilaian AI"
        />

        {/* Report detail, sertifikat, timeline (US-39/40/41) */}
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/readiness-score/report"
            className="py-3.5 px-6 rounded-2xl bg-[#5170FF] hover:bg-blue-600 text-white text-sm font-semibold flex items-center gap-2 shadow-lg transition-all"
          >
            <span>Generate Report Detail{isPremium ? "" : " 🔒"}</span>
          </Link>
          <Link
            href="/sertifikat"
            className="py-3.5 px-6 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2 transition-all"
          >
            <span>Pengajuan Sertifikat{isPremium ? "" : " 🔒"}</span>
          </Link>
          <Link
            href="/timeline"
            className="py-3.5 px-6 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold flex items-center gap-2 transition-all"
          >
            <span>Timeline Progress</span>
          </Link>
        </div>

        {/* Action Button: Lanjutkan Pendaftaran -> (Persis Mockup US-32) */}
        <div className="pt-2 flex justify-center">
          <Link
            href="/dashboard"
            className="w-full max-w-md py-4 px-6 rounded-2xl bg-[#0D2063] hover:bg-[#081545] text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 shadow-lg transition-all"
          >
            <span>Lanjutkan Pendaftaran</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>
        </div>

      </main>

      {/* Footer Gelap Sesuai Mockup UI */}
      <footer className="w-full bg-[#0D2063] text-white py-12 px-6 sm:px-12 mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-1 space-y-3">
            <div className="bg-white p-2 rounded-xl inline-block">
              <img src="/logo.png" alt="SCOUT Logo" className="h-6 w-auto object-contain" />
            </div>
            <p className="text-xs text-blue-200/90 leading-relaxed">
              Platform pendaftaran usaha yang membantu UMKM tumbuh lebih siap dan berkelanjutan.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white">Navigasi</h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/" className="hover:text-white transition">Beranda</Link></li>
              <li><Link href="/tentang" className="hover:text-white transition">Tentang Kami</Link></li>
              <li><Link href="/#fitur" className="hover:text-white transition">Layanan</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white">Bantuan</h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/#faq" className="hover:text-white transition">Pusat Bantuan</Link></li>
              <li><Link href="/#faq" className="hover:text-white transition">FAQ</Link></li>
              <li><Link href="/#kontak" className="hover:text-white transition">Kontak</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 text-white">Legal</h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/privacy-consent" className="hover:text-white transition font-medium">Kebijakan Privasi</Link></li>
              <li><Link href="/terms" className="hover:text-white transition font-medium">Syarat & Ketentuan</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-blue-900/60 text-[11px] text-blue-300">
          © 2026 SCOUT. Hak cipta dilindungi.
        </div>
      </footer>

      {/* Modal Detail Item Penilaian Dokumen */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${
                    selectedDetail.statusDokumen === "Perlu Diperbaiki"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  Status: {selectedDetail.statusDokumen}
                </span>
                <h3 className="text-lg font-bold text-[#0D2063]">{selectedDetail.namaKategori}</h3>
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">Temuan Analisis</div>
                <p className="text-slate-700 mt-1 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedDetail.temuan || "Dokumen lengkap dan memenuhi syarat dasar kurasi."}
                </p>
              </div>

              <div>
                <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">Saran Perbaikan</div>
                <p className="text-slate-700 mt-1 leading-relaxed bg-blue-50/60 p-3 rounded-xl border border-blue-100">
                  {selectedDetail.saran || "Pertahankan kelengkapan berkas dan lakukan pembaruan data secara berkala."}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="py-2 px-5 rounded-xl bg-[#0D2063] text-white text-xs font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
