import { createHash } from "node:crypto";
import type { AssessmentReportData, VerifiedReportData } from "../types";
import { ScoutPdfDocument } from "./pdf-builder";
import { formatTanggalID } from "./progress";

export function buildCertificateIdentifiers(
  userId: string,
  assessmentId: string,
  referenceDateIso: string
): { certificateNo: string; verificationHash: string; issuedAtLabel: string } {
  const parsed = new Date(referenceDateIso || Date.now());
  const safeDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const yyyy = safeDate.getUTCFullYear();
  const mm = String(safeDate.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(safeDate.getUTCDate()).padStart(2, "0");

  const digest = createHash("sha256")
    .update(`${userId}:${assessmentId}:${yyyy}${mm}${dd}:SCOUT-VERIFIED-REPORT`)
    .digest("hex")
    .toUpperCase();

  const verificationHash = digest.slice(0, 12);
  const certificateNo = `SCOUT-CERT-${yyyy}${mm}${dd}-${verificationHash.slice(0, 6)}`;
  const issuedAtLabel = safeDate.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return { certificateNo, verificationHash, issuedAtLabel };
}

function formatRupiahShort(amount: number): string {
  if (!amount) return "Rp0";
  if (amount >= 1_000_000_000) {
    const val = amount / 1_000_000_000;
    return `Rp${Number.isInteger(val) ? val : val.toFixed(1).replace(".", ",")} Miliar`;
  }
  const jt = Math.round(amount / 1_000_000);
  return `Rp${jt.toLocaleString("id-ID")} Juta`;
}

/**
 * Menghasilkan file PDF Sertifikat & Laporan Kesiapan Terverifikasi SCOUT
 * berlogo resmi SCOUT khusus paket CONSULTING dan FULL-SERVICE.
 */
export function buildVerifiedReportPdfBuffer(report: VerifiedReportData): Buffer {
  const tierLabel = report.userTier === "FULL_SERVICE" ? "FULL-SERVICE" : report.userTier;
  const doc = new ScoutPdfDocument();

  doc.drawTopHeader({
    badge: `TERVERIFIKASI SCOUT * PAKET ${tierLabel}`,
    title: "Sertifikat & Laporan Kesiapan SCF",
    subtitle: "Evaluasi Kelayakan Dokumen AI & Pemetaan Penyelenggara Securities Crowdfunding",
    rightMetaLines: [
      `No: ${report.certificateNo}`,
      `Kode: ${report.verificationHash}`,
      `Terbit: ${report.issuedAtLabel}`,
    ],
  });

  doc.drawIdentityAndScore({
    identitas: [
      { label: "Nama Usaha", value: report.profile?.nama_bisnis || "-" },
      { label: "Pemilik / PIC", value: report.user.nama },
      { label: "Badan Hukum", value: report.profile?.badan_hukum || "-" },
      { label: "Sektor Usaha", value: report.profile?.sektor || "-" },
      { label: "Target Pendanaan", value: formatRupiahShort(report.profile?.kebutuhan_dana || 0) },
      { label: "Preferensi Efek", value: report.profile?.jenis_efek || "Sesuai rekomendasi" },
    ],
    skor: report.assessment?.skor ?? 0,
    kategori: report.assessment?.kategori || "-",
    skorNote: `Ringkasan berkas: ${report.documentSummary.lengkap} dari ${report.documentSummary.total} dokumen sesuai, ${report.documentSummary.revisi} perlu revisi, ${report.documentSummary.belumUnggah} belum diunggah.`,
    extraStatusLabel: `Verifikasi: ${report.verificationHash}`,
  });

  if (report.assessment?.details?.length) {
    doc.drawSectionTitle("1. Rincian Penilaian Dokumen oleh AI");
    doc.drawTable(
      ["Aspek Evaluasi", "Skor", "Status", "Temuan Analisis"],
      [140, 48, 82, 237],
      report.assessment.details.map((d) => [
        d.namaKategori,
        `${d.skorDokumen}/100`,
        d.statusDokumen,
        d.temuan || "Dokumen telah dievaluasi sesuai standar pra-kurasi.",
      ])
    );
  }

  doc.drawSectionTitle("2. Rekomendasi Kecocokan Penyelenggara SCF Berizin OJK");
  if (report.topMatchmaking.length > 0) {
    doc.drawBulletCards(
      report.topMatchmaking.slice(0, 5).map((m) => ({
        title: `#${m.peringkat} ${m.nama}${m.isPalingCocok ? " (PALING COCOK)" : ""}`,
        badge: `${m.persentaseKecocokan}% (${m.tingkatKompatibilitas})`,
        body: `Estimasi biaya: ${m.estimasiBiayaTeks}. Alasan: ${m.alasanSingkat}`,
      }))
    );
  } else {
    doc.drawCalloutBox("Informasi Matchmaking", [
      "Belum ada daftar kecocokan penyelenggara SCF yang dihitung untuk profil usaha ini.",
    ]);
  }

  doc.drawCalloutBox(
    "Catatan & Batas Layanan (POJK No. 57/POJK.04/2020)",
    [
      "Sertifikat dan laporan ini merupakan hasil evaluasi pra-kurasi otomatis dan pemetaan kecocokan oleh platform SCOUT untuk mendukung persiapan pengajuan UKM.",
      "Dokumen ini bersifat indikatif dan bukan jaminan persetujuan emisi maupun keputusan final komite kurasi penyelenggara SCF atau OJK.",
    ],
    "blue"
  );

  return doc.toBuffer();
}

/**
 * Menghasilkan file PDF Report Detail Penilaian AI (US-39) berlogo resmi SCOUT
 * lengkap dengan seluruh kriteria aspek, status dokumen, kekurangan, & langkah perbaikan.
 */
export function buildAssessmentReportPdfBuffer(report: AssessmentReportData): Buffer {
  const doc = new ScoutPdfDocument();
  const tanggal = formatTanggalID(report.dibuatPada) || "-";

  doc.drawTopHeader({
    badge: "REPORT PENILAIAN AI SCOUT",
    title: "Laporan Kesiapan Dokumen SCF",
    subtitle: "Analisis kelayakan per aspek, status berkas persyaratan, dan langkah perbaikan berurutan",
    rightMetaLines: [
      `Usaha: ${report.namaBisnis.slice(0, 24)}`,
      `Tanggal: ${tanggal}`,
      `Sektor: ${report.sektor}`,
    ],
  });

  doc.drawIdentityAndScore({
    identitas: [
      { label: "Nama Usaha", value: report.namaBisnis },
      { label: "Pemilik / PIC", value: report.pemilik },
      { label: "Bentuk Badan Hukum", value: report.badanHukum },
      { label: "Sektor Usaha", value: report.sektor },
      { label: "Target Pendanaan", value: `Rp${report.targetDana.toLocaleString("id-ID")}` },
      { label: "Tanggal Penilaian", value: tanggal },
    ],
    skor: report.skor,
    kategori: report.kategori,
    skorNote: report.penjelasanSkor,
  });

  doc.drawSectionTitle("1. Penjelasan Kriteria per Aspek");
  doc.drawTable(
    ["Aspek", "Skor", "Status", "Temuan", "Saran Perbaikan"],
    [96, 40, 68, 152, 151],
    report.aspek.map((a) => [
      a.namaKategori,
      `${a.skorDokumen}/100`,
      a.statusDokumen,
      a.temuan || "-",
      a.saran || "Pertahankan kelengkapan & keakuratan data dokumen.",
    ])
  );

  doc.drawSectionTitle("2. Status Kelengkapan Dokumen Persyaratan");
  doc.drawTable(
    ["Dokumen Persyaratan", "Kategori", "Sifat", "Status", "Berkas"],
    [168, 72, 54, 88, 125],
    report.dokumen.map((d) => [
      d.nama,
      d.kategori,
      d.wajib ? "Wajib" : "Opsional",
      d.status,
      d.namaFile || "-",
    ])
  );

  doc.drawCalloutBox(
    "3. Kekurangan yang Perlu Dilengkapi",
    report.kekurangan.length > 0
      ? report.kekurangan
      : ["Tidak ada kekurangan. Seluruh dokumen persyaratan utama sudah lengkap & valid."],
    report.kekurangan.length > 0 ? "amber" : "blue"
  );

  doc.drawSectionTitle("4. Langkah Perbaikan yang Harus Dilakukan (Berurutan)");
  doc.drawBulletCards(
    report.langkah.map((l, idx) => ({
      title: `Langkah ${idx + 1}: ${l.judul}`,
      body: l.detail,
    }))
  );

  doc.drawCalloutBox(
    "Catatan & Batas Layanan (POJK No. 57/POJK.04/2020)",
    [
      "Skor dan analisis dalam laporan ini bersifat indikatif berdasarkan evaluasi AI terhadap kelengkapan serta format dokumen, bukan merupakan jaminan kelolosan kurasi penyelenggara SCF maupun OJK.",
    ],
    "blue"
  );

  return doc.toBuffer();
}
