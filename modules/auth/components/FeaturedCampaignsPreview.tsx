"use client";

import React, { useState } from "react";
import Link from "next/link";
import Visual3DComposition from "./Visual3DComposition";

interface CampaignItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  instrument: "Saham PT" | "Sukuk Mudharabah" | "Sukuk Ijarah";
  targetFund: string;
  collectedFund: string;
  progressPercent: number;
  remainingDays: number;
  readinessScore: number;
  platformMitra: string;
  city: string;
}

const CAMPAIGNS: CampaignItem[] = [
  {
    id: "1",
    name: "Ekspansi 12 Gerai Restoran Ayam Rempah Nusantara",
    brand: "PT Selera Kuliner Berkah",
    category: "Kuliner & F&B",
    instrument: "Sukuk Mudharabah",
    targetFund: "Rp 3.500.000.000",
    collectedFund: "Rp 3.150.000.000",
    progressPercent: 90,
    remainingDays: 14,
    readinessScore: 92,
    platformMitra: "Shafiq",
    city: "Bandung, Jawa Barat",
  },
  {
    id: "2",
    name: "Otomasi Pabrik Kemasan Biodegradable Singkong",
    brand: "PT Bio Eco Kreasi",
    category: "Manufaktur & Hijau",
    instrument: "Saham PT",
    targetFund: "Rp 5.000.000.000",
    collectedFund: "Rp 4.400.000.000",
    progressPercent: 88,
    remainingDays: 21,
    readinessScore: 96,
    platformMitra: "Bizhare",
    city: "Surabaya, Jawa Timur",
  },
  {
    id: "3",
    name: "Modernisasi Gudang Cold-Storage & Distribusi Nelayan",
    brand: "PT Bahari Samudera Sejahtera",
    category: "Agribisnis & Maritim",
    instrument: "Sukuk Ijarah",
    targetFund: "Rp 2.800.000.000",
    collectedFund: "Rp 2.240.000.000",
    progressPercent: 80,
    remainingDays: 30,
    readinessScore: 89,
    platformMitra: "Santara",
    city: "Makassar, Sulawesi Selatan",
  },
];

export default function FeaturedCampaignsPreview() {
  const [filter, setFilter] = useState<string>("all");

  const filteredCampaigns =
    filter === "all"
      ? CAMPAIGNS
      : filter === "saham"
      ? CAMPAIGNS.filter((c) => c.instrument.includes("Saham"))
      : CAMPAIGNS.filter((c) => c.instrument.includes("Sukuk"));

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-gradient-to-b from-transparent via-blue-50/40 to-transparent">
      <div className="mx-auto max-w-7xl">
        
        {/* Header & Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-xs font-semibold text-emerald-700 mb-3 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Etalase Pipeline Penerbitan Terstandarisasi
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
              Contoh Proyek UKM yang <span className="text-[#5170FF]">Siap Ditinjau Platform</span>
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Lihat bagaimana kelengkapan dokumen dan SCF Readiness Score SCOUT membantu UKM tampil kredibel di hadapan platform SCF.
            </p>
          </div>

          {/* Filter Instrument Tabs (Akcel style) */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs self-start md:self-auto">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === "all" ? "bg-[#5170FF] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semua Proyek
            </button>
            <button
              onClick={() => setFilter("saham")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === "saham" ? "bg-[#5170FF] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Saham PT
            </button>
            <button
              onClick={() => setFilter("sukuk")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === "sukuk" ? "bg-[#5170FF] text-white shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sukuk Syariah
            </button>
          </div>
        </div>

        {/* 3 Campaigns Cards Grid (Givingly & Akcel Style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCampaigns.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:border-blue-300 transition-all duration-300 flex flex-col group"
            >
              {/* Card Top Pill Badges */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                  {item.category}
                </span>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-blue-50 text-[#5170FF] border border-blue-100">
                  {item.instrument}
                </span>
              </div>

              {/* Title & Brand */}
              <h3 className="text-lg font-black text-slate-900 group-hover:text-[#5170FF] transition leading-snug line-clamp-2 mb-2">
                {item.name}
              </h3>
              <p className="text-xs text-slate-500 font-medium mb-5 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {item.brand} • {item.city}
              </p>

              {/* Progress & Target Section (Givingly / Akcel Style) */}
              <div className="mt-auto space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block">Terkumpul</span>
                    <span className="text-base font-black text-slate-900">{item.collectedFund}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-slate-400 block">Target Plafon</span>
                    <span className="text-xs font-bold text-slate-600">{item.targetFund}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-[#5170FF] rounded-full transition-all duration-700"
                    style={{ width: `${item.progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="text-emerald-600 font-black">{item.progressPercent}% Terpenuhi</span>
                  <span>{item.remainingDays} hari kurasi</span>
                </div>
              </div>

              {/* Bottom Evaluation Score Pill & Platform */}
              <div className="mt-5 p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#5170FF] font-black text-xs flex items-center justify-center border border-blue-200">
                    {item.readinessScore}
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Readiness Score</span>
                    <span className="text-xs font-bold text-slate-800">Sangat Siap</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block font-medium">Mitra Platform</span>
                  <span className="text-xs font-black text-[#5170FF]">{item.platformMitra}</span>
                </div>
              </div>

              {/* CTA Action */}
              <Link
                href="/assessment"
                className="mt-4 w-full text-center py-2.5 rounded-xl bg-slate-900 hover:bg-[#5170FF] text-white text-xs font-bold transition shadow-sm"
              >
                Uji Kelayakan Usaha Serupa
              </Link>
            </div>
          ))}
        </div>

        {/* Bottom Banner with 3D Map Network Preview (Akcel Style) */}
        <div className="mt-16 rounded-3xl border border-slate-800 bg-slate-900 text-white p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30">
                Ekosistem Terhubung Seluruh Indonesia
              </span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
                Hubungkan Bisnis Anda dengan Jaringan Penyelenggara SCF Resmi
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Ribuan pelaku UKM dari Sabang sampai Merauke telah terbantu menyusun berkas legalitas, laporan keuangan standar SAK EMKM, dan menemukan penyelenggara yang tepat.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  href="/register"
                  className="px-6 py-3 rounded-xl bg-[#5170FF] hover:bg-[#3D5AE8] text-white text-xs sm:text-sm font-bold shadow-lg shadow-blue-500/30 transition"
                >
                  Daftarkan Usaha Anda Gratis
                </Link>
                <Link
                  href="/matchmaking"
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold transition"
                >
                  Jelajahi Platform Mitra
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <Visual3DComposition variant="network" className="w-full" />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
