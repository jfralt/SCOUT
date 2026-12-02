import type { Metadata } from "next";
import Link from "next/link";
import { getAllPlatforms } from "@/modules/auth/utils/db";
import { getSessionUser } from "@/modules/auth/utils/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Dashboard Penyelenggara SCF Indonesia - SCOUT",
  description: "Daftar penyelenggara Securities Crowdfunding di Indonesia yang ditampilkan pada demo SCOUT.",
};

function rupiah(value: number) {
  return `Rp${value.toLocaleString("id-ID")}`;
}

export default async function PenyelenggaraPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const platforms = getAllPlatforms(true);
  return (
    <main className="min-h-screen bg-[#F0F4FA] px-4 py-8 text-slate-800">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Dashboard Penyelenggara</p>
            <h1 className="mt-2 text-3xl font-black text-slate-900">Penyelenggara SCF di Indonesia</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">Daftar penyelenggara yang tersedia pada demo SCOUT. Klik detail untuk melihat fokus sektor, rentang dana, dan persyaratan umum.</p>
          </div>
          <Link href="/dashboard" className="rounded-xl bg-[#0D2063] px-4 py-2.5 text-sm font-bold text-white">Kembali ke Dashboard</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {platforms.map((platform) => (
            <article key={platform.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-black text-slate-900">{platform.nama}</h2>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#5170FF]">SCF</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{platform.deskripsi}</p>
              <dl className="mt-4 space-y-2 text-xs text-slate-600">
                <div><dt className="font-bold text-slate-800">Fokus sektor</dt><dd>{platform.fokus_sektor}</dd></div>
                <div><dt className="font-bold text-slate-800">Rentang dana</dt><dd>{rupiah(platform.dana_minimum)} - {rupiah(platform.dana_maksimum)}</dd></div>
                <div><dt className="font-bold text-slate-800">Badan hukum</dt><dd>{platform.badan_hukum_diterima}</dd></div>
              </dl>
              <Link href={`/platforms/${platform.id}`} className="mt-5 inline-flex rounded-xl bg-[#5170FF] px-4 py-2.5 text-xs font-extrabold text-white">Lihat Detail</Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
