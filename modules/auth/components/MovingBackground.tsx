"use client";

import React, { useEffect, useState } from "react";

export default function MovingBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Subtle parallax offset (-15px to +15px)
      const x = (e.clientX / window.innerWidth - 0.5) * 30;
      const y = (e.clientY / window.innerHeight - 0.5) * 30;
      setMousePos({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-white">
      {/* 1. Animated Drifting Dot Grid Matrix */}
      <div
        className="absolute inset-0 animate-grid-drift opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(#5170FF 1.5px, transparent 1.5px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* 2. Primary Blue Orb (Moving & Responsive to Mouse) */}
      <div
        className="absolute -top-20 -left-20 w-[500px] sm:w-[650px] h-[500px] sm:h-[650px] rounded-full animate-blob-1 mix-blend-multiply opacity-30 filter blur-[90px] sm:blur-[130px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(circle, #5170FF 0%, #818cf8 60%, transparent 100%)",
          transform: `translate(${mousePos.x * 0.8}px, ${mousePos.y * 0.8}px)`,
        }}
      />

      {/* 3. Cyan/Sky Accent Orb (Top Right / Middle) */}
      <div
        className="absolute top-1/4 -right-32 w-[450px] sm:w-[600px] h-[450px] sm:h-[600px] rounded-full animate-blob-2 mix-blend-multiply opacity-25 filter blur-[100px] sm:blur-[140px] transition-transform duration-700 ease-out"
        style={{
          background: "radial-gradient(circle, #38bdf8 0%, #5170FF 50%, transparent 100%)",
          transform: `translate(${mousePos.x * -0.6}px, ${mousePos.y * -0.6}px)`,
        }}
      />

      {/* 4. Soft Indigo Orb (Bottom Center) */}
      <div
        className="absolute -bottom-32 left-1/3 w-[500px] sm:w-[700px] h-[500px] sm:h-[700px] rounded-full animate-blob-3 mix-blend-multiply opacity-20 filter blur-[110px] sm:blur-[150px] transition-transform duration-1000 ease-out"
        style={{
          background: "radial-gradient(circle, #6366f1 0%, #a5b4fc 60%, transparent 100%)",
          transform: `translate(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px)`,
        }}
      />

      {/* 5. Floating 3D Geometric Capsule Accents (Inspired by PDF) */}
      <div
        className="absolute top-1/3 left-10 w-24 h-48 rounded-full bg-gradient-to-b from-[#5170FF]/25 to-blue-200/10 border border-[#5170FF]/30 animate-float-slow opacity-60 backdrop-blur-xs hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * 0.4}px, ${mousePos.y * 0.4}px) rotate(-15deg)`,
        }}
      />

      <div
        className="absolute top-2/3 right-12 w-28 h-56 rounded-full bg-gradient-to-b from-amber-400/20 to-amber-200/5 border border-amber-300/25 animate-float-reverse opacity-50 backdrop-blur-xs hidden lg:block"
        style={{
          transform: `translate(${mousePos.x * -0.3}px, ${mousePos.y * -0.3}px) rotate(15deg)`,
        }}
      />

      {/* 6. Ambient Vignette Glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/60" />
    </div>
  );
}
