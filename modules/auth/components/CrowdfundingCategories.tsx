"use client";

import React, { useState } from "react";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
  icon: string;
  projectsCount: number;
  averagePlafon: string;
  popularInstrument: "Saham" | "Sukuk" | "Keduanya";
  description: string;
  growth: string;
  color: string;
}

const CATEGORIES: Category[] = [
  {
    id: "fnb",
    name: "Kuliner & F&B",
    icon: "🍽️",
    projectsCount: 42,
    averagePlafon: "Rp 1,5 Miliar",
    popularInstrument: "Sukuk",
    description: "Ekspansi gerai cabang, kitchen central, dan kemitraan waralaba terstandarisasi.",
    growth: "+28% YoY",
    color: "from-amber-500 to-orange-500",
  },
  {
    id: "tech",
    name: "Teknologi & Digital",
    icon: "💻",
    projectsCount: 29,
    averagePlafon: "Rp 4,0 Miliar",
    popularInstrument: "Saham",
    description: "SaaS B2B, logistik supply-chain, dan platform digital berbadan hukum PT.",
    growth: "+45% YoY",
    color: "from-blue-600 to-indigo-600",
  },
  {
    id: "retail",
    name: "Retail & Consumer Goods",
    icon: "🛍️",
    projectsCount: 35,
    averagePlafon: "Rp 2,2 Miliar",
    popularInstrument: "Saham",
    description: "Skalasi inventaris, pembukaan distribution outlet, dan penetrasi modern trade.",
    growth: "+19% YoY",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "agri",
    name: "Agribisnis & Pertanian",
    icon: "🌾",
    projectsCount: 18,
    averagePlafon: "Rp 2,8 Miliar",
    popularInstrument: "Sukuk",
    description: "Hilirisasi hasil perkebunan, fasilitas cold-storage, dan kontrak offtaker ekspor.",
    growth: "+32% YoY",
    color: "from-green-600 to-emerald-700",
  },
  {
    id: "health",
    name: "Kesehatan & Farmasi",
    icon: "💊",
    projectsCount: 14,
    averagePlafon: "Rp 3,5 Miliar",
    popularInstrument: "Keduanya",
    description: "Klinik pratama, apotek jejaring, dan manufaktur herbal tersertifikasi BPOM.",
    growth: "+22% YoY",
    color: "from-rose-500 to-pink-600",
  },
  {
    id: "creative",
    name: "Manufaktur & Kreatif",
    icon: "🎨",
    projectsCount: 21,
    averagePlafon: "Rp 1,8 Miliar",
    popularInstrument: "Saham",
    description: "Pabrik garmen, kerajinan ekspor, dan studio produksi berskala industri.",
    growth: "+15% YoY",
    color: "from-purple-500 to-violet-600",
  },
];

export default function CrowdfundingCategories() {
  const [selectedCategory, setSelectedCategory] = useState<string>("fnb");

  const currentCat = CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="mx-auto max-w-7xl">
        {/* Section Header (Inspirasi Akcel & Givingly) */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 backdrop-blur-xs px-4 py-1.5 text-xs font-semibold text-[#5170FF] mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Sektor Unggulan Securities Crowdfunding
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900">
            Kategori Industri UKM <span className="text-[#5170FF]">Paling Diminati Investor</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Penyelenggara SCF terdaftar OJK membuka peluang pendanaan untuk berbagai industri riil dengan plafon emisi hingga Rp 10 Miliar.
          </p>
        </div>

        {/* Categories Pill Selector (Givingly Style) */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          {CATEGORIES.map((cat) => {
            const isActive = cat.id === selectedCategory;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-[#5170FF] text-white shadow-lg shadow-blue-500/25 scale-105"
                    : "bg-white/80 hover:bg-white text-slate-700 border border-slate-200/80 hover:border-blue-300 shadow-xs"
                }`}
              >
                <span className="text-base">{cat.icon}</span>
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {cat.projectsCount}
                </span>
              </button>
            );
          })}
        </div>

        {/* Highlight Showcase Card for Selected Category (Die-Cut Style) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md p-6 sm:p-10 shadow-xl shadow-slate-200/50">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Detail */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{currentCat.icon}</span>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">{currentCat.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">Klasifikasi Standar Industri SCF Indonesia</p>
                </div>
                <span className="ml-auto text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                  {currentCat.growth}
                </span>
              </div>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                {currentCat.description}
              </p>

              {/* 3 Metric Pills (Givingly/Akcel Raised vs Target Style) */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">Rata-rata Emisi</span>
                  <span className="text-sm sm:text-lg font-black text-slate-900">{currentCat.averagePlafon}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">Efek Favorit</span>
                  <span className="text-sm sm:text-lg font-black text-[#5170FF]">{currentCat.popularInstrument}</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1">Pipeline Sukses</span>
                  <span className="text-sm sm:text-lg font-black text-emerald-600">{currentCat.projectsCount} Penerbit</span>
                </div>
              </div>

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
                  href="/matchmaking"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-200 transition"
                >
                  Lihat Platform Spesialis
                </Link>
              </div>
            </div>

            {/* Right Visual 3D Die-Cut Badge Preview */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm rounded-3xl p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-2xl overflow-hidden">
                {/* Ambient glow in card */}
                <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#5170FF]/30 blur-2xl" />

                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Simulasi Portofolio</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    OJK Compliant
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-slate-400">Total Proyeksi Pendanaan</span>
                    <p className="text-2xl sm:text-3xl font-black text-white mt-1">Rp 10.000.000.000</p>
                  </div>

                  {/* Progress Bar (Givingly Style) */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">Target Tercapai</span>
                      <span className="font-bold text-emerald-400">85% Terpenuhi</span>
                    </div>
                    <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-emerald-400 to-[#5170FF] rounded-full w-[85%]" />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 block">Status Kurasi SCOUT</span>
                      <span className="text-xs font-bold text-white">Dokumen Lengkap 6/6</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                      ✓
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
