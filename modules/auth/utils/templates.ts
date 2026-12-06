import type { DocumentTemplatePreviewData } from "../types";

/**
 * Mengembalikan data pratinjau contoh dokumen (data fiktif dengan penanda CONTOH)
 * untuk keperluan US-09 (Lihat Contoh) & generator PDF templat.
 */
export function buildTemplatePreviewData(
  requirementId: string,
  namaDokumen: string,
  kategori: string,
  namaFile: string,
  diperbaruiPada: string
): DocumentTemplatePreviewData {
  const baseHeader = {
    requirementId,
    namaDokumen,
    kategori,
    namaFile,
    diperbaruiPada,
    watermarkLabel: "CONTOH" as const,
    bannerNotice: "Ini hanya contoh format dokumen. Gunakan data aktual usaha Anda saat menyusun berkas resmi.",
    companySampleName: "PT Nusantara Kopi Sejahtera (Contoh Fiktif)",
    periodLabel: "Periode Tahun Buku 2024–2025",
  };

  if (requirementId === "req-neraca-lr") {
    return {
      ...baseHeader,
      sections: [
        {
          heading: "1. Ringkasan Neraca (Posisi per 31 Desember 2025)",
          rows: [
            { label: "Kas & Setara Kas (Rekonsiliasi Bank BCA & Mandiri)", value: "Rp485.000.000", note: "Sertakan mutasi rekonsiliasi per akhir periode" },
            { label: "Piutang Usaha & Persediaan Bahan Baku", value: "Rp620.000.000" },
            { label: "Aset Tetap Bersih (Mesin Roasting & Peralatan Gerai)", value: "Rp1.450.000.000" },
            { label: "Utang Jangka Pendek (Rincian Pemasok & Pajak)", value: "Rp310.000.000", note: "Wajib dirinci per kreditur & jatuh tempo" },
            { label: "Ekuitas Disetor & Laba Ditahan", value: "Rp2.245.000.000" },
          ],
        },
        {
          heading: "2. Ringkasan Laporan Laba Rugi (Januari – Desember 2025)",
          rows: [
            { label: "Pendapatan Usaha Bersih", value: "Rp3.840.000.000" },
            { label: "Beban Pokok Penjualan (HPP)", value: "(Rp2.112.000.000)" },
            { label: "Laba Kotor (Gross Margin 45%)", value: "Rp1.728.000.000" },
            { label: "Beban Operasional & Pemasaran", value: "(Rp1.098.000.000)" },
            { label: "Laba Bersih Tahun Berjalan (Net Margin 16,4%)", value: "Rp630.000.000" },
          ],
        },
      ],
      catatanFormat: [
        "Disusun mengacu pada SAK EMKM / SAK ETAP yang berlaku.",
        "Lampirkan rincian jadwal utang jangka pendek dan lembar rekonsiliasi saldo kas bank akhir tahun.",
        "Cantumkan tanda tangan direktur utama di halaman akhir laporan.",
      ],
    };
  }

  if (requirementId === "req-arus-kas") {
    return {
      ...baseHeader,
      periodLabel: "Periode Januari – Oktober 2026 (Contoh Fiktif)",
      sections: [
        {
          heading: "1. Arus Kas dari Aktivitas Operasi",
          rows: [
            { label: "Penerimaan Kas dari Pelanggan", value: "Rp3.150.000.000" },
            { label: "Pembayaran ke Pemasok & Bahan Baku", value: "(Rp1.740.000.000)" },
            { label: "Pembayaran Beban Operasional, Gaji & Sewa", value: "(Rp815.000.000)" },
            { label: "Kas Bersih Diperoleh dari Aktivitas Operasi", value: "Rp595.000.000" },
          ],
        },
        {
          heading: "2. Arus Kas Investasi, Pendanaan & Saldo Akhir",
          rows: [
            { label: "Belanja Modal Peralatan Produksi", value: "(Rp180.000.000)" },
            { label: "Pembayaran Angsuran Kewajiban", value: "(Rp95.000.000)" },
            { label: "Saldo Kas Awal Periode (1 Januari 2026)", value: "Rp165.000.000" },
            { label: "Saldo Kas Akhir Periode (31 Oktober 2026)", value: "Rp485.000.000", note: "Harus cocok dengan rekening koran 31 Okt 2026" },
          ],
        },
      ],
      catatanFormat: [
        "Gunakan pengelompokan standar: Aktivitas Operasi, Investasi, dan Pendanaan.",
        "Pastikan saldo kas akhir tiap bulan sinkron dengan mutasi rekening koran operasional perusahaan.",
      ],
    };
  }

  if (requirementId === "req-prospektus") {
    return {
      ...baseHeader,
      periodLabel: "Dokumen Penawaran Efek SCF (Contoh Fiktif)",
      sections: [
        {
          heading: "1. Profil Perusahaan & Model Bisnis",
          rows: [
            { label: "Nama Entitas Penerbit", value: "PT Nusantara Kopi Sejahtera" },
            { label: "Bidang Usaha & KBLI Utama", value: "Perdagangan & Pengolahan Kopi (KBLI 56303)" },
            { label: "Kapasitas & Jumlah Gerai Saat Ini", value: "6 gerai aktif di Jabodetabek & Bandung" },
            { label: "Keunggulan Kompetitif", value: "Rantai pasok langsung petani & margin kotor 45%" },
          ],
        },
        {
          heading: "2. Ringkasan Penawaran & Proyeksi Keuangan",
          rows: [
            { label: "Target Dana Penawaran Efek", value: "Rp2.500.000.000 (Saham / Sukuk Ekspansi)" },
            { label: "Proyeksi Pertumbuhan Pendapatan (3 Tahun)", value: "CAGR 28% per tahun" },
            { label: "Kebijakan Dividen / Imbal Hasil", value: "40% laba bersih dibagikan setiap kuartal/semester" },
            { label: "Mitigasi Risiko Utama", value: "Diversifikasi 4 pemasok biji kopi & asuransi aset gerai" },
          ],
        },
      ],
      catatanFormat: [
        "Hindari klaim keuntungan pasti; cantumkan asumsi proyeksi dan faktor risiko usaha secara objektif (POJK 57/2020).",
        "Sertakan struktur kepemilikan saham sebelum dan sesudah penawaran SCF.",
      ],
    };
  }

  return {
    ...baseHeader,
    periodLabel: "Alokasi Anggaran Emisi SCF (Contoh Fiktif)",
    sections: [
      {
        heading: "1. Rincian Alokasi Penggunaan Dana",
        rows: [
          { label: "Renovasi & Peralatan Produksi Cabang Baru (50%)", value: "Rp1.250.000.000" },
          { label: "Modal Kerja Pembelian Bahan Baku (30%)", value: "Rp750.000.000" },
          { label: "Sistem ERP & Pemasaran Digital (12%)", value: "Rp300.000.000" },
          { label: "Cadangan Kas Operasional & Biaya Emisi (8%)", value: "Rp200.000.000" },
          { label: "Total Target Penggalangan Dana", value: "Rp2.500.000.000 (100%)" },
        ],
      },
    ],
    catatanFormat: [
      "Total persentase alokasi harus berjumlah tepat 100% sesuai target kebutuhan dana pada profil bisnis.",
      "Sertakan linimasa pencairan dan realisasi setiap pos anggaran (Bulan 1–12).",
    ],
  };
}

function escapePdfText(input: string): string {
  // Normalisasi karakter non-ASCII sederhana agar kompatibel dengan font standar PDF Helvetica
  const ascii = input
    .replace(/–/g, "-")
    .replace(/—/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E]/g, " ");
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/**
 * Menghasilkan buffer PDF 1.4 valid secara sinkron untuk templat dokumen SCOUT
 * agar unduhan berfungsi andal baik secara lokal maupun di lingkungan serverless.
 */
export function buildTemplatePdfBuffer(preview: DocumentTemplatePreviewData): Buffer {
  const lines: string[] = [
    `SCOUT - TEMPLAT & CONTOH DOKUMEN SCF (WATERMARK: ${preview.watermarkLabel})`,
    `================================================================`,
    `Dokumen : ${preview.namaDokumen}`,
    `Kategori: ${preview.kategori}`,
    `Entitas : ${preview.companySampleName}`,
    `Periode : ${preview.periodLabel}`,
    `Catatan : ${preview.bannerNotice}`,
    `----------------------------------------------------------------`,
    "",
  ];

  for (const section of preview.sections) {
    lines.push(section.heading.toUpperCase());
    for (const row of section.rows) {
      lines.push(`  - ${row.label}: ${row.value}`);
      if (row.note) {
        lines.push(`    [Petunjuk: ${row.note}]`);
      }
    }
    lines.push("");
  }

  lines.push("KETENTUAN FORMAT DOKUMEN:");
  for (const note of preview.catatanFormat) {
    lines.push(`  * ${note}`);
  }
  lines.push("");
  lines.push(`--- Dokumen contoh ini diterbitkan oleh SCOUT (${preview.namaFile}) ---`);

  const contentCommands: string[] = [
    "BT",
    "/F1 26 Tf",
    "0.90 0.92 0.98 rg",
    "1 0 0 1 180 760 Tm",
    "(CONTOH FORMAT - SCOUT) Tj",
    "ET",
    "BT",
    "/F1 10 Tf",
    "0.08 0.12 0.25 rg",
    "48 725 Td",
    "14 TL",
  ];

  for (const line of lines.slice(0, 44)) {
    contentCommands.push(`(${escapePdfText(line)}) Tj T*`);
  }
  contentCommands.push("ET");

  const streamContent = contentCommands.join("\n");
  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}
