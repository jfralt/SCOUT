"use client";

import React, { useEffect, useState } from "react";

/**
 * MovingBackground Profesional SCOUT
 * Sesuai Identitas Brand SCOUT:
 * - Primary Blue: #5170FF
 * - Deep Obsidian Black: #000000 / #0B0F19 / #0F172A
 * - Pure & Crisp White: #FFFFFF / #F8FAFC
 * - Subtle Slate Shading: #E2E8F0
 * Menghilangkan kesan putih polos melalui ambient depth mesh gradient dan floating interactive accents.
 */
export default function MovingBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Subtle parallax offset (-20px to +20px)
      const x = (e.clientX / window.innerWidth - 0.5) * 35;
      const y = (e.clientY / window.innerHeight - 0.5) * 35;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-[#F8FAFC]">
      {/* 1. Base Multi-Stop Gradient (Menghilangkan Putih Polos, Menggunakan Tone Lembut SCOUT) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#F0F4FF] via-[#FFFFFF] to-[#EFF3FC]" />

      {/* 2. Structured Blueprint Dot Matrix (Refined & Crisp) */}
      <div
        className="absolute inset-0 animate-grid-drift opacity-[0.05]"
        style={{
          backgroundImage: "radial-gradient(#5170FF 1.5px, transparent 1.5px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* 3. Primary SCOUT Blue Ambient Mesh Orb (#5170FF - Top Left) */}
      <div
        className="absolute -top-40 -left-40 w-[650px] sm:w-[800px] h-[650px] sm:h-[800px] rounded-full animate-blob-1 mix-blend-multiply opacity-30 filter blur-[100px] sm:blur-[140px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(circle, #5170FF 0%, #3B82F6 45%, #6366F1 80%, transparent 100%)",
          transform: `translate(${mousePos.x * 0.8}px, ${mousePos.y * 0.8}px)`,
        }}
      />

      {/* 4. Elegant Dark Obsidian Glow Orb (Bottom Right - Menambah Kontras & Bobot Finansial) */}
      <div
        className="absolute -bottom-48 -right-48 w-[600px] sm:w-[750px] h-[600px] sm:h-[750px] rounded-full animate-blob-2 mix-blend-multiply opacity-[0.14] filter blur-[120px] sm:blur-[160px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #0F172A 0%, #1E293B 55%, transparent 100%)",
          transform: `translate(${mousePos.x * -0.6}px, ${mousePos.y * -0.6}px)`,
        }}
      />

      {/* 5. Sky/Cyan Soft Light Accent (Center Middle) */}
      <div
        className="absolute top-1/3 right-1/4 w-[450px] sm:w-[550px] h-[450px] sm:h-[550px] rounded-full animate-blob-3 mix-blend-multiply opacity-20 filter blur-[90px] sm:blur-[130px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #60A5FA 0%, #93C5FD 50%, transparent 100%)",
          transform: `translate(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px)`,
        }}
      />

      {/* 6. Geometric 3D Floating Accents (Strict SCOUT Palette: Blue, Black, White) */}
      {/* Frosted Blue 3D Capsule (Kiri Atas) */}
      <div
        className="absolute top-28 left-8 w-20 h-44 rounded-full bg-gradient-to-b from-[#5170FF]/20 via-blue-200/10 to-transparent border border-[#5170FF]/30 animate-float-slow opacity-60 backdrop-blur-xs shadow-lg shadow-blue-500/10 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * 0.35}px, ${mousePos.y * 0.35}px) rotate(-16deg)`,
        }}
      >
        <div className="absolute top-3 left-3 w-3 h-14 rounded-full bg-white/50 blur-[1px]" />
      </div>

      {/* Glossy Obsidian Dark Capsule (Kanan Bawah) */}
      <div
        className="absolute top-2/3 right-12 w-20 h-44 rounded-full bg-gradient-to-b from-[#0F172A]/20 via-[#1E293B]/10 to-transparent border border-slate-700/25 animate-float-reverse opacity-50 backdrop-blur-xs shadow-lg shadow-slate-900/10 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * -0.3}px, ${mousePos.y * -0.3}px) rotate(14deg)`,
        }}
      >
        <div className="absolute top-3 left-3 w-3 h-14 rounded-full bg-white/30 blur-[1px]" />
      </div>

      {/* Clean White Floating Badge Disc (Tengah Kiri) */}
      <div
        className="absolute top-1/2 left-16 w-16 h-16 rounded-2xl bg-white/70 border border-slate-200/80 shadow-md shadow-blue-500/5 animate-float-slow hidden xl:flex items-center justify-center"
        style={{
          transform: `translate(${mousePos.x * 0.25}px, ${mousePos.y * 0.25}px)`,
        }}
      >
        <div className="w-6 h-6 rounded-lg bg-[#5170FF]/15 border border-[#5170FF]/30 flex items-center justify-center text-[#5170FF] font-black text-xs">
          ✓
        </div>
      </div>

      {/* Floating Plus & Dots Micro-accents (Blue / Slate) */}
      <div
        className="absolute top-1/5 right-1/3 text-[#5170FF]/30 font-black text-2xl select-none animate-float-slow hidden md:block"
        style={{ transform: `translate(${mousePos.x * 0.2}px, ${mousePos.y * 0.2}px)` }}
      >
        +
      </div>
      <div
        className="absolute top-3/4 left-1/4 text-slate-400/40 font-black text-xl select-none animate-float-reverse hidden md:block"
        style={{ transform: `translate(${mousePos.x * -0.2}px, ${mousePos.y * -0.2}px)` }}
      >
        +
      </div>

      {/* 7. Bottom Linear Gradient Horizon */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-slate-100/60 to-transparent" />
    </div>
  );
}
