import type { ServiceTierCode } from "../types";

export const TIER_ORDER: Record<ServiceTierCode, number> = {
  FREE: 1,
  PREMIUM: 2,
  CONSULTING: 3,
  FULL_SERVICE: 4,
};

export interface ScoutPackageCatalogItem {
  kode: ServiceTierCode;
  nama: string;
  urutan: number;
  priceMain: string;
  priceUnit?: string;
  priceSub: string;
  cocokUntuk: string;
  deskripsi: string;
  highlighted?: boolean;
  badge?: string;
  ctaLandingLabel: string;
}

/**
 * Sumber kebenaran tunggal paket layanan SCOUT sesuai Business Plan & US-38.
 * Digunakan seragam di Landing Page (#pricing), /paket, dan seluruh pengecekan UI.
 */
export const SCOUT_PACKAGES: ScoutPackageCatalogItem[] = [
  {
    kode: "FREE",
    nama: "FREE",
    urutan: 1,
    priceMain: "Gratis",
    priceSub: "Paket dasar untuk mengenal SCOUT",
    cocokUntuk: "Mengecek kesiapan awal",
    deskripsi: "Paket dasar untuk mengenal SCOUT dan mengecek kesiapan awal.",
    ctaLandingLabel: "Mulai Gratis",
  },
  {
    kode: "PREMIUM",
    nama: "PREMIUM",
    urutan: 2,
    priceMain: "Rp3 juta",
    priceUnit: "/ tahun",
    priceSub: "± Rp250 ribu per bulan",
    cocokUntuk: "Menyiapkan dokumen sendiri dengan bantuan AI",
    deskripsi: "Menyiapkan dokumen sendiri dengan bantuan AI, templat standar, dan matchmaking penuh.",
    highlighted: true,
    badge: "Paling Populer",
    ctaLandingLabel: "Pilih PREMIUM",
  },
  {
    kode: "CONSULTING",
    nama: "CONSULTING",
    urutan: 3,
    priceMain: "0,5%",
    priceUnit: "dari target dana",
    priceSub: "Min Rp7,5 juta · maks Rp15 juta · tanpa success fee",
    cocokUntuk: "Butuh bantuan profesional, sebagian proses tetap mandiri",
    deskripsi: "Butuh bantuan profesional peninjauan & perbaikan dokumen, sebagian proses tetap mandiri.",
    ctaLandingLabel: "Pilih CONSULTING",
  },
  {
    kode: "FULL_SERVICE",
    nama: "FULL-SERVICE",
    urutan: 4,
    priceMain: "1,5%",
    priceUnit: "biaya awal",
    priceSub: "Min Rp25 juta · maks Rp45 juta + success fee 1%",
    cocokUntuk: "Butuh pendampingan menyeluruh hingga pengajuan",
    deskripsi: "Pendampingan menyeluruh hingga pengajuan dan koordinasi langsung penyelenggara SCF.",
    ctaLandingLabel: "Pilih FULL-SERVICE",
  },
];

export const TIER_PRICING_MAP: Record<ServiceTierCode, ScoutPackageCatalogItem> = {
  FREE: SCOUT_PACKAGES[0],
  PREMIUM: SCOUT_PACKAGES[1],
  CONSULTING: SCOUT_PACKAGES[2],
  FULL_SERVICE: SCOUT_PACKAGES[3],
};

export interface ScoutFeatureMatrixItem {
  kodeFitur: string;
  namaFitur: string;
  tingkatPenuh: ServiceTierCode;
  versiDasarFree: boolean;
}

export const SCOUT_FEATURE_MATRIX: ScoutFeatureMatrixItem[] = [
  {
    kodeFitur: "F-03",
    namaFitur: "Checklist dokumen & skor kesiapan dasar",
    tingkatPenuh: "FREE",
    versiDasarFree: true,
  },
  {
    kodeFitur: "F-05",
    namaFitur: "Informasi penyelenggara SCF",
    tingkatPenuh: "FREE",
    versiDasarFree: true,
  },
  {
    kodeFitur: "F-06",
    namaFitur: "AI Document Assessment (Penilaian dokumen terperinci)",
    tingkatPenuh: "PREMIUM",
    versiDasarFree: true,
  },
  {
    kodeFitur: "F-32",
    namaFitur: "Rekomendasi perbaikan rinci",
    tingkatPenuh: "PREMIUM",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-35",
    namaFitur: "Kecocokan dengan penyelenggara SCF",
    tingkatPenuh: "PREMIUM",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-09",
    namaFitur: "Templat & panduan dokumen",
    tingkatPenuh: "PREMIUM",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-38",
    namaFitur: "Pendampingan konsultan profesional",
    tingkatPenuh: "CONSULTING",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-39",
    namaFitur: "Report detail penilaian AI (bisa diunduh)",
    tingkatPenuh: "PREMIUM",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-40",
    namaFitur: "Pengajuan Sertifikat Kesiapan SCF",
    tingkatPenuh: "PREMIUM",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-38-CERT",
    namaFitur: "Sertifikat & Laporan Kesiapan Terverifikasi SCOUT (Skor AI & Kecocokan SCF)",
    tingkatPenuh: "CONSULTING",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-38-FS",
    namaFitur: "Pendampingan menyeluruh & koordinasi penyelenggara",
    tingkatPenuh: "FULL_SERVICE",
    versiDasarFree: false,
  },
  {
    kodeFitur: "F-41",
    namaFitur: "Timeline progress UKM bertanggal",
    tingkatPenuh: "FREE",
    versiDasarFree: true,
  },
];

export function formatTierDisplayName(kode: ServiceTierCode): string {
  return kode === "FULL_SERVICE" ? "FULL-SERVICE" : kode;
}

export function formatJuta(amountRupiah: number): string {
  const juta = amountRupiah / 1_000_000;
  const formatted = Number.isInteger(juta)
    ? String(juta)
    : juta.toFixed(1).replace(".", ",");
  return `Rp${formatted} juta`;
}

export function formatTargetDanaShort(targetDana: number): string {
  if (targetDana >= 1_000_000_000) {
    const m = targetDana / 1_000_000_000;
    const formatted = Number.isInteger(m) ? String(m) : m.toFixed(1).replace(".", ",");
    return `Rp${formatted} miliar`;
  }
  return formatJuta(targetDana);
}

export function computeEstimatedCost(
  kode: ServiceTierCode,
  targetDana: number = 2_500_000_000
): { main: string; sub?: string } {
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
