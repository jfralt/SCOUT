"use client";

import React, { useState, useSyncExternalStore } from "react";

interface Props {
  initialVerified?: boolean;
}

export default function KtpVerificationCard({ initialVerified = false }: Props) {
  const [nik, setNik] = useState("");
  const [fileName, setFileName] = useState("");
  const storedVerified = useSyncExternalStore(() => () => {}, () => localStorage.getItem("scout_ktp_dummy_verified") === "1" || document.cookie.split("; ").includes("scout_ktp_dummy_verified=1"), () => false);
  const [verifiedNow, setVerifiedNow] = useState(false);
  const verified = initialVerified || storedVerified || verifiedNow;
  const [error, setError] = useState("");
  const submit = () => {
    if (!/^\d{16}$/.test(nik.trim())) { setError("NIK dummy harus 16 digit angka."); return; }
    if (!fileName) { setError("Pilih foto KTP dummy dulu."); return; }
    localStorage.setItem("scout_ktp_dummy_verified", "1");
    document.cookie = "scout_ktp_dummy_verified=1; max-age=604800; path=/; samesite=lax";
    setVerifiedNow(true); setError("");
  };
  return (
    <section className="rounded-3xl border border-blue-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#5170FF]">Verifikasi KTP Dummy</p>
          <h2 className="mt-1 text-lg font-black text-slate-900">{verified ? "KTP dummy terverifikasi" : "Verifikasi identitas untuk demo"}</h2>
          <p className="mt-1 text-xs text-slate-500">Untuk tugas/demo saja. Data tidak dikirim ke layanan verifikasi asli.</p>
        </div>
        <span className={verified ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700" : "rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700"}>{verified ? "Terverifikasi" : "Belum verifikasi"}</span>
      </div>
      {!verified && (
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <input value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))} placeholder="NIK 16 digit" className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#5170FF]" />
          <label className="rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm text-slate-600">
            {fileName || "Pilih foto KTP dummy"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
          </label>
          <button type="button" onClick={submit} className="rounded-xl bg-[#0D2063] px-4 py-2.5 text-sm font-bold text-white">Verifikasi</button>
        </div>
      )}
      {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}
    </section>
  );
}
