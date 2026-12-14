"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { resendOtpAction, logoutAction } from "@/modules/auth/actions";
import DisclaimerBanner from "./DisclaimerBanner";
import DocumentModal from "./DocumentModal";
import {
  UserProfile,
  BusinessProfileRecord,
  DocumentWithRequirement,
  MatchmakingPlatformResult,
  DashboardMetric,
} from "../types";

interface Props {
  user: UserProfile;
  userTier?: string;
  profile: BusinessProfileRecord | null;
  aggregatedDocs: DocumentWithRequirement[];
  matchmaking: MatchmakingPlatformResult[];
  metrics: DashboardMetric;
  hasConsent: boolean;
}

export default function DashboardView({
  user,
  userTier = "FREE",
  profile,
  aggregatedDocs: initialDocs,
  matchmaking,
  metrics: initialMetrics,
  hasConsent: initialConsent,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"semua" | "revisi" | "valid">("semua");
  const [selectedDoc, setSelectedDoc] = useState<DocumentWithRequirement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [hasConsent, setHasConsent] = useState<boolean>(initialConsent);
  const [isResending, startResend] = useTransition();
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 5;

  const handleResendOtp = () => {
    startResend(async () => {
      const result = await resendOtpAction(user.email);
      if (result.success) {
        setResendStatus("Kode OTP baru telah dikirimkan ke email Anda.");
        if (result.data?.otpDebug) {
          setDevOtp(result.data.otpDebug);
        }
      } else {
        setResendStatus(result.message || "Gagal mengirimkan kode OTP.");
      }
    });
  };

  const handleOpenDetail = (doc: DocumentWithRequirement) => {
    setSelectedDoc(doc);
    setIsModalOpen(true);
  };

  // Quick action from Langkah Berikutnya
  const handleOpenPriorityDocument = () => {
    const docToFix = initialDocs.find((d) => d.statusKurasi === "Perlu Revisi")
      || initialDocs.find((d) => !d.uploaded)
      || initialDocs[0];
    if (docToFix) {
      handleOpenDetail(docToFix);
    }
  };

  // Filtered documents based on active tab
  const filteredDocs = initialDocs.filter((doc) => {
    if (activeTab === "revisi") return doc.statusKurasi === "Perlu Revisi" || !doc.uploaded;
    if (activeTab === "valid") return doc.statusKurasi === "Lengkap & Valid";
    return true; // "semua"
  });

  const totalPages = Math.ceil(filteredDocs.length / pageSize) || 1;
  const paginatedDocs = filteredDocs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Format Nilai Mata Uang
  const kebutuhanDanaDisplay = profile?.kebutuhan_dana
    ? `Rp${profile.kebutuhan_dana.toLocaleString("id-ID")}`
    : "Belum diisi";

  const namaBisnisDisplay = profile?.nama_bisnis || "Usaha Anda";
  const sektorDisplay = profile?.sektor || "Sektor belum diisi";
  const badanHukumDisplay = profile?.badan_hukum || "-";
  const instrumenDisplay = profile?.jenis_efek || "-";
  const firstName = user.nama?.split(" ")[0] || "Pengguna";
  const checklistPercent = initialMetrics.persentaseSelesai || (initialMetrics.totalDokumen ? Math.round((initialMetrics.dokumenLengkap / initialMetrics.totalDokumen) * 100) : 0);
  const scoreRingStyle = { background: `conic-gradient(#5170FF ${Math.min(100, Math.max(0, initialMetrics.overallScore)) * 3.6}deg, #E2E8F0 0deg)` };
  const legalDocs = initialDocs.filter((doc) => doc.kategori === "Legalitas");
  const legalValidCount = legalDocs.filter((doc) => doc.statusKurasi === "Lengkap & Valid").length;
  const financeNeedsRevision = initialDocs.some((doc) => doc.kategori === "Keuangan" && doc.statusKurasi === "Perlu Revisi") || initialMetrics.dokumenRevisi > 0;
  const prospectusUploaded = initialDocs.some((doc) => (doc.kategori === "Prospektus" || doc.nama.toLowerCase().includes("prospektus")) && doc.uploaded);
  const chosenPlatform = matchmaking.find((m) => m.id === profile?.platform_tujuan_id);
  const docsComplete = initialMetrics.dokumenKosong === 0 && initialMetrics.dokumenRevisi === 0 && initialMetrics.totalDokumen > 0;
  const financeDocs = initialDocs.filter((doc) => doc.kategori === "Keuangan");
  const financeUploaded = financeDocs.filter((doc) => doc.uploaded).length;
  const activityItems = initialDocs
    .filter((doc) => doc.uploaded)
    .slice(0, 5)
    .map((doc) => ({
      text: doc.statusKurasi === "Perlu Revisi" ? `${doc.nama} ditandai perlu revisi` : `${doc.nama} berhasil diunggah`,
      date: doc.terakhirDiperbaharui || "-",
      revisi: doc.statusKurasi === "Perlu Revisi",
    }));
  const isPremium = userTier === "PREMIUM" || userTier === "CONSULTING" || userTier === "FULL_SERVICE";
  const isConsulting = userTier === "CONSULTING" || userTier === "FULL_SERVICE";
  const pendampinganHref = "/pendampingan";
  const journeySteps = [
    { title: "Profil usaha", desc: profile && !profile.status_draf ? "Selesai" : "Lengkapi profil", done: Boolean(profile && !profile.status_draf) },
    { title: "Penilaian AI", desc: initialMetrics.hasAssessment ? `Selesai - skor ${initialMetrics.overallScore}` : "Belum dinilai", done: Boolean(initialMetrics.hasAssessment) },
    { title: "Pilih penyelenggara", desc: chosenPlatform ? `Dipilih: ${chosenPlatform.nama}` : "Belum dipilih", done: Boolean(chosenPlatform) },
    { title: "Lengkapi dokumen", desc: docsComplete ? "Semua dokumen lengkap" : `Sedang berjalan - ${initialMetrics.dokumenLengkap} dari ${initialMetrics.totalDokumen} lengkap`, done: docsComplete },
    { title: "Ajukan di penyelenggara", desc: docsComplete ? "Dokumen siap diajukan" : "Terbuka setelah dokumen siap", done: false },
  ];

  return (
    <div className="min-h-screen bg-[#F0F4FA] text-slate-800 font-sans pb-20">
      
      {/* 1. TOP NAVBAR: scout | SCF ACCELERATOR (Persis Mockup Baru) */}
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 cursor-pointer group">
              <img
                src="/logo.png"
                alt="SCOUT Logo"
                className="h-7 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="hidden sm:inline text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                SCF ACCELERATOR
              </span>
            </Link>

            {/* Nav links */}
            <nav className="hidden md:flex lg:hidden items-center gap-6 text-xs font-semibold text-slate-600">
              <Link href="/checklist" className="hover:text-[#5170FF] transition">Dokumen</Link>
              <Link
                href="/dashboard"
                className="px-3.5 py-1.5 rounded-full bg-blue-50 text-[#5170FF] font-bold"
              >
                Dasbor
              </Link>
              <Link href="/penyelenggara" className="hover:text-[#5170FF] transition">Penyelenggara</Link>
              <Link href="/profile" className="hover:text-[#5170FF] transition">Profil & Akun</Link>
              <Link href="/matchmaking" className="hover:text-[#5170FF] transition font-bold text-indigo-600">
                Kecocokan SCF
              </Link>
            </nav>
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700">
              <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="font-semibold truncate max-w-[88px] sm:max-w-[140px]">{user.nama}</span>
              <span className="text-[10px] text-slate-400">▾</span>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-5">
              <Link href="/assessment" className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-extrabold text-[#0D2063] shadow-sm transition hover:border-blue-200 hover:bg-blue-50">
                <span>Nilai Dokumen dengan AI</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D2063] text-white">✦</span>
              </Link>
              <nav className="space-y-1.5 text-sm font-semibold text-slate-600">
                <Link href="/dashboard" className="flex items-center gap-3 rounded-2xl bg-blue-50 px-4 py-3 text-[#0D2063]"><span>▦</span>Dasbor</Link>
                <Link href="/checklist" className="flex items-center justify-between rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span className="flex items-center gap-3"><span>☑</span>Checklist</span>{initialMetrics.dokumenRevisi + initialMetrics.dokumenKosong > 0 && <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-black text-slate-900">{initialMetrics.dokumenRevisi + initialMetrics.dokumenKosong}</span>}</Link>
                <Link href="/assessment" className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span>✦</span>Penilaian AI</Link>
                <Link href="/penyelenggara" className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span>▤</span>Penyelenggara</Link>
                <Link href="/matchmaking" className="flex items-center justify-between rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span className="flex items-center gap-3"><span>◇</span>Kecocokan SCF</span>{!isPremium && <span>🔒</span>}</Link>
                <Link href="/profile" className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span>◎</span>Profil & Akun</Link>
                <Link href="/pendampingan" className="flex items-center justify-between rounded-2xl px-4 py-3 text-slate-600 transition hover:bg-white hover:text-[#0D2063]"><span className="flex items-center gap-3"><span>♡</span>Pendampingan</span>{isConsulting ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700">Aktif</span> : <span>🔒</span>}</Link>
                <Link href="/timeline" className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span>◷</span>Timeline Progress</Link>
                <Link href="/sertifikat" className="flex items-center justify-between rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span className="flex items-center gap-3"><span>✦</span>Sertifikat Kesiapan</span>{!isPremium && <span>🔒</span>}</Link>
                <Link href="/laporan-terverifikasi" className="flex items-center justify-between rounded-2xl px-4 py-3 text-slate-600 transition hover:bg-white hover:text-[#0D2063]"><span className="flex items-center gap-3"><span>★</span>Laporan Terverifikasi</span>{isConsulting ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-black text-emerald-700">Aktif</span> : <span>🔒</span>}</Link>
                <Link href="/paket" className="flex items-center gap-3 rounded-2xl px-4 py-3 transition hover:bg-white hover:text-[#0D2063]"><span>▣</span>Paket Layanan</Link>
              </nav>
              <div className="rounded-3xl border border-blue-100 bg-blue-50 p-5 text-center">
                <p className="text-[10px] font-black uppercase tracking-wider text-[#5170FF]">Paket CONSULTING &amp; FULL-SERVICE</p>
                <h3 className="mt-3 text-sm font-black text-[#0D2063]">{isConsulting ? "Pendampingan aktif" : "Butuh didampingi konsultan?"}</h3>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{isConsulting ? "Ajukan permintaan pendampingan onboarding untuk persiapan penerbitan SCF." : "Upgrade ke CONSULTING atau FULL-SERVICE untuk pendampingan onboarding."}</p>
                <Link href={pendampinganHref} className="mt-4 block rounded-xl bg-[#0D2063] hover:bg-[#081545] transition px-4 py-2.5 text-xs font-bold text-white">{isConsulting ? "Buka Pendampingan" : "Lihat Paket"}</Link>
              </div>
            </div>
          </aside>
          <div className="min-w-0 space-y-6">

        
        {/* Banner W-VE.1: Verifikasi OTP Alert jika belum terverifikasi */}
        {!user.email_terverifikasi && (
          <div className="rounded-2xl border border-rose-300 bg-rose-50 p-4 text-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-xs">
                <span>(!)</span>
                <span>Alamat Email Belum Terverifikasi</span>
              </div>
              <p className="text-xs text-slate-600">
                Kode verifikasi OTP telah dikirimkan ke <strong>{user.email}</strong>. Verifikasi email Anda untuk dapat mengunggah berkas persyaratan.
              </p>
              {resendStatus && (
                <p className="text-xs font-semibold text-[#5170FF] pt-0.5">{resendStatus}</p>
              )}
              {devOtp && (
                <div className="inline-flex items-center gap-2 bg-white px-2 py-0.5 rounded border border-amber-300 text-xs text-amber-800">
                  <span>OTP Dev:</span>
                  <span className="font-mono font-bold">{devOtp}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={isResending}
                className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                {isResending ? "Mengirim..." : "Kirim Ulang"}
              </button>
              <Link
                href={`/verify-otp?email=${encodeURIComponent(user.email)}`}
                className="px-3 py-1.5 rounded-lg bg-[#5170FF] text-white text-xs font-bold hover:bg-blue-600 transition"
              >
                Verifikasi OTP →
              </Link>
            </div>
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">Halo, {firstName}</h1>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">Terakhir diperbarui: {activityItems[0]?.date || "belum ada pembaruan"}</p>
          </div>
          <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-[10px] font-black text-[#5170FF]">{firstName.slice(0, 2).toUpperCase()}</span>
            <span className="max-w-[140px] truncate">{user.nama}</span>
          </div>
        </div>


        {/* 3. PROFILE BANNER CARD: Usaha & Skor Kesiapan SCF (Persis Mockup Baru) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          {/* Left Side: PT Icon & Business Info */}
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-[#E8EEFF] text-[#5170FF] flex items-center justify-center font-bold text-lg shadow-2xs shrink-0">
              {badanHukumDisplay.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {namaBisnisDisplay}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#5170FF] border border-blue-200/60 flex items-center gap-1">
                  <span>🍴</span> <span>{sektorDisplay}</span>
                </span>
              </div>

              {/* Target, Instrumen, Tahap */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-8 mt-3 pt-3 border-t border-slate-100 text-xs">
                <div>
                  <span className="block text-[10px] font-medium text-slate-400">Target Pendanaan</span>
                  <strong className="text-slate-900 font-bold">{kebutuhanDanaDisplay}</strong>
                </div>
                <div>
                  <span className="block text-[10px] font-medium text-slate-400">Instrumen</span>
                  <strong className="text-slate-900 font-bold">{instrumenDisplay}</strong>
                </div>
                <div>
                  <span className="block text-[10px] font-medium text-slate-400">Tahap Persiapan</span>
                  <strong className="text-slate-900 font-bold">Pra-Kurasi</strong>
                </div>
                <div>
                  <span className="block text-[10px] font-medium text-slate-400">Tujuan pengajuan</span>
                  <strong className="text-slate-900 font-bold">{chosenPlatform?.nama || "Belum dipilih"}</strong>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-5 border-t border-slate-200/80 pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div className="relative h-28 w-28 shrink-0 rounded-full p-2" style={scoreRingStyle}>
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
                <span className="text-3xl font-black leading-none text-slate-900">{initialMetrics.overallScore}</span>
                <span className="text-[10px] font-bold text-slate-400">/100</span>
              </div>
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Skor Kesiapan SCF</span>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700"><span>✔</span><span>{initialMetrics.statusKelayakan}</span></span>
            </div>
          </div>
        </div>

        <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-base font-bold text-slate-900">Perjalanan menuju pengajuan</h3>
            <span className="text-[11px] font-semibold text-slate-400">Langkah 4 dari 5</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {journeySteps.map((step, index) => (
              <div key={step.title} className={`rounded-2xl border p-3 ${index === 3 ? "border-amber-200 bg-amber-50" : "border-slate-100 bg-[#FBFDFF]"}`}>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <span className={step.done ? "text-emerald-600" : "text-slate-400"}>{step.done ? "✓" : index + 1}</span>
                  <span>{step.title}</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. EMPAT KARTU STATISTIK (Persis Mockup Baru) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Dokumen Lengkap */}
          <div className="bg-[#0D2063] text-white rounded-2xl p-5 border border-[#0D2063] shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/15 text-white flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-blue-100">Dokumen lengkap</span>
              <div className="text-base font-black text-white mt-0.5">
                {initialMetrics.dokumenLengkap} dari {initialMetrics.totalDokumen} berkas
              </div>
            </div>
          </div>

          {/* Card 2: Perlu Revisi */}
          <div className="bg-amber-300 rounded-2xl p-5 border border-amber-300 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/50 text-amber-700 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-amber-800">Perlu revisi</span>
              <div className="text-base font-black text-slate-900 mt-0.5">
                {initialMetrics.dokumenRevisi} berkas
              </div>
            </div>
          </div>

          {/* Card 3: Kecocokan Platform */}
          <div className="bg-[#5170FF] text-white rounded-2xl p-5 border border-[#5170FF] shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-white/15 text-white flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-blue-100">Kecocokan platform</span>
              <div className="text-base font-black text-white mt-0.5">
                {isPremium ? <>{initialMetrics.topMatchRate}% <span className="text-xs font-normal text-blue-100">({initialMetrics.platformCocokCount} platform)</span></> : <>Terkunci <span className="text-xs font-normal text-blue-100">(Pro)</span></>}
              </div>
            </div>
          </div>

          {/* Card 4: Estimasi Menuju Kurasi */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-2xs flex items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <span className="block text-[11px] font-medium text-slate-400">Estimasi menuju kurasi</span>
              <div className="text-base font-black text-slate-900 mt-0.5">
                {initialMetrics.estimasiWaktuSiap || "2 minggu"}
              </div>
              <span className="text-[10px] text-slate-400">Estimasi menuju kurasi</span>
            </div>
          </div>
        </div>

        <section>
          <h3 className="mb-3 text-base font-bold text-slate-900">Akses cepat</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Link href="/assessment" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200"><p className="text-xs font-black text-slate-900">Nilai dengan AI</p><p className="mt-1 text-[11px] text-slate-500">Nilai ulang dokumen Anda</p></Link>
            <Link href="/checklist" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200"><p className="text-xs font-black text-slate-900">Contoh & template</p><p className="mt-1 text-[11px] text-slate-500">Unduh format dokumen</p></Link>
            <Link href="/pendampingan" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 block"><p className="text-xs font-black text-slate-900">Pendampingan{isConsulting ? "" : " 🔒"}</p><p className="mt-1 text-[11px] text-slate-500">{isConsulting ? "Lihat detail" : "Lihat paket CONSULTING"}</p></Link>
            <Link href="/laporan-terverifikasi" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 block"><p className="text-xs font-black text-slate-900">Laporan Terverifikasi{isConsulting ? "" : " 🔒"}</p><p className="mt-1 text-[11px] text-slate-500">{isConsulting ? "Unduh laporan resmi" : "Khusus CONSULTING+"}</p></Link>
            <Link href="/paket" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 block"><p className="text-xs font-black text-slate-900">Bandingkan paket</p><p className="mt-1 text-[11px] text-slate-500">Lihat fitur tiap paket</p></Link>
          </div>
        </section>


        {/* 5. DUA KARTU UTAMA BERDAMPINGAN: Checklist Kesiapan & Langkah Berikutnya (Persis Mockup Baru) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT: Checklist Kesiapan Usaha (7 Col) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-[#5170FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                <h3 className="text-base font-bold text-slate-900">Checklist Kesiapan Usaha</h3>
              </div>
              <span className="flex items-center gap-3"><Link href="/checklist" className="text-xs font-bold text-[#5170FF] hover:underline">Lihat semua</Link><span className="text-xs font-bold text-slate-500">{checklistPercent}%</span></span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#5170FF] rounded-full" style={{ width: `${checklistPercent}%` }} />
            </div>

            {/* Checklist Items */}
            <div className="space-y-3 pt-2">
              
              {/* Item 1: Legalitas Usaha */}
              <div className="p-4 rounded-2xl border border-slate-100 bg-[#FBFDFF] flex items-center justify-between gap-4 hover:border-slate-200 transition">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">Legalitas usaha</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                        {legalValidCount} dari {legalDocs.length || 3}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {legalValidCount} dari {legalDocs.length} dokumen legalitas terunggah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const legalDoc = initialDocs.find((d) => d.kategori === "Legalitas");
                    if (legalDoc) handleOpenDetail(legalDoc);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#5170FF] shrink-0 cursor-pointer"
                >
                  Lihat detail &gt;
                </button>
              </div>

              {/* Item 2: Laporan Keuangan */}
              <div className="p-4 rounded-2xl border border-slate-100 bg-[#FBFDFF] flex items-center justify-between gap-4 hover:border-slate-200 transition">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">Laporan keuangan</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-200">
                        {financeNeedsRevision ? "⚠ Perlu revisi" : financeUploaded > 0 ? "✔ Terunggah" : "• Belum diunggah"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {financeUploaded} dari {financeDocs.length} dokumen keuangan terunggah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const finDoc = initialDocs.find((d) => d.statusKurasi === "Perlu Revisi") || initialDocs[2];
                    if (finDoc) handleOpenDetail(finDoc);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#5170FF] shrink-0 cursor-pointer"
                >
                  Lihat detail &gt;
                </button>
              </div>

              {/* Item 3: Dokumen Prospektus */}
              <div className="p-4 rounded-2xl border border-slate-100 bg-[#FBFDFF] flex items-center justify-between gap-4 hover:border-slate-200 transition">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">Dokumen prospektus</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                        {prospectusUploaded ? "✔ Terunggah" : "• Belum dimulai"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Lengkapi profil usaha dan rencana penggunaan dana
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const propDoc = initialDocs.find((d) => d.kategori === "Operasional") || initialDocs[5];
                    if (propDoc) handleOpenDetail(propDoc);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-[#5170FF] shrink-0 cursor-pointer"
                >
                  Lihat detail &gt;
                </button>
              </div>

            </div>
          </div>

          {/* RIGHT: Langkah Berikutnya (5 Col) */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-[#5170FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <h3 className="text-base font-bold text-slate-900">Langkah Berikutnya</h3>
              </div>

              {/* Step 1: Revisi Laporan Keuangan */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#5170FF] text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    1
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900">{initialMetrics.dokumenRevisi > 0 ? "Revisi dokumen" : docsComplete ? "Dokumen lengkap" : "Unggah dokumen berikutnya"}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        Prioritas saat ini
                      </span>
                    </div>
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={handleOpenPriorityDocument}
                        className="px-4 py-2 bg-[#5170FF] hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-xs flex items-center gap-1.5"
                      >
                        <span>{initialMetrics.dokumenRevisi > 0 ? "Perbaiki dokumen" : "Lihat dokumen"}</span>
                        <span>&gt;</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Step 2: Lengkapi Prospektus */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-6 h-6 rounded-full border border-slate-300 text-slate-400 flex items-center justify-center text-xs font-bold shrink-0">
                    2
                  </div>
                  <div className="flex items-center justify-between flex-1">
                    <span className="text-xs text-slate-700 font-medium">{prospectusUploaded ? "Prospektus sudah terunggah" : "Lengkapi prospektus usaha"}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-500 font-medium">
                      {prospectusUploaded ? "Selesai" : "Berikutnya"}
                    </span>
                  </div>
                </div>

                {/* Step 3: Tinjau Rekomendasi Platform */}
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-6 h-6 rounded-full border border-slate-300 text-slate-400 flex items-center justify-center text-xs font-bold shrink-0">
                    3
                  </div>
                  <div className="flex items-center justify-between flex-1">
                    <span className="text-xs text-slate-700 font-medium">Tinjau rekomendasi platform</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-500 font-medium">
                      {docsComplete ? "Siap ditinjau" : "Setelah dokumen siap"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Tip */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2">
              <span className="text-slate-400 text-xs">ⓘ</span>
              <span>{initialMetrics.dokumenRevisi > 0 ? "Selesaikan dokumen revisi agar proses kurasi dapat dilanjutkan." : docsComplete ? "Semua dokumen sudah lengkap, lanjutkan ke pengajuan." : "Unggah dokumen yang belum lengkap agar checklist dan skor ikut terbarui."}</span>
            </div>
          </div>

        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Aktivitas terbaru</h3>
              <button type="button" onClick={() => document.getElementById("document-table")?.scrollIntoView({ behavior: "smooth" })} className="text-xs font-semibold text-[#5170FF] hover:underline">Lihat semua</button>
            </div>
            <div className="mt-5 space-y-4 text-xs">
              {activityItems.length > 0 ? activityItems.map((item, i) => (
                <div key={i} className="flex gap-3"><span className={`mt-1 h-2 w-2 rounded-full ${item.revisi ? "bg-amber-400" : "bg-emerald-500"}`} /><div><p className="font-bold text-slate-800">{item.text}</p><p className="text-slate-400">{item.date}</p></div></div>
              )) : (
                <p className="text-slate-400">Belum ada aktivitas. Unggah dokumen pertama Anda, aktivitas akan muncul di sini.</p>
              )}
            </div>
          </section>
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Penyelenggara cocok</h3>
              <Link href={isPremium ? "/penyelenggara" : "/paket"} className="text-xs font-semibold text-[#5170FF] hover:underline">{isPremium ? "Lihat semua" : "Lihat Paket"}</Link>
            </div>
            <div className="mt-5 space-y-4">
              {!isPremium && <p className="text-xs leading-relaxed text-slate-500">Rekomendasi penyelenggara cocok tersedia di paket PREMIUM atau lebih tinggi. Paket FREE hanya menampilkan cek kesiapan dasar, checklist, dan skor awal.</p>}
              {isPremium && matchmaking.slice(0, 3).map((platform, index) => (
                <div key={platform.id} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[11px] font-black text-[#5170FF]">{platform.nama.slice(0, 2).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><p className="truncate text-xs font-bold text-slate-900">{platform.nama}</p>{index === 0 && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600">Tujuan Anda</span>}</div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#5170FF]" style={{ width: `${platform.persentaseKecocokan}%` }} /></div>
                  </div>
                  <span className="text-xs font-black text-slate-900">{platform.persentaseKecocokan}%</span>
                </div>
              ))}
              {isPremium && matchmaking.length === 0 && <p className="text-xs leading-relaxed text-slate-500">Lengkapi profil usaha untuk melihat rekomendasi penyelenggara.</p>}
            </div>
          </section>
        </div>



        {/* 7. TABEL PELACAKAN DOKUMEN RINCI (Document Tracking - US-04) */}
        <div id="document-table" className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          
          {/* Tabs Filter Header */}
          <div className="px-6 pt-5 pb-3 border-b border-slate-100 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-6">
              <button
                onClick={() => { setActiveTab("semua"); setCurrentPage(1); }}
                className={`text-xs font-bold pb-2 transition relative cursor-pointer ${
                  activeTab === "semua"
                    ? "text-[#5170FF]"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Semua Berkas ({initialDocs.length})
                {activeTab === "semua" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#5170FF] rounded-full" />
                )}
              </button>

              <button
                onClick={() => { setActiveTab("revisi"); setCurrentPage(1); }}
                className={`text-xs font-bold pb-2 transition relative cursor-pointer ${
                  activeTab === "revisi"
                    ? "text-[#5170FF]"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Perlu Perhatian ({initialMetrics.dokumenRevisi + initialMetrics.dokumenKosong})
                {activeTab === "revisi" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#5170FF] rounded-full" />
                )}
              </button>

              <button
                onClick={() => { setActiveTab("valid"); setCurrentPage(1); }}
                className={`text-xs font-bold pb-2 transition relative cursor-pointer ${
                  activeTab === "valid"
                    ? "text-[#5170FF]"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Sudah Valid ({initialMetrics.dokumenLengkap})
                {activeTab === "valid" && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#5170FF] rounded-full" />
                )}
              </button>
            </div>

            <div className="text-[11px] text-slate-400">
              Klik <strong>Detail</strong> untuk mengunggah atau mengganti berkas persyaratan.
            </div>
          </div>

          {/* Table Konten Berkas */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-[#FAFBFD] text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">NAMA DOKUMEN PERSYARATAN</th>
                  <th className="py-3.5 px-4">KATEGORI</th>
                  <th className="py-3.5 px-4">STATUS KURASI</th>
                  <th className="py-3.5 px-4">TERAKHIR DIPERBAHARUI</th>
                  <th className="py-3.5 px-4">CATATAN TINDAKAN</th>
                  <th className="py-3.5 px-6 text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/60 transition">
                    
                    {/* Nama Dokumen & File Info */}
                    <td className="py-4 px-6 font-semibold text-slate-900">
                      <div>{doc.nama}</div>
                      {doc.namaFile && (
                        <div className="text-[11px] font-normal text-slate-400 mt-0.5 font-mono">
                          PDF ({Math.round((doc.ukuranKb || 2400) / 1024 * 10) / 10} MB)
                        </div>
                      )}
                    </td>

                    {/* Kategori */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-blue-50/80 text-[#5170FF]">
                        {doc.kategori}
                      </span>
                    </td>

                    {/* Status Kurasi */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          doc.statusKurasi === "Lengkap & Valid"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : doc.statusKurasi === "Perlu Revisi"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            doc.statusKurasi === "Lengkap & Valid"
                              ? "bg-emerald-500"
                              : doc.statusKurasi === "Perlu Revisi"
                              ? "bg-amber-500"
                              : "bg-slate-400"
                          }`}
                        />
                        {doc.statusKurasi}
                      </span>
                    </td>

                    {/* Terakhir Diperbaharui */}
                    <td className="py-4 px-4 whitespace-nowrap text-slate-500 text-[11px]">
                      {doc.terakhirDiperbaharui}
                    </td>

                    {/* Catatan Tindakan */}
                    <td className="py-4 px-4 text-slate-600 text-[11px] max-w-xs leading-relaxed">
                      {doc.catatanTindakan}
                    </td>

                    {/* Tombol Aksi Detail */}
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(doc)}
                        className="text-xs font-semibold text-[#5170FF] hover:text-blue-700 hover:underline cursor-pointer"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination: < 1 2 > */}
          <div className="py-4 px-6 border-t border-slate-100 flex items-center justify-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              &lt;
            </button>
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx + 1)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center cursor-pointer ${
                  currentPage === idx + 1
                    ? "bg-[#5170FF] text-white"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {idx + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              &gt;
            </button>
          </div>
        </div>

        {/* Disclaimer Banner (US-18 / BR-01, BR-02) */}
        <DisclaimerBanner />

        {/* Footer info persis mockup */}
        <div className="text-center text-xs text-slate-400 pt-4">
          © 2026 SCOUT. Hak cipta dilindungi.
        </div>
          </div>
        </div>
      </main>

      {/* Modal Detail & Upload Berkas (W-04.1 s/d W-04.10) */}
      <DocumentModal
        document={selectedDoc}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isEmailVerified={user.email_terverifikasi}
        hasConsent={hasConsent}
        onConsentGiven={() => setHasConsent(true)}
        onUploadSuccess={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
