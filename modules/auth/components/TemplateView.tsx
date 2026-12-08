"use client";

import React from "react";
import Link from "next/link";

const TEMPLATES: {
  id: string;
  nama: string;
  kategori: string;
  requirementId?: string;
  isi: string;
}[] = [
  {
    id: "akta",
    nama: "Checklist Akta Pendirian & SK Kemenkumham",
    kategori: "Legalitas",
    isi: "TEMPLATE CHECKLIST AKTA PENDIRIAN\n\n1. Akta pendirian perusahaan (scan berwarna)\n2. SK pengesahan Kemenkumham terakhir\n3. Akta perubahan terakhir (jika ada)\n4. KTP & NPWP pengurus\n\nPastikan nama perusahaan dan KBLI sesuai dengan kegiatan usaha.",
  },
  {
    id: "nib",
    nama: "Panduan NIB Berbasis Risiko (OSS)",
    kategori: "Legalitas",
    isi: "PANDUAN NIB BERBASIS RISIKO\n\n1. Login OSS (oss.go.id)\n2. Lengkapi data usaha dan KBLI\n3. Unduh NIB dan perizinan berusaha\n4. Pastikan status NIB aktif",
  },
  {
    id: "keuangan",
    nama: "Format Laporan Keuangan SAK EMKM",
    kategori: "Keuangan",
    requirementId: "req-neraca-lr",
    isi: "FORMAT LAPORAN KEUANGAN (SAK EMKM)\n\n1. Laporan posisi keuangan (neraca)\n2. Laporan laba rugi\n3. Catatan atas laporan keuangan\n\nPeriode: 2 tahun terakhir. Sertakan rincian utang jangka pendek dan rekonsiliasi kas bank.",
  },
  {
    id: "dana",
    nama: "Format Rencana Penggunaan Dana SCF",
    kategori: "Prospektus",
    requirementId: "req-rencana-dana",
    isi: "RENCANA PENGGUNAAN DANA\n\n1. Tujuan pendanaan\n2. Rincian penggunaan dana per pos\n3. Jadwal penggunaan dana\n4. Proyeksi dampak terhadap usaha",
  },
  {
    id: "prospektus",
    nama: "Kerangka Prospektus Ringkas",
    kategori: "Prospektus",
    requirementId: "req-prospektus",
    isi: "KERANGKA PROSPEKTUS RINGKAS\n\n1. Profil usaha\n2. Struktur kepemilikan\n3. Rencana usaha dan strategi pemasaran\n4. Proyeksi keuangan\n5. Risiko usaha",
  },
];

export default function TemplateView() {
  const unduhTxt = (t: (typeof TEMPLATES)[number]) => {
    const blob = new Blob([t.isi], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `template-${t.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Kartu yang punya file Excel asli dari client: coba unduh Excel lewat API
  // (tetap di balik gate PREMIUM); bila gagal/terkunci, fallback ke panduan teks.
  const unduh = async (t: (typeof TEMPLATES)[number]) => {
    if (!t.requirementId) {
      unduhTxt(t);
      return;
    }
    try {
      const res = await fetch(`/api/templates/${encodeURIComponent(t.requirementId)}`, {
        method: "GET",
        credentials: "same-origin",
      });
      if (!res.ok) throw new Error("locked");
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") || "";
      const m = cd.match(/filename="?([^"]+)"?/);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = m?.[1] || `template-${t.id}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      unduhTxt(t);
    }
  };
  return (
    <div className="min-h-screen bg-[#F0F4FA] text-slate-800 font-sans pb-20">
      <header className="border-b border-slate-200/90 bg-white sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3"><img src="/logo.png" alt="SCOUT Logo" className="h-7 w-auto object-contain" /></Link>
          <Link href="/dashboard" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">Kembali ke Dasbor</Link>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Contoh &amp; template dokumen</h1>
          <p className="mt-1 text-sm text-slate-500">Unduh format dokumen persyaratan. Halaman ini bisa dibuka kapan saja, tidak perlu mengisi ulang data.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {TEMPLATES.map((t) => (
            <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-[10px] font-black uppercase tracking-wider text-[#5170FF]">{t.kategori}</p>
              <h2 className="mt-1 text-sm font-black text-slate-900">{t.nama}</h2>
              <button type="button" onClick={() => unduh(t)} className="mt-4 px-4 py-2 bg-[#5170FF] hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition cursor-pointer">Unduh template</button>
              {t.requirementId && (
                <p className="mt-2 text-[11px] text-slate-400">Format Excel tersedia di paket PREMIUM — akun Free mengunduh panduan teks.</p>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
