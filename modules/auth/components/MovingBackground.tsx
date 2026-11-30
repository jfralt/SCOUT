"use client";

import React, { useEffect, useState } from "react";

/**
 * MovingBackground Resmi Tema Biru SCOUT
 * - Warna Utama: Biru SCOUT (#5170FF / #3D5AE8 / #2B45C4)
 * - Kontras & Aksen: Pure White (#FFFFFF) & Obsidian Dark (#0B0F19 / #000000)
 * - Menghadirkan atmosfer visual khas fintech premium dengan gradasi biru yang kaya,
 *   dinamis, dan elegan tanpa membuat teks sulit terbaca.
 */
export default function MovingBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 35;
      const y = (e.clientY / window.innerHeight - 0.5) * 35;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-[#3556EB]">
      {/* 1. Base Rich SCOUT Blue Gradient (#5170FF) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#5170FF] via-[#3E5DEB] to-[#2B45C4]" />

      {/* 2. Ambient Soft Glow Orbs untuk Kedalaman & Dimensi 3D */}
      {/* Orb Atas Kiri: Light Radiant Blue */}
      <div
        className="absolute -top-32 -left-32 w-[650px] sm:w-[850px] h-[650px] sm:h-[850px] rounded-full animate-blob-1 mix-blend-screen opacity-40 filter blur-[90px] sm:blur-[140px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(circle, #7D9BFF 0%, #5170FF 50%, transparent 80%)",
          transform: `translate(${mousePos.x * 0.8}px, ${mousePos.y * 0.8}px)`,
        }}
      />

      {/* Orb Tengah Kanan: Cyan Sky Accent */}
      <div
        className="absolute top-1/3 -right-32 w-[550px] sm:w-[700px] h-[550px] sm:h-[700px] rounded-full animate-blob-2 mix-blend-screen opacity-35 filter blur-[100px] sm:blur-[150px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #60A5FA 0%, #38BDF8 40%, transparent 80%)",
          transform: `translate(${mousePos.x * -0.6}px, ${mousePos.y * -0.6}px)`,
        }}
      />

      {/* Orb Bawah: Deep Obsidian Navy Glow */}
      <div
        className="absolute -bottom-40 left-1/4 w-[650px] sm:w-[850px] h-[650px] sm:h-[850px] rounded-full animate-blob-3 mix-blend-multiply opacity-50 filter blur-[110px] sm:blur-[160px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #0F172A 0%, #1E293B 55%, transparent 85%)",
          transform: `translate(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px)`,
        }}
      />

      {/* 3. Crisp White Dot Blueprint Matrix Grid */}
      <div
        className="absolute inset-0 animate-grid-drift opacity-[0.09]"
        style={{
          backgroundImage: "radial-gradient(#FFFFFF 1.5px, transparent 1.5px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* 4. Floating 3D Geometric Elements (Contrast White & Obsidian) */}
      {/* Kapsul Kaca Putih Frost (Kiri Atas) */}
      <div
        className="absolute top-28 left-8 w-20 h-44 rounded-full bg-gradient-to-b from-white/25 via-white/10 to-transparent border border-white/35 animate-float-slow opacity-75 backdrop-blur-xs shadow-xl shadow-blue-900/30 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * 0.35}px, ${mousePos.y * 0.35}px) rotate(-16deg)`,
        }}
      >
        <div className="absolute top-3 left-3 w-3 h-14 rounded-full bg-white/60 blur-[1px]" />
      </div>

      {/* Kapsul Obsidian Hitam Solid (Kanan Bawah) */}
      <div
        className="absolute top-2/3 right-12 w-20 h-44 rounded-full bg-gradient-to-b from-[#0B0F19] to-[#1E293B] border border-blue-400/30 animate-float-reverse opacity-70 backdrop-blur-xs shadow-2xl shadow-black/40 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * -0.3}px, ${mousePos.y * -0.3}px) rotate(14deg)`,
        }}
      >
        <div className="absolute top-3 left-3 w-3 h-14 rounded-full bg-white/20 blur-[1px]" />
      </div>

      {/* White Badge Disc Terverifikasi (Tengah Kiri) */}
      <div
        className="absolute top-1/2 left-14 w-16 h-16 rounded-2xl bg-white/90 border border-white shadow-xl shadow-blue-900/40 animate-float-slow hidden xl:flex items-center justify-center"
        style={{
          transform: `translate(${mousePos.x * 0.25}px, ${mousePos.y * 0.25}px)`,
        }}
      >
        <div className="w-8 h-8 rounded-xl bg-[#5170FF] flex items-center justify-center text-white font-black text-sm">
          ✓
        </div>
      </div>

      {/* Floating Micro-accents (+) Warna Putih Halus */}
      <div
        className="absolute top-1/5 right-1/3 text-white/40 font-black text-2xl select-none animate-float-slow hidden md:block"
        style={{ transform: `translate(${mousePos.x * 0.2}px, ${mousePos.y * 0.2}px)` }}
      >
        +
      </div>
      <div
        className="absolute top-3/4 left-1/4 text-white/30 font-black text-xl select-none animate-float-reverse hidden md:block"
        style={{ transform: `translate(${mousePos.x * -0.2}px, ${mousePos.y * -0.2}px)` }}
      >
        +
      </div>

      {/* 5. Flowing Ambient Wave Curves (White Translucent) */}
      <div className="absolute bottom-0 inset-x-0 h-48 opacity-[0.08] overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 1440 320"
          className="w-[200%] h-full animate-wave fill-white"
          preserveAspectRatio="none"
        >
          <path d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,165.3C960,149,1056,171,1152,186.7C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
        </svg>
      </div>

      {/* 6. Subtle Vignette Depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10" />
    </div>
  );
}
