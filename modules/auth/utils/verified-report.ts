import { createHash } from "node:crypto";
import type { VerifiedReportData } from "../types";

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

function escapePdfText(text: string): string {
  const ascii = text
    .replace(/[–—]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•/g, "*")
    .replace(/[^\x20-\x7E]/g, " ");
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && !words[0])) return [""];
  const out: string[] = [];
  let line = "";
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += ` ${w}`;
    } else {
      out.push(line);
      line = w;
    }
  }
  if (line) out.push(line);
  return out;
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
 * khusus pengguna paket CONSULTING dan FULL-SERVICE.
 */
export function buildVerifiedReportPdfBuffer(report: VerifiedReportData): Buffer {
  const tierLabel = report.userTier === "FULL_SERVICE" ? "FULL-SERVICE" : report.userTier;
  const lines: string[] = [
    "SCOUT - SERTIFIKAT & LAPORAN KESIAPAN SCF TERVERIFIKASI",
    "============================================================================",
    `Nomor Sertifikat : ${report.certificateNo}`,
    `Kode Verifikasi  : ${report.verificationHash}`,
    `Tanggal Terbit   : ${report.issuedAtLabel}`,
    `Tingkat Layanan  : Paket ${tierLabel} (Terverifikasi Sistem SCOUT)`,
    "",
    "1. IDENTITAS PENERBIT (UKM)",
    `   Nama Usaha        : ${report.profile?.nama_bisnis || "-"}`,
    `   Pemilik / PIC     : ${report.user.nama} (${report.user.email})`,
    `   Bentuk Badan Hukum: ${report.profile?.badan_hukum || "-"}`,
    `   Sektor Usaha      : ${report.profile?.sektor || "-"}`,
    `   Target Pendanaan  : ${formatRupiahShort(report.profile?.kebutuhan_dana || 0)}`,
    `   Preferensi Efek   : ${report.profile?.jenis_efek || "Sesuai rekomendasi"}`,
    "",
    "2. HASIL PENILAIAN KESIAPAN DOKUMEN AI (SCF READINESS SCORE)",
    `   Skor Kesiapan     : ${report.assessment?.skor ?? 0} / 100`,
    `   Kategori Kesiapan : ${report.assessment?.kategori || "-"}`,
    `   Status Kelengkapan: ${report.documentSummary.lengkap}/${report.documentSummary.total} dokumen sesuai (${report.documentSummary.revisi} revisi, ${report.documentSummary.belumUnggah} belum diunggah)`,
  ];

  if (report.assessment?.details?.length) {
    lines.push("   Rincian Penilaian per Kategori:");
    for (const d of report.assessment.details.slice(0, 6)) {
      lines.push(`   - ${d.namaKategori}: ${d.skorDokumen}/100 [${d.statusDokumen}]`);
    }
  }

  lines.push("");
  lines.push("3. REKOMENDASI KECOCOKAN PENYELENGGARA SCF BERIZIN OJK");
  if (report.topMatchmaking.length > 0) {
    for (const m of report.topMatchmaking.slice(0, 5)) {
      lines.push(
        `   #${m.peringkat} ${m.nama} - Kompatibilitas ${m.persentaseKecocokan}% (${m.tingkatKompatibilitas}) | ${m.estimasiBiayaTeks}`
      );
      for (const wrapped of wrapLine(`Alasan: ${m.alasanSingkat}`, 76)) {
        lines.push(`      ${wrapped}`);
      }
    }
  } else {
    lines.push("   Belum ada hasil matchmaking yang dihitung.");
  }

  lines.push("");
  lines.push("CATATAN & BATAS LAYANAN (POJK NO. 57/POJK.04/2020):");
  for (const w of wrapLine(
    "Sertifikat dan laporan ini merupakan hasil evaluasi pra-kurasi otomatis dan pemetaan kecocokan oleh platform SCOUT untuk membantu persiapan pengajuan UKM. Dokumen ini bukan jaminan persetujuan emisi maupun keputusan final komite kurasi penyelenggara SCF atau OJK.",
    82
  )) {
    lines.push(`   ${w}`);
  }

  const maxLinesPerPage = 46;
  const pageLinesList: string[][] = [];
  for (let i = 0; i < lines.length; i += maxLinesPerPage) {
    pageLinesList.push(lines.slice(i, i + maxLinesPerPage));
  }
  if (pageLinesList.length === 0) pageLinesList.push([""]);

  // Susun multi-page PDF objek: Catalog (1), Pages (2), Font (3), lalu pasangan Page + Content Stream
  const fontObjId = 3;
  const objects: string[] = [];
  const pageObjIds: number[] = [];

  for (let p = 0; p < pageLinesList.length; p++) {
    const pageObjId = 4 + p * 2;
    const contentObjId = 5 + p * 2;
    pageObjIds.push(pageObjId);

    const cmds: string[] = [
      "BT",
      "/F1 9 Tf",
      "0.32 0.44 1.00 rg",
      "1 0 0 1 46 802 Tm",
      `(TERVERIFIKASI SCOUT - PAKET ${escapePdfText(tierLabel)}) Tj`,
      "ET",
      "BT",
      "/F1 9.5 Tf",
      "0.08 0.12 0.25 rg",
      "46 778 Td",
      "14 TL",
    ];
    for (const line of pageLinesList[p]) {
      cmds.push(`(${escapePdfText(line)}) Tj T*`);
    }
    cmds.push("ET");
    const stream = cmds.join("\n");

    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentObjId} 0 R /Resources << /Font << /F1 ${fontObjId} 0 R >> >> >>\nendobj\n`
    );
    objects.push(
      `${contentObjId} 0 obj\n<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  }

  const headerObjs = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageObjIds.length} >>\nendobj\n`,
    "3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ...objects,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of headerObjs) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${headerObjs.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= headerObjs.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${headerObjs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
