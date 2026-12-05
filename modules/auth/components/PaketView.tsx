"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cancelPackagePaymentAction, confirmPackagePaymentAction, createPackagePaymentAction, getPendingPackagePaymentAction, PackagePayment } from "../actions";
import { UserProfile } from "../types";

interface PaketViewProps {
  user: UserProfile;
  currentTier: string;
}

export default function PaketView({ user, currentTier: initialTier }: PaketViewProps) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<"bulanan" | "tahunan">("tahunan");
  const [currentTier, setCurrentTier] = useState<string>(initialTier || "FREE");
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [payment, setPayment] = useState<PackagePayment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("QRIS");

  useEffect(() => {
    getPendingPackagePaymentAction().then((pending) => {
      if (pending) setPayment(pending);
    }).catch(() => {});
  }, []);

  const handleSelectPlan = (tier: "FREE" | "PREMIUM" | "CONSULTING") => {
    if (tier === "FREE") {
      setStatusMsg("Anda saat ini menggunakan paket Free.");
      return;
    }
    startTransition(async () => {
      const res = await createPackagePaymentAction(tier, billingCycle);
      if (res.success && res.payment) {
        setPayment(res.payment);
        setStatusMsg(res.message);
      } else {
        setStatusMsg(res.message);
      }
    });
  };

  const handlePay = () => {
    startTransition(async () => {
      const res = await confirmPackagePaymentAction(paymentMethod);
      if (res.success && res.tier) {
        setCurrentTier(res.tier);
        setPayment(null);
        setStatusMsg(res.message);
        router.refresh();
      } else {
        setStatusMsg(res.message);
      }
    });
  };

  const handleCancelPayment = () => {
    startTransition(async () => {
      const res = await cancelPackagePaymentAction();
      setPayment(null);
      setStatusMsg(res.message);
    });
  };

  const paymentPlanName = payment?.tier === "CONSULTING" ? "Konsultan" : "Pro";
  const tierLabel = currentTier === "CONSULTING" ? "Konsultan" : currentTier === "PREMIUM" ? "Pro" : "Free";

  const plans = [
    {
      tier: "FREE" as const,
      name: "Free",
      priceMonthly: "Rp 0",
      priceYearly: "Rp 0",
      period: "/ selamanya",
      desc: "Tahap cek sendiri untuk melihat kesiapan awal usaha.",
      journey: "Daftar → isi profil → upload dokumen → skor & checklist. Detail penyelenggara terkunci.",
      badge: null,
      highlighted: false,
      features: [
        "Isi profil & upload dokumen dasar",
        "Skor kesiapan & checklist awal",
        "Lihat katalog penyelenggara (detail terkunci)",
        "Panduan Dasar POJK No. 57/POJK.04/2020",
      ],
    },
    {
      tier: "PREMIUM" as const,
      name: "Pro",
      priceMonthly: "Rp 299.000",
      priceYearly: "Rp 249.000",
      period: "/ bulan",
      desc: "Tahap dibantu sistem setelah pembayaran berhasil.",
      journey: "Bayar → detail penyelenggara terbuka → rekomendasi kecocokan & saran perbaikan.",
      badge: "Paling Populer",
      highlighted: true,
      features: [
        "Semua fitur Free",
        "Saran perbaikan dari sistem",
        "Rekomendasi kecocokan penyelenggara",
        "Detail persyaratan & estimasi biaya penyelenggara",
        "Prioritas Dukungan Konsultasi Teknis",
      ],
    },
    {
      tier: "CONSULTING" as const,
      name: "Konsultan",
      priceMonthly: "Rp 899.000",
      priceYearly: "Rp 749.000",
      period: "/ bulan",
      desc: "Tahap didampingi konsultan sampai siap diajukan.",
      journey: "Semua fitur Pro → review 1-on-1 → siap diajukan ke penyelenggara.",
      badge: "Dengan Konsultan",
      highlighted: false,
      features: [
        "Semua fitur Pro",
        "Review dokumen & legalitas 1-on-1",
        "Review keuangan & prospektus",
        "Review pitch deck sebelum diajukan",
        "Pendamping khusus sampai siap diajukan",
      ],
    },
  ];

  const compareMatrix = [
    { feature: "Document Tracking & Checklist Berkas", basic: true, pro: true, enterprise: true },
    { feature: "Kalkulasi SCF Readiness Score (AI)", basic: true, pro: true, enterprise: true },
    { feature: "Detail Persyaratan & Tahapan 18 Penyelenggara OJK", basic: false, pro: true, enterprise: true },
    { feature: "Rekomendasi Platform Matchmaking", basic: "Terbatas", pro: "18 Penyelenggara", enterprise: "Prioritas Kurasi" },
    { feature: "Rekomendasi Korektif AI Lengkap", basic: false, pro: true, enterprise: true },
    { feature: "Pendampingan 1-on-1", basic: false, pro: false, enterprise: true },
    { feature: "SLA Dukungan Tim Pendamping", basic: "Komunitas", pro: "24 Jam", enterprise: "Prioritas Dedicated" },
  ];

  return (
    <div className="min-h-screen bg-[#F0F4FA] text-slate-800 pb-20 font-sans">
      {/* Header */}
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#5170FF] transition"
            >
              <span>←</span>
              <span>Kembali ke Dasbor</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 hidden sm:inline">
              Akun: <strong className="text-slate-900">{user.nama}</strong>
            </span>
            <span
              className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                currentTier === "CONSULTING"
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                  : currentTier === "PREMIUM"
                  ? "bg-amber-100 text-amber-800 border border-amber-300"
                  : "bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              Paket: {tierLabel}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-xs font-bold text-[#5170FF] mb-3 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#5170FF]" />
            Paket Layanan & Pendampingan SCOUT
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
            Bandingkan Paket & <span className="text-[#5170FF]">Tingkatkan Kesiapan UKM</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Perjalanannya: Free cek sendiri, Pro dibantu sistem setelah pembayaran, Konsultan didampingi 1-on-1 sampai siap diajukan.
          </p>

          {/* Billing Switcher */}
          <div className="mt-7 inline-flex items-center bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
            <button
              type="button"
              onClick={() => setBillingCycle("bulanan")}
              className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                billingCycle === "bulanan"
                  ? "bg-[#5170FF] text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Penagihan Bulanan
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle("tahunan")}
              className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                billingCycle === "tahunan"
                  ? "bg-[#5170FF] text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Penagihan Tahunan</span>
              <span className="text-[10px] bg-amber-300 text-slate-900 px-2 py-0.5 rounded-full font-extrabold">
                Hemat 20%
              </span>
            </button>
          </div>
        </div>

        {/* Status Notification */}
        {statusMsg && (
          <div className="max-w-2xl mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center justify-between gap-4 shadow-xs">
            <span>✓ {statusMsg}</span>
            <Link href="/dashboard" className="text-xs font-bold text-[#5170FF] hover:underline shrink-0">
              Kembali ke Dasbor →
            </Link>
          </div>
        )}


        {payment && (
          <div className="max-w-2xl mx-auto rounded-3xl border-2 border-[#5170FF] bg-white p-6 shadow-lg shadow-blue-500/10 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Pembayaran Paket</p>
                <h2 className="mt-1 text-xl font-black text-slate-900">{paymentPlanName}</h2>
                <p className="mt-1 text-xs text-slate-500">Order {payment.id} · Penagihan {payment.billing_cycle}</p>
              </div>
              <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-700">Menunggu pembayaran</span>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total bayar</span>
              <span className="text-lg font-black text-[#0D2063]">Rp {payment.amount.toLocaleString("id-ID")}</span>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800">Metode pembayaran</p>
              {["QRIS", "GoPay", "ShopeePay", "Transfer Bank"].map((method) => (
                <label key={method} className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-50">
                  <input type="radio" name="payment-method" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} className="accent-[#5170FF]" />
                  {method}
                </label>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-500">Simulasi pembayaran prototipe: QRIS, GoPay, ShopeePay, dan Transfer Bank hanya tampilan demo, tidak terhubung ke merchant asli. Paket aktif setelah Bayar Sekarang berhasil.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={handlePay} disabled={isPending} className="flex-1 rounded-xl bg-[#5170FF] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#3d57e8] disabled:opacity-60 cursor-pointer">{isPending ? "Memproses pembayaran..." : "Bayar Sekarang"}</button>
              <button type="button" onClick={handleCancelPayment} disabled={isPending} className="flex-1 rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 cursor-pointer">Batalkan</button>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => {
            const price = billingCycle === "tahunan" ? plan.priceYearly : plan.priceMonthly;
            const isActive = currentTier === plan.tier;
            return (
              <div
                key={plan.name}
                className={`relative rounded-3xl p-8 flex flex-col justify-between transition-all ${
                  plan.highlighted
                    ? "bg-white border-2 border-[#5170FF] shadow-xl shadow-blue-500/10"
                    : "bg-white border border-slate-200/90 shadow-sm"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-[#5170FF] px-4 py-1 text-[11px] font-black text-white uppercase tracking-wider shadow-sm">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  <div className="mb-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xl font-black text-slate-900">{plan.name}</h2>
                      {isActive && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5 min-h-[36px]">{plan.desc}</p>
                      <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2"><p className="text-[10px] font-black uppercase tracking-wider text-[#5170FF]">Perjalanan pengguna</p><p className="mt-1 text-xs leading-relaxed text-slate-600">{plan.journey}</p></div>
                  </div>

                  <div className="py-4 border-y border-slate-100 flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-slate-900">{price}</span>
                    <span className="text-xs text-slate-400 font-semibold">{plan.period}</span>
                  </div>

                  <div className="py-6 space-y-3">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Fitur Termasuk:</p>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-slate-600">
                        <span className="w-4 h-4 rounded-full bg-blue-50 text-[#5170FF] flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                          ✓
                        </span>
                        <span className="leading-relaxed">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isPending || isActive}
                  onClick={() => handleSelectPlan(plan.tier)}
                  className={`w-full py-3.5 px-6 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center transition-all cursor-pointer disabled:opacity-60 disabled:cursor-default ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : plan.highlighted
                      ? "bg-[#5170FF] text-white shadow-md shadow-[#5170FF]/25 hover:bg-[#3d57e8]"
                      : "bg-[#0D2063] text-white hover:bg-[#081545]"
                  }`}
                >
                  {isActive
                    ? "Paket Sedang Aktif"
                    : isPending
                    ? "Menyiapkan pembayaran..."
                    : plan.tier === "FREE"
                    ? "Paket Gratis"
                    : `Pilih ${plan.name} & Bayar`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-10 shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">Bandingkan Seluruh Fitur</h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Rincian komparasi kapabilitas di setiap paket pendampingan kurasi SCOUT.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 font-bold text-slate-700">Fitur & Layanan</th>
                  <th className="py-3.5 font-bold text-center">Free</th>
                  <th className="py-3.5 font-bold text-center text-[#5170FF]">Pro</th>
                  <th className="py-3.5 font-bold text-center">Konsultan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {compareMatrix.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 font-semibold text-slate-800 pr-4">{item.feature}</td>
                    <td className="py-3.5 text-center">
                      {typeof item.basic === "boolean" ? (
                        item.basic ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-blue-50 text-[#5170FF] items-center justify-center font-bold text-xs mx-auto">✓</span>
                        ) : (
                          <span className="text-slate-300 font-bold">—</span>
                        )
                      ) : (
                        <span className="font-semibold text-slate-600">{item.basic}</span>
                      )}
                    </td>
                    <td className="py-3.5 text-center bg-blue-50/20">
                      {typeof item.pro === "boolean" ? (
                        item.pro ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-[#5170FF] text-white items-center justify-center font-bold text-xs mx-auto shadow-xs">✓</span>
                        ) : (
                          <span className="text-slate-300 font-bold">—</span>
                        )
                      ) : (
                        <span className="font-bold text-[#5170FF]">{item.pro}</span>
                      )}
                    </td>
                    <td className="py-3.5 text-center">
                      {typeof item.enterprise === "boolean" ? (
                        item.enterprise ? (
                          <span className="inline-flex w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 items-center justify-center font-bold text-xs mx-auto">✓</span>
                        ) : (
                          <span className="text-slate-300 font-bold">—</span>
                        )
                      ) : (
                        <span className="font-semibold text-slate-800">{item.enterprise}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dedicated Pendampingan Section */}
        <section id="pendampingan" className="rounded-3xl border border-blue-200 bg-gradient-to-br from-[#0D2063] to-[#1D3B9E] p-8 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-100">
              Layanan Pendampingan Onboarding
            </span>
            <h3 className="text-2xl font-black">Butuh Bantuan Konsultan Khusus SCF?</h3>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              Dengan paket Konsultan, tim SCOUT meninjau langsung legalitas, laporan keuangan, prospektus, dan pitch deck sebelum diajukan ke penyelenggara SCF berizin OJK.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              disabled={isPending || currentTier === "CONSULTING"}
              onClick={() => handleSelectPlan("CONSULTING")}
              className="rounded-xl bg-white px-6 py-3 text-xs sm:text-sm font-black text-[#0D2063] shadow-md hover:bg-blue-50 transition cursor-pointer disabled:opacity-70"
            >
              {currentTier === "CONSULTING" ? "✓ Konsultan Aktif" : "Pilih Konsultan & Bayar"}
            </button>
            <Link
              href="/dashboard"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition"
            >
              Ke Dasbor
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
