"use client";

import React, { useState } from "react";
import Link from "next/link";

interface SectorBenchmark {
  id: string;
  name: string;
  dbSectorKey: string;
  minPlafon: string;
  maxPlafon: string;
  dominantInstrument: "Saham" | "Saham & Sukuk" | "Saham & Obligasi";
  description: string;
  useCases: string[];
  platforms: string[];
  /** Jumlah penyelenggara OJK di sektor ini yang mendukung masing-masing efek (dari 18 penyelenggara di SCOUT) */
  supportCounts: {
    saham: number;
    sukuk: number;
    obligasi: number;
  };
  cvSupportedCount: number;
}

const TOTAL_OJK_PLATFORMS = 18;

const SECTORS: SectorBenchmark[] = [
  {
    id: "fnb",
    name: "Kuliner & F&B",
    dbSectorKey: "F&B",
    minPlafon: "Rp300 juta",
    maxPlafon: "Rp10 miliar",
    dominantInstrument: "Saham & Sukuk",
    description:
      "Ekspansi gerai cabang, central kitchen, serta waralaba kuliner dengan arus kas harian yang mudah dipahami pemodal ritel.",
    useCases: ["Pembukaan outlet baru", "Pembangunan central kitchen", "Modal kerja bahan baku"],
    platforms: [
      "Bizhare",
      "Santara",
      "SHAFIQ",
      "ICX (ex LandX)",
      "Crowddana",
      "Danasaham",
      "Udana",
      "LBS Urun Dana",
      "Visiku",
      "Vestora",
      "URUN-RI",
      "Danamart",
    ],
    supportCounts: { saham: 12, sukuk: 5, obligasi: 6 },
    cvSupportedCount: 4,
  },
  {
    id: "retail",
    name: "Retail & Consumer Goods",
    dbSectorKey: "Ritel",
    minPlafon: "Rp300 juta",
    maxPlafon: "Rp10 miliar",
    dominantInstrument: "Saham & Obligasi",
    description:
      "Skalasi stok produk konsumen, pembukaan jaringan toko, dan penguatan rantai distribusi ritel modern.",
    useCases: ["Pengadaan inventaris toko", "Ekspansi titik distribusi", "Renovasi gerai ritel"],
    platforms: [
      "Bizhare",
      "Santara",
      "Crowddana",
      "Danasaham",
      "Ekuid",
      "Udana",
      "LBS Urun Dana",
      "Visiku",
      "Vestora",
      "Danamart",
      "Prodana",
    ],
    supportCounts: { saham: 11, sukuk: 4, obligasi: 7 },
    cvSupportedCount: 4,
  },
  {
    id: "creative",
    name: "Manufaktur & Kreatif",
    dbSectorKey: "Manufaktur",
    minPlafon: "Rp300 juta",
    maxPlafon: "Rp10 miliar",
    dominantInstrument: "Saham & Obligasi",
    description:
      "Penambahan lini mesin produksi, peningkatan kapasitas pabrik, dan pemenuhan kontrak manufaktur berulang.",
    useCases: ["Pembelian mesin produksi", "Pemenuhan PO kontrak B2B", "Sertifikasi & gudang"],
    platforms: [
      "Santara",
      "ICX (ex LandX)",
      "Danasaham",
      "FundEx",
      "Ekuid",
      "FuLusme",
      "Visiku",
      "Angel Investor Indonesia (Aindo)",
      "URUN-RI",
      "Danamart",
      "SFUND",
      "Prodana",
    ],
    supportCounts: { saham: 12, sukuk: 4, obligasi: 8 },
    cvSupportedCount: 6,
  },
  {
    id: "tech",
    name: "Teknologi & Digital",
    dbSectorKey: "Teknologi",
    minPlafon: "Rp300 juta",
    maxPlafon: "Rp10 miliar",
    dominantInstrument: "Saham & Obligasi",
    description:
      "Perusahaan rintisan digital, SaaS B2B, dan solusi rantai pasok berbadan hukum PT yang membutuhkan modal ekspansi.",
    useCases: ["Pengembangan produk & infrastruktur", "Ekspansi klien B2B", "Penguatan modal kerja"],
    platforms: [
      "SHAFIQ",
      "ICX (ex LandX)",
      "FundEx",
      "Udana",
      "Visiku",
      "Angel Investor Indonesia (Aindo)",
      "SFUND",
    ],
    supportCounts: { saham: 7, sukuk: 2, obligasi: 5 },
    cvSupportedCount: 3,
  },
  {
    id: "agri",
    name: "Agribisnis & Pertanian",
    dbSectorKey: "Agrikultur",
    minPlafon: "Rp300 juta",
    maxPlafon: "Rp10 miliar",
    dominantInstrument: "Saham & Sukuk",
    description:
      "Hilirisasi komoditas pangan, fasilitas cold-storage, peternakan produktif, dan pembiayaan proyek berbasis kontrak offtaker.",
    useCases: ["Pengadaan cold-storage", "Budidaya & panen berbasis kontrak", "Pengolahan hasil tani"],
    platforms: ["Santara", "Danasaham", "LBS Urun Dana", "Vestora", "URUN-RI", "Danamart"],
    supportCounts: { saham: 6, sukuk: 3, obligasi: 1 },
    cvSupportedCount: 3,
  },
  {
    id: "health",
    name: "Kesehatan & Farmasi",
    dbSectorKey: "Kesehatan",
    minPlafon: "Rp300 juta",
    maxPlafon: "Rp10 miliar",
    dominantInstrument: "Saham & Sukuk",
    description:
      "Klinik pratama, apotek berjaringan, alat kesehatan, dan industri farmasi/herbal dengan rekam jejak operasional stabil.",
    useCases: ["Pembukaan cabang klinik/apotek", "Pengadaan alat kesehatan", "Produksi farmasi BPOM"],
    platforms: ["SHAFIQ", "FundEx", "Ekuid", "FuLusme", "Angel Investor Indonesia (Aindo)", "SFUND"],
    supportCounts: { saham: 6, sukuk: 4, obligasi: 4 },
    cvSupportedCount: 5,
  },
];

const NATIONAL_INSTRUMENT_STATS = [
  {
    name: "Saham (Ekuitas)",
    barPct: 52,
    rangeLabel: "≥ 50%",
    colorClass: "bg-[#5170FF]",
    dotClass: "bg-[#5170FF]",
    note: "Dominan untuk ekspansi bisnis & pembagian dividen",
  },
  {
    name: "Sukuk (Syariah)",
    barPct: 43,
    rangeLabel: "40%–45%",
    colorClass: "bg-emerald-500",
    dotClass: "bg-emerald-500",
    note: "Akad Mudharabah, Musyarakah, & Ijarah berbasis proyek",
  },
  {
    name: "Obligasi (Utang)",
    barPct: 5,
    rangeLabel: "< 5%",
    colorClass: "bg-slate-700",
    dotClass: "bg-slate-700",
    note: "Surat utang jangka pendek–menengah non-syariah",
  },
];

export default function CrowdfundingCategories() {
  const [selectedCategory, setSelectedCategory] = useState<string>("fnb");

  const currentCat = SECTORS.find((c) => c.id === selectedCategory) || SECTORS[0];
  const platformCount = currentCat.platforms.length;
  const platformCoveragePct = Math.round((platformCount / TOTAL_OJK_PLATFORMS) * 100);

  const totalInstrumentSlots =
    currentCat.supportCounts.saham +
    currentCat.supportCounts.sukuk +
    currentCat.supportCounts.obligasi;

  const sectorInstrumentMix = [
    {
      label: "Saham",
      supportedCount: currentCat.supportCounts.saham,
      supportPct: Math.round((currentCat.supportCounts.saham / platformCount) * 100),
      sharePct: Math.round((currentCat.supportCounts.saham / totalInstrumentSlots) * 100),
      barClass: "bg-[#5170FF]",
      badgeClass: "bg-blue-50 text-[#5170FF] border-blue-200",
    },
    {
      label: "Sukuk",
      supportedCount: currentCat.supportCounts.sukuk,
      supportPct: Math.round((currentCat.supportCounts.sukuk / platformCount) * 100),
      sharePct: Math.round((currentCat.supportCounts.sukuk / totalInstrumentSlots) * 100),
      barClass: "bg-emerald-500",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      label: "Obligasi",
      supportedCount: currentCat.supportCounts.obligasi,
      supportPct: Math.round((currentCat.supportCounts.obligasi / platformCount) * 100),
      sharePct: Math.round((currentCat.supportCounts.obligasi / totalInstrumentSlots) * 100),
      barClass: "bg-slate-700",
      badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 backdrop-blur-xs px-4 py-1.5 text-xs font-bold text-[#5170FF] mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Statistik Industri & Sektor SCF Indonesia
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
            Peta Sektor & Instrumen <span className="text-[#5170FF]">Pendanaan SCF</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Data agregat OJK & ALUDI dipadukan dengan dukungan aktual 18 penyelenggara SCF berizin OJK pada basis data SCOUT.
          </p>
        </div>

        {/* National Macro Bar (Factual OJK & ALUDI 2026) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-10">
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Akumulasi Dana OJK</p>
            <p className="text-lg sm:text-2xl font-black text-slate-900 mt-1">&gt; Rp2,06 T</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Statistik SCF OJK (2026)</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Penerbit Terdaftar</p>
            <p className="text-lg sm:text-2xl font-black text-[#5170FF] mt-1">633 Penerbit</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Catatan ALUDI (2026)</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Rata-rata Emisi Nasional</p>
            <p className="text-lg sm:text-2xl font-black text-slate-900 mt-1">Rp1–1,5 M</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Maks. Rp10 M (POJK 57/2020)</p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Penyelenggara Resmi</p>
            <p className="text-lg sm:text-2xl font-black text-emerald-600 mt-1">18 Platform</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Berizin resmi OJK</p>
          </div>
        </div>

        {/* Categories Pill Selector */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-10">
          {SECTORS.map((cat) => {
            const isActive = cat.id === selectedCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#5170FF] text-white shadow-lg shadow-blue-500/25"
                    : "bg-white/90 hover:bg-white text-slate-700 border border-slate-200/80 hover:border-blue-300 shadow-2xs"
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {cat.platforms.length}/{TOTAL_OJK_PLATFORMS}
                </span>
              </button>
            );
          })}
        </div>

        {/* Highlight Showcase Card with Detailed Charts */}
        <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 sm:p-10 shadow-xl shadow-slate-200/50 space-y-8">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5170FF] bg-blue-50 border border-blue-100 px-3 py-1 rounded-full mb-2">
                Sektor SCF Terpetakan · {platformCount} dari 18 Penyelenggara OJK ({platformCoveragePct}%)
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">{currentCat.name}</h3>
              <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
                {currentCat.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {currentCat.useCases.map((item) => (
                <span
                  key={item}
                  className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/70"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Key Metric Summary Row */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 block mb-1">Rentang Plafon Sektor</span>
              <span className="text-sm sm:text-base font-black text-slate-900">
                {currentCat.minPlafon} – {currentCat.maxPlafon}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 block mb-1">Rata-rata Emisi SCF (OJK)</span>
              <span className="text-sm sm:text-base font-black text-[#5170FF]">Rp1 – Rp1,5 Miliar</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 block mb-1">Penyelenggara Sektor Ini</span>
              <span className="text-sm sm:text-base font-black text-emerald-600">
                {platformCount} dari 18 Platform
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[11px] font-semibold text-slate-500 block mb-1">Badan Hukum Diterima</span>
              <span className="text-sm sm:text-base font-black text-slate-900">
                {platformCount} PT · {currentCat.cvSupportedCount} CV
              </span>
            </div>
          </div>

          {/* 2 Detailed Data Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Dukungan Instrumen di Penyelenggara Sektor Terpilih */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    Ketersediaan Instrumen Efek ({currentCat.name})
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Dihitung dari {platformCount} penyelenggara OJK yang melayani sektor ini di SCOUT
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 shrink-0">
                  {currentCat.dominantInstrument}
                </span>
              </div>

              {/* Stacked Composition Bar (Proporsi Opsi Efek Terbuka di Sektor Ini) */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                  <span>Proporsi Opsi Instrumen yang Tersedia</span>
                  <span>
                    {sectorInstrumentMix.map((m) => `${m.label} ${m.sharePct}%`).join(" · ")}
                  </span>
                </div>
                <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-200">
                  {sectorInstrumentMix.map((item) => (
                    <div
                      key={item.label}
                      style={{ width: `${item.sharePct}%` }}
                      className={`${item.barClass} h-full transition-all duration-300`}
                      title={`${item.label}: ${item.sharePct}% proporsi opsi efek (${item.supportedCount}/${platformCount} platform)`}
                    />
                  ))}
                </div>
              </div>

              {/* Individual Instrument Support Bars */}
              <div className="space-y-3 pt-1">
                {sectorInstrumentMix.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{item.label}</span>
                      <span className="font-semibold text-slate-600">
                        {item.supportedCount}/{platformCount} platform ({item.supportPct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div
                        style={{ width: `${item.supportPct}%` }}
                        className={`${item.barClass} h-full rounded-full transition-all duration-300`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 2: Komposisi Instrumen Efek SCF Nasional (OJK & ALUDI) */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    Komposisi Efek SCF Nasional (OJK &amp; ALUDI)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pangsa kumulatif penerbitan efek seluruh sektor di Indonesia
                  </p>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-[#5170FF] shrink-0">
                  Data OJK / ALUDI
                </span>
              </div>

              {/* National Stacked Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                  <span>Distribusi Efek Nasional</span>
                  <span>Saham ≥ 50% · Sukuk 40%–45% · Obligasi &lt; 5%</span>
                </div>
                <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-200">
                  {NATIONAL_INSTRUMENT_STATS.map((item) => (
                    <div
                      key={item.name}
                      style={{ width: `${item.barPct}%` }}
                      className={`${item.colorClass} h-full`}
                      title={`${item.name}: ${item.rangeLabel}`}
                    />
                  ))}
                </div>
              </div>

              {/* National Breakdown Bars */}
              <div className="space-y-3 pt-1">
                {NATIONAL_INSTRUMENT_STATS.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
                        <span className="font-bold text-slate-800">{item.name}</span>
                      </div>
                      <span className="font-black text-slate-900">{item.rangeLabel}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div style={{ width: `${item.barPct}%` }} className={`${item.colorClass} h-full rounded-full`} />
                    </div>
                    <p className="text-[11px] text-slate-500">{item.note}</p>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
                Catatan: OJK &amp; ALUDI melaporkan porsi efek secara agregat nasional (rata-rata emisi Rp1–1,5 miliar/penerbitan) dan tidak mempublikasikan persentase efek per sub-sektor secara terpisah.
              </p>
            </div>
          </div>

          {/* Active OJK Operators List for Selected Sector */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {platformCount} Penyelenggara Berizin OJK di Sektor {currentCat.name}:
              </span>
              <span className="text-xs text-slate-500">
                Satu platform dapat mendukung lebih dari satu jenis efek.
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentCat.platforms.map((platformName) => (
                <span
                  key={platformName}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-800 shadow-2xs"
                >
                  {platformName}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              href="/assessment"
              className="inline-flex items-center gap-2 rounded-xl bg-[#5170FF] px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-blue-500/20 hover:bg-[#3D5AE8] transition"
            >
              Uji Kelayakan Sektor Ini
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/penyelenggara"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-200 transition"
            >
              Lihat Daftar 18 Penyelenggara OJK
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
