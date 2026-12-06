"use client";

import React from "react";
import Link from "next/link";
import { BusinessProfileRecord, DashboardMetric, DocumentWithRequirement, UserProfile } from "../types";

interface Props {
  user: UserProfile;
  tier: string;
  profile: BusinessProfileRecord | null;
  docs: DocumentWithRequirement[];
  metrics: DashboardMetric;
}

export default function PendampinganView({ user, tier, profile, docs, metrics }: Props) {
  const isConsulting = tier === "CONSULTING" || tier === "FULL_SERVICE";
  const reviewGroups = [
    { title: "Legalitas", desc: "Akta, NIB, dan dokumen pendirian ditinjau konsultan.", docs: docs.filter((doc) => doc.kategori === "Legalitas") },
    { title: "Keuangan", desc: "Laporan keuangan dan rekening koran dicek kelayakannya.", docs: docs.filter((doc) => doc.kategori === "Keuangan") },
    { title: "Prospektus & Pitch Deck", desc: "Profil usaha, rencana dana, dan bahan presentasi disiapkan.", docs: docs.filter((doc) => doc.kategori === "Prospektus") },
  ];

  if (!isConsulting) {
    return (
      <div className="min-h-screen bg-[#F0F4FA] px-4 py-10 text-slate-800">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Pendampingan</p>
          <h1 className="mt-2 text-2xl font-black text-[#0D2063]">Fitur ini khusus Paket Konsultan</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">Akun {user.nama} saat ini belum memakai Paket Konsultan, jadi ruang pendampingan 1-on-1 masih terkunci. Setelah pembayaran Konsultan berhasil, menu Pendampingan terbuka untuk review legalitas, keuangan, prospektus, dan pitch deck.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/paket#pendampingan" className="rounded-xl bg-[#0D2063] px-5 py-3 text-center text-sm font-bold text-white">Lihat Paket Konsultan</Link>
            <Link href="/dashboard" className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-bold text-slate-700">Kembali ke Dasbor</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F4FA] px-4 py-10 text-slate-800">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Ruang Pendampingan</p>
          <h1 className="mt-2 text-2xl font-black text-[#0D2063]">Pendampingan 1-on-1 aktif</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">Halo {user.nama}, paket Konsultan untuk {profile?.nama_bisnis || "usaha Anda"} sudah aktif. Konsultan SCOUT meninjau dokumen sebelum diajukan ke penyelenggara SCF. Skor kesiapan saat ini {metrics.overallScore}/100.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {reviewGroups.map((group) => {
              const uploaded = group.docs.filter((doc) => doc.uploaded).length;
              const valid = group.docs.filter((doc) => doc.statusKurasi === "Lengkap & Valid").length;
              return (
                <div key={group.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <h2 className="text-sm font-black text-slate-900">{group.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">{group.desc}</p>
                  <p className="mt-3 text-xs font-bold text-[#0D2063]">{valid} valid · {uploaded} terunggah dari {group.docs.length || 0} dokumen</p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href="/checklist" className="rounded-xl bg-[#0D2063] px-5 py-3 text-center text-sm font-bold text-white">Review Checklist Dokumen</Link>
            <Link href="/assessment" className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-bold text-slate-700">Lihat Penilaian AI</Link>
            <Link href="/dashboard" className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-bold text-slate-700">Kembali ke Dasbor</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
