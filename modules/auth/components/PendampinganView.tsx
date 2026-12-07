"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logoutAction, submitAssistanceRequestAction } from "../actions";
import { ASSISTANCE_NEED_OPTIONS } from "../utils/validation";
import type {
  AssistancePageData,
  AssistanceRequestRecord,
  ServiceTierCode,
  UserProfile,
} from "../types";

interface PendampinganViewProps {
  user: UserProfile;
  initialData: AssistancePageData;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function formatTierLabel(tier: ServiceTierCode): string {
  return tier === "FULL_SERVICE" ? "FULL-SERVICE" : tier;
}

function formatRupiah(amount?: number | null): string {
  if (!amount || amount <= 0) return "Belum diatur";
  return `Rp${amount.toLocaleString("id-ID")}`;
}

interface ConsultantChatMessage {
  id: string;
  from: "konsultan" | "user";
  text: string;
}

function consultantReply(text: string, businessName?: string | null): string {
  const lower = text.toLowerCase();
  const business = businessName || "usaha Anda";
  if (lower.includes("legal") || lower.includes("akta") || lower.includes("nib")) return `Untuk legalitas ${business}, saya cek dulu akta, SK Kemenkumham, dan NIB-nya. Pastikan nama usaha dan data penanggung jawab konsisten di semua dokumen ya.`;
  if (lower.includes("keuangan") || lower.includes("neraca") || lower.includes("rekening") || lower.includes("laba")) return `Untuk keuangan, saya akan cocokkan neraca, laba rugi, arus kas, dan mutasi rekening ${business}. Kalau ada selisih angka, nanti saya tandai bagian yang perlu dirapikan.`;
  if (lower.includes("prospektus") || lower.includes("pitch") || lower.includes("presentasi")) return `Untuk prospektus dan pitch deck ${business}, fokuskan pada kebutuhan dana, penggunaan dana, dan proyeksi pertumbuhan yang realistis. Saya bantu review urutan ceritanya sebelum diajukan.`;
  if (lower.includes("jadwal") || lower.includes("kapan") || lower.includes("review")) return `Boleh, saya jadwalkan review berikutnya setelah dokumen prioritas lengkap. Sementara itu, lengkapi dulu dokumen yang statusnya masih perlu perbaikan di checklist.`;
  return `Siap, pesan Anda sudah saya terima. Saya bantu review ${business} dari sisi legalitas, keuangan, prospektus, dan pitch deck. Silakan tulis bagian yang ingin dibahas dulu.`;
}

export default function PendampinganView({ user, initialData }: PendampinganViewProps) {
  const router = useRouter();
  const {
    userTier,
    isUnlocked,
    platforms,
    defaultPlatformId,
    profile,
    pendingChecklistCount,
    requests: initialRequests,
  } = initialData;

  const [selectedPlatformId, setSelectedPlatformId] = useState<string>(defaultPlatformId || "");
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [catatan, setCatatan] = useState<string>("");
  const [requests, setRequests] = useState<AssistanceRequestRecord[]>(initialRequests || []);

  const [fieldErrors, setFieldErrors] = useState<{
    platformId?: string;
    kebutuhan?: string;
    catatan?: string;
  }>({});
  const [formBannerError, setFormBannerError] = useState<string | null>(null);
  const [isSaveError, setIsSaveError] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<AssistanceRequestRecord | null>(null);

  const [isSubmitting, startSubmit] = useTransition();
  const [isLoggingOut, startLogout] = useTransition();
  const consultantStorageKey = `scout_consultant_chat_${user.id}`;
  const [consultantMessages, setConsultantMessages] = useState<ConsultantChatMessage[]>([
    { id: "konsultan-welcome", from: "konsultan", text: `Halo ${user.nama}, saya konsultan pendamping Anda. Silakan chat di sini kalau ingin membahas legalitas, keuangan, prospektus, atau pitch deck ${profile?.nama_bisnis || "usaha Anda"}.` },
  ]);
  const [consultantDraft, setConsultantDraft] = useState("");
  const [isConsultantTyping, setIsConsultantTyping] = useState(false);
  const consultantBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(consultantStorageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as ConsultantChatMessage[];
          if (Array.isArray(parsed) && parsed.length > 0) setConsultantMessages(parsed);
        }
      } catch {}
    }, 0);
    return () => window.clearTimeout(timer);
  }, [consultantStorageKey]);

  useEffect(() => {
    try { localStorage.setItem(consultantStorageKey, JSON.stringify(consultantMessages)); } catch {}
    consultantBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consultantMessages, consultantStorageKey]);

  const sendConsultantMessage = (text: string) => {
    const clean = text.trim();
    if (!clean || isConsultantTyping) return;
    setConsultantMessages((prev) => [...prev, { id: `user-${Date.now()}`, from: "user", text: clean }]);
    setConsultantDraft("");
    setIsConsultantTyping(true);
    window.setTimeout(() => {
      setConsultantMessages((prev) => [...prev, { id: `konsultan-${Date.now()}`, from: "konsultan", text: consultantReply(clean, profile?.nama_bisnis) }]);
      setIsConsultantTyping(false);
    }, 700);
  };

  const toggleNeed = (need: string) => {
    setFieldErrors((prev) => ({ ...prev, kebutuhan: undefined }));
    setFormBannerError(null);
    setSelectedNeeds((prev) =>
      prev.includes(need) ? prev.filter((item) => item !== need) : [...prev, need]
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isUnlocked || isSubmitting) return;

    setFormBannerError(null);
    setIsSaveError(false);

    // Validasi sisi klien selaras server (D4) tanpa menghilangkan isian pengguna
    const clientErrors: { platformId?: string; kebutuhan?: string } = {};
    if (!selectedPlatformId.trim()) {
      clientErrors.platformId = "Wajib dipilih";
    }
    if (selectedNeeds.length === 0) {
      clientErrors.kebutuhan = "Pilih minimal satu";
    }

    if (clientErrors.platformId || clientErrors.kebutuhan) {
      setFieldErrors(clientErrors);
      setFormBannerError("Permintaan belum terkirim. Periksa kolom bertanda ⚠.");
      return;
    }

    setFieldErrors({});
    const fd = new FormData();
    fd.append("platformId", selectedPlatformId);
    for (const need of selectedNeeds) {
      fd.append("kebutuhan", need);
    }
    fd.append("catatan", catatan);

    startSubmit(async () => {
      try {
        const res = await submitAssistanceRequestAction(fd);
        if (!res.success || !res.request) {
          if (res.fieldErrors) {
            setFieldErrors(res.fieldErrors);
            setIsSaveError(false);
          } else {
            setIsSaveError(true);
          }
          setFormBannerError(res.message || "Permintaan gagal disimpan. Silakan coba lagi.");
          return;
        }

        setSubmittedRequest(res.request);
        setRequests((prev) => [res.request!, ...prev]);
        setSelectedNeeds([]);
        setCatatan("");
        router.refresh();
      } catch {
        setIsSaveError(true);
        setFormBannerError("Permintaan gagal disimpan. Silakan coba lagi.");
      }
    });
  };

  const handleLogout = () => {
    if (isLoggingOut) return;
    startLogout(async () => {
      await logoutAction();
    });
  };

  const tierLabel = formatTierLabel(userTier);
  const prefilledFromProfile = Boolean(
    profile?.platform_tujuan_id && selectedPlatformId === profile.platform_tujuan_id
  );

  return (
    <div className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans flex">
      {/* LEFT SIDEBAR (Persis Mockup US-11) */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white border-r border-slate-200/80 p-5 justify-between">
        <div className="space-y-6">
          <Link href="/" className="inline-flex items-center px-1 group">
            <img
              src="/logo.png"
              alt="SCOUT Logo"
              className="h-7 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </Link>

          {/* CTA Card Nilai Dokumen dengan AI */}
          <Link
            href="/assessment"
            className="flex items-center justify-between gap-3 rounded-2xl bg-[#EEF2FB] hover:bg-blue-100/70 border border-blue-100 px-4 py-3.5 transition group"
          >
            <span className="text-xs font-extrabold text-[#0D2063] leading-snug">
              Nilai Dokumen<br />dengan AI
            </span>
            <span className="w-8 h-8 rounded-full bg-[#0D2063] text-white flex items-center justify-center shrink-0 text-xs shadow-xs group-hover:scale-105 transition">
              ✦
            </span>
          </Link>

          <nav className="space-y-1 text-xs font-semibold text-slate-600" aria-label="Menu utama">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-slate-50 transition"
            >
              <span aria-hidden="true">⊞</span>
              <span>Dasbor</span>
            </Link>
            <Link
              href="/checklist"
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl hover:bg-slate-50 transition"
            >
              <span className="flex items-center gap-3">
                <span aria-hidden="true">☑</span>
                <span>Checklist</span>
              </span>
              {pendingChecklistCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-300/90 text-[#0D2063] text-[10px] font-black">
                  {pendingChecklistCount}
                </span>
              )}
            </Link>
            <Link
              href="/readiness-score"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-slate-50 transition"
            >
              <span aria-hidden="true">✦</span>
              <span>Penilaian AI</span>
            </Link>
            <Link
              href="/matchmaking"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-slate-50 transition"
            >
              <span aria-hidden="true">🏢</span>
              <span>Penyelenggara</span>
            </Link>
            <Link
              href="/pendampingan"
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-blue-50 text-[#5170FF] font-bold"
            >
              <span className="flex items-center gap-3">
                <span aria-hidden="true">👥</span>
                <span>Pendampingan</span>
              </span>
              {!isUnlocked && (
                <span className="text-[11px]" aria-label="Terkunci">🔒</span>
              )}
            </Link>
            <Link
              href="/paket"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-slate-50 transition"
            >
              <span aria-hidden="true">◫</span>
              <span>Paket Layanan</span>
            </Link>
          </nav>
        </div>

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
        >
          {isLoggingOut ? "Sedang keluar..." : "Keluar"}
        </button>
      </aside>

      {/* RIGHT MAIN AREA */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Mobile/Tablet Nav */}
        <header className="lg:hidden bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between gap-3 sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="SCOUT Logo" className="h-6 w-auto object-contain" />
          </Link>
          <div className="flex items-center gap-2 text-xs">
            <Link href="/dashboard" className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold text-slate-700">
              Dasbor
            </Link>
            <Link href="/paket" className="px-2.5 py-1 rounded-lg bg-blue-50 font-semibold text-[#5170FF]">
              Paket
            </Link>
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="px-2.5 py-1 rounded-lg text-rose-600 font-bold cursor-pointer disabled:opacity-50"
            >
              {isLoggingOut ? "..." : "Keluar"}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-7 space-y-6">
          {/* Page Header + User Info */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">
                Pendampingan Onboarding
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {isUnlocked
                  ? "Konsultan membantu Anda mendaftar ke penyelenggara SCF. Isi permintaan di bawah ini."
                  : "Konsultan membantu Anda mendaftar ke penyelenggara SCF."}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="flex items-center gap-2.5 bg-white rounded-2xl border border-slate-200/80 px-3 py-1.5 shadow-2xs">
                <span className="w-7 h-7 rounded-lg bg-blue-50 text-[#5170FF] flex items-center justify-center text-[11px] font-black">
                  {getInitials(user.nama)}
                </span>
                <span className="text-xs font-bold text-[#0D2063]">{user.nama}</span>
              </div>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleLogout}
                className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
              >
                {isLoggingOut ? "Keluar..." : "Keluar"}
              </button>
            </div>
          </div>

          {/* =====================================================================
              KONDISI 1: TERKUNCI (Akun FREE atau PREMIUM) — Persis Mockup 1
             ===================================================================== */}
          {!isUnlocked && (
            <div className="py-8 flex justify-center">
              <div className="w-full max-w-xl bg-white rounded-3xl border border-slate-200/80 shadow-xs p-8 sm:p-12 text-center space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#EEF2FB] text-[#5170FF] flex items-center justify-center mx-auto text-2xl">
                  🔒
                </div>
                <div className="space-y-2">
                  <h2 className="text-xl font-extrabold text-[#0D2063]">Fitur terkunci</h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                    Konsultan membantu Anda menyiapkan dokumen dan mendaftar ke penyelenggara SCF.
                    Fitur ini tersedia untuk paket <strong className="text-[#0D2063]">CONSULTING</strong> dan{" "}
                    <strong className="text-[#0D2063]">FULL-SERVICE</strong>.
                  </p>
                </div>

                <div>
                  <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#EEF2FB] border border-blue-200/80 text-[11px] font-extrabold text-[#5170FF]">
                    Paket Anda: {tierLabel}
                  </span>
                </div>

                <div className="pt-1">
                  <Link
                    href="/paket"
                    className="inline-flex items-center justify-center px-7 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition shadow-xs"
                  >
                    Lihat Paket
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              KONDISI 2: TERBUKA (Akun CONSULTING atau FULL-SERVICE) — Persis Mockup 2
             ===================================================================== */}
          {isUnlocked && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* KOLOM KIRI: Form Permintaan / Konfirmasi */}
              <div className="lg:col-span-8 space-y-5">
                {submittedRequest ? (
                  /* D6: Konfirmasi Permintaan Terkirim */
                  <div
                    role="status"
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 text-center space-y-5"
                  >
                    <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-black">
                      ✓
                    </div>
                    <h2 className="text-xl font-extrabold text-[#0D2063]">Permintaan terkirim</h2>

                    <div className="max-w-md mx-auto rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-left space-y-3 text-xs">
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                        <span className="text-slate-500 font-semibold">Status</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold uppercase tracking-wider text-[10px]">
                          DITERIMA
                        </span>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold text-[11px]">Penyelenggara</div>
                        <div className="font-bold text-[#0D2063] mt-0.5">
                          {submittedRequest.platform_nama}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-400 font-semibold text-[11px]">Kebutuhan</div>
                        <ul className="list-disc list-inside text-slate-700 font-medium mt-1 space-y-0.5">
                          {(submittedRequest.kebutuhan_list || [submittedRequest.kebutuhan]).map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                      {submittedRequest.catatan && (
                        <div>
                          <div className="text-slate-400 font-semibold text-[11px]">Catatan</div>
                          <p className="text-slate-700 mt-0.5">{submittedRequest.catatan}</p>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-600">
                      Konsultan akan membantu proses pendaftaran Anda.
                    </p>

                    <button
                      type="button"
                      onClick={() => setSubmittedRequest(null)}
                      className="px-7 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer"
                    >
                      Tutup
                    </button>
                  </div>
                ) : (
                  /* D3/D4/D5: Form Permintaan Pendampingan */
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6"
                  >
                    <h2 className="text-lg font-extrabold text-[#0D2063]">Isi permintaan Anda</h2>

                    {formBannerError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-start gap-2">
                          <span aria-hidden="true" className="font-bold text-amber-600">⚠</span>
                          <span className="font-semibold">{formBannerError}</span>
                        </div>
                        {isSaveError && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormBannerError(null);
                              setIsSaveError(false);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-bold text-[#0D2063] hover:bg-amber-100/50 cursor-pointer self-start sm:self-auto"
                          >
                            Coba lagi
                          </button>
                        )}
                      </div>
                    )}

                    {/* Penyelenggara Tujuan * */}
                    <div className="space-y-1.5">
                      <label htmlFor="platformId" className="block text-xs font-bold text-[#0D2063]">
                        Penyelenggara tujuan <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="platformId"
                        name="platformId"
                        required
                        aria-required="true"
                        aria-invalid={Boolean(fieldErrors.platformId)}
                        value={selectedPlatformId}
                        onChange={(e) => {
                          setSelectedPlatformId(e.target.value);
                          setFieldErrors((prev) => ({ ...prev, platformId: undefined }));
                          setFormBannerError(null);
                        }}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm bg-white text-[#0D2063] font-medium focus:outline-none ${
                          fieldErrors.platformId
                            ? "border-amber-400 focus:border-amber-500 bg-amber-50/30"
                            : "border-slate-300 focus:border-[#5170FF]"
                        }`}
                      >
                        <option value="">Pilih penyelenggara</option>
                        {platforms.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nama}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.platformId ? (
                        <p className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                          <span aria-hidden="true">⚠</span>
                          <span>{fieldErrors.platformId}</span>
                        </p>
                      ) : prefilledFromProfile ? (
                        <p className="text-[11px] text-slate-400">
                          Diisi dari tujuan pengajuan Anda.
                        </p>
                      ) : null}
                    </div>

                    {/* Kebutuhan Pendampingan * */}
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#0D2063]">
                        Kebutuhan pendampingan <span className="text-rose-500">*</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ASSISTANCE_NEED_OPTIONS.map((option) => {
                          const checked = selectedNeeds.includes(option);
                          return (
                            <label
                              key={option}
                              className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-xs font-semibold cursor-pointer transition ${
                                checked
                                  ? "border-[#5170FF] bg-blue-50/40 text-[#0D2063]"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleNeed(option)}
                                className="w-4 h-4 accent-[#0D2063] rounded"
                              />
                              <span>{option}</span>
                            </label>
                          );
                        })}
                      </div>
                      {fieldErrors.kebutuhan && (
                        <p className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                          <span aria-hidden="true">⚠</span>
                          <span>{fieldErrors.kebutuhan}</span>
                        </p>
                      )}
                    </div>

                    {/* Catatan (opsional) */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="catatan" className="text-xs font-bold text-[#0D2063]">
                          Catatan <span className="font-normal text-slate-400">(opsional)</span>
                        </label>
                        <span className="text-[11px] text-slate-400">{catatan.length}/1000</span>
                      </div>
                      <textarea
                        id="catatan"
                        name="catatan"
                        rows={4}
                        maxLength={1000}
                        value={catatan}
                        onChange={(e) => setCatatan(e.target.value)}
                        placeholder="Tulis hal yang perlu kami ketahui, misalnya target waktu atau kendala yang Anda hadapi."
                        className="w-full rounded-xl border border-slate-300 focus:border-[#5170FF] px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                      />
                    </div>

                    <div className="pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-bold transition cursor-pointer inline-flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="inline-block w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                            <span>Mengirim...</span>
                          </>
                        ) : (
                          <span>Kirim permintaan</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
                  <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0D2063] text-xs font-black text-white">KS</div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#0D2063]">Chat dengan Konsultan</h3>
                      <p className="text-[11px] font-semibold text-emerald-600">Konsultan pendamping aktif</p>
                    </div>
                  </div>
                  <div className="h-[320px] space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4">
                    {consultantMessages.map((message) => (
                      <div key={message.id} className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${message.from === "user" ? "bg-[#5170FF] text-white rounded-br-md" : "bg-white text-slate-700 border border-slate-200 rounded-bl-md"}`}>
                          {message.text}
                        </div>
                      </div>
                    ))}
                    {isConsultantTyping && <div className="text-xs font-semibold text-slate-400">Konsultan sedang mengetik...</div>}
                    <div ref={consultantBottomRef} />
                  </div>
                  <form onSubmit={(e) => { e.preventDefault(); sendConsultantMessage(consultantDraft); }} className="flex gap-2 border-t border-slate-100 px-4 py-4">
                    <input value={consultantDraft} onChange={(e) => setConsultantDraft(e.target.value)} placeholder="Tulis pesan untuk konsultan..." className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 py-3 text-xs focus:border-[#5170FF] focus:outline-none" />
                    <button type="submit" disabled={isConsultantTyping || !consultantDraft.trim()} className="rounded-xl bg-[#0D2063] px-5 py-3 text-xs font-bold text-white disabled:opacity-50 cursor-pointer">Kirim</button>
                  </form>
                </div>

                {/* Riwayat Permintaan Sebelumnya (User-scoped) */}
                {requests.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-3">
                    <h3 className="text-sm font-extrabold text-[#0D2063]">
                      Riwayat Permintaan Anda ({requests.length})
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {requests.map((req) => (
                        <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                          <div>
                            <div className="font-bold text-[#0D2063]">{req.platform_nama}</div>
                            <div className="text-slate-600 mt-0.5">{req.kebutuhan}</div>
                            {req.catatan && (
                              <div className="text-[11px] text-slate-400 mt-0.5">&ldquo;{req.catatan}&rdquo;</div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase">
                              {req.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* KOLOM KANAN: Paket Anda + Profil Usaha (Persis Mockup 2) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-2.5">
                  <h3 className="text-sm font-extrabold text-[#0D2063]">Paket Anda</h3>
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-extrabold uppercase tracking-wider">
                      {tierLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Pendampingan onboarding tersedia di paket Anda.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
                  <h3 className="text-sm font-extrabold text-[#0D2063]">Profil usaha</h3>
                  <div className="space-y-2.5 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-400">Usaha</div>
                      <div className="font-bold text-[#0D2063] mt-0.5">
                        {profile?.nama_bisnis || "Belum dilengkapi"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Target pendanaan</div>
                      <div className="font-bold text-[#0D2063] mt-0.5">
                        {formatRupiah(profile?.kebutuhan_dana)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Instrumen</div>
                      <div className="font-bold text-[#0D2063] mt-0.5">
                        {profile?.jenis_efek || "Saham"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#E8EEF9] border border-blue-200/60 px-4 py-3 text-xs text-slate-600">
                  Setelah dikirim, permintaan Anda berstatus{" "}
                  <strong className="text-[#0D2063]">Diterima</strong>.
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
