"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getPaketPageDataAction, logoutAction, upgradeTierAction } from "../actions";
import type {
  FiturTingkatRecord,
  PaketLayananRecord,
  PaketPageData,
  ServiceTierCode,
  UserProfile,
} from "../types";

interface PaketViewProps {
  user: UserProfile;
  initialData: PaketPageData;
}

const TIER_ORDER: Record<ServiceTierCode, number> = {
  FREE: 1,
  PREMIUM: 2,
  CONSULTING: 3,
  FULL_SERVICE: 4,
};

interface TierPricingMeta {
  priceMain: string;
  priceUnit?: string;
  priceSub: string;
  cocokUntuk: string;
}

const TIER_PRICING_META: Record<ServiceTierCode, TierPricingMeta> = {
  FREE: {
    priceMain: "Gratis",
    priceSub: "Paket dasar untuk mengenal SCOUT",
    cocokUntuk: "Mengecek kesiapan awal",
  },
  PREMIUM: {
    priceMain: "Rp3 juta",
    priceUnit: "/ tahun",
    priceSub: "± Rp250 ribu per bulan",
    cocokUntuk: "Menyiapkan dokumen sendiri dengan bantuan AI",
  },
  CONSULTING: {
    priceMain: "0,5%",
    priceUnit: "dari target dana",
    priceSub: "Min Rp7,5 juta · maks Rp15 juta · tanpa success fee",
    cocokUntuk: "Butuh bantuan profesional, sebagian proses tetap mandiri",
  },
  FULL_SERVICE: {
    priceMain: "1,5%",
    priceUnit: "biaya awal",
    priceSub: "Min Rp25 juta · maks Rp45 juta + success fee 1%",
    cocokUntuk: "Butuh pendampingan menyeluruh hingga pengajuan",
  },
};

function formatTierDisplayName(kode: ServiceTierCode): string {
  return kode === "FULL_SERVICE" ? "FULL-SERVICE" : kode;
}

function formatJuta(amountRupiah: number): string {
  const juta = amountRupiah / 1_000_000;
  const formatted = Number.isInteger(juta)
    ? String(juta)
    : juta.toFixed(1).replace(".", ",");
  return `Rp${formatted} juta`;
}

function formatTargetDanaShort(targetDana: number): string {
  if (targetDana >= 1_000_000_000) {
    const m = targetDana / 1_000_000_000;
    const formatted = Number.isInteger(m) ? String(m) : m.toFixed(1).replace(".", ",");
    return `Rp${formatted} miliar`;
  }
  return formatJuta(targetDana);
}

const PAYMENT_METHODS = ["QRIS", "GoPay", "ShopeePay", "Transfer Bank"] as const;
type PaymentMethod = (typeof PAYMENT_METHODS)[number];

function computePaymentTotal(kode: ServiceTierCode, targetDana: number): number {
  if (kode === "PREMIUM") return 3_000_000;
  if (kode === "CONSULTING") return Math.min(15_000_000, Math.max(7_500_000, Math.round(targetDana * 0.005)));
  if (kode === "FULL_SERVICE") return Math.min(45_000_000, Math.max(25_000_000, Math.round(targetDana * 0.015)));
  return 0;
}

function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

function computeEstimatedCost(kode: ServiceTierCode, targetDana: number): { main: string; sub?: string } {
  if (kode === "FREE") return { main: "Rp0" };
  if (kode === "PREMIUM") return { main: "Rp3 juta / tahun" };
  if (kode === "CONSULTING") {
    const raw = targetDana * 0.005;
    const clamped = Math.min(15_000_000, Math.max(7_500_000, raw));
    return { main: `± ${formatJuta(clamped)}` };
  }
  const raw = targetDana * 0.015;
  const clamped = Math.min(45_000_000, Math.max(25_000_000, raw));
  return {
    main: `± ${formatJuta(clamped)}`,
    sub: "+ 1% dari dana terhimpun",
  };
}

function CheckIcon() {
  return (
    <span
      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/70 text-[11px] font-black"
      aria-label="Tersedia"
    >
      ✓
    </span>
  );
}

export default function PaketView({ user, initialData }: PaketViewProps) {
  const router = useRouter();
  const [packages, setPackages] = useState<PaketLayananRecord[]>(initialData.packages || []);
  const [features, setFeatures] = useState<FiturTingkatRecord[]>(initialData.features || []);
  const [currentTier, setCurrentTier] = useState<ServiceTierCode>(initialData.currentTier || "FREE");
  const [targetDana, setTargetDana] = useState<number>(initialData.targetDana || 2_500_000_000);

  // State P1 (loading), P2 (error), P4 (confirm modal), P5 (success modal)
  const [isReloading, setIsReloading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmTargetPkg, setConfirmTargetPkg] = useState<PaketLayananRecord | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [hasConflict, setHasConflict] = useState(false);
  const [successUpgradedPkg, setSuccessUpgradedPkg] = useState<PaketLayananRecord | null>(null);
  const [payStep, setPayStep] = useState<1 | 2 | 3 | 4>(1);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("QRIS");
  const [pin, setPin] = useState("");
  const [simulateFail, setSimulateFail] = useState(false);
  const [payResult, setPayResult] = useState<"success" | "failed" | null>(null);
  const [payReference, setPayReference] = useState("");
  const [isSubmitting, startSubmit] = useTransition();
  const [, startLogout] = useTransition();

  const currentOrder = TIER_ORDER[currentTier] || 1;

  const unlockedFeaturesForTarget = useMemo(() => {
    if (!confirmTargetPkg) return [];
    const targetOrder = TIER_ORDER[confirmTargetPkg.kode];
    return features.filter((f) => {
      const reqOrder = TIER_ORDER[f.tingkat_penuh];
      return reqOrder > currentOrder && reqOrder <= targetOrder;
    });
  }, [confirmTargetPkg, features, currentOrder]);

  const handleReloadData = async () => {
    if (isReloading) return;
    setIsReloading(true);
    setLoadError(null);
    try {
      const fresh = await getPaketPageDataAction();
      if (!fresh || !fresh.packages || fresh.packages.length === 0) {
        setLoadError("Data paket layanan gagal dimuat. Periksa koneksi internet Anda lalu coba lagi.");
      } else {
        setPackages(fresh.packages);
        setFeatures(fresh.features);
        setCurrentTier(fresh.currentTier);
        setTargetDana(fresh.targetDana || 2_500_000_000);
      }
    } catch {
      setLoadError("Periksa koneksi internet Anda lalu coba lagi.");
    } finally {
      setIsReloading(false);
    }
  };

  const handleOpenConfirm = (pkg: PaketLayananRecord) => {
    if (TIER_ORDER[pkg.kode] <= currentOrder) return;
    setConfirmError(null);
    setHasConflict(false);
    setPayStep(1);
    setPayMethod("QRIS");
    setPin("");
    setSimulateFail(false);
    setPayResult(null);
    setPayReference(`SCOUT-${Date.now()}`);
    setConfirmTargetPkg(pkg);
  };

  const closePayment = () => {
    setConfirmTargetPkg(null);
    setConfirmError(null);
    setPin("");
    setPayResult(null);
    setPayStep(1);
  };

  const handleConfirmUpgrade = () => {
    if (!confirmTargetPkg || isSubmitting) return;
    setConfirmError(null);
    setHasConflict(false);

    if (simulateFail) {
      setPayResult("failed");
      setPayStep(4);
      return;
    }

    startSubmit(async () => {
      try {
        const res = await upgradeTierAction(confirmTargetPkg.kode);
        if (!res.success) {
          setConfirmError(res.message || "Gagal memproses pembayaran simulasi.");
          if (res.conflict && res.currentTier) {
            setHasConflict(true);
            setCurrentTier(res.currentTier);
          }
          setPayResult("failed");
          setPayStep(4);
          return;
        }
        const newTier = res.upgradedTo || confirmTargetPkg.kode;
        setCurrentTier(newTier);
        setPayResult("success");
        setPayStep(4);
        router.refresh();
      } catch {
        setConfirmError("Koneksi terputus saat memproses pembayaran simulasi. Silakan coba lagi.");
        setPayResult("failed");
        setPayStep(4);
      }
    });
  };

  const handlePinKey = (key: string) => {
    if (isSubmitting) return;
    if (key === "reset") {
      setPin("");
      return;
    }
    if (key === "delete") {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    setPin((prev) => {
      const next = `${prev}${key}`.slice(0, 6);
      if (next.length === 6) {
        window.setTimeout(() => handleConfirmUpgrade(), 250);
      }
      return next;
    });
  };

  const handleCloseSuccess = () => {
    setSuccessUpgradedPkg(null);
    router.refresh();
  };

  const handleLogout = () => {
    startLogout(async () => {
      await logoutAction();
    });
  };

  const isHighestTier = currentTier === "FULL_SERVICE";

  return (
    <div className="min-h-screen bg-[#EEF2FB] text-slate-800 font-sans pb-20">
      {/* 1. TOP NAVBAR sesuai Mockup 4 */}
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-3 cursor-pointer group shrink-0">
              <img
                src="/logo.png"
                alt="SCOUT Logo"
                className="h-7 w-auto object-contain transition-transform group-hover:scale-105"
              />
              <span className="text-slate-300 hidden sm:inline">|</span>
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase hidden sm:inline">
                SCF ACCELERATOR
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Link href="/dashboard" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Dasbor
              </Link>
              <Link href="/checklist" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Checklist Dokumen
              </Link>
              <Link href="/matchmaking" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Penyelenggara SCF
              </Link>
              <Link href="/pendampingan" className="px-3 py-1.5 rounded-full hover:text-[#5170FF] transition">
                Pendampingan
              </Link>
              <Link href="/paket" className="px-3.5 py-1.5 rounded-full bg-blue-50 text-[#5170FF] font-bold">
                Paket Layanan
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold text-slate-700 hidden sm:inline">{user.nama}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-rose-600 hover:text-rose-700 font-bold px-2 py-1 cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-1.5 flex items-center gap-1.5">
              <Link href="/dashboard" className="hover:text-[#5170FF]">Dasbor</Link>
              <span>/</span>
              <span className="text-slate-600 font-semibold">Paket Layanan</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D2063] tracking-tight">
              Paket Layanan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Bandingkan paket dan coba upgrade untuk menemukan yang paling sesuai dengan kebutuhan usaha Anda.
            </p>
          </div>

          {isHighestTier && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 self-start sm:self-auto">
              <span>✓</span>
              <span>Anda sudah berada di paket tertinggi</span>
            </div>
          )}
        </div>

        {/* Banner Informasi Simulasi (US-38 AC5) */}
        <div
          role="note"
          className="rounded-xl bg-[#E8EEF9] border border-blue-200/70 px-4 py-3 text-xs text-slate-700 flex items-start sm:items-center gap-2.5"
        >
          <span className="w-5 h-5 rounded-full border border-slate-400 text-slate-600 flex items-center justify-center text-[11px] font-bold shrink-0">
            i
          </span>
          <span>
            <strong className="text-[#0D2063]">Pembayaran nyata belum tersedia.</strong>{" "}
            Pembayaran di halaman ini simulasi prototipe: paket aktif hanya setelah tahap PIN berhasil.
          </span>
        </div>

        {/* P1: Skeleton Loader */}
        {isReloading && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 animate-pulse" aria-busy="true">
            <div className="h-6 w-48 bg-slate-200 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-64 rounded-xl bg-slate-100" />
              ))}
            </div>
          </div>
        )}

        {/* P2: Halaman Gagal Dimuat */}
        {!isReloading && loadError && (
          <div className="bg-white rounded-2xl border border-amber-200 p-10 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-xl">
              ⚠
            </div>
            <h2 className="text-base font-extrabold text-[#0D2063]">Halaman paket gagal dimuat</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">{loadError}</p>
            <button
              type="button"
              disabled={isReloading}
              onClick={handleReloadData}
              className="px-5 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
            >
              Coba lagi
            </button>
          </div>
        )}

        {/* P3: Perbandingan 4 Paket (Desktop Table + Mobile Cards) */}
        {!isReloading && !loadError && (
          <>
            {/* DESKTOP TABLE (Persis Mockup 4) */}
            <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200/80">
                    <th className="p-6 align-bottom w-[26%] text-xs font-bold text-slate-600 sticky left-0 bg-white z-10">
                      Fitur
                    </th>
                    {packages.map((pkg) => {
                      const meta = TIER_PRICING_META[pkg.kode];
                      const pkgOrder = TIER_ORDER[pkg.kode];
                      const isCurrent = pkg.kode === currentTier;
                      const isLower = pkgOrder < currentOrder;
                      const isHigher = pkgOrder > currentOrder;

                      return (
                        <th
                          key={pkg.id}
                          className={`p-6 align-top text-center w-[18.5%] transition ${
                            isCurrent ? "bg-blue-50/45" : "bg-white"
                          }`}
                        >
                          <div className="text-xs font-extrabold tracking-wider uppercase text-[#0D2063]">
                            {pkg.nama}
                          </div>
                          <div className="mt-2.5 flex items-baseline justify-center gap-1 flex-wrap">
                            <span className="text-xl lg:text-2xl font-black text-[#0D2063]">
                              {meta.priceMain}
                            </span>
                            {meta.priceUnit && (
                              <span className="text-[11px] font-medium text-slate-500">
                                {meta.priceUnit}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-normal text-slate-500 mt-1.5 min-h-[32px] leading-snug">
                            {meta.priceSub}
                          </p>

                          <div className="mt-4 min-h-[38px] flex items-center justify-center">
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                                <span aria-hidden="true">✓</span>
                                <span>Paket Anda saat ini</span>
                              </span>
                            )}
                            {isLower && (
                              <span className="text-[11px] font-medium text-slate-400">
                                Paket di bawah Anda
                              </span>
                            )}
                            {isHigher && (
                              <button
                                type="button"
                                onClick={() => handleOpenConfirm(pkg)}
                                aria-label={`${pkg.nama}, paket yang lebih tinggi, tombol Pilih`}
                                className="px-6 py-2 rounded-xl border border-slate-300 bg-white hover:border-[#0D2063] hover:bg-[#0D2063] hover:text-white text-xs font-bold text-[#0D2063] transition cursor-pointer shadow-2xs"
                              >
                                Pilih
                              </button>
                            )}
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-xs">
                  {/* Baris Cocok Untuk */}
                  <tr>
                    <td className="px-6 py-4 font-bold text-[#0D2063] sticky left-0 bg-white z-10">
                      Cocok untuk
                    </td>
                    {packages.map((pkg) => {
                      const isCurrent = pkg.kode === currentTier;
                      return (
                        <td
                          key={pkg.id}
                          className={`px-5 py-4 text-center text-[11px] text-slate-600 leading-relaxed ${
                            isCurrent ? "bg-blue-50/45" : ""
                          }`}
                        >
                          {TIER_PRICING_META[pkg.kode].cocokUntuk}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Baris Fitur dari tabel fitur_tingkat */}
                  {features.map((feat) => {
                    const reqOrder = TIER_ORDER[feat.tingkat_penuh];
                    return (
                      <tr key={feat.id} className="hover:bg-slate-50/50 transition">
                        <td className="px-6 py-4 font-semibold text-[#0D2063] sticky left-0 bg-white z-10">
                          {feat.nama_fitur}
                        </td>
                        {packages.map((pkg) => {
                          const pkgOrder = TIER_ORDER[pkg.kode];
                          const isIncluded =
                            pkgOrder >= reqOrder ||
                            (pkg.kode === "FREE" && Boolean(feat.versi_dasar_free));
                          const isCurrent = pkg.kode === currentTier;
                          return (
                            <td
                              key={pkg.id}
                              className={`px-5 py-4 text-center ${
                                isCurrent ? "bg-blue-50/45" : ""
                              }`}
                            >
                              {isIncluded ? (
                                <CheckIcon />
                              ) : (
                                <span className="text-slate-300 font-semibold" aria-label="Tidak termasuk">
                                  –
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}

                  {/* Baris Perkiraan Biaya Indikatif (Simulasi) */}
                  <tr className="border-t border-slate-200 bg-slate-50/40">
                    <td className="px-6 py-5 sticky left-0 bg-slate-50/95 z-10">
                      <div className="font-bold text-[#0D2063]">
                        Perkiraan biaya untuk target {formatTargetDanaShort(targetDana)}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Indikatif, simulasi</div>
                    </td>
                    {packages.map((pkg) => {
                      const est = computeEstimatedCost(pkg.kode, targetDana);
                      const isCurrent = pkg.kode === currentTier;
                      return (
                        <td
                          key={pkg.id}
                          className={`px-5 py-5 text-center ${
                            isCurrent ? "bg-blue-50/55" : ""
                          }`}
                        >
                          <div className="font-extrabold text-[#0D2063] text-xs">{est.main}</div>
                          {est.sub && (
                            <div className="text-[11px] text-slate-500 mt-0.5">{est.sub}</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* MOBILE STACKED CARDS (Wireframe US-38 Section 6 P3a/P3b) */}
            <div className="md:hidden space-y-4">
              {packages.map((pkg) => {
                const meta = TIER_PRICING_META[pkg.kode];
                const pkgOrder = TIER_ORDER[pkg.kode];
                const isCurrent = pkg.kode === currentTier;
                const isLower = pkgOrder < currentOrder;
                const isHigher = pkgOrder > currentOrder;
                const est = computeEstimatedCost(pkg.kode, targetDana);

                return (
                  <div
                    key={pkg.id}
                    className={`rounded-2xl bg-white p-5 space-y-4 border shadow-xs ${
                      isCurrent ? "border-[#5170FF] ring-2 ring-[#5170FF]/15" : "border-slate-200/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#0D2063] uppercase tracking-wider">
                          {pkg.nama}
                        </h2>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="text-xl font-black text-[#0D2063]">{meta.priceMain}</span>
                          {meta.priceUnit && (
                            <span className="text-[11px] text-slate-500">{meta.priceUnit}</span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{meta.priceSub}</p>
                      </div>

                      {isCurrent && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
                          ✓ Paket Anda
                        </span>
                      )}
                      {isLower && (
                        <span className="text-[11px] text-slate-400 font-medium shrink-0">
                          Paket di bawah Anda
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3.5 py-2.5">
                      <span className="font-bold text-[#0D2063]">Cocok untuk: </span>
                      {meta.cocokUntuk}
                    </p>

                    <ul className="space-y-2 text-xs">
                      {features.map((feat) => {
                        const reqOrder = TIER_ORDER[feat.tingkat_penuh];
                        const isIncluded =
                          pkgOrder >= reqOrder ||
                          (pkg.kode === "FREE" && Boolean(feat.versi_dasar_free));
                        return (
                          <li key={feat.id} className="flex items-start gap-2.5">
                            {isIncluded ? (
                              <span className="text-emerald-600 font-black shrink-0" aria-hidden="true">✓</span>
                            ) : (
                              <span className="text-slate-300 font-bold shrink-0" aria-hidden="true">✗</span>
                            )}
                            <span className={isIncluded ? "text-slate-700 font-medium" : "text-slate-400"}>
                              {feat.nama_fitur}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Perkiraan biaya (simulasi):</span>
                      <span className="font-extrabold text-[#0D2063]">{est.main}</span>
                    </div>

                    {isHigher && (
                      <button
                        type="button"
                        onClick={() => handleOpenConfirm(pkg)}
                        aria-label={`${pkg.nama}, paket yang lebih tinggi, tombol Pilih`}
                        className="w-full py-2.5 px-4 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer"
                      >
                        Pilih
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* =====================================================================
          P4: MODAL RINGKASAN UPGRADE (SIMULASI) — Persis Mockup 3 Panel 1
         ===================================================================== */}
      {confirmTargetPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-confirm-title"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5170FF]">Tahap {payStep} / 4</p>
              <h2 id="upgrade-confirm-title" className="text-xl font-extrabold text-[#0D2063]">
                {payStep === 1 ? "Pilih Metode Pembayaran" : payStep === 2 ? "Konfirmasi Rincian" : payStep === 3 ? "Masukkan PIN" : payResult === "success" ? "Pembayaran Berhasil" : "Pembayaran Belum Berhasil"}
              </h2>
            </div>

            <div className="flex items-center gap-4 flex-wrap">
              <div>
                <div className="text-[11px] font-medium text-slate-500">Paket saat ini</div>
                <div className="text-base sm:text-lg font-black text-[#0D2063]">{formatTierDisplayName(currentTier)}</div>
              </div>
              <span className="text-slate-400 text-lg font-bold" aria-hidden="true">→</span>
              <div>
                <div className="text-[11px] font-medium text-slate-500">Paket baru</div>
                <div className="text-base sm:text-lg font-black text-[#0D2063]">{confirmTargetPkg.nama}</div>
              </div>
            </div>

            {payStep === 1 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#F4F7FC] border border-slate-200/70 px-4 py-3.5 text-xs text-slate-700 leading-relaxed">
                  Total pembayaran simulasi: <strong className="text-[#0D2063]">{formatRupiah(computePaymentTotal(confirmTargetPkg.kode, targetDana))}</strong>. Paket belum aktif sebelum PIN berhasil.
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {PAYMENT_METHODS.map((method) => (
                    <button key={method} type="button" onClick={() => setPayMethod(method)} className={`rounded-xl border px-4 py-3 text-xs font-bold transition cursor-pointer ${payMethod === method ? "border-[#5170FF] bg-blue-50 text-[#0D2063]" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"}`}>
                      {method}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">Simulasi prototipe, tidak terhubung ke merchant asli.</p>
              </div>
            )}

            {payStep === 2 && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-2">
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Paket</span><strong className="text-[#0D2063]">{confirmTargetPkg.nama}</strong></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Metode</span><strong className="text-[#0D2063]">{payMethod}</strong></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Nomor referensi</span><strong className="text-[#0D2063]">{payReference}</strong></div>
                  <div className="flex justify-between gap-3 border-t border-slate-200 pt-2"><span className="text-slate-500">Total</span><strong className="text-[#0D2063]">{formatRupiah(computePaymentTotal(confirmTargetPkg.kode, targetDana))}</strong></div>
                </div>
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">FITUR YANG TERBUKA</div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-700">
                    {unlockedFeaturesForTarget.map((f) => (<li key={f.id}>{f.nama_fitur}</li>))}
                  </ul>
                </div>
              </div>
            )}

            {payStep === 3 && (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-black tracking-[0.5em] text-[#0D2063]">{pin.padEnd(6, "•")}</div>
                  <p className="mt-1 text-[11px] text-slate-500">{pin.length}/6 digit · {payMethod} · {formatRupiah(computePaymentTotal(confirmTargetPkg.kode, targetDana))}</p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "reset", "0", "delete"].map((key) => (
                    <button key={key} type="button" onClick={() => handlePinKey(key)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-[#0D2063] hover:bg-slate-50 cursor-pointer">
                      {key === "reset" ? "Reset" : key === "delete" ? "⌫" : key}
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <input type="checkbox" checked={simulateFail} onChange={(e) => setSimulateFail(e.target.checked)} className="h-4 w-4 accent-[#0D2063]" />
                  Simulasikan pembayaran gagal
                </label>
                {isSubmitting && <p className="text-xs font-semibold text-slate-500">Memproses pembayaran...</p>}
              </div>
            )}

            {payStep === 4 && (
              <div className="space-y-4 text-center">
                <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-black ${payResult === "success" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-rose-50 text-rose-600 border border-rose-200"}`}>{payResult === "success" ? "✓" : "!"}</div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {payResult === "success" ? `Paket ${confirmTargetPkg.nama} sudah aktif.` : "Paket belum aktif. Silakan coba lagi atau batalkan pembayaran."}
                </p>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs space-y-2">
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Nomor referensi</span><strong className="text-[#0D2063]">{payReference}</strong></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Metode</span><strong className="text-[#0D2063]">{payMethod}</strong></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Total</span><strong className="text-[#0D2063]">{formatRupiah(computePaymentTotal(confirmTargetPkg.kode, targetDana))}</strong></div>
                </div>
              </div>
            )}

            {confirmError && payStep !== 4 && (
              <div role="alert" className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-3">
                <span>{confirmError}</span>
                {hasConflict && (
                  <button type="button" onClick={() => { closePayment(); handleReloadData(); }} className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 font-bold text-[#0D2063] shrink-0 cursor-pointer">Muat Ulang</button>
                )}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
              {payStep === 1 && (
                <>
                  <button type="button" disabled={isSubmitting} onClick={closePayment} className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0D2063] transition cursor-pointer disabled:opacity-50">Batal</button>
                  <button type="button" onClick={() => setPayStep(2)} className="px-6 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer">Lanjutkan</button>
                </>
              )}
              {payStep === 2 && (
                <>
                  <button type="button" onClick={() => setPayStep(1)} className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0D2063] transition cursor-pointer">Kembali</button>
                  <button type="button" onClick={() => setPayStep(3)} className="px-6 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer">Lanjutkan</button>
                </>
              )}
              {payStep === 3 && (
                <button type="button" disabled={isSubmitting} onClick={() => { setPin(""); setPayStep(2); }} className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0D2063] transition cursor-pointer disabled:opacity-50">Kembali</button>
              )}
              {payStep === 4 && payResult === "failed" && (
                <>
                  <button type="button" onClick={closePayment} className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-[#0D2063] transition cursor-pointer">Batal</button>
                  <button type="button" onClick={() => { setPin(""); setPayResult(null); setConfirmError(null); setPayStep(3); }} className="px-6 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer">Coba Lagi</button>
                </>
              )}
              {payStep === 4 && payResult === "success" && (
                <button type="button" onClick={closePayment} className="px-6 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer">Selesai</button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          P5: MODAL UPGRADE SIMULASI BERHASIL — Persis Mockup 3 Panel 2
         ===================================================================== */}
      {successUpgradedPkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upgrade-success-title"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-black">
              ✓
            </div>
            <h2 id="upgrade-success-title" className="text-xl font-extrabold text-[#0D2063]">
              Upgrade simulasi berhasil
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Ini hanya simulasi. Tidak ada pembayaran yang diproses.
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#0D2063]">
              Fitur paket {successUpgradedPkg.nama} kini terbuka.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCloseSuccess}
                className="px-7 py-2.5 rounded-xl bg-[#0D2063] hover:bg-[#081545] text-white text-xs font-bold transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
