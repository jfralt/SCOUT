"use client";

import React from "react";

interface Props {
  variant?: "hero" | "tracking" | "assessment" | "matchmaking" | "contact" | "growth" | "network";
  className?: string;
}

export default function Visual3DComposition({ variant = "hero", className = "" }: Props) {
  if (variant === "hero") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        {/* Glow backdrop */}
        <div className="absolute -inset-4 bg-gradient-to-tr from-[#5170FF]/20 via-blue-400/10 to-indigo-500/20 rounded-full blur-3xl -z-10" />

        <svg
          viewBox="0 0 460 400"
          className="w-full max-w-[460px] h-auto drop-shadow-2xl animate-float-slow"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Gradients for 3D glossy look matching reference PDF */}
            <linearGradient id="blueCapsule" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7E98FF" />
              <stop offset="40%" stopColor="#5170FF" />
              <stop offset="100%" stopColor="#2A48D9" />
            </linearGradient>

            <linearGradient id="amberCapsule" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            <linearGradient id="darkCapsule" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>

            <linearGradient id="lightBlueCapsule" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="50%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>

            {/* Specular highlight */}
            <linearGradient id="specular" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Drop shadow filter */}
            <filter id="shadow3d" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.18" />
            </filter>
          </defs>

          {/* Cast Ground Shadows */}
          <ellipse cx="230" cy="340" rx="170" ry="32" fill="#0F172A" fillOpacity="0.08" />
          <ellipse cx="210" cy="335" rx="100" ry="18" fill="#0F172A" fillOpacity="0.12" />

          {/* 3D Capsule Cluster (Inspired by Page 1 & 2 of PDF) */}
          
          {/* Back Dark Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="130" y="160" width="46" height="130" rx="23" fill="url(#darkCapsule)" />
            <ellipse cx="153" cy="172" rx="16" ry="7" fill="url(#specular)" opacity="0.3" />
          </g>

          {/* Back Tall Yellow/Amber Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="235" y="100" width="56" height="200" rx="28" fill="url(#amberCapsule)" />
            <ellipse cx="263" cy="116" rx="20" ry="9" fill="url(#specular)" opacity="0.45" />
          </g>

          {/* Mid Tall Blue Center Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="180" y="130" width="62" height="180" rx="31" fill="url(#blueCapsule)" />
            <ellipse cx="211" cy="148" rx="22" ry="10" fill="url(#specular)" opacity="0.5" />
          </g>

          {/* Back Right Dark Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="290" y="170" width="46" height="120" rx="23" fill="url(#darkCapsule)" />
            <ellipse cx="313" cy="182" rx="16" ry="7" fill="url(#specular)" opacity="0.3" />
          </g>

          {/* Front Left Bright Blue Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="90" y="210" width="54" height="110" rx="27" fill="url(#lightBlueCapsule)" />
            <ellipse cx="117" cy="226" rx="19" ry="8" fill="url(#specular)" opacity="0.55" />
          </g>

          {/* Front Center Primary Blue Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="145" y="195" width="56" height="125" rx="28" fill="url(#blueCapsule)" />
            <ellipse cx="173" cy="210" rx="20" ry="9" fill="url(#specular)" opacity="0.6" />
          </g>

          {/* Front Mid-Right Amber Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="250" y="190" width="54" height="130" rx="27" fill="url(#amberCapsule)" />
            <ellipse cx="277" cy="205" rx="19" ry="9" fill="url(#specular)" opacity="0.5" />
          </g>

          {/* Front Right Light Blue Pillar */}
          <g filter="url(#shadow3d)">
            <rect x="305" y="215" width="50" height="105" rx="25" fill="url(#lightBlueCapsule)" />
            <ellipse cx="330" cy="230" rx="18" ry="8" fill="url(#specular)" opacity="0.5" />
          </g>

          {/* Central 3D Device Card Floating in Front */}
          <g filter="url(#shadow3d)" transform="translate(160, 60)">
            {/* Device Body */}
            <rect x="0" y="0" width="130" height="230" rx="20" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <rect x="4" y="4" width="122" height="222" rx="17" fill="#1E293B" />

            {/* Notch / Speaker */}
            <rect x="45" y="8" width="40" height="4" rx="2" fill="#475569" />

            {/* Screen UI - SCOUT SCF Accelerator Preview */}
            <rect x="8" y="20" width="114" height="198" rx="12" fill="#FFFFFF" />

            {/* Mini Screen Header */}
            <rect x="16" y="28" width="48" height="6" rx="3" fill="#5170FF" />
            <circle cx="110" cy="31" r="3" fill="#10B981" />

            {/* Score Ring Graphic */}
            <circle cx="65" cy="75" r="26" stroke="#E2E8F0" strokeWidth="5" fill="none" />
            <circle
              cx="65"
              cy="75"
              r="26"
              stroke="#5170FF"
              strokeWidth="5"
              strokeDasharray="163"
              strokeDashoffset="26"
              strokeLinecap="round"
              fill="none"
              transform="rotate(-90 65 75)"
            />
            <text x="65" y="78" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0F172A">
              88
            </text>
            <text x="65" y="88" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#64748B">
              /100
            </text>

            {/* Checklist Bars */}
            <rect x="18" y="115" width="94" height="14" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="26" cy="122" r="3" fill="#10B981" />
            <rect x="34" y="120" width="50" height="4" rx="2" fill="#334155" />

            <rect x="18" y="135" width="94" height="14" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="26" cy="142" r="3" fill="#10B981" />
            <rect x="34" y="140" width="45" height="4" rx="2" fill="#334155" />

            <rect x="18" y="155" width="94" height="14" rx="4" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="26" cy="162" r="3" fill="#5170FF" />
            <rect x="34" y="160" width="56" height="4" rx="2" fill="#5170FF" />

            {/* Action Button */}
            <rect x="18" y="180" width="94" height="18" rx="6" fill="#5170FF" />
            <text x="65" y="192" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#FFFFFF">
              Lolos Kurasi SCF ✓
            </text>
          </g>

          {/* Floating Pill Badges in 3D Space */}
          <g className="animate-float-reverse" filter="url(#shadow3d)">
            <rect x="35" y="130" width="105" height="34" rx="17" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="53" cy="147" r="7" fill="#10B981" />
            <path d="M50 147 L52 149 L56 145" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
            <text x="66" y="150" fontSize="9" fontWeight="bold" fill="#0F172A">POJK No. 57</text>
          </g>

          <g className="animate-float-slow" filter="url(#shadow3d)">
            <rect x="310" y="80" width="115" height="34" rx="17" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="328" cy="97" r="7" fill="#5170FF" />
            <text x="328" y="100" textAnchor="middle" fontSize="9" fill="#FFFFFF">★</text>
            <text x="341" y="100" fontSize="9" fontWeight="bold" fill="#0F172A">Rp 10 M Emisi</text>
          </g>
        </svg>
      </div>
    );
  }

  // Variant for Document Tracking
  if (variant === "tracking") {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 380 300" className="w-full h-auto drop-shadow-xl" fill="none">
          <defs>
            <linearGradient id="folderBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7E98FF" />
              <stop offset="100%" stopColor="#5170FF" />
            </linearGradient>
            <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0F172A" floodOpacity="0.1" />
            </filter>
          </defs>

          {/* Layered Document 1 (Back) */}
          <g transform="translate(60, 30) rotate(-6)" filter="url(#cardShadow)">
            <rect width="240" height="190" rx="18" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.5" />
            <rect x="20" y="24" width="70" height="10" rx="5" fill="#CBD5E1" />
            <rect x="20" y="44" width="150" height="6" rx="3" fill="#E2E8F0" />
            <rect x="20" y="58" width="120" height="6" rx="3" fill="#E2E8F0" />
          </g>

          {/* Layered Document 2 (Middle) */}
          <g transform="translate(70, 45) rotate(4)" filter="url(#cardShadow)">
            <rect width="240" height="190" rx="18" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
            <rect x="20" y="24" width="90" height="10" rx="5" fill="#93C5FD" />
            <rect x="20" y="44" width="160" height="6" rx="3" fill="#E2E8F0" />
            <rect x="20" y="58" width="130" height="6" rx="3" fill="#E2E8F0" />
          </g>

          {/* Front Primary Document Folder */}
          <g transform="translate(70, 60)" filter="url(#cardShadow)">
            <rect width="250" height="200" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
            
            {/* Header bar */}
            <rect x="20" y="20" width="100" height="12" rx="6" fill="#5170FF" />
            <rect x="180" y="20" width="50" height="14" rx="7" fill="#ECFDF5" />
            <text x="205" y="30" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#059669">Lengkap ✓</text>

            {/* Checklist items */}
            <g transform="translate(20, 50)">
              <rect width="210" height="32" rx="8" fill="#F8FAFC" stroke="#F1F5F9" />
              <circle cx="16" cy="16" r="6" fill="#10B981" />
              <path d="M13 16 L15 18 L19 14" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
              <text x="30" y="19" fontSize="10" fontWeight="bold" fill="#1E293B">Akta Pendirian PT</text>
              <text x="175" y="19" fontSize="9" fontWeight="semibold" fill="#059669">Valid</text>
            </g>

            <g transform="translate(20, 90)">
              <rect width="210" height="32" rx="8" fill="#F8FAFC" stroke="#F1F5F9" />
              <circle cx="16" cy="16" r="6" fill="#10B981" />
              <path d="M13 16 L15 18 L19 14" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
              <text x="30" y="19" fontSize="10" fontWeight="bold" fill="#1E293B">NIB OSS RBA Aktif</text>
              <text x="175" y="19" fontSize="9" fontWeight="semibold" fill="#059669">Valid</text>
            </g>

            <g transform="translate(20, 130)">
              <rect width="210" height="32" rx="8" fill="#F8FAFC" stroke="#F1F5F9" />
              <circle cx="16" cy="16" r="6" fill="#5170FF" />
              <path d="M13 16 L15 18 L19 14" stroke="#FFF" strokeWidth="1.2" strokeLinecap="round" />
              <text x="30" y="19" fontSize="10" fontWeight="bold" fill="#1E293B">Laporan Keuangan 2 Th</text>
              <text x="175" y="19" fontSize="9" fontWeight="semibold" fill="#5170FF">Siap Audit</text>
            </g>
          </g>

          {/* Floating Pill Seal */}
          <g transform="translate(245, 180)" className="animate-float-slow">
            <rect width="110" height="36" rx="18" fill="#5170FF" filter="url(#cardShadow)" />
            <text x="55" y="22" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#FFFFFF">
              100% Terverifikasi
            </text>
          </g>
        </svg>
      </div>
    );
  }

  // Variant for AI Assessment
  if (variant === "assessment") {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 380 300" className="w-full h-auto drop-shadow-xl" fill="none">
          <defs>
            <filter id="radarGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#5170FF" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Outer Scanner Radar Circles */}
          <circle cx="190" cy="150" r="110" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4 4" fill="none" />
          <circle cx="190" cy="150" r="85" stroke="#E2E8F0" strokeWidth="1" fill="none" />
          <circle cx="190" cy="150" r="60" stroke="#5170FF" strokeWidth="1.5" strokeOpacity="0.3" fill="#EEF2FF" />

          {/* Rotating Sweep Beam */}
          <g className="animate-radar-sweep" style={{ transformOrigin: "190px 150px" }}>
            <line x1="190" y1="150" x2="300" y2="150" stroke="#5170FF" strokeWidth="2" strokeOpacity="0.8" />
            <path d="M 190 150 L 300 150 A 110 110 0 0 0 268 72 Z" fill="#5170FF" fillOpacity="0.12" />
          </g>

          {/* Central AI Core Ring */}
          <circle cx="190" cy="150" r="42" fill="#FFFFFF" stroke="#5170FF" strokeWidth="3" filter="url(#radarGlow)" />
          <text x="190" y="146" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0F172A">
            88
          </text>
          <text x="190" y="160" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#5170FF">
            SCORE AI
          </text>

          {/* Metric Satellite Badges */}
          <g transform="translate(30, 70)" className="animate-float-slow">
            <rect width="105" height="32" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="16" cy="16" r="4" fill="#10B981" />
            <text x="26" y="20" fontSize="9" fontWeight="bold" fill="#0F172A">Rasio Likuiditas: 2.1x</text>
          </g>

          <g transform="translate(245, 60)" className="animate-float-reverse">
            <rect width="115" height="32" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="16" cy="16" r="4" fill="#5170FF" />
            <text x="26" y="20" fontSize="9" fontWeight="bold" fill="#0F172A">SAK EMKM: Sesuai</text>
          </g>

          <g transform="translate(240, 220)" className="animate-float-slow">
            <rect width="115" height="32" rx="16" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
            <circle cx="16" cy="16" r="4" fill="#10B981" />
            <text x="26" y="20" fontSize="9" fontWeight="bold" fill="#0F172A">Saham Ekuitas PT</text>
          </g>
        </svg>
      </div>
    );
  }

  // Variant for UKM Growth & Die-Cut Sticker Style (Inspirasi Givingly & Lando)
  if (variant === "growth") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <div className="absolute -inset-4 bg-gradient-to-tr from-emerald-400/20 via-blue-400/15 to-[#5170FF]/25 rounded-3xl blur-2xl -z-10" />
        <svg viewBox="0 0 420 320" className="w-full max-w-[420px] h-auto drop-shadow-xl animate-float-slow" fill="none">
          {/* Background Die-Cut Sticker Card */}
          <rect x="20" y="20" width="380" height="280" rx="32" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" filter="drop-shadow(0 15px 25px rgba(15, 23, 42, 0.08))" />
          
          {/* Header Tag */}
          <rect x="45" y="45" width="130" height="28" rx="14" fill="#EEF2FF" />
          <circle cx="60" cy="59" r="5" fill="#5170FF" />
          <text x="72" y="63" fontSize="11" fontWeight="bold" fill="#4338CA">UKM SCF EMISSION</text>

          {/* Growth Bar Chart 3D Cylinders */}
          {/* Bar 1: Seed */}
          <rect x="60" y="190" width="36" height="70" rx="18" fill="url(#lightBlueCapsule)" />
          <text x="78" y="275" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748B">Tahun 1</text>
          
          {/* Bar 2: Growth */}
          <rect x="120" y="140" width="36" height="120" rx="18" fill="url(#amberCapsule)" />
          <text x="138" y="275" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#64748B">Tahun 2</text>

          {/* Bar 3: SCF Scaled */}
          <rect x="180" y="90" width="40" height="170" rx="20" fill="url(#blueCapsule)" />
          <text x="200" y="275" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#5170FF">SCF Target</text>

          {/* 3D Floating Token / Coin (Givingly / Crowdfunding Style) */}
          <g transform="translate(250, 70)" className="animate-float-reverse">
            <circle cx="55" cy="55" r="45" fill="#10B981" stroke="#FFFFFF" strokeWidth="4" />
            <circle cx="55" cy="55" r="36" fill="#059669" />
            <text x="55" y="52" textAnchor="middle" fontSize="18" fontWeight="900" fill="#FFFFFF">Rp</text>
            <text x="55" y="68" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#A7F3D0">10 M</text>
            {/* Sparkles */}
            <circle cx="20" cy="20" r="3" fill="#FBBF24" />
            <circle cx="95" cy="25" r="4" fill="#60A5FA" />
          </g>

          {/* Floating Progress Pill (Givingly & Akcel Style) */}
          <g transform="translate(240, 195)" className="animate-float-slow">
            <rect width="145" height="65" rx="18" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />
            <text x="14" y="24" fontSize="10" fontWeight="bold" fill="#64748B">Terkumpul (Raised)</text>
            <text x="14" y="42" fontSize="14" fontWeight="900" fill="#0F172A">Rp 8.500.000.000</text>
            {/* Progress Bar */}
            <rect x="14" y="48" width="118" height="6" rx="3" fill="#E2E8F0" />
            <rect x="14" y="48" width="100" height="6" rx="3" fill="#10B981" />
          </g>
        </svg>
      </div>
    );
  }

  // Variant for SCF Indonesia Network Map (Inspirasi Akcel "Projects Around The World")
  if (variant === "network") {
    return (
      <div className={`relative flex items-center justify-center select-none ${className}`}>
        <div className="absolute -inset-4 bg-gradient-to-tr from-[#5170FF]/20 via-sky-400/15 to-indigo-600/20 rounded-3xl blur-2xl -z-10" />
        <svg viewBox="0 0 460 300" className="w-full max-w-[460px] h-auto drop-shadow-xl" fill="none">
          {/* Subtle Grid and Network lines */}
          <rect x="10" y="10" width="440" height="280" rx="28" fill="#0F172A" stroke="#1E293B" strokeWidth="2" />
          <circle cx="230" cy="150" r="120" stroke="#334155" strokeWidth="1" strokeDasharray="4 6" opacity="0.5" />
          <circle cx="230" cy="150" r="70" stroke="#5170FF" strokeWidth="1" strokeDasharray="3 4" opacity="0.6" />

          {/* Central Hub SCOUT Core */}
          <circle cx="230" cy="150" r="28" fill="url(#blueCapsule)" filter="drop-shadow(0 0 16px #5170FF)" />
          <text x="230" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FFFFFF">SCOUT</text>
          <text x="230" y="159" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#BFDBFE">HUB</text>

          {/* Regional SCF Nodes (Jakarta, Surabaya, Bandung, Medan, Bali) */}
          {/* Node 1: Jakarta */}
          <g transform="translate(140, 110)" className="animate-float-slow">
            <line x1="0" y1="0" x2="90" y2="40" stroke="#60A5FA" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="8" fill="#38BDF8" />
            <circle cx="0" cy="0" r="16" stroke="#38BDF8" strokeWidth="1.5" className="animate-ping opacity-30" />
            <rect x="-35" y="-30" width="70" height="20" rx="10" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-17" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#F8FAFC">DKI Jakarta</text>
          </g>

          {/* Node 2: Surabaya */}
          <g transform="translate(320, 170)" className="animate-float-reverse">
            <line x1="0" y1="0" x2="-90" y2="-20" stroke="#34D399" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="8" fill="#10B981" />
            <rect x="-35" y="-30" width="70" height="20" rx="10" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-17" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#F8FAFC">Surabaya</text>
          </g>

          {/* Node 3: Bandung */}
          <g transform="translate(180, 220)" className="animate-float-slow">
            <line x1="0" y1="0" x2="50" y2="-70" stroke="#FBBF24" strokeWidth="2" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="7" fill="#F59E0B" />
            <rect x="-30" y="-28" width="60" height="18" rx="9" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-16" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#F8FAFC">Bandung</text>
          </g>

          {/* Node 4: Medan */}
          <g transform="translate(90, 60)" className="animate-float-reverse">
            <line x1="0" y1="0" x2="140" y2="90" stroke="#818CF8" strokeWidth="1.5" strokeDasharray="3 3" />
            <circle cx="0" cy="0" r="6" fill="#818CF8" />
            <rect x="-25" y="-26" width="50" height="18" rx="9" fill="#1E293B" stroke="#334155" />
            <text x="0" y="-14" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#F8FAFC">Medan</text>
          </g>

          {/* Top Live Stats Badge */}
          <g transform="translate(260, 30)" className="animate-float-slow">
            <rect width="170" height="34" rx="17" fill="#1E293B" stroke="#5170FF" strokeWidth="1" />
            <circle cx="16" cy="17" r="4" fill="#10B981" className="animate-pulse" />
            <text x="28" y="21" fontSize="10" fontWeight="bold" fill="#FFFFFF">2.400+ UKM Siap Kurasi</text>
          </g>
        </svg>
      </div>
    );
  }

  // Variant for Platform Matchmaking
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 380 300" className="w-full h-auto drop-shadow-xl" fill="none">
        {/* Central UKM Node */}
        <circle cx="190" cy="150" r="32" fill="#5170FF" />
        <text x="190" y="148" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">PROFIL</text>
        <text x="190" y="160" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#FFFFFF">UKM</text>

        {/* Connecting Beams */}
        <line x1="190" y1="150" x2="80" y2="80" stroke="#5170FF" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
        <line x1="190" y1="150" x2="300" y2="80" stroke="#5170FF" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />
        <line x1="190" y1="150" x2="190" y2="250" stroke="#5170FF" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />

        {/* Platform 1 Node (Bizhare) */}
        <g transform="translate(40, 50)" className="animate-float-slow">
          <rect width="85" height="55" rx="16" fill="#FFFFFF" stroke="#5170FF" strokeWidth="1.5" />
          <text x="42" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0F172A">BIZHARE</text>
          <rect x="18" y="34" width="50" height="12" rx="6" fill="#ECFDF5" />
          <text x="43" y="43" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#059669">95% Match</text>
        </g>

        {/* Platform 2 Node (Santara) */}
        <g transform="translate(255, 50)" className="animate-float-reverse">
          <rect width="85" height="55" rx="16" fill="#FFFFFF" stroke="#5170FF" strokeWidth="1.5" />
          <text x="42" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0F172A">SANTARA</text>
          <rect x="18" y="34" width="50" height="12" rx="6" fill="#ECFDF5" />
          <text x="43" y="43" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#059669">92% Match</text>
        </g>

        {/* Platform 3 Node (Shafiq) */}
        <g transform="translate(145, 220)" className="animate-float-slow">
          <rect width="90" height="55" rx="16" fill="#FFFFFF" stroke="#5170FF" strokeWidth="1.5" />
          <text x="45" y="25" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0F172A">SHAFIQ</text>
          <rect x="20" y="34" width="50" height="12" rx="6" fill="#EFF6FF" />
          <text x="45" y="43" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#2563EB">Sukuk 98%</text>
        </g>
      </svg>
    </div>
  );
}
