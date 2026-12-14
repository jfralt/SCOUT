"use client";

import React from "react";

interface Props {
  variant?: "hero" | "tracking" | "assessment" | "matchmaking" | "contact" | "growth" | "network" | "cta";
  className?: string;
}

/**
 * Visual 3D Glossy Composition untuk SCOUT
 * Menggunakan palet resmi: Primary Blue (#5170FF), Black/Obsidian (#0F172A), Crisp White (#FFFFFF), & Accent Amber Gold.
 * Menggabungkan pencahayaan specular realistis, bayangan jatuh (cast shadow), dan detail mikro yang rapi.
 */
export default function Visual3DComposition({ variant = "hero", className = "" }: Props) {
  
  // 1. HERO VARIANT (Persis Desain Referensi Pengguna: Kluster Kapsul 3D + Floating Device + Lencana Regulasi)
  if (variant === "hero") {
    return (
      <div className={`relative w-full flex items-center justify-center select-none ${className}`}>
        {/* Glow backdrop lembut */}
        <div className="absolute -inset-4 bg-gradient-to-tr from-[#5170FF]/25 via-blue-400/10 to-indigo-600/20 rounded-full blur-3xl -z-10" />

        <svg
          viewBox="10 46 446 340"
          className="w-full max-w-[520px] lg:max-w-none lg:scale-[1.08] origin-center h-auto drop-shadow-2xl animate-float-slow"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Gradients for 3D glossy look (Strict SCOUT: Blue, Amber, Dark Obsidian) */}
            <linearGradient id="scoutBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8DA3FF" />
              <stop offset="35%" stopColor="#5170FF" />
              <stop offset="100%" stopColor="#2546D8" />
            </linearGradient>

            <linearGradient id="scoutAmber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            <linearGradient id="scoutDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>

            <linearGradient id="scoutSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="45%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>

            {/* Specular highlight */}
            <linearGradient id="scoutSpecular" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Realistic Drop Shadow */}
            <filter id="scoutShadow3D" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#0F172A" floodOpacity="0.2" />
            </filter>
          </defs>

          {/* Cast Ground Shadows (Elips bayangan halus di lantai) */}
          <ellipse cx="230" cy="345" rx="175" ry="34" fill="#0F172A" fillOpacity="0.09" />
          <ellipse cx="210" cy="340" rx="110" ry="20" fill="#0F172A" fillOpacity="0.13" />

          {/* === 3D CAPSULE CLUSTER (Persis Komposisi Gambar Referensi) === */}
          
          {/* Back Left Dark Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="135" y="165" width="46" height="130" rx="23" fill="url(#scoutDark)" />
            <ellipse cx="158" cy="177" rx="16" ry="7" fill="url(#scoutSpecular)" opacity="0.35" />
          </g>

          {/* Back Tall Yellow/Amber Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="238" y="105" width="56" height="200" rx="28" fill="url(#scoutAmber)" />
            <ellipse cx="266" cy="121" rx="20" ry="9" fill="url(#scoutSpecular)" opacity="0.45" />
          </g>

          {/* Mid Tall Blue Center Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="180" y="135" width="62" height="180" rx="31" fill="url(#scoutBlue)" />
            <ellipse cx="211" cy="153" rx="22" ry="10" fill="url(#scoutSpecular)" opacity="0.55" />
          </g>

          {/* Back Right Dark Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="290" y="175" width="46" height="120" rx="23" fill="url(#scoutDark)" />
            <ellipse cx="313" cy="187" rx="16" ry="7" fill="url(#scoutSpecular)" opacity="0.35" />
          </g>

          {/* Front Left Bright Blue Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="90" y="215" width="54" height="110" rx="27" fill="url(#scoutSky)" />
            <ellipse cx="117" cy="231" rx="19" ry="8" fill="url(#scoutSpecular)" opacity="0.6" />
          </g>

          {/* Front Center Primary Blue Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="145" y="200" width="56" height="125" rx="28" fill="url(#scoutBlue)" />
            <ellipse cx="173" cy="215" rx="20" ry="9" fill="url(#scoutSpecular)" opacity="0.65" />
          </g>

          {/* Front Mid-Right Amber Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="250" y="195" width="54" height="130" rx="27" fill="url(#scoutAmber)" />
            <ellipse cx="277" cy="210" rx="19" ry="9" fill="url(#scoutSpecular)" opacity="0.5" />
          </g>

          {/* Front Right Light Blue Pillar */}
          <g filter="url(#scoutShadow3D)">
            <rect x="305" y="220" width="50" height="105" rx="25" fill="url(#scoutSky)" />
            <ellipse cx="330" cy="235" rx="18" ry="8" fill="url(#scoutSpecular)" opacity="0.55" />
          </g>

          {/* === CENTRAL 3D SMARTPHONE DEVICE (Floating In Front) === */}
          <g filter="url(#scoutShadow3D)" transform="translate(160, 65)">
            {/* Dark Bezel Body */}
            <rect x="0" y="0" width="132" height="234" rx="22" fill="#0B0F19" stroke="#1E293B" strokeWidth="2.5" />
            <rect x="4" y="4" width="124" height="226" rx="19" fill="#0F172A" />

            {/* Top Speaker Ear-piece & Sensor */}
            <rect x="46" y="9" width="40" height="4" rx="2" fill="#475569" />
            <circle cx="96" cy="11" r="2" fill="#334155" />

            {/* Screen Canvas (Crisp White UI) */}
            <rect x="8" y="22" width="116" height="200" rx="14" fill="#FFFFFF" />

            {/* Header Mini Status Pill */}
            <rect x="16" y="32" width="45" height="5" rx="2.5" fill="#5170FF" />
            <circle cx="112" cy="34" r="3.5" fill="#10B981" />

            {/* Circular Readiness Score Ring (Score: 88/100) */}
            <circle cx="66" cy="80" r="27" stroke="#E2E8F0" strokeWidth="5.5" fill="none" />
            <circle
              cx="66"
              cy="80"
              r="27"
              stroke="#5170FF"
              strokeWidth="5.5"
              strokeDasharray="170"
              strokeDashoffset="28"
              strokeLinecap="round"
              fill="none"
              transform="rotate(-90 66 80)"
            />
            <text x="66" y="83" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0F172A">
              88
            </text>
            <text x="66" y="94" textAnchor="middle" fontSize="7.5" fontWeight="bold" fill="#64748B">
              /100
            </text>

            {/* Checklist Verification Bars */}
            <g transform="translate(16, 118)">
              <rect width="100" height="15" rx="5" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="9" cy="7.5" r="3" fill="#10B981" />
              <rect x="18" y="5.5" width="55" height="4" rx="2" fill="#334155" />
            </g>

            <g transform="translate(16, 138)">
              <rect width="100" height="15" rx="5" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="9" cy="7.5" r="3" fill="#10B981" />
              <rect x="18" y="5.5" width="48" height="4" rx="2" fill="#334155" />
            </g>

            <g transform="translate(16, 158)">
              <rect width="100" height="15" rx="5" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="9" cy="7.5" r="3" fill="#5170FF" />
              <rect x="18" y="5.5" width="62" height="4" rx="2" fill="#5170FF" />
            </g>

            {/* Primary Blue Action Button */}
            <rect x="16" y="184" width="100" height="20" rx="7" fill="#5170FF" />
            <text x="66" y="197" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#FFFFFF">
              Lolos Kurasi SCF ✓
            </text>
          </g>

          {/* === FLOATING SATELLITE PILL BADGES === */}
          {/* Badge Kiri: POJK No. 57 Terverifikasi */}
          <g className="animate-float-reverse" filter="url(#scoutShadow3D)">
            <rect x="30" y="135" width="110" height="36" rx="18" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            <circle cx="50" cy="153" r="8" fill="#10B981" />
            <path d="M47 153 L49.5 155.5 L53.5 151" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="65" y="156" fontSize="9.5" fontWeight="bold" fill="#0F172A">POJK No. 57</text>
          </g>

          {/* Badge Kanan: Target Plafon Rp 10 M Emisi */}
          <g className="animate-float-slow" filter="url(#scoutShadow3D)">
            <rect x="315" y="85" width="120" height="36" rx="18" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            <circle cx="334" cy="103" r="8" fill="#5170FF" />
            <text x="334" y="106.5" textAnchor="middle" fontSize="9.5" fill="#FFFFFF" fontWeight="900">★</text>
            <text x="348" y="106" fontSize="9.5" fontWeight="bold" fill="#0F172A">Rp 10 M Emisi</text>
          </g>
        </svg>
      </div>
    );
  }

  // 2. DOCUMENT TRACKING VARIANT (Khusus Pilar 01 - Berkas Legalitas & Folder Berjenjang)
  if (variant === "tracking") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <svg viewBox="0 0 400 300" className="w-full max-w-[300px] h-auto drop-shadow-xl" fill="none">
          <defs>
            <linearGradient id="trackBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5170FF" />
              <stop offset="100%" stopColor="#2546D8" />
            </linearGradient>
            <filter id="trackShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.12" />
            </filter>
          </defs>

          {/* Base Document Stack Layer 1 (Back) */}
          <g transform="translate(60, 40) rotate(-6)" filter="url(#trackShadow)">
            <rect width="250" height="190" rx="20" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
            <rect x="24" y="24" width="80" height="10" rx="5" fill="#CBD5E1" />
            <rect x="24" y="44" width="160" height="6" rx="3" fill="#E2E8F0" />
            <rect x="24" y="58" width="130" height="6" rx="3" fill="#E2E8F0" />
          </g>

          {/* Base Document Stack Layer 2 (Middle) */}
          <g transform="translate(75, 48) rotate(4)" filter="url(#trackShadow)">
            <rect width="250" height="190" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="24" y="24" width="100" height="10" rx="5" fill="#93C5FD" />
            <rect x="24" y="44" width="180" height="6" rx="3" fill="#F1F5F9" />
          </g>

          {/* Main Top Focus Dossier File (Front Clean Blue) */}
          <g transform="translate(75, 60)" filter="url(#trackShadow)">
            <g className="animate-float-slow">
            <rect width="260" height="195" rx="22" fill="#FFFFFF" stroke="#5170FF" strokeWidth="2" />
            
            {/* Top Dossier Tab */}
            <path d="M0 22C0 9.8 9.8 0 22 0H120L145 28H238C250.2 28 260 37.8 260 50V173C260 185.2 250.2 195 238 195H22C9.8 195 0 185.2 0 173V22Z" fill="#F8FAFC" />
            
            {/* Header Badge */}
            <rect x="24" y="40" width="130" height="24" rx="12" fill="#EEF2FF" />
            <circle cx="36" cy="52" r="5" fill="#5170FF" />
            <text x="48" y="56" fontSize="10" fontWeight="bold" fill="#4338CA">LEGALITAS PT SIAP</text>

            {/* Checklist Items */}
            <g transform="translate(24, 76)">
              <rect width="212" height="28" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="16" cy="14" r="6" fill="#10B981" />
              <path d="M13.5 14 L15.5 16 L18.5 12" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              <text x="32" y="18" fontSize="10" fontWeight="bold" fill="#0F172A">Akta Pendirian PT & Kemenkumham</text>
            </g>

            <g transform="translate(24, 112)">
              <rect width="212" height="28" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="16" cy="14" r="6" fill="#10B981" />
              <path d="M13.5 14 L15.5 16 L18.5 12" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              <text x="32" y="18" fontSize="10" fontWeight="bold" fill="#0F172A">NIB OSS RBA Berbasis Risiko</text>
            </g>

            <g transform="translate(24, 148)">
              <rect width="212" height="28" rx="8" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
              <circle cx="16" cy="14" r="6" fill="#5170FF" />
              <path d="M13.5 14 L15.5 16 L18.5 12" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              <text x="32" y="18" fontSize="10" fontWeight="bold" fill="#0F172A">Laporan Keuangan SAK EMKM 2 Thn</text>
            </g>
            </g>
          </g>

          {/* Floating Verified Seal Badge */}
          <g transform="translate(290, 35)">
            <g className="animate-float-reverse">
              <circle cx="30" cy="30" r="26" fill="#10B981" stroke="#FFFFFF" strokeWidth="3" filter="drop-shadow(0 6px 12px rgba(16, 185, 129, 0.3))" />
              <path d="M22 30 L27 35 L38 24" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // 3. AI ASSESSMENT VARIANT (Khusus Pilar 02 - Radar Scan & Skor 88/100)
  if (variant === "assessment") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <svg viewBox="0 0 400 300" className="w-full max-w-[300px] h-auto drop-shadow-xl" fill="none">
          <defs>
            <radialGradient id="assessRadarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#5170FF" stopOpacity="0.25" />
              <stop offset="70%" stopColor="#5170FF" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#5170FF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Concentric Assessment Rings */}
          <circle cx="200" cy="150" r="115" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="200" cy="150" r="85" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="200" cy="150" r="55" stroke="#5170FF" strokeWidth="2" strokeDasharray="3 3" opacity="0.6" />
          <circle cx="200" cy="150" r="115" fill="url(#assessRadarGlow)" />

          {/* Rotating Radar Sweep Line */}
          <g className="animate-radar-sweep" style={{ transformOrigin: "200px 150px" }}>
            <line x1="200" y1="150" x2="200" y2="35" stroke="#5170FF" strokeWidth="2.5" strokeLinecap="round" />
            <polygon points="200,150 180,38 200,35" fill="#5170FF" opacity="0.18" />
          </g>

          {/* Central AI Diagnostic Core Node */}
          <g filter="drop-shadow(0 10px 20px rgba(81, 112, 255, 0.35))">
            <circle cx="200" cy="150" r="38" fill="#5170FF" />
            <circle cx="200" cy="150" r="32" fill="#0F172A" />
            <text x="200" y="147" textAnchor="middle" fontSize="16" fontWeight="900" fill="#FFFFFF">88</text>
            <text x="200" y="159" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#60A5FA">/100 SKOR</text>
          </g>

          {/* Metric Satellite Badges in SCOUT Palette */}
          <g transform="translate(30, 60)">
            <g className="animate-float-slow">
              <rect width="125" height="34" rx="17" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.06))" />
              <circle cx="18" cy="17" r="4.5" fill="#10B981" />
              <text x="30" y="21" fontSize="9.5" fontWeight="bold" fill="#0F172A">Rasio DER: Sehat</text>
            </g>
          </g>

          <g transform="translate(245, 55)">
            <g className="animate-float-reverse">
              <rect width="125" height="34" rx="17" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.06))" />
              <circle cx="18" cy="17" r="4.5" fill="#5170FF" />
              <text x="30" y="21" fontSize="9.5" fontWeight="bold" fill="#0F172A">SAK EMKM: Sesuai</text>
            </g>
          </g>

          <g transform="translate(240, 225)">
            <g className="animate-float-slow">
              <rect width="130" height="34" rx="17" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" filter="drop-shadow(0 4px 10px rgba(0,0,0,0.06))" />
              <circle cx="18" cy="17" r="4.5" fill="#10B981" />
              <text x="30" y="21" fontSize="9.5" fontWeight="bold" fill="#0F172A">Siap Kurasi Efek</text>
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // 4. PLATFORM MATCHMAKING VARIANT (Khusus Pilar 03 - Ekosistem Orbit Platform Berizin OJK)
  if (variant === "matchmaking") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <svg viewBox="0 0 400 300" className="w-full max-w-[300px] h-auto drop-shadow-xl" fill="none">
          {/* Orbital Guidelines */}
          <ellipse cx="200" cy="150" rx="140" ry="85" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="5 5" />

          {/* Connecting Laser Beams (di belakang node pusat agar tidak menimpa teks PROFIL UKM) */}
          <line x1="200" y1="150" x2="90" y2="84" stroke="#5170FF" strokeWidth="2" strokeDasharray="4 4" opacity="0.7" />
          <line x1="200" y1="150" x2="310" y2="84" stroke="#5170FF" strokeWidth="2" strokeDasharray="4 4" opacity="0.7" />
          <line x1="200" y1="150" x2="200" y2="244" stroke="#5170FF" strokeWidth="2" strokeDasharray="4 4" opacity="0.7" />

          {/* Center UKM Node (Black & Blue) */}
          <g filter="drop-shadow(0 8px 16px rgba(15, 23, 42, 0.25))">
            <circle cx="200" cy="150" r="34" fill="#0F172A" stroke="#5170FF" strokeWidth="3" />
            <text x="200" y="147" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">PROFIL</text>
            <text x="200" y="160" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#60A5FA">UKM</text>
          </g>

          {/* Platform 1: Bizhare */}
          <g transform="translate(45, 55)">
            <g className="animate-float-slow">
              <rect width="90" height="58" rx="16" fill="#FFFFFF" stroke="#5170FF" strokeWidth="1.5" filter="drop-shadow(0 6px 14px rgba(0,0,0,0.08))" />
              <text x="45" y="26" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0F172A">BIZHARE</text>
              <rect x="18" y="36" width="54" height="13" rx="6.5" fill="#ECFDF5" />
              <text x="45" y="45.5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#059669">95% Match</text>
            </g>
          </g>

          {/* Platform 2: Santara */}
          <g transform="translate(265, 55)">
            <g className="animate-float-reverse">
              <rect width="90" height="58" rx="16" fill="#FFFFFF" stroke="#5170FF" strokeWidth="1.5" filter="drop-shadow(0 6px 14px rgba(0,0,0,0.08))" />
              <text x="45" y="26" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0F172A">SANTARA</text>
              <rect x="18" y="36" width="54" height="13" rx="6.5" fill="#ECFDF5" />
              <text x="45" y="45.5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#059669">92% Match</text>
            </g>
          </g>

          {/* Platform 3: Shafiq (Sukuk Syariah) */}
          <g transform="translate(155, 215)">
            <g className="animate-float-slow">
              <rect width="95" height="58" rx="16" fill="#FFFFFF" stroke="#5170FF" strokeWidth="1.5" filter="drop-shadow(0 6px 14px rgba(0,0,0,0.08))" />
              <text x="47.5" y="26" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0F172A">SHAFIQ</text>
              <rect x="18" y="36" width="60" height="13" rx="6.5" fill="#EFF6FF" />
              <text x="47.5" y="45.5" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#2563EB">Sukuk 98%</text>
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // 5. CONTACT VARIANT (Khusus Halaman Kontak / Konsultasi - 3D Helpdesk Support Center)
  if (variant === "contact") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <svg viewBox="0 0 380 320" className="w-full max-w-[380px] h-auto drop-shadow-xl animate-float-slow" fill="none">
          {/* Card Shield Desk */}
          <rect x="25" y="30" width="330" height="260" rx="28" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" filter="drop-shadow(0 15px 30px rgba(15, 23, 42, 0.08))" />
          
          {/* Header Bar */}
          <rect x="50" y="55" width="140" height="28" rx="14" fill="#EEF2FF" />
          <circle cx="65" cy="69" r="5" fill="#5170FF" />
          <text x="78" y="73" fontSize="11" fontWeight="bold" fill="#4338CA">KONSULTASI RESMI</text>

          {/* 3D Chat Bubbles Layer */}
          <g transform="translate(50, 105)" filter="drop-shadow(0 4px 10px rgba(81, 112, 255, 0.15))">
            <rect width="200" height="42" rx="14" fill="#5170FF" />
            <text x="18" y="25" fontSize="11" fontWeight="bold" fill="#FFFFFF">Bagaimana kriteria kurasi SCF?</text>
          </g>

          <g transform="translate(130, 165)" filter="drop-shadow(0 4px 10px rgba(0, 0, 0, 0.06))">
            <rect width="200" height="46" rx="14" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
            <text x="16" y="21" fontSize="10.5" fontWeight="bold" fill="#0F172A">PT minimal beroperasi 1 thn</text>
            <text x="16" y="35" fontSize="9.5" fill="#64748B">& Laporan Keuangan SAK EMKM ✓</text>
          </g>

          {/* Bottom Fast Response Pill */}
          <g transform="translate(50, 232)">
            <rect width="280" height="34" rx="17" fill="#F0FDF4" stroke="#DCFCE7" strokeWidth="1" />
            <circle cx="20" cy="17" r="4.5" fill="#10B981" />
            <text x="32" y="21" fontSize="10" fontWeight="bold" fill="#166534">Respon Cepat Tim Pendamping &lt; 24 Jam</text>
          </g>
        </svg>
      </div>
    );
  }

  // 6. CTA VARIANT (Khusus CTA Bottom Banner - Kartu Ringkasan Kesiapan SCF SCOUT)
  if (variant === "cta") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <svg viewBox="0 0 380 290" className="w-full max-w-[360px] h-auto drop-shadow-xl" fill="none">
          {/* Kartu Putih Bersih Ringkasan Persiapan */}
          <rect x="16" y="14" width="348" height="262" rx="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* Header Biru Muda */}
          <rect x="34" y="34" width="176" height="26" rx="13" fill="#EEF2FF" />
          <circle cx="48" cy="47" r="4.5" fill="#5170FF" />
          <text x="60" y="51" fontSize="10" fontWeight="bold" fill="#3730A3">PERSIAPAN EMISI SCF</text>

          {/* Baris 1: Checklist */}
          <g transform="translate(34, 76)">
            <rect width="312" height="42" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="22" cy="21" r="8" fill="#10B981" />
            <path d="M18.5 21 L21 23.5 L25.5 18.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="40" y="19" fontSize="11" fontWeight="bold" fill="#0F172A">1. Checklist Dokumen Legal & Keuangan</text>
            <text x="40" y="32" fontSize="9.5" fill="#64748B">Akta PT, NIB OSS RBA, dan Laporan SAK EMKM</text>
          </g>

          {/* Baris 2: Readiness Score */}
          <g transform="translate(34, 128)">
            <rect width="312" height="42" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="22" cy="21" r="8" fill="#5170FF" />
            <path d="M18.5 21 L21 23.5 L25.5 18.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="40" y="19" fontSize="11" fontWeight="bold" fill="#0F172A">2. Evaluasi SCF Readiness Score (0–100)</text>
            <text x="40" y="32" fontSize="9.5" fill="#64748B">Deteksi kesiapan usaha & catatan perbaikan</text>
          </g>

          {/* Baris 3: Matchmaking 18 Penyelenggara */}
          <g transform="translate(34, 180)">
            <rect width="312" height="42" rx="12" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="22" cy="21" r="8" fill="#0F172A" />
            <path d="M18.5 21 L21 23.5 L25.5 18.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <text x="40" y="19" fontSize="11" fontWeight="bold" fill="#0F172A">3. Pencocokan 18 Penyelenggara OJK</text>
            <text x="40" y="32" fontSize="9.5" fill="#64748B">Saham, Obligasi, dan Sukuk hingga Rp10 Miliar</text>
          </g>

          {/* Footer Regulasi */}
          <text x="190" y="250" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#5170FF">
            Mengacu POJK No. 57/POJK.04/2020
          </text>
        </svg>
      </div>
    );
  }

  // 7. UKM GROWTH VARIANT (Simulasi Pertumbuhan Skala Bisnis)
  if (variant === "growth") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <div className="absolute -inset-4 bg-gradient-to-tr from-blue-400/20 via-[#5170FF]/15 to-indigo-600/25 rounded-3xl blur-2xl -z-10" />
        <svg viewBox="0 0 420 320" className="w-full max-w-[420px] h-auto drop-shadow-xl animate-float-slow" fill="none">
          <rect x="20" y="20" width="380" height="280" rx="32" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" filter="drop-shadow(0 15px 25px rgba(15, 23, 42, 0.08))" />
          
          <rect x="45" y="45" width="135" height="28" rx="14" fill="#EEF2FF" />
          <circle cx="60" cy="59" r="5" fill="#5170FF" />
          <text x="72" y="63" fontSize="11" fontWeight="bold" fill="#4338CA">SKALASI USAHA UKM</text>

          {/* 3D Pillars Growth Bar */}
          <rect x="60" y="190" width="38" height="70" rx="19" fill="#93C5FD" />
          <text x="79" y="275" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748B">Tahun 1</text>
          
          <rect x="125" y="140" width="38" height="120" rx="19" fill="#0F172A" />
          <text x="144" y="275" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748B">Tahun 2</text>

          <rect x="190" y="85" width="44" height="175" rx="22" fill="#5170FF" />
          <text x="212" y="275" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#5170FF">Target SCF</text>

          {/* Floating Coin / Value Tag */}
          <g transform="translate(255, 70)">
            <g className="animate-float-reverse">
              <circle cx="50" cy="50" r="42" fill="#0F172A" stroke="#5170FF" strokeWidth="3" />
              <text x="50" y="46" textAnchor="middle" fontSize="16" fontWeight="900" fill="#FFFFFF">Rp</text>
              <text x="50" y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#60A5FA">10 M</text>
            </g>
          </g>

          <g transform="translate(245, 185)">
            <g className="animate-float-slow">
              <rect width="145" height="68" rx="18" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
              <text x="14" y="24" fontSize="10" fontWeight="bold" fill="#64748B">Terkumpul (Raised)</text>
              <text x="14" y="44" fontSize="13.5" fontWeight="900" fill="#0F172A">Rp 8.500.000.000</text>
              <rect x="14" y="52" width="118" height="6" rx="3" fill="#E2E8F0" />
              <rect x="14" y="52" width="102" height="6" rx="3" fill="#5170FF" />
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // 8. NETWORK MAP VARIANT (Peta Hubungan SCF Nusantara)
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <div className="absolute -inset-4 bg-gradient-to-tr from-[#5170FF]/20 via-sky-400/15 to-indigo-600/20 rounded-3xl blur-2xl -z-10" />
      <svg viewBox="0 0 460 300" className="w-full max-w-[460px] h-auto drop-shadow-xl" fill="none">
        <rect x="10" y="10" width="440" height="280" rx="28" fill="#0F172A" stroke="#1E293B" strokeWidth="2" />
        <circle cx="230" cy="150" r="120" stroke="#334155" strokeWidth="1" strokeDasharray="4 6" opacity="0.5" />
        <circle cx="230" cy="150" r="70" stroke="#5170FF" strokeWidth="1" strokeDasharray="3 4" opacity="0.6" />

        <circle cx="230" cy="150" r="28" fill="#5170FF" filter="drop-shadow(0 0 16px #5170FF)" />
        <text x="230" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">SCOUT</text>
        <text x="230" y="159" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#BFDBFE">HUB</text>

        {/* Nodes */}
        <g transform="translate(140, 110)">
          <g className="animate-float-slow">
            <line x1="0" y1="0" x2="90" y2="40" stroke="#60A5FA" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="7" fill="#38BDF8" />
            <rect x="-35" y="-28" width="70" height="20" rx="10" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-15" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#F8FAFC">DKI Jakarta</text>
          </g>
        </g>

        <g transform="translate(320, 170)">
          <g className="animate-float-reverse">
            <line x1="0" y1="0" x2="-90" y2="-20" stroke="#60A5FA" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="7" fill="#5170FF" />
            <rect x="-35" y="-28" width="70" height="20" rx="10" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-15" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#F8FAFC">Surabaya</text>
          </g>
        </g>

        <g transform="translate(180, 220)">
          <g className="animate-float-slow">
            <line x1="0" y1="0" x2="50" y2="-70" stroke="#818CF8" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="7" fill="#818CF8" />
            <rect x="-30" y="-28" width="60" height="18" rx="9" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-16" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#F8FAFC">Bandung</text>
          </g>
        </g>

        <g transform="translate(260, 30)">
          <g className="animate-float-slow">
            <rect width="170" height="34" rx="17" fill="#1E293B" stroke="#5170FF" strokeWidth="1" />
            <circle cx="16" cy="17" r="4" fill="#10B981" />
            <text x="28" y="21" fontSize="10" fontWeight="bold" fill="#FFFFFF">2.400+ UKM Siap Kurasi</text>
          </g>
        </g>
      </svg>
    </div>
  );
}
