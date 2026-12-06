"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { selectPlatformAction } from "../actions";
import { UserProfile, PlatformRecord, DocumentWithRequirement, MatchmakingPlatformResult } from "../types";

interface ChecklistDocumentViewProps {
  user: UserProfile;
  isProfileComplete: boolean;
  isPremium?: boolean;
  platform: PlatformRecord | null;
  targetPlatformId?: string | null;
  requirements: DocumentWithRequirement[];
  matchedPlatforms: MatchmakingPlatformResult[];
}

export default function ChecklistDocumentView({
  user,
  isProfileComplete,
  isPremium = false,
  platform,
  requirements,
  matchedPlatforms,
}: ChecklistDocumentViewProps) {
  const router = useRouter();
  const [showPlatformSelector, setShowPlatformSelector] = useState(false);
  const [selectedDocForDetail, setSelectedDocForDetail] = useState<DocumentWithRequirement | null>(null);
  const [isChangingPlatform, setIsChangingPlatform] = useState(false);

  // Jika profil belum lengkap (US-03 AC4 / C3)
  if (!isProfileComplete) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] flex flex-col font-sans text-slate-800">
        <header className="bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            <span>← Kembali ke Dasbor</span>
          </Link>
          <img src="/logo.png" alt="SCOUT Logo" className="h-6 w-auto object-contain" />
        </header>

        <main className="flex-1 max-w-xl mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#5170FF] flex items-center justify-center text-2xl mb-5 shadow-xs">
            📝
          </div>
          <h2 className="text-2xl font-bold text-[#0D2063]">Lengkapi profil bisnis Anda dulu</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2.5 max-w-sm leading-relaxed">
            Daftar dokumen persyaratan disesuaikan dengan profil bisnis dan penyelenggara SCF pilihan Anda.
          </p>
          <div className="mt-8 w-full max-w-xs">
            <Link
              href="/profile"
              className="w-full py-3.5 px-4 rounded-xl bg-[#5170FF] hover:bg-blue-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition"
            >
              <span>Lengkapi Profil Bisnis</span>
              <span>→</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const handleSelectPlatform = async (platId: string) => {
    setIsChangingPlatform(true);
    try {
      await selectPlatformAction(platId);
      setShowPlatformSelector(false);
      router.refresh();
    } finally {
      setIsChangingPlatform(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4FA] text-slate-800 font-sans pb-20">
      
      {/* 1. TOP NAVBAR */}
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 cursor-pointer group">
              <img
                src="/logo.png"
                alt="SCOUT Logo"
                className="h-7 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <span className="text-slate-300">|</span>
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                SCF ACCELERATOR
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <Link href="/dashboard" className="hover:text-[#5170FF] transition">Dasbor</Link>
              <Link href="/checklist" className="px-3.5 py-1.5 rounded-full bg-blue-50 text-[#5170FF] font-bold">
                Daftar Dokumen
              </Link>
              <Link href="/matchmaking" className="hover:text-[#5170FF] transition">Kecocokan Platform{!isPremium && " 🔒"}</Link>
              <Link href="/profile" className="hover:text-[#5170FF] transition">Profil Bisnis</Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold text-slate-700 hidden sm:inline">{user.nama}</span>
            <Link href="/dashboard" className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50">
              Ke Dasbor
            </Link>
          </div>
        </div>
      </header>

      {/* 2. MAIN LAYOUT: Sidebar + Content (Persis Mockup US-03) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Mini Sidebar Menu */}
          <aside className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-1">
              <Link
                href="/dashboard"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span>Beranda</span>
              </Link>

              <div className="pt-3 pb-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Pengajuan Saya
              </div>

              <Link
                href="/dashboard"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Ringkasan Progres</span>
              </Link>

              <Link
                href="/checklist"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-blue-50 text-[#5170FF] transition shadow-xs"
              >
                <svg className="w-4 h-4 text-[#5170FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Daftar Dokumen</span>
              </Link>

              <Link
                href="/dashboard#activities"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Aktivitas Terbaru</span>
              </Link>

              <div className="pt-3 pb-1.5 px-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Lainnya
              </div>

              <Link
                href="/privacy-consent"
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Kebijakan Privasi</span>
              </Link>
            </div>

            {/* Ilustrasi Dekoratif Mini */}
            <div className="hidden lg:block bg-gradient-to-tr from-blue-100 to-indigo-50 rounded-2xl p-6 border border-blue-100 text-center space-y-3">
              <div className="w-12 h-12 bg-white rounded-xl shadow-xs text-[#5170FF] flex items-center justify-center mx-auto">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="text-xs font-bold text-[#0D2063]">Siap Kurasi SCF</div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Lengkapi seluruh dokumen wajib agar peluang lolos penelaahan platform meningkat hingga 95%.
              </p>
            </div>
          </aside>

          {/* Right Main Content Area */}
          <main className="lg:col-span-9 space-y-6">
            
            {/* Breadcrumb & Header Title */}
            <div>
              <div className="text-xs font-medium text-slate-400 mb-1">
                Dasbor / <span className="text-slate-600 font-semibold">Daftar Dokumen</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">
                Daftar Dokumen
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {isPremium ? "Berikut adalah dokumen yang dibutuhkan oleh penyelenggara SCF pilihan Anda." : "Berikut adalah checklist dokumen dasar untuk cek kesiapan awal Anda. Persyaratan khusus per penyelenggara dibuka di Paket Pro."}
              </p>
            </div>

            {!isPremium && (
              <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-xl text-[#0D2063] shrink-0">🔒</div>
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0D2063]">Penyelenggara Tujuan Terkunci</h2>
                    <p className="text-xs text-slate-500 mt-1">Paket Free hanya menampilkan checklist dasar. Rekomendasi kecocokan, pilihan penyelenggara, dan persyaratan khusus per platform dibuka setelah pembayaran Pro berhasil.</p>
                  </div>
                </div>
                <Link href="/paket" className="px-4 py-2 rounded-xl bg-[#5170FF] text-white text-xs font-bold">Buka dengan Pro</Link>
              </div>
            )}

            {/* Platform Selection Banner Card (Persis Mockup US-03) */}
            {isPremium && <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-xl text-[#0D2063] shrink-0">
                  {platform?.nama ? platform.nama.substring(0, 3).toUpperCase() : "SCF"}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-extrabold text-[#0D2063]">{platform?.nama || "Penyelenggara SCF"}</h2>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Terdaftar & Berizin OJK
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {platform?.deskripsi || "Mendukung pertumbuhan bisnis UKM melalui pembiayaan efek crowdfunding."}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  disabled={isChangingPlatform}
                  onClick={() => setShowPlatformSelector(!showPlatformSelector)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
                >
                  {isChangingPlatform ? "Menyimpan..." : "Ganti Penyelenggara"}
                </button>
                {platform?.id && (
                  <Link
                    href={`/platforms/${platform.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#5170FF] hover:underline"
                  >
                    <span>Lihat Detail Penyelenggara</span>
                    <span className="text-[10px]">↗</span>
                  </Link>
                )}
              </div>
            </div>}

            {/* Modal / Dropdown Pilihan Ganti Penyelenggara (C5) */}
            {isPremium && showPlatformSelector && (
              <div className="bg-white rounded-2xl p-5 border border-blue-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Pilih Penyelenggara Mitra yang Cocok
                  </h3>
                  <button
                    onClick={() => setShowPlatformSelector(false)}
                    className="text-xs text-slate-400 hover:text-slate-600"
                  >
                    Tutup
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matchedPlatforms.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleSelectPlatform(p.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                        p.id === platform?.id
                          ? "border-[#5170FF] bg-blue-50/50"
                          : "border-slate-200 hover:border-blue-300 bg-white"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[#0D2063]">{p.nama}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">Kecocokan: {p.persentaseKecocokan}%</div>
                      </div>
                      <span className="text-xs font-semibold text-[#5170FF]">
                        {p.id === platform?.id ? "✓ Terpilih" : "Pilih"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dokumen yang Dibutuhkan Section (Persis Mockup Grid & Detail) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Checklist Table Card */}
              <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#5170FF] flex items-center justify-center">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="text-base font-bold text-[#0D2063]">Dokumen yang Dibutuhkan</h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    Total: {requirements.length} Dokumen
                  </span>
                </div>

                {/* Items List */}
                <div className="space-y-3">
                  {requirements.map((req, idx) => (
                    <div
                      key={req.id}
                      onClick={() => setSelectedDocForDetail(req)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                        selectedDocForDetail?.id === req.id
                          ? "border-[#5170FF] bg-blue-50/30 shadow-xs"
                          : "border-slate-100 hover:border-slate-200 hover:bg-slate-50/60"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="w-6 text-xs font-bold text-slate-400 shrink-0">
                          {idx + 1}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-blue-50/80 text-[#5170FF] flex items-center justify-center shrink-0">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                          </svg>
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold text-[#0D2063] leading-snug">
                            {req.nama}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {req.deskripsi}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {req.wajib ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-50 text-[#5170FF] text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
                            Wajib
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            Opsional
                          </span>
                        )}
                        <span className="text-slate-300 text-sm">›</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Mini Cards: Tips Persiapan & Bantuan (Persis Mockup US-03) */}
              <div className="lg:col-span-4 space-y-5">
                
                {/* Card Tips Persiapan */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-3">
                  <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                    <span className="text-sm">💡</span>
                    <span>Tips Persiapan</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pastikan seluruh dokumen sudah lengkap dan sesuai dengan ketentuan penyelenggara SCF untuk mempercepat proses verifikasi.
                  </p>
                  <div className="bg-blue-50/60 rounded-xl p-4 flex items-center justify-center">
                    <div className="w-full space-y-2">
                      <div className="h-2 w-3/4 bg-blue-200/70 rounded-full" />
                      <div className="h-2 w-1/2 bg-blue-200/50 rounded-full" />
                      <div className="h-2 w-2/3 bg-blue-200/60 rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Card Butuh Bantuan? */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-2">
                  <div className="flex items-center gap-2 text-[#0D2063] font-bold text-xs">
                    <span className="w-4 h-4 rounded-full bg-blue-100 text-[#5170FF] flex items-center justify-center text-[10px]">?</span>
                    <span>Butuh Bantuan?</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Hubungi tim kami melalui pusat bantuan.
                  </p>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#5170FF] hover:underline pt-1"
                  >
                    <span>Hubungi Kami</span>
                    <span className="text-[10px]">↗</span>
                  </Link>
                </div>

              </div>

            </div>

            {/* Bottom Floating Info & Back Button (Persis Mockup US-03) */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-[#5170FF] flex items-center justify-center text-xs font-bold shrink-0">i</span>
                <span>{isPremium ? "Dokumen dapat berbeda tergantung pada penyelenggara SCF yang Anda pilih." : "Checklist dasar tetap bisa dipakai untuk melacak dokumen. Persyaratan khusus per penyelenggara dibuka di Pro."}</span>
              </div>
              <Link
                href={isPremium ? "/matchmaking" : "/paket"}
                className="py-2.5 px-5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold flex items-center gap-2 transition shrink-0"
              >
                <span>{isPremium ? "Kembali ke Pilihan Penyelenggara" : "Buka Pilihan Penyelenggara"}</span>
                <span>→</span>
              </Link>
            </div>

          </main>

        </div>
      </div>

      {/* Modal Rincian Dokumen (C8) */}
      {selectedDocForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full bg-blue-50 text-[#5170FF] text-[10px] font-bold uppercase tracking-wider mb-2">
                  {selectedDocForDetail.kategori} · {selectedDocForDetail.wajib ? "Wajib" : "Opsional"}
                </span>
                <h3 className="text-lg font-bold text-[#0D2063]">{selectedDocForDetail.nama}</h3>
              </div>
              <button
                onClick={() => setSelectedDocForDetail(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">Status</div>
                <div className="text-sm font-bold text-slate-800 mt-1">
                  {selectedDocForDetail.statusKurasi || "Belum Diunggah"}
                </div>
              </div>

              <div>
                <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">Keterangan</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  {selectedDocForDetail.deskripsi}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                <div className="font-semibold text-slate-700">Ketentuan Berkas:</div>
                <ul className="list-disc list-inside text-slate-500 mt-1 space-y-0.5">
                  <li>Format file: PDF, JPG, PNG</li>
                  <li>Ukuran maksimal: 5 MB</li>
                  <li>Pastikan dokumen terbaca dengan jelas dan masih berlaku</li>
                </ul>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedDocForDetail(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>
              <Link
                href="/dashboard"
                className="py-2.5 px-5 rounded-xl bg-[#5170FF] hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition"
              >
                <span>Unggah di Dasbor</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
