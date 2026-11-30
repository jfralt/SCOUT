"use client";

import React, { useEffect, useState } from "react";

/**
 * MovingBackground SCOUT - Clean, Modern & Elegant
 * Menggunakan gradasi biru SCOUT yang bersih, tenang, dan tidak ramai/mengganggu.
 * Berpadu sempurna dengan Navbar putih dan tipografi gelap maupun terang di seluruh halaman.
 */
export default function MovingBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Pergerakan mikro yang sangat halus (tidak membuat pusing)
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-[#F4F7FF]">
      {/* 1. Base Subtle Blue Tint (Biru SCOUT yang lembut, terang & profesional) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#EBF1FF] via-[#F5F8FF] to-[#E9EFFE]" />

      {/* 2. Soft Ambient Primary Blue Glow (Top Center) */}
      <div
        className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] sm:w-[900px] h-[500px] rounded-full mix-blend-multiply opacity-25 filter blur-[100px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(ellipse, #5170FF 0%, #8DA3FF 45%, transparent 75%)",
          transform: `translate(calc(-50% + ${mousePos.x * 0.5}px), ${mousePos.y * 0.5}px)`,
        }}
      />

      {/* 3. Subtle Dot Matrix Grid (Blueprint halus khas institusi finansial) */}
      <div
        className="absolute inset-0 animate-grid-drift opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(#5170FF 1.5px, transparent 1.5px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* 4. Elegant 3D Geometric Accents (Clean, Minimal, Not Cluttered) */}
      {/* Aksen Kapsul Halus Kiri Atas */}
      <div
        className="absolute top-24 left-10 w-16 h-36 rounded-full bg-gradient-to-b from-[#5170FF]/15 to-transparent border border-[#5170FF]/25 animate-float-slow opacity-60 backdrop-blur-xs hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * 0.3}px, ${mousePos.y * 0.3}px) rotate(-14deg)`,
        }}
      >
        <div className="absolute top-2.5 left-2.5 w-2 h-10 rounded-full bg-white/50 blur-[1px]" />
      </div>

      {/* Aksen Kapsul Halus Kanan Bawah */}
      <div
        className="absolute top-2/3 right-12 w-16 h-36 rounded-full bg-gradient-to-b from-[#0F172A]/10 to-transparent border border-slate-300/40 animate-float-reverse opacity-50 backdrop-blur-xs hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * -0.25}px, ${mousePos.y * -0.25}px) rotate(12deg)`,
        }}
      />

      {/* 5. Ambient Vignette Ringan */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/40 via-transparent to-white/20" />
    </div>
  );
}
