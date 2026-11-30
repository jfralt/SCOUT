"use client";

import React, { useEffect, useState } from "react";

export default function MovingBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Smooth parallax offset
      const x = (e.clientX / window.innerWidth - 0.5) * 40;
      const y = (e.clientY / window.innerHeight - 0.5) * 40;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-slate-50/50">
      {/* 1. Base Gradient Glow (Menghindari latar putih polos) */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50/70 via-white/80 to-slate-50/90" />

      {/* 2. Animated Drifting Dot Matrix */}
      <div
        className="absolute inset-0 animate-grid-drift opacity-[0.045]"
        style={{
          backgroundImage: "radial-gradient(#5170FF 1.5px, transparent 1.5px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* 3. Deep Primary Blue Mesh Orb (Top Left - Brand Color #5170FF) */}
      <div
        className="absolute -top-32 -left-32 w-[600px] sm:w-[750px] h-[600px] sm:h-[750px] rounded-full animate-blob-1 mix-blend-multiply opacity-35 filter blur-[100px] sm:blur-[140px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(circle, #5170FF 0%, #3B82F6 40%, #818CF8 80%, transparent 100%)",
          transform: `translate(${mousePos.x * 0.9}px, ${mousePos.y * 0.9}px)`,
        }}
      />

      {/* 4. Fresh Emerald Mint Accent Orb (Inspirasi Referensi Givingly/Akcel) */}
      <div
        className="absolute top-1/5 -right-32 w-[500px] sm:w-[650px] h-[500px] sm:h-[650px] rounded-full animate-blob-2 mix-blend-multiply opacity-25 filter blur-[110px] sm:blur-[150px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(circle, #10B981 0%, #34D399 35%, #38BDF8 70%, transparent 100%)",
          transform: `translate(${mousePos.x * -0.7}px, ${mousePos.y * -0.7}px)`,
        }}
      />

      {/* 5. Vivid Sky Cyan Orb (Center / Middle) */}
      <div
        className="absolute top-1/2 left-1/4 w-[450px] sm:w-[600px] h-[450px] sm:h-[600px] rounded-full animate-blob-3 mix-blend-multiply opacity-25 filter blur-[100px] sm:blur-[140px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #38BDF8 0%, #60A5FA 50%, #A78BFA 90%, transparent 100%)",
          transform: `translate(${mousePos.x * 0.6}px, ${mousePos.y * 0.6}px)`,
        }}
      />

      {/* 6. Deep Indigo Royal Orb (Bottom Right) */}
      <div
        className="absolute -bottom-36 right-10 w-[550px] sm:w-[700px] h-[550px] sm:h-[700px] rounded-full animate-blob-1 mix-blend-multiply opacity-25 filter blur-[120px] sm:blur-[160px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #4F46E5 0%, #5170FF 45%, #C084FC 85%, transparent 100%)",
          transform: `translate(${mousePos.x * -0.5}px, ${mousePos.y * -0.5}px)`,
        }}
      />

      {/* 7. Floating 3D Geometric Accents & Rings (Parallax Elements) */}
      {/* Capsule Kiri Atas */}
      <div
        className="absolute top-28 left-8 w-24 h-48 rounded-full bg-gradient-to-b from-[#5170FF]/25 via-blue-300/15 to-transparent border border-[#5170FF]/30 animate-float-slow opacity-60 backdrop-blur-xs shadow-lg shadow-blue-500/10 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * 0.4}px, ${mousePos.y * 0.4}px) rotate(-18deg)`,
        }}
      >
        <div className="absolute top-3 left-3 w-4 h-16 rounded-full bg-white/40 blur-[1px]" />
      </div>

      {/* Donut Ring Emerald Kanan Tengah (Givingly Style) */}
      <div
        className="absolute top-1/3 right-12 w-28 h-28 rounded-full border-8 border-emerald-400/25 animate-float-reverse opacity-50 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * -0.4}px, ${mousePos.y * -0.4}px) rotate(12deg)`,
        }}
      />

      {/* Capsule Amber Kanan Bawah */}
      <div
        className="absolute top-2/3 right-16 w-24 h-52 rounded-full bg-gradient-to-b from-amber-400/20 via-amber-200/10 to-transparent border border-amber-300/30 animate-float-reverse opacity-55 backdrop-blur-xs shadow-lg shadow-amber-500/10 hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * -0.3}px, ${mousePos.y * -0.3}px) rotate(15deg)`,
        }}
      >
        <div className="absolute top-3 left-3 w-3 h-14 rounded-full bg-white/40 blur-[1px]" />
      </div>

      {/* Small Floating Plus (+) & Cross Accents (Givingly Pattern) */}
      <div
        className="absolute top-1/4 left-1/3 text-blue-400/30 font-black text-2xl select-none animate-float-slow hidden md:block"
        style={{ transform: `translate(${mousePos.x * 0.2}px, ${mousePos.y * 0.2}px)` }}
      >
        +
      </div>
      <div
        className="absolute top-3/5 left-16 text-emerald-400/30 font-black text-3xl select-none animate-float-reverse hidden md:block"
        style={{ transform: `translate(${mousePos.x * -0.2}px, ${mousePos.y * -0.2}px)` }}
      >
        ×
      </div>
      <div
        className="absolute top-3/4 right-1/4 text-indigo-400/30 font-black text-xl select-none animate-float-slow hidden md:block"
        style={{ transform: `translate(${mousePos.x * 0.3}px, ${mousePos.y * 0.3}px)` }}
      >
        +
      </div>

      {/* 8. Subtle Decorative Ambient SVG Waves */}
      <div className="absolute bottom-0 inset-x-0 h-48 opacity-[0.07] overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 1440 320"
          className="w-[200%] h-full animate-wave fill-[#5170FF]"
          preserveAspectRatio="none"
        >
          <path d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,165.3C960,149,1056,171,1152,186.7C1248,203,1344,213,1392,218.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z" />
        </svg>
      </div>

      {/* 9. Light Ambient Vignette for Reading Comfort */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/40 via-transparent to-white/20" />
    </div>
  );
}
