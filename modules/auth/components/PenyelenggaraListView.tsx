"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PlatformRecord } from "../types";

interface Props {
  platforms: PlatformRecord[];
  isPremium?: boolean;
}

function rupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default function PenyelenggaraListView({ platforms, isPremium = false }: Props) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"semua" | "syariah" | "konvensional">("semua");

  const filtered = platforms.filter((p) => {
    const isSyariah =
      p.jenis_efek_didukung.toUpperCase().includes("SUKUK") &&
      ["SHAFIQ", "LBS URUN DANA", "VESTORA", "URUN-RI"].some((s) =>
        p.nama.toUpperCase().includes(s)
      );

    if (filterType === "syariah" && !isSyariah) return false;
    if (filterType === "konvensional" && isSyariah) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.nama.toLowerCase().includes(q) ||
        p.fokus_sektor.toLowerCase().includes(q) ||
        p.jenis_efek_didukung.toLowerCase().includes(q) ||
        (p.deskripsi || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <main className="min-h-screen bg-[#F0F4FA] px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5170FF] shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Terdaftar OJK & Anggota Resmi ALUDI ({platforms.length} Penyelenggara)
            </div>
            <h1 className="mt-2.5 text-3xl font-black text-slate-900">
              Seluruh Penyelenggara SCF di Indonesia
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              {isPremium ? "Daftar lengkap penyelenggara Layanan Urun Dana (Securities Crowdfunding) berizin OJK di Indonesia. Klik detail untuk melihat fokus sektor, rentang dana, jenis efek, dan persyaratan umum." : "Daftar penyelenggara SCF berizin OJK di Indonesia. Paket FREE hanya melihat daftar dasar; detail persyaratan, tahapan, rentang dana, dan jenis efek terbuka di paket PREMIUM atau lebih tinggi."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/matchmaking"
              className="rounded-xl bg-[#5170FF] hover:bg-[#3d57e8] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition"
            >
              Cek Kecocokan Profil →
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#0D2063] hover:bg-[#081545] px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
            >
              Kembali ke Dashboard
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama platform, sektor (F&B, Teknologi), atau efek..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#5170FF]"
            />
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { id: "semua", label: `Semua (${platforms.length})` },
                { id: "konvensional", label: "Konvensional" },
                { id: "syariah", label: "Syariah" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  filterType === tab.id
                    ? "bg-[#5170FF] text-white shadow-2xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid Platforms */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((platform) => {
            const isSyariah = ["SHAFIQ", "LBS URUN DANA", "VESTORA", "URUN-RI"].some((s) =>
              platform.nama.toUpperCase().includes(s)
            );
            return (
              <article
                key={platform.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-black text-slate-900">{platform.nama}</h2>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase shrink-0 ${
                        isSyariah
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-blue-50 text-[#5170FF] border border-blue-100"
                      }`}
                    >
                      {isSyariah ? "SCF Syariah" : "Berizin OJK"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                    {platform.deskripsi}
                  </p>
                  <dl className="mt-4 space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
                    <div>
                      <dt className="font-bold text-slate-800">Fokus sektor</dt>
                      <dd>{platform.fokus_sektor}</dd>
                    </div>
                    {isPremium ? (
                      <>
                        <div>
                          <dt className="font-bold text-slate-800">Jenis efek</dt>
                          <dd className="font-semibold text-[#5170FF]">{platform.jenis_efek_didukung}</dd>
                        </div>
                        <div>
                          <dt className="font-bold text-slate-800">Rentang dana</dt>
                          <dd>{rupiah(platform.dana_minimum)} - {rupiah(platform.dana_maksimum)}</dd>
                        </div>
                        <div>
                          <dt className="font-bold text-slate-800">Badan hukum</dt>
                          <dd>{platform.badan_hukum_diterima}</dd>
                        </div>
                      </>
                    ) : (
                      <div className="rounded-xl bg-slate-50 px-3 py-2 text-slate-500">Detail jenis efek, rentang dana, badan hukum, persyaratan, dan tahapan terkunci (tersedia di paket PREMIUM atau lebih tinggi).</div>
                    )}
                  </dl>
                </div>

                <Link
                  href={`/platforms/${platform.id}`}
                  className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#5170FF] hover:bg-[#3d57e8] px-4 py-2.5 text-xs font-extrabold text-white transition"
                >
                  {isPremium ? "Lihat Detail & Persyaratan →" : "Detail Terkunci (PREMIUM) →"}
                </Link>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Tidak ditemukan penyelenggara yang sesuai dengan pencarian Anda.
          </div>
        )}
      </div>
    </main>
  );
}
