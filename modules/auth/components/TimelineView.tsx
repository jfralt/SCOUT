import React from "react";
import Link from "next/link";
import type { TimelineStage } from "../types";
import { formatTanggalID } from "../utils/progress";

const STATUS_STYLE: Record<TimelineStage["status"], { dot: string; badge: string; label: string }> = {
  selesai: { dot: "bg-emerald-500 text-white", badge: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Selesai" },
  berjalan: { dot: "bg-[#5170FF] text-white", badge: "bg-blue-50 text-[#0D2063] border-blue-200", label: "Berjalan" },
  belum: { dot: "bg-slate-200 text-slate-500", badge: "bg-slate-50 text-slate-500 border-slate-200", label: "Belum" },
};

export default function TimelineView({ stages }: { stages: TimelineStage[] }) {
  const selesaiCount = stages.filter((s) => s.status === "selesai").length;
  return (
    <div className="min-h-screen bg-[#F0F4FA] font-sans text-slate-800">
      <header className="w-full bg-white border-b border-slate-200/80 px-6 sm:px-12 py-3.5 flex items-center justify-between sticky top-0 z-40">
        <Link href="/dashboard" className="inline-flex items-center gap-3">
          <img src="/logo.png" alt="SCOUT Logo" className="h-8 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/sertifikat" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Sertifikat
          </Link>
          <Link href="/dashboard" className="text-xs font-semibold text-slate-600 hover:text-[#5170FF]">
            Kembali ke Dasbor
          </Link>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="text-center space-y-2">
          <p className="text-[11px] font-black uppercase tracking-wider text-[#5170FF]">Progress UKM</p>
          <h1 className="text-3xl font-extrabold text-[#0D2063]">Timeline Perjalanan Anda</h1>
          <p className="text-sm text-slate-600">
            {selesaiCount} dari {stages.length} tahap selesai, mulai dari checklist dokumen sampai
            pengajuan sertifikat kesiapan SCF.
          </p>
          <div className="mx-auto max-w-md h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-[#5170FF] rounded-full transition-all"
              style={{ width: `${Math.round((selesaiCount / stages.length) * 100)}%` }}
            />
          </div>
        </div>

        <ol className="relative space-y-4">
          {stages.map((stage, i) => {
            const style = STATUS_STYLE[stage.status];
            const tanggal = formatTanggalID(stage.tanggal);
            return (
              <li key={stage.id} className="relative flex gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-black shadow-sm ${style.dot}`}
                  >
                    {stage.status === "selesai" ? "✓" : i + 1}
                  </span>
                  {i < stages.length - 1 && <span className="mt-1 w-0.5 flex-1 bg-slate-200" />}
                </div>
                <section className="flex-1 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-2 mb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[#0D2063]">{stage.judul}</h2>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${style.badge}`}>
                      {style.label}
                      {tanggal ? ` · ${tanggal}` : ""}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{stage.deskripsi}</p>
                  {stage.events.length > 0 && (
                    <ul className="space-y-1.5 border-t border-slate-100 pt-3">
                      {stage.events.map((event, idx) => (
                        <li key={`${event.label}-${idx}`} className="flex flex-wrap justify-between gap-2 text-xs">
                          <span className="text-slate-700">{event.label}</span>
                          <span className="font-semibold text-slate-500">
                            {formatTanggalID(event.at) || "Tanggal tidak tercatat"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="pt-1">
                    <Link
                      href={stage.href}
                      className={`inline-flex rounded-xl px-4 py-2 text-xs font-bold ${
                        stage.status === "berjalan"
                          ? "bg-[#5170FF] text-white hover:bg-blue-600"
                          : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {stage.cta}
                    </Link>
                  </div>
                </section>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
