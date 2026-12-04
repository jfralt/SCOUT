"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { giveConsentAction, revokeConsentAction } from "../actions";
import { UserProfile } from "../types";

interface PrivacyConsentViewProps {
  user: UserProfile;
  initialConsent: boolean;
  consentRecord: {
    disetujui: boolean | number;
    tanggal?: string;
    versi_kebijakan?: string;
    status?: string;
  } | null;
  nextPath?: string;
}

export default function PrivacyConsentView({
  initialConsent,
  consentRecord,
  nextPath,
}: PrivacyConsentViewProps) {
  const router = useRouter();
  const [hasAgreed, setHasAgreed] = useState(initialConsent);
  const [isChecked, setIsChecked] = useState(initialConsent);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const safeTarget = nextPath && nextPath.startsWith("/") ? nextPath : "/dashboard";

  const handleAgree = async () => {
    if (!isChecked) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await giveConsentAction("pemrosesan_data_pribadi", "1.0");
      if (res.success) {
        setHasAgreed(true);
        setToastMessage("Persetujuan pemrosesan data berhasil disimpan.");
        setShowSuccessToast(true);
        router.refresh();
        setTimeout(() => {
          router.push(safeTarget);
        }, 700);
      } else {
        setErrorMessage(res.message || "Gagal menyimpan persetujuan. Silakan coba lagi.");
      }
    } catch {
      setErrorMessage("Terjadi kendala koneksi ke server. Silakan coba kembali.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async () => {
    setIsSubmitting(true);
    try {
      const res = await revokeConsentAction("pemrosesan_data_pribadi");
      if (res.success) {
        setHasAgreed(false);
        setIsChecked(false);
        setShowRevokeModal(false);
        setToastMessage("Persetujuan telah berhasil dicabut.");
        setShowSuccessToast(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4FA] flex flex-col justify-between font-sans text-slate-800">
      {/* Top Header Navbar */}
      <header className="w-full bg-white border-b border-slate-200/80 px-6 sm:px-12 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <img
            src="/logo.png"
            alt="SCOUT Logo"
            className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
          />
        </Link>

        {/* Wizard Steps (Sesuai Mockup UI US-17) */}
        <div className="hidden md:flex items-center gap-8 text-xs">
          {/* Step 1: Data Usaha */}
          <div className="flex flex-col items-center gap-1 text-slate-500">
            <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-[10px] font-bold">
              ✓
            </div>
            <span className="font-semibold text-slate-700">Data Usaha</span>
          </div>

          <div className="w-12 h-[1.5px] bg-slate-300" />

          {/* Step 2: Akun Scout (Active) */}
          <div className="flex flex-col items-center gap-1 text-[#5170FF]">
            <div className="w-6 h-6 rounded-full border-2 border-[#5170FF] bg-blue-50 text-[#5170FF] flex items-center justify-center text-[10px] font-extrabold">
              3
            </div>
            <span className="font-bold text-[#5170FF]">Akun Scout</span>
          </div>

          <div className="w-12 h-[1.5px] bg-slate-300" />

          {/* Step 3: Konfirmasi */}
          <div className="flex flex-col items-center gap-1 text-slate-400">
            <div className="w-6 h-6 rounded-full border border-slate-300 bg-white text-slate-400 flex items-center justify-center text-[10px] font-semibold">
              4
            </div>
            <span>Konfirmasi</span>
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

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Heading, Subtitle & Visual Illustration */}
          <div className="lg:col-span-5 space-y-6">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0D2063] leading-tight tracking-tight">
              Kebijakan Privasi dan Persetujuan Pemrosesan Data
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              Sebagai pemilik UKM calon penerbit, kami meminta Anda untuk membaca kebijakan privasi dan menyatakan persetujuan pemrosesan data Anda.
            </p>

            {/* Ilustrasi Perlindungan Dokumen (Sesuai Mockup) */}
            <div className="pt-4 flex justify-center lg:justify-start">
              <div className="relative w-64 sm:w-72 h-64 sm:h-72 bg-gradient-to-tr from-blue-100/70 to-indigo-50/50 rounded-3xl p-6 flex items-center justify-center border border-blue-100 shadow-inner">
                {/* Dokumen & Perisai Ikon */}
                <div className="relative z-10 bg-white rounded-2xl shadow-xl border border-blue-50 p-6 flex flex-col items-center gap-3 w-48 text-center">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 w-24 bg-slate-200 rounded-full mx-auto" />
                    <div className="h-1.5 w-16 bg-slate-100 rounded-full mx-auto" />
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold">
                    <span>✓ Terenkripsi</span>
                  </div>
                </div>

                {/* Perisai Biru SCOUT */}
                <div className="absolute -bottom-2 -left-2 z-20 w-20 h-20 bg-gradient-to-br from-[#5170FF] to-blue-700 rounded-2xl shadow-lg shadow-blue-500/30 flex items-center justify-center text-white border-2 border-white">
                  <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>

                {/* Gembok Proteksi */}
                <div className="absolute -bottom-1 -right-1 z-20 w-14 h-14 bg-gradient-to-br from-[#0D2063] to-blue-900 rounded-2xl shadow-md text-white flex items-center justify-center border-2 border-white">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Card Form (Persis Mockup UI) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/90 space-y-7">
              
              {/* Bagian 1: Kebijakan Privasi */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0D2063]">Kebijakan Privasi</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Kami berkomitmen untuk melindungi data pribadi Anda. Data yang Anda berikan akan digunakan untuk keperluan verifikasi, administrasi, dan proses penerbitan sebagai UKM calon penerbit, serta tidak akan dibagikan kepada pihak ketiga kecuali untuk tujuan yang diizinkan oleh hukum atau dengan persetujuan Anda.
                  </p>
                </div>
              </div>

              {/* Bagian 2: Persetujuan Pemrosesan Data */}
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#0D2063]">Persetujuan Pemrosesan Data</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Dengan ini, saya menyatakan bahwa saya telah membaca dan memahami kebijakan privasi di atas, dan saya menyetujui pemrosesan data pribadi saya sesuai dengan ketentuan yang telah dijelaskan.
                  </p>
                </div>
              </div>

              {/* Info Box Biru */}
              <div className="rounded-2xl bg-blue-50/80 border border-blue-200/60 p-4 sm:p-5 flex items-start gap-3.5">
                <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                  i
                </div>
                <p className="text-xs sm:text-sm text-[#0D2063] font-medium leading-relaxed">
                  Data Anda akan dijaga kerahasiaannya dan digunakan hanya untuk keperluan proses penerbitan di platform Scout.
                </p>
              </div>

              {/* Status Banner Jika Sudah Pernah Menyetujui */}
              {hasAgreed && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-bold text-emerald-800">Status: Disetujui</div>
                      <div className="text-[11px] text-emerald-700">
                        {consentRecord?.tanggal ? `Disetujui pada ${new Date(consentRecord.tanggal).toLocaleString("id-ID")}` : "Telah disetujui"} (Versi 1.0)
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRevokeModal(true)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 underline cursor-pointer"
                  >
                    Cabut persetujuan
                  </button>
                </div>
              )}

              {/* Checkbox Kotak Persetujuan (AC2 / AC3) */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                    className="mt-0.5 h-5 w-5 rounded border-slate-300 text-[#0D2063] focus:ring-[#0D2063] cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    Saya telah membaca dan menyetujui kebijakan privasi serta memberikan persetujuan untuk pemrosesan data pribadi saya.
                  </span>
                </label>
              </div>

              {/* Pesan Error jika gagal */}
              {errorMessage && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700 font-medium">
                  {errorMessage}
                </div>
              )}

              {/* Action Button: Lanjutkan -> (Sesuai Mockup) */}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleAgree}
                  disabled={!isChecked || isSubmitting}
                  className="w-full py-4 px-6 rounded-2xl bg-[#0D2063] hover:bg-[#081545] text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Menyimpan Persetujuan...</span>
                  ) : (
                    <>
                      <span>{hasAgreed ? (safeTarget === "/assessment" ? "Lanjutkan ke Penilaian AI" : "Lanjutkan ke Dasbor") : "Lanjutkan"}</span>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Footer Gelap Sesuai Mockup UI */}
      <footer className="w-full bg-[#0D2063] text-white py-12 px-6 sm:px-12 mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Logo & Tagline */}
          <div className="md:col-span-1 space-y-3">
            <div className="bg-white p-2 rounded-xl inline-block">
              <img src="/logo.png" alt="SCOUT Logo" className="h-6 w-auto object-contain" />
            </div>
            <p className="text-xs text-blue-200/90 leading-relaxed">
              Platform penerbitan usaha yang membantu UMKM tumbuh lebih siap dan berkelanjutan.
            </p>
          </div>

          {/* Navigasi */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2 text-white">
              <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Navigasi
            </h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/" className="hover:text-white transition">Beranda</Link></li>
              <li><Link href="/#about" className="hover:text-white transition">Tentang Kami</Link></li>
              <li><Link href="/#features" className="hover:text-white transition">Layanan</Link></li>
            </ul>
          </div>

          {/* Bantuan */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2 text-white">
              <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              Bantuan
            </h4>
            <ul className="space-y-2 text-xs text-blue-200">
              <li><Link href="/help" className="hover:text-white transition">Pusat Bantuan</Link></li>
              <li><Link href="/#faq" className="hover:text-white transition">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Kontak</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2 text-white">
              <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Legal
            </h4>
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

      {/* Modal Konfirmasi Pencabutan Persetujuan (K9) */}
      {showRevokeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-[#0D2063]">Cabut persetujuan?</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Setelah dicabut, Anda tidak dapat mengunggah data dan dokumen baru sampai menyetujui kebijakan privasi lagi.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRevokeModal(false)}
                className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleRevoke}
                disabled={isSubmitting}
                className="py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? "Mencabut..." : "Ya, cabut"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0D2063] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-medium border border-blue-800">
          <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
