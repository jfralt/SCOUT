"use client";

import React, { useState, useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveBusinessProfileAction } from "../actions";
import KtpVerificationCard from "./KtpVerificationCard";
import BiometricVerificationCard from "./BiometricVerificationCard";
import { BusinessProfileRecord, DocumentWithRequirement, ProfileActionResult } from "../types";

interface Props {
  initialData: BusinessProfileRecord | null;
  initialDocuments?: DocumentWithRequirement[];
  initialKtpVerified?: boolean;
  initialBiometricVerified?: boolean;
}

export default function BusinessProfileWizard({ initialData, initialDocuments = [], initialKtpVerified = false, initialBiometricVerified = false }: Props) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [namaBisnis, setNamaBisnis] = useState(initialData?.nama_bisnis || "");
  const [badanHukum, setBadanHukum] = useState(initialData?.badan_hukum || "PT");
  const [sektor, setSektor] = useState(initialData?.sektor || "F&B / Kuliner");
  const [kondisiDokumen, setKondisiDokumen] = useState(initialData?.kondisi_dokumen || "Lengkap & Siap Audit");

  // Step 1 Fields — revisi 8 Des 2026 (request client): lokasi maps, foto bisnis, target pasar
  const [lokasiBisnis, setLokasiBisnis] = useState(initialData?.lokasi_bisnis || "");
  const [linkMaps, setLinkMaps] = useState(initialData?.link_maps || "");
  const [fotoBisnis, setFotoBisnis] = useState(initialData?.foto_bisnis || "");
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [targetPasar, setTargetPasar] = useState(initialData?.target_pasar || "");
  
  // Step 2 Fields
  const [kebutuhanDanaDisplay, setKebutuhanDanaDisplay] = useState(
    initialData?.kebutuhan_dana ? initialData.kebutuhan_dana.toLocaleString("id-ID") : "100.000.000"
  );
  const [kebutuhanDanaRaw, setKebutuhanDanaRaw] = useState(initialData?.kebutuhan_dana || 100000000);
  const [jenisEfek, setJenisEfek] = useState(initialData?.jenis_efek || "SAHAM");
  const [jangkaWaktu, setJangkaWaktu] = useState(initialData?.jangka_waktu_bulan || 12);
  const [tujuanPendanaan, setTujuanPendanaan] = useState(initialData?.tujuan_pendanaan || "Pengembangan Usaha");
  const [rencanaPenggunaan, setRencanaPenggunaan] = useState(initialData?.rencana_penggunaan || "Ekspansi Gerai & Cabang");
  const [penjelasanPenggunaan, setPenjelasanPenggunaan] = useState(
    initialData?.penjelasan_penggunaan || ""
  );
  const [dokumenName, setDokumenName] = useState(initialData?.dokumen_pendukung_url || "");
  const initialDocumentNames: Record<string, string> = {};
  const requirementToSlot: Record<string, string> = {
    "req-nib": "nib",
    "req-akta-sk": "akta",
    "req-neraca-lr": "laporan_keuangan",
    "req-rekening-bank": "rekening_koran",
    "req-arus-kas": "rekening_koran",
    "req-prospektus": "prospektus",
    "req-rencana-dana": "prospektus",
  };
  for (const doc of initialDocuments) {
    const slotKey = requirementToSlot[doc.id];
    if (slotKey && doc.uploaded && doc.namaFile && !initialDocumentNames[slotKey]) {
      initialDocumentNames[slotKey] = doc.namaFile;
    }
  }
  const summaryNames = (initialData?.dokumen_pendukung_url || "").split(",").map((item) => item.trim()).filter(Boolean);
  const unassignedSummaryNames: string[] = [];
  for (const name of summaryNames) {
    const lower = name.toLowerCase();
    const slotKey = lower.includes("nib") ? "nib" : lower.includes("akta") ? "akta" : lower.includes("rekening") || lower.includes("koran") || lower.includes("mutasi") ? "rekening_koran" : lower.includes("keuangan") || lower.includes("neraca") || lower.includes("laba") ? "laporan_keuangan" : lower.includes("prospektus") || lower.includes("proposal") || lower.includes("rencana") ? "prospektus" : "";
    if (slotKey && !initialDocumentNames[slotKey]) {
      initialDocumentNames[slotKey] = name;
    } else if (!Object.values(initialDocumentNames).includes(name)) {
      unassignedSummaryNames.push(name);
    }
  }
  for (const slotKey of ["nib", "akta", "laporan_keuangan", "rekening_koran", "prospektus"]) {
    if (!initialDocumentNames[slotKey] && unassignedSummaryNames.length > 0) {
      initialDocumentNames[slotKey] = unassignedSummaryNames.shift() as string;
    }
  }
  const [documentNames, setDocumentNames] = useState<Record<string, string>>(initialDocumentNames);
  const documentSlots = [
    { key: "nib", label: "NIB Berbasis Risiko", hint: "Nomor Induk Berusaha dari OSS" },
    { key: "akta", label: "Akta Pendirian & SK Kemenkumham", hint: "Legalitas pendirian usaha" },
    { key: "laporan_keuangan", label: "Laporan Keuangan", hint: "Neraca dan laba rugi usaha" },
    { key: "rekening_koran", label: "Rekening Koran 6 Bulan", hint: "Rekening koran operasional terakhir" },
    { key: "prospektus", label: "Draft Prospektus", hint: "Profil usaha dan rencana penggunaan dana" },
  ];
  const selectedDocumentSummary = documentSlots.map((slot) => documentNames[slot.key]).filter(Boolean).join(", ") || dokumenName;
  const [actionType, setActionType] = useState<"submit" | "save_draft">("submit");
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const clearFieldError = (field: string) => {
    setClientErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!namaBisnis.trim() || namaBisnis.trim().length < 2) {
      errs.nama_bisnis = "Nama bisnis wajib diisi (minimal 2 karakter).";
    }
    if (!badanHukum.trim()) {
      errs.badan_hukum = "Bentuk badan hukum wajib dipilih.";
    }
    if (!sektor.trim()) {
      errs.sektor = "Sektor industri usaha wajib dipilih.";
    }
    if (!kondisiDokumen.trim()) {
      errs.kondisi_dokumen = "Kondisi dokumen saat ini wajib dipilih.";
    }
    if (!lokasiBisnis.trim() || lokasiBisnis.trim().length < 2) {
      errs.lokasi_bisnis = "Lokasi bisnis wajib diisi (minimal 2 karakter).";
    }
    if (!targetPasar.trim() || targetPasar.trim().length < 2) {
      errs.target_pasar = "Target pasar wajib diisi (minimal 2 karakter).";
    }
    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!kebutuhanDanaDisplay.trim() || kebutuhanDanaRaw < 50000000) {
      errs.kebutuhan_dana = "Jumlah dana wajib diisi dan minimal Rp 50.000.000.";
    }
    if (!tujuanPendanaan.trim()) {
      errs.tujuan_pendanaan = "Tujuan pendanaan wajib dipilih.";
    }
    if (!jenisEfek.trim()) {
      errs.jenis_efek = "Rencana instrumen efek wajib dipilih.";
    }
    if (!jangkaWaktu || jangkaWaktu <= 0) {
      errs.jangka_waktu_bulan = "Jangka waktu pendanaan wajib dipilih.";
    }
    if (!rencanaPenggunaan.trim()) {
      errs.rencana_penggunaan = "Rencana penggunaan dana wajib dipilih.";
    }
    if (!penjelasanPenggunaan.trim() || penjelasanPenggunaan.trim().length < 10) {
      errs.penjelasan_penggunaan = "Uraian rencana penggunaan dana wajib diisi (minimal 10 karakter).";
    }
    setClientErrors(errs);
    return Object.keys(errs).length === 0;
  };
  const hasSavedProfile = Boolean(initialData?.nama_bisnis && !initialData.status_draf);
  const [isEditingProfile, setIsEditingProfile] = useState(!hasSavedProfile);
  const savedDocumentCount = selectedDocumentSummary ? selectedDocumentSummary.split(",").map((item) => item.trim()).filter(Boolean).length : 0;

  // Link "Buka di Google Maps": pakai link yang diisi user, atau pencarian dari alamat.
  const mapsHref = linkMaps.trim().startsWith("http")
    ? linkMaps.trim()
    : lokasiBisnis.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lokasiBisnis.trim())}`
      : "";

  const [state, formAction, isPending] = useActionState<ProfileActionResult | null, FormData>(
    saveBusinessProfileAction,
    null
  );

  useEffect(() => {
    if (state?.success && !state.data?.isDraft) {
      const timer = setTimeout(() => {
        setIsEditingProfile(false);
        setCurrentStep(4);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [state]);

  const handleKebutuhanDanaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    const num = Number(raw) || 0;
    setKebutuhanDanaRaw(num);
    setKebutuhanDanaDisplay(num ? num.toLocaleString("id-ID") : "");
  };

  const tujuanOptions = [
    "Pengembangan Usaha",
    "Pembelian Peralatan",
    "Pemasaran",
    "Modal Kerja",
    "Lainnya",
  ];


  if (hasSavedProfile && !isEditingProfile && !state?.success) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl p-6 sm:p-12 shadow-sm border border-slate-200/80">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Resume Akun</p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">{namaBisnis || "UKM Mitra"}</h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-500">Profil usaha dan pengajuan Anda sudah tersimpan di akun ini.</p>
            </div>
            <span className="inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">Pengajuan tersimpan</span>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ["Badan Hukum", badanHukum],
              ["Sektor Industri", sektor],
              ["Kondisi Dokumen", kondisiDokumen],
              ["Lokasi Bisnis", lokasiBisnis || "Belum diisi"],
              ["Target Pasar", targetPasar || "Belum diisi"],
              ["Foto Bisnis", fotoBisnis || "Belum ada foto"],
              ["Target Pendanaan", `Rp ${kebutuhanDanaDisplay}`],
              ["Instrumen", jenisEfek],
              ["Jangka Waktu", `${jangkaWaktu} Bulan`],
              ["Tujuan Pendanaan", tujuanPendanaan],
              ["Rencana Penggunaan", rencanaPenggunaan],
              ["Dokumen Pendukung", savedDocumentCount ? `${savedDocumentCount} dokumen dipilih` : "Belum ada dokumen dipilih"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          {mapsHref && (
            <div className="mt-4">
              <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#0D2063] transition hover:bg-slate-50">
                Buka lokasi di Google Maps ↗
              </a>
            </div>
          )}

          {penjelasanPenggunaan && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Penjelasan Penggunaan Dana</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">{penjelasanPenggunaan}</p>
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => router.push("/dashboard")} className="flex-1 rounded-xl bg-[#0D2063] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#081545] cursor-pointer">Ke Dasbor</button>
            <button type="button" onClick={() => router.push("/checklist")} className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer">Lihat Checklist</button>
            <button type="button" onClick={() => { setIsEditingProfile(true); setCurrentStep(1); }} className="flex-1 rounded-xl border border-slate-300 px-5 py-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer">Ubah Profil</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-3xl p-6 sm:p-12 shadow-sm border border-slate-200/80">
        <div className="mb-8 flex items-start justify-center">
          <div className="flex items-start gap-2 sm:gap-4">
            {[
              { step: 1, label: "Profil" },
              { step: 2, label: "Target" },
              { step: 3, label: "Dokumen" },
              { step: 4, label: "Konfirmasi" },
            ].map((item, index) => (
              <React.Fragment key={item.step}>
                <div className="flex flex-col items-center gap-1.5">
                  <button type="button" onClick={() => item.step < currentStep && setCurrentStep(item.step)} className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${currentStep === item.step ? "bg-[#0D2063] text-white shadow-xs" : currentStep > item.step ? "border border-emerald-500 bg-emerald-50 text-emerald-600" : "border border-slate-300 bg-white text-slate-400"}`}>{currentStep > item.step ? "✓" : item.step}</button>
                  <span className={`text-[10px] font-semibold ${currentStep === item.step ? "text-[#0D2063]" : "text-slate-400"}`}>{item.label}</span>
                </div>
                {index < 3 && <div className={`mt-4 h-[1.5px] w-8 sm:w-20 ${currentStep > item.step ? "bg-emerald-400" : "bg-slate-200"}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>


        {/* Global Feedback Banner */}
        {(state?.message || Object.keys(clientErrors).length > 0) && (
          <div
            className={`mb-6 rounded-xl p-3.5 text-xs font-medium flex items-center gap-2 ${
              state?.success && Object.keys(clientErrors).length === 0
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-rose-50 border border-rose-200 text-rose-700"
            }`}
          >
            <span>
              {Object.keys(clientErrors).length > 0
                ? "Mohon lengkapi seluruh kolom wajib yang bertanda (*) sebelum melanjutkan."
                : state?.message}
            </span>
          </div>
        )}

        <form action={formAction} noValidate>
          <input type="hidden" name="action_type" value={actionType} />
          <input type="hidden" name="kebutuhan_dana" value={kebutuhanDanaRaw} />
          <input type="hidden" name="jangka_waktu_bulan" value={jangkaWaktu} />
          <input type="hidden" name="jenis_efek" value={jenisEfek} />
          <input type="hidden" name="tujuan_pendanaan" value={tujuanPendanaan} />
          <input type="hidden" name="dokumen_pendukung_name" value={selectedDocumentSummary} />
          {documentSlots.map((slot) => (
            <input key={slot.key} type="hidden" name={`dokumen_${slot.key}_name`} value={documentNames[slot.key] || ""} />
          ))}
          <input type="hidden" name="nama_bisnis" value={namaBisnis} />
          <input type="hidden" name="badan_hukum" value={badanHukum} />
          <input type="hidden" name="sektor" value={sektor} />
          <input type="hidden" name="kondisi_dokumen" value={kondisiDokumen} />
          <input type="hidden" name="lokasi_bisnis" value={lokasiBisnis} />
          <input type="hidden" name="link_maps" value={linkMaps} />
          <input type="hidden" name="foto_bisnis" value={fotoBisnis} />
          <input type="hidden" name="target_pasar" value={targetPasar} />
          <input type="hidden" name="rencana_penggunaan" value={rencanaPenggunaan} />
          <input type="hidden" name="penjelasan_penggunaan" value={penjelasanPenggunaan} />

          {/* ================= STEP 1: PROFIL & LEGALITAS ================= */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">
                  Profil Usaha & Legalitas Bisnis
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                  Lengkapi identitas bisnis Anda agar SCOUT dapat memetakan instrumen dan checklist berkas yang relevan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nama Bisnis */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Nama Bisnis / Usaha UKM *
                  </label>
                  <input
                    type="text"
                    value={namaBisnis}
                    onChange={(e) => {
                      setNamaBisnis(e.target.value);
                      clearFieldError("nama_bisnis");
                    }}
                    placeholder="Contoh: Kopi Nusantara Mandiri"
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] ${
                      clientErrors.nama_bisnis || state?.errors?.nama_bisnis
                        ? "border-rose-400 bg-rose-50/30"
                        : "border-slate-300"
                    }`}
                  />
                  {(clientErrors.nama_bisnis || state?.errors?.nama_bisnis) && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium">
                      {clientErrors.nama_bisnis || state?.errors?.nama_bisnis?.[0]}
                    </p>
                  )}
                </div>

                {/* Badan Hukum */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Bentuk Badan Hukum *
                  </label>
                  <select
                                        value={badanHukum}
                    onChange={(e) => setBadanHukum(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-white cursor-pointer"
                  >
                    <option value="PT">PT (Perseroan Terbatas) - Disukai SCF</option>
                    <option value="CV">CV (Persekutuan Komanditer)</option>
                    <option value="KOPERASI">Koperasi</option>
                    <option value="PERSEORANGAN">Perorangan / Belum Berbadan Hukum</option>
                  </select>
                </div>

                {/* Sektor Usaha */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Sektor Industri Usaha *
                  </label>
                  <select
                                        value={sektor}
                    onChange={(e) => setSektor(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-white cursor-pointer"
                  >
                    <option value="F&B / Kuliner">F&B / Kuliner</option>
                    <option value="Ritel & Perdagangan">Ritel & Toko Modern</option>
                    <option value="Jasa & Teknologi">Jasa & Solusi Teknologi</option>
                    <option value="Manufaktur">Manufaktur & Pabrikasi</option>
                    <option value="Agrikultur">Agrikultur & Peternakan</option>
                    <option value="Kesehatan">Kesehatan & Farmasi</option>
                    <option value="Properti / Lainnya">Properti, Konstruksi & Lainnya</option>
                  </select>
                </div>

                {/* Kondisi Dokumen */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Kondisi Dokumen Saat Ini *
                  </label>
                  <select
                                        value={kondisiDokumen}
                    onChange={(e) => setKondisiDokumen(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-white cursor-pointer"
                  >
                    <option value="Lengkap & Siap Audit">Lengkap & Siap Audit (Akta PT, NIB, Laporan Keuangan)</option>
                    <option value="Sebagian Tersedia (Butuh Perapian)">Sebagian Tersedia (Butuh Bantuan Perapian)</option>
                    <option value="Belum Ada / Baru Memulai">Belum Lengkap / Baru Memulai Persiapan</option>
                  </select>
                </div>

                {/* Lokasi Bisnis */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Lokasi Bisnis (Alamat) *
                  </label>
                  <input
                    type="text"
                    value={lokasiBisnis}
                    onChange={(e) => {
                      setLokasiBisnis(e.target.value);
                      clearFieldError("lokasi_bisnis");
                    }}
                    placeholder="Contoh: Jl. Merdeka No. 10, Bandung"
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] ${
                      clientErrors.lokasi_bisnis || state?.errors?.lokasi_bisnis
                        ? "border-rose-400 bg-rose-50/30"
                        : "border-slate-300"
                    }`}
                  />
                  {(clientErrors.lokasi_bisnis || state?.errors?.lokasi_bisnis) && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium">
                      {clientErrors.lokasi_bisnis || state?.errors?.lokasi_bisnis?.[0]}
                    </p>
                  )}
                </div>

                {/* Link Google Maps */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Link Google Maps <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={linkMaps}
                    onChange={(e) => setLinkMaps(e.target.value)}
                    placeholder="Contoh: https://maps.google.com/..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF]"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Tempel link Maps lokasi usaha. Kalau kosong, alamat di atas tetap bisa dibuka lewat pencarian Google Maps.
                  </p>
                </div>

                {/* Target Pasar */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Target Pasar *
                  </label>
                  <input
                    type="text"
                    value={targetPasar}
                    onChange={(e) => {
                      setTargetPasar(e.target.value);
                      clearFieldError("target_pasar");
                    }}
                    placeholder="Contoh: Ibu rumah tangga di Jabodetabek"
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] ${
                      clientErrors.target_pasar || state?.errors?.target_pasar
                        ? "border-rose-400 bg-rose-50/30"
                        : "border-slate-300"
                    }`}
                  />
                  {(clientErrors.target_pasar || state?.errors?.target_pasar) && (
                    <p className="mt-1 text-[11px] text-rose-500 font-medium">
                      {clientErrors.target_pasar || state?.errors?.target_pasar?.[0]}
                    </p>
                  )}
                </div>

                {/* Foto Bisnis */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Foto Bisnis <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <div className="flex items-center gap-4 rounded-xl border border-slate-300 bg-slate-50/60 p-3">
                    {fotoPreview ? (
                      <img src={fotoPreview} alt="Foto bisnis" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-teal-200 bg-teal-50 text-lg font-bold text-teal-800">
                        {namaBisnis ? namaBisnis.trim().charAt(0).toUpperCase() : "S"}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-700">{fotoBisnis || "Belum ada foto dipilih"}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">Foto tempat usaha / produk. Untuk demo, nama file hanya dicatat sebagai dummy.</p>
                    </div>
                    <label className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                      {fotoBisnis ? "Ganti Foto" : "Pilih Foto"}
                      <input type="file" accept=".jpg,.jpeg,.png,.webp" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setFotoBisnis(file.name); setFotoPreview(URL.createObjectURL(file)); } e.currentTarget.value = ""; }} />
                    </label>
                  </div>
                </div>
              </div>

              {/* Action Buttons Step 1 */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Batal
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    onClick={() => setActionType("save_draft")}
                    disabled={isPending}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Simpan Draf
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) setCurrentStep(2);
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold transition cursor-pointer shadow-xs flex items-center gap-2"
                  >
                    <span>Lanjut ke Target Dana</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 2: TARGET PENDANAAN (SCREENSHOT MATCH) ================= */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">
                  Tentukan Target Pendanaan Anda
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
                  Sesuaikan kebutuhan dana dengan rencana pengembangan usaha Anda.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-5">
                  {/* Jumlah Dana yang Dibutuhkan */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Jumlah Dana yang Dibutuhkan *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={kebutuhanDanaDisplay}
                        onChange={(e) => {
                          handleKebutuhanDanaChange(e);
                          clearFieldError("kebutuhan_dana");
                        }}
                        placeholder="Masukkan nominal dana yang dibutuhkan"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] ${
                          clientErrors.kebutuhan_dana || state?.errors?.kebutuhan_dana
                            ? "border-rose-400 bg-rose-50/30"
                            : "border-slate-300"
                        }`}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Minimum pengajuan Rp 50.000.000
                    </p>
                    {(clientErrors.kebutuhan_dana || state?.errors?.kebutuhan_dana) && (
                      <p className="mt-1 text-[11px] text-rose-500 font-medium">
                        {clientErrors.kebutuhan_dana || state?.errors?.kebutuhan_dana?.[0]}
                      </p>
                    )}
                  </div>

                  {/* Tujuan Pendanaan (Cards Selection) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Tujuan Pendanaan *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {tujuanOptions.slice(0, 4).map((tujuan) => (
                        <button
                          key={tujuan}
                          type="button"
                          onClick={() => setTujuanPendanaan(tujuan)}
                          className={`p-3 rounded-xl border text-xs font-medium text-left flex items-center gap-2.5 transition cursor-pointer ${
                            tujuanPendanaan === tujuan
                              ? "border-[#0D2063] bg-[#0D2063]/5 text-[#0D2063] font-bold"
                              : "border-slate-200 hover:border-slate-300 text-slate-700"
                          }`}
                        >
                          <svg className="w-4 h-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="truncate">{tujuan}</span>
                        </button>
                      ))}
                    </div>
                    {/* Opsi Lainnya */}
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() => setTujuanPendanaan("Lainnya")}
                        className={`w-full p-3 rounded-xl border text-xs font-medium text-left flex items-center gap-2.5 transition cursor-pointer ${
                          tujuanPendanaan === "Lainnya"
                            ? "border-[#0D2063] bg-[#0D2063]/5 text-[#0D2063] font-bold"
                            : "border-slate-200 hover:border-slate-300 text-slate-700"
                        }`}
                      >
                        <svg className="w-4 h-4 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span>Lainnya</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-5">
                  {/* Jenis Instrumen Efek */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Rencana Instrumen Efek *
                    </label>
                    <select
                      value={jenisEfek}
                      onChange={(e) => setJenisEfek(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-white cursor-pointer"
                    >
                      <option value="SAHAM">Saham Ekuitas (Kepemilikan Saham UKM)</option>
                      <option value="SUKUK">Sukuk (Akad Mudharabah / Musyarakah)</option>
                      <option value="OBLIGASI">Obligasi / Efek Utang Bagi Hasil</option>
                    </select>
                  </div>

                  {/* Jangka Waktu Pendanaan */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Jangka Waktu Pendanaan *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <select
                        name="jangka_waktu_bulan"
                        value={jangkaWaktu}
                        onChange={(e) => setJangkaWaktu(Number(e.target.value))}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-white cursor-pointer"
                      >
                        <option value={12}>12 Bulan (1 Tahun)</option>
                        <option value={24}>24 Bulan (2 Tahun)</option>
                        <option value={36}>36 Bulan (3 Tahun)</option>
                        <option value={48}>48 Bulan (4 Tahun)</option>
                      </select>
                    </div>
                  </div>

                  {/* Rencana Penggunaan Dana */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Rencana Penggunaan Dana *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <select
                                                value={rencanaPenggunaan}
                        onChange={(e) => setRencanaPenggunaan(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] bg-white cursor-pointer"
                      >
                        <option value="Ekspansi Gerai & Cabang">Ekspansi Gerai & Pembukaan Cabang Baru</option>
                        <option value="Investasi Mesin & Peralatan Produksi">Investasi Mesin & Peralatan Produksi</option>
                        <option value="Modal Kerja & Pasokan Bahan Baku">Modal Kerja & Pasokan Bahan Baku</option>
                        <option value="Digitalisasi & Kampanye Pemasaran">Digitalisasi & Kampanye Pemasaran</option>
                        <option value="Lainnya">Pengembangan Lainnya</option>
                      </select>
                    </div>
                  </div>

                  {/* Jelaskan Rencana Penggunaan Dana */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-2">
                      Jelaskan Rencana Penggunaan Dana *
                    </label>
                    <div className="relative">
                      <textarea
                        rows={3}
                        value={penjelasanPenggunaan}
                        onChange={(e) => {
                          setPenjelasanPenggunaan(e.target.value);
                          clearFieldError("penjelasan_penggunaan");
                        }}
                        placeholder="Uraikan secara rinci rencana penggunaan dana, termasuk target atau hasil yang ingin dicapai."
                        className={`w-full p-3.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:border-[#5170FF] ${
                          clientErrors.penjelasan_penggunaan || state?.errors?.penjelasan_penggunaan
                            ? "border-rose-400 bg-rose-50/30"
                            : "border-slate-300"
                        }`}
                      />
                    </div>
                    {(clientErrors.penjelasan_penggunaan || state?.errors?.penjelasan_penggunaan) && (
                      <p className="mt-1 text-[11px] text-rose-500 font-medium">
                        {clientErrors.penjelasan_penggunaan || state?.errors?.penjelasan_penggunaan?.[0]}
                      </p>
                    )}
                  </div>
                </div>
              </div>


              {/* Bottom Buttons (Screenshot Match) */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => { setIsEditingProfile(true); setCurrentStep(1); }}
                  className="px-6 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  ← Kembali
                </button>
                
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    onClick={() => setActionType("save_draft")}
                    disabled={isPending}
                    className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Simpan Sementara
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep2()) setCurrentStep(3);
                    }}
                    className="px-8 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold transition cursor-pointer shadow-xs flex items-center gap-2"
                  >
                    <span>Lanjut ke Dokumen</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: UPLOAD DOKUMEN ================= */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">Unggah Dokumen Pendukung</h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">Tahap 3 dari 4. Unggah dokumen seperti KTP, NIB, akta, laporan keuangan, rekening koran, dan prospektus. Untuk demo, nama file hanya dicatat sebagai dummy.</p>
              </div>
              <KtpVerificationCard initialVerified={initialKtpVerified} />
              <BiometricVerificationCard initialVerified={initialBiometricVerified} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documentSlots.map((slot) => (
                  <div key={slot.key} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                    <p className="text-xs font-bold text-slate-800">{slot.label}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{slot.hint}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate text-[11px] font-medium text-slate-500">{documentNames[slot.key] || "Belum dipilih"}</span>
                      <label className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                        {documentNames[slot.key] ? "Ganti File" : "Pilih File"}
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) { setDocumentNames((prev) => ({ ...prev, [slot.key]: file.name })); setDokumenName(file.name); } e.currentTarget.value = ""; }} />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <button type="button" onClick={() => setCurrentStep(2)} className="px-6 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer">← Kembali</button>
                <div className="flex items-center gap-3">
                  <button type="submit" onClick={() => setActionType("save_draft")} disabled={isPending} className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer">Simpan Sementara</button>
                  <button type="button" onClick={() => setCurrentStep(4)} className="px-8 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold transition cursor-pointer shadow-xs flex items-center gap-2"><span>Lanjut ke Konfirmasi</span><span>→</span></button>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: KONFIRMASI ================= */}
          {currentStep === 4 && !(state?.success && !state.data?.isDraft) && (
            <div className="space-y-6">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">Konfirmasi Pengajuan</h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5">Tahap 4 dari 4. Periksa ringkasan profil, target pendanaan, dan dokumen sebelum mengirim pengajuan.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs space-y-3">
                <div className="flex justify-between gap-4"><span className="text-slate-500">Nama Bisnis</span><span className="font-semibold text-slate-900">{namaBisnis || "UKM Mitra"}</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Lokasi Bisnis</span><span className="font-semibold text-slate-900">{lokasiBisnis || "Belum diisi"}</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Target Pasar</span><span className="font-semibold text-slate-900">{targetPasar || "Belum diisi"}</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Foto Bisnis</span><span className="font-semibold text-slate-900">{fotoBisnis || "Belum ada foto"}</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Target Dana</span><span className="font-bold text-[#5170FF]">Rp {kebutuhanDanaDisplay}</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Instrumen</span><span className="font-semibold text-slate-900">{jenisEfek}</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Jangka Waktu</span><span className="font-semibold text-slate-900">{jangkaWaktu} Bulan</span></div>
                <div className="flex justify-between gap-4"><span className="text-slate-500">Dokumen Dipilih</span><span className="font-semibold text-slate-900">{Object.values(documentNames).filter(Boolean).length} dari {documentSlots.length}</span></div>
                <p className="border-t border-slate-200 pt-3 leading-relaxed text-slate-500">{selectedDocumentSummary || "Belum ada dokumen dipilih. Anda tetap bisa mengirim pengajuan dummy atau kembali ke tahap dokumen."}</p>
              </div>
              {mapsHref && (
                <a href={mapsHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#0D2063] underline underline-offset-4 hover:text-[#081545]">
                  Buka lokasi di Google Maps ↗
                </a>
              )}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                <button type="button" onClick={() => setCurrentStep(3)} className="px-6 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer">← Kembali</button>
                <div className="flex items-center gap-3">
                  <button type="submit" onClick={() => setActionType("save_draft")} disabled={isPending} className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer">Simpan Sementara</button>
                  <button type="submit" onClick={() => setActionType("submit")} disabled={isPending} className="px-8 py-3 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold transition cursor-pointer shadow-xs flex items-center gap-2">{isPending ? <span>Menyimpan...</span> : <><span>Kirim Pengajuan</span><span>→</span></>}</button>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: KONFIRMASI TERSIMPAN (FLOWCHART US-02) ================= */}
          {currentStep === 4 && state?.success && !state.data?.isDraft && (
            <div className="py-8 text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center text-2xl mx-auto shadow-xs">
                ✓
              </div>
              <div>
                <h2 className="text-2xl font-black text-[#0D2063] tracking-tight">
                  Profil Bisnis & Kebutuhan Dana Tersimpan!
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                  SCOUT kini telah menyesuaikan checklist dokumen dan menyiapkan pencocokan platform penyelenggara SCF yang sesuai dengan skala usaha Anda.
                </p>
              </div>

              {/* Ringkasan Profil Singkat */}
              <div className="max-w-md mx-auto bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Nama Bisnis:</span>
                  <span className="font-semibold text-black">{namaBisnis || "UKM Mitra"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Badan Hukum:</span>
                  <span className="font-semibold text-black">{badanHukum}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sektor Industri:</span>
                  <span className="font-semibold text-black">{sektor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Lokasi Bisnis:</span>
                  <span className="font-semibold text-black">{lokasiBisnis || "Belum diisi"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Pasar:</span>
                  <span className="font-semibold text-black">{targetPasar || "Belum diisi"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Kebutuhan Dana:</span>
                  <span className="font-bold text-[#5170FF]">Rp {kebutuhanDanaDisplay}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dokumen Dipilih:</span>
                  <span className="font-semibold text-black">{Object.values(documentNames).filter(Boolean).length} dari {documentSlots.length}</span>
                </div>
              </div>

              {/* Aksi Sesuai Flowchart: Checklist vs Penyelenggara vs Nanti Saja */}
              <div className="max-w-md mx-auto pt-4 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-semibold transition cursor-pointer shadow-xs"
                >
                  Ke Halaman Dasbor Utama
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                >
                  Ubah Kembali Profil
                </button>
              </div>
            </div>
          )}

        </form>

      </div>
    </div>
  );
}
