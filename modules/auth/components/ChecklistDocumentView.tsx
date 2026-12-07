"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getTemplatePreviewAction,
  logoutAction,
  selectPlatformAction,
} from "../actions";
import type {
  DocumentTemplatePreviewData,
  DocumentWithRequirement,
  MatchmakingPlatformResult,
  PlatformRecord,
  ServiceTierCode,
  UserProfile,
} from "../types";

interface ChecklistDocumentViewProps {
  user: UserProfile;
  isProfileComplete: boolean;
  platform: PlatformRecord | null;
  targetPlatformId?: string | null;
  requirements: DocumentWithRequirement[];
  matchedPlatforms: MatchmakingPlatformResult[];
  userTier?: ServiceTierCode;
  isPremium?: boolean;
}

function getStatusBadgeProps(status: DocumentWithRequirement["statusKurasi"]) {
  if (status === "Lengkap & Valid") {
    return {
      label: "Lengkap & Valid",
      className: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
    };
  }
  if (status === "Perlu Revisi") {
    return {
      label: "Perlu revisi",
      className: "bg-amber-50 text-amber-700 border border-amber-200/80",
    };
  }
  return {
    label: "Belum dimulai",
    className: "bg-blue-50 text-[#5170FF] border border-blue-200/70",
  };
}

function formatFileSummary(doc: DocumentWithRequirement): string {
  if (!doc.uploaded || !doc.namaFile) return "Belum diunggah";
  const ext = doc.namaFile.split(".").pop()?.toUpperCase() || "BERKAS";
  if (typeof doc.ukuranKb === "number" && doc.ukuranKb > 0) {
    if (doc.ukuranKb >= 1024) {
      const mb = (doc.ukuranKb / 1024).toFixed(1).replace(".", ",");
      return `${ext} (${mb} MB)`;
    }
    return `${ext} (${doc.ukuranKb} KB)`;
  }
  return doc.namaFile;
}

function formatTimestamp(raw?: string): string {
  if (!raw || raw === "-") return "Belum ada unggahan";
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    const dt = new Date(raw);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }
  return raw;
}

export default function ChecklistDocumentView({
  user,
  isProfileComplete,
  platform,
  requirements,
  matchedPlatforms,
  userTier = "FREE",
  isPremium = false,
}: ChecklistDocumentViewProps) {
  const router = useRouter();
  const [showPlatformSelector, setShowPlatformSelector] = useState(false);
  const [isChangingPlatform, setIsChangingPlatform] = useState(false);

  const defaultDocId = useMemo(() => {
    const preferred = requirements.find((r) => r.id === "req-neraca-lr");
    return preferred?.id || requirements[0]?.id || "";
  }, [requirements]);

  const [selectedDocId, setSelectedDocId] = useState<string>(defaultDocId);
  const selectedDoc = useMemo(
    () => requirements.find((r) => r.id === selectedDocId) || requirements[0] || null,
    [requirements, selectedDocId]
  );

  // State untuk US-09 (Templat & Contoh Dokumen)
  const [lockedHintActive, setLockedHintActive] = useState(false);
  const [downloadState, setDownloadState] = useState<"idle" | "downloading" | "success" | "error">("idle");
  const [downloadErrorMsg, setDownloadErrorMsg] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<DocumentTemplatePreviewData | null>(null);
  const [, startLogout] = useTransition();

  const handleSelectDocument = (docId: string) => {
    setSelectedDocId(docId);
    setDownloadState("idle");
    setDownloadErrorMsg(null);
    setLockedHintActive(false);
    setIsPreviewOpen(false);
    setPreviewError(null);
  };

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

  const handleLockedClick = () => {
    setLockedHintActive(true);
    const upgradeEl = document.getElementById("template-upgrade-notice");
    upgradeEl?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleOpenPreview = async () => {
    if (!selectedDoc || !selectedDoc.hasTemplate) return;
    if (!isPremium) {
      handleLockedClick();
      return;
    }

    setIsPreviewOpen(true);
    setPreviewLoading(true);
    setPreviewError(null);
    setPreviewData(null);

    try {
      const res = await getTemplatePreviewAction(selectedDoc.id);
      if (!res.success || !res.preview) {
        setPreviewError(res.message || "Contoh dokumen gagal dimuat. Silakan coba lagi.");
      } else {
        setPreviewData(res.preview);
      }
    } catch {
      setPreviewError("Koneksi terputus saat memuat contoh dokumen.");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    if (!selectedDoc || !selectedDoc.hasTemplate) return;
    if (!isPremium) {
      handleLockedClick();
      return;
    }
    if (downloadState === "downloading") return;

    setDownloadState("downloading");
    setDownloadErrorMsg(null);

    try {
      const response = await fetch(`/api/templates/${encodeURIComponent(selectedDoc.id)}`, {
        method: "GET",
        credentials: "same-origin",
      });

      if (!response.ok) {
        let errText = "Periksa koneksi Anda lalu coba lagi.";
        try {
          const json = (await response.json()) as { message?: string };
          if (json?.message) errText = json.message;
        } catch {}
        setDownloadState("error");
        setDownloadErrorMsg(errText);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = selectedDoc.templateFileName || `${selectedDoc.kode || "templat"}-scout.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);

      setDownloadState("success");
    } catch {
      setDownloadState("error");
      setDownloadErrorMsg("Periksa koneksi Anda lalu coba lagi.");
    }
  };

  const handleLogout = () => {
    startLogout(async () => {
      await logoutAction();
    });
  };

  // Jika profil belum lengkap (US-03 AC4 / C3)
  if (!isProfileComplete) {
    return (
      <div className="min-h-screen bg-[#EEF2FB] flex flex-col font-sans text-slate-800">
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

  return (
    <div className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans pb-20">
      {/* 1. TOP NAVBAR sesuai Mockup US-09 / US-38 */}
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 cursor-pointer group shrink-0">
              <img
                src="/logo.png"
                alt="SCOUT Logo"
                className="h-7 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <span className="text-slate-300 hidden sm:inline">|</span>
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase hidden sm:inline">
                SCF ACCELERATOR
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Link href="/dashboard" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Dasbor
              </Link>
              <Link href="/checklist" className="px-3.5 py-1.5 rounded-full bg-blue-50 text-[#5170FF] font-bold">
                Checklist Dokumen
              </Link>
              <Link href="/matchmaking" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Penyelenggara SCF
              </Link>
              <Link href="/pendampingan" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Pendampingan
              </Link>
              <Link href="/paket" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Paket Layanan
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/paket"
              className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-[11px] hover:bg-blue-50 hover:text-[#5170FF] transition"
            >
              Paket: {userTier === "FULL_SERVICE" ? "FULL-SERVICE" : userTier}
            </Link>
            <span className="font-semibold text-slate-700 hidden sm:inline">{user.nama}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-rose-600 hover:text-rose-700 font-bold px-2 py-1 cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN CONTENT CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {/* Breadcrumb, Judul Halaman & Ringkasan Penyelenggara */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5 flex flex-wrap items-center gap-1.5">
              <Link href="/dashboard" className="hover:text-[#5170FF]">Dasbor</Link>
              <span>/</span>
              <span>Checklist Dokumen</span>
              {selectedDoc && (
                <>
                  <span>/</span>
                  <span className="text-slate-600 font-semibold">{selectedDoc.nama}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">
              Checklist Dokumen
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Pilih satu dokumen untuk melihat rinciannya dan menyiapkannya sesuai format yang diharapkan.
            </p>
          </div>

          {/* Target Penyelenggara Chip & Ganti Penyelenggara */}
          <div className="bg-white rounded-2xl px-4 py-2.5 border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Penyelenggara Tujuan
              </div>
              <div className="text-xs font-extrabold text-[#0D2063] flex items-center gap-1.5">
                <span>{platform?.nama || "Standar Umum SCF"}</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" title="Berizin OJK" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              {matchedPlatforms.length > 0 ? (
                <button
                  type="button"
                  disabled={isChangingPlatform}
                  onClick={() => setShowPlatformSelector((prev) => !prev)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
                >
                  {isChangingPlatform ? "Menyimpan..." : "Ganti Penyelenggara"}
                </button>
              ) : (
                <Link
                  href="/paket"
                  className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/70 text-[11px] font-semibold text-[#5170FF] hover:bg-blue-100/60 transition"
                >
                  Pilih Penyelenggara 🔒
                </Link>
              )}
              {platform?.id && (
                <Link
                  href={`/platforms/${platform.id}`}
                  className="text-[11px] font-bold text-[#5170FF] hover:underline"
                >
                  Detail ↗
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Selector Ganti Penyelenggara */}
        {showPlatformSelector && (
          <div className="bg-white rounded-2xl p-5 border border-blue-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Pilih Penyelenggara Mitra Berizin OJK
              </h3>
              <button
                type="button"
                onClick={() => setShowPlatformSelector(false)}
                className="text-xs font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Tutup
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchedPlatforms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPlatform(p.id)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition flex items-center justify-between ${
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
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MASTER-DETAIL CHECKLIST (Persis Mockup 1 & Wireframe US-09 Section 13) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* KOLOM KIRI: Daftar Dokumen Persyaratan */}
          <aside className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0D2063]">Dokumen persyaratan</h2>
              <span className="text-[11px] font-semibold text-slate-400">
                {requirements.length} berkas
              </span>
            </div>

            <div className="space-y-2.5" role="listbox" aria-label="Daftar dokumen persyaratan">
              {requirements.map((req) => {
                const isSelected = selectedDoc?.id === req.id;
                const badge = getStatusBadgeProps(req.statusKurasi);
                return (
                  <button
                    key={req.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectDocument(req.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? "border-[#5170FF] bg-blue-50/45 shadow-xs"
                        : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0D2063] leading-snug">
                        {req.nama}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {req.kategori}
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badge.className}`}>
                      {badge.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <Link href="/bantuan" className="block rounded-2xl border border-blue-200 bg-blue-50/70 p-4 transition hover:bg-blue-100/60">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#0D2063]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] text-[#5170FF]">?</span>
                <span>Butuh Bantuan?</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">Klik untuk chat dengan Customer Service SCOUT.</p>
              <span className="mt-2 inline-flex text-xs font-bold text-[#5170FF]">Hubungi CS ↗</span>
            </Link>
          </aside>

          {/* KOLOM KANAN: Rincian Dokumen Terpilih + Area Templat US-09 */}
          <section className="lg:col-span-8 space-y-5">
            {selectedDoc ? (
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
                {/* Judul Dokumen & Badge */}
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0D2063] tracking-tight">
                      {selectedDoc.nama}
                    </h2>
                    <Link
                      href="/dashboard"
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shrink-0"
                    >
                      Unggah / Perbarui Berkas →
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    {(() => {
                      const badge = getStatusBadgeProps(selectedDoc.statusKurasi);
                      return (
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.className}`}>
                          {badge.label}
                        </span>
                      );
                    })()}
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                      {selectedDoc.kategori}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#5170FF]">
                      {selectedDoc.wajib ? "Wajib" : "Opsional"}
                    </span>
                  </div>
                </div>

                {/* 3 Kotak Ringkasan Metadata (Persis Mockup 1) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="rounded-xl bg-[#F6F8FD] border border-slate-200/60 p-4">
                    <div className="text-[11px] font-medium text-slate-500">Terakhir diperbarui</div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#0D2063] mt-1">
                      {formatTimestamp(selectedDoc.terakhirDiperbaharui)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FD] border border-slate-200/60 p-4">
                    <div className="text-[11px] font-medium text-slate-500">Berkas</div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#0D2063] mt-1 truncate" title={selectedDoc.namaFile || ""}>
                      {formatFileSummary(selectedDoc)}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FD] border border-slate-200/60 p-4">
                    <div className="text-[11px] font-medium text-slate-500">Status kurasi</div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#0D2063] mt-1">
                      {getStatusBadgeProps(selectedDoc.statusKurasi).label}
                    </div>
                  </div>
                </div>

                {/* Catatan Tindakan / Deskripsi Dokumen */}
                <div
                  className={`rounded-xl px-4 py-3.5 text-xs leading-relaxed border ${
                    selectedDoc.statusKurasi === "Perlu Revisi"
                      ? "bg-amber-50/80 border-amber-200/80 text-amber-950"
                      : "bg-slate-50 border-slate-200/70 text-slate-700"
                  }`}
                >
                  <span className="font-bold">Catatan tindakan: </span>
                  <span>{selectedDoc.catatanTindakan || selectedDoc.deskripsi}</span>
                </div>

                {/* Deskripsi & Ketentuan Berkas */}
                <div className="rounded-xl bg-slate-50/70 border border-slate-200/60 p-4 space-y-2 text-xs">
                  <div className="font-bold text-[#0D2063]">Deskripsi & Ketentuan Berkas</div>
                  <p className="text-slate-600 leading-relaxed">{selectedDoc.deskripsi}</p>
                  <p className="text-[11px] text-slate-500">
                    Format unggahan didukung: PDF, JPG, PNG (maksimal 5 MB).
                  </p>
                </div>

                {/* =====================================================================
                    US-09: AREA TEMPLAT DOKUMEN
                    Aturan Flowchart: Cek hasTemplate DULU sebelum cek tingkat akun!
                    Jika dokumen tidak punya templat -> area templat & tombol TIDAK ditampilkan.
                   ===================================================================== */}
                {selectedDoc.hasTemplate && (
                  <div
                    data-testid="template-area"
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-extrabold text-[#0D2063]">Templat dokumen</h3>
                        <p className="text-xs text-slate-500">
                          Lihat contoh atau unduh templat agar dokumen Anda sesuai format yang diharapkan.
                        </p>
                      </div>
                    </div>

                    {isPremium ? (
                      /* T2b: Akun PREMIUM atau lebih tinggi */
                      <div className="space-y-4">
                        <div>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200/70">
                            Tersedia di paket Anda
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <button
                            type="button"
                            onClick={handleOpenPreview}
                            className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0D2063] transition cursor-pointer text-center"
                          >
                            Lihat Contoh
                          </button>
                          <button
                            type="button"
                            disabled={downloadState === "downloading"}
                            onClick={handleDownloadTemplate}
                            className="px-5 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2"
                          >
                            {downloadState === "downloading" ? (
                              <>
                                <span className="inline-block w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                <span>Mengunduh...</span>
                              </>
                            ) : (
                              <span>Unduh Templat</span>
                            )}
                          </button>
                        </div>

                        {/* T4b: File templat terunduh */}
                        {downloadState === "success" && (
                          <div
                            role="status"
                            className="rounded-xl bg-emerald-50 border border-emerald-200/80 px-4 py-3 text-xs text-emerald-900 flex items-start gap-2.5"
                          >
                            <span className="text-emerald-600 font-black mt-0.5">✓</span>
                            <div>
                              <div className="font-bold">File templat terunduh</div>
                              <div className="text-emerald-800 mt-0.5">Cek folder unduhan perangkat Anda.</div>
                            </div>
                          </div>
                        )}

                        {/* T5: Unduhan gagal + Coba lagi */}
                        {downloadState === "error" && (
                          <div
                            role="alert"
                            className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-xs text-amber-950 space-y-2.5"
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="text-amber-600 font-bold">⚠</span>
                              <div>
                                <div className="font-bold">Unduhan gagal</div>
                                <div className="text-amber-900 mt-0.5">
                                  {downloadErrorMsg || "Periksa koneksi Anda lalu coba lagi."}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setDownloadState("idle");
                                setDownloadErrorMsg(null);
                              }}
                              className="px-4 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-100/60 text-xs font-bold text-[#0D2063] transition cursor-pointer"
                            >
                              Coba lagi
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* T2c: Akun di bawah PREMIUM (FREE) — Terkunci */
                      <div className="space-y-4">
                        <div>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-50 text-[#5170FF] text-[11px] font-bold border border-blue-200/80">
                            Paket PREMIUM
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                          <button
                            type="button"
                            aria-disabled="true"
                            aria-label="Lihat Contoh, terkunci, perlu paket PREMIUM atau lebih tinggi"
                            onClick={handleLockedClick}
                            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 text-xs font-bold flex items-center justify-center gap-2 cursor-not-allowed"
                          >
                            <span aria-hidden="true">🔒</span>
                            <span>Lihat Contoh</span>
                          </button>
                          <button
                            type="button"
                            aria-disabled="true"
                            aria-label="Unduh Templat, terkunci, perlu paket PREMIUM atau lebih tinggi"
                            onClick={handleLockedClick}
                            className="px-5 py-2.5 rounded-xl bg-slate-300 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-not-allowed"
                          >
                            <span aria-hidden="true">🔒</span>
                            <span>Unduh Templat</span>
                          </button>
                        </div>

                        <div
                          id="template-upgrade-notice"
                          className={`rounded-xl bg-[#EEF2FB] border px-4 py-3.5 text-xs text-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                            lockedHintActive ? "border-[#5170FF] ring-2 ring-[#5170FF]/20" : "border-blue-100"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="w-5 h-5 rounded-full border border-slate-400 text-slate-600 flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">
                              i
                            </span>
                            <span>Templat dan contoh dokumen tersedia di paket PREMIUM atau lebih tinggi.</span>
                          </div>
                          <Link
                            href="/paket"
                            className="px-4 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold text-center shrink-0 transition"
                          >
                            Lihat Paket
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-8 border border-slate-200/80 text-center text-xs text-slate-500">
                Belum ada persyaratan dokumen yang tersedia untuk penyelenggara ini.
              </div>
            )}

            {/* Footer Info Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-[#5170FF] flex items-center justify-center text-xs font-bold shrink-0">
                  i
                </span>
                <span>Dokumen dapat berbeda tergantung pada penyelenggara SCF yang Anda pilih.</span>
              </div>
              <Link
                href="/matchmaking"
                className="py-2.5 px-5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold flex items-center gap-2 transition shrink-0"
              >
                <span>Kembali ke Pilihan Penyelenggara</span>
                <span>→</span>
              </Link>
            </div>
          </section>
        </div>
      </main>

      {/* =====================================================================
          T3: MODAL CONTOH DOKUMEN (Hanya untuk akun >= PREMIUM)
          Sesuai Wireframe US-09 Section 8: penanda CONTOH, data fiktif, banner, tombol Tutup.
         ===================================================================== */}
      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 sm:p-8 space-y-5 relative">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#5170FF] text-[11px] font-black tracking-widest uppercase mb-2">
                  CONTOH
                </div>
                <h3 id="preview-modal-title" className="text-lg sm:text-xl font-extrabold text-[#0D2063]">
                  Contoh {selectedDoc?.nama}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                aria-label="Tutup pratinjau"
                className="text-slate-400 hover:text-slate-700 text-lg font-bold px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {previewLoading && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
                <div className="w-7 h-7 border-3 border-blue-200 border-t-[#5170FF] rounded-full animate-spin" />
                <span>Memuat contoh dokumen...</span>
              </div>
            )}

            {!previewLoading && previewError && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-center space-y-3">
                <p className="text-xs font-semibold text-amber-900">{previewError}</p>
                <button
                  type="button"
                  onClick={handleOpenPreview}
                  className="px-4 py-2 rounded-xl bg-white border border-amber-300 text-xs font-bold text-[#0D2063] hover:bg-amber-100/50 cursor-pointer"
                >
                  Coba lagi
                </button>
              </div>
            )}

            {!previewLoading && previewData && (
              <div className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5 overflow-hidden">
                {/* Watermark CONTOH */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.06]"
                >
                  <span className="text-6xl sm:text-7xl font-black tracking-[0.25em] text-[#0D2063] -rotate-12">
                    {previewData.watermarkLabel}
                  </span>
                </div>

                <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-extrabold text-[#0D2063]">{previewData.companySampleName}</div>
                    <div className="text-[11px] text-slate-500">{previewData.periodLabel}</div>
                  </div>
                  <span className="text-[11px] font-bold text-[#5170FF] bg-white px-2.5 py-1 rounded-lg border border-blue-100 self-start">
                    {previewData.watermarkLabel} FORMAT
                  </span>
                </div>

                <div className="relative space-y-4">
                  {previewData.sections.map((section) => (
                    <div key={section.heading} className="bg-white rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                      <h4 className="text-xs font-extrabold text-[#0D2063]">{section.heading}</h4>
                      <div className="divide-y divide-slate-100">
                        {section.rows.map((row) => (
                          <div key={row.label} className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                            <div>
                              <div className="text-slate-700 font-medium">{row.label}</div>
                              {row.note && (
                                <div className="text-[11px] text-amber-700 mt-0.5">Catatan: {row.note}</div>
                              )}
                            </div>
                            <div className="font-bold text-[#0D2063] shrink-0">{row.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="relative bg-white rounded-xl border border-slate-200/80 p-4 space-y-1.5 text-xs">
                  <div className="font-bold text-[#0D2063]">Ketentuan Format:</div>
                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                    {previewData.catatanFormat.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Info Banner T3 */}
            <div className="rounded-xl bg-[#EEF2FB] border border-blue-100 px-4 py-3 text-xs text-slate-700 flex items-center gap-2.5">
              <span className="w-5 h-5 rounded-full border border-slate-400 text-slate-600 flex items-center justify-center text-[11px] font-bold shrink-0">
                i
              </span>
              <span>Ini hanya contoh format dokumen.</span>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="px-6 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
