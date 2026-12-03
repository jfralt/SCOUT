import Link from "next/link";

export const metadata = { title: "Tim Kami - SCOUT", description: "Tim SCOUT yang mendampingi UKM menuju pendanaan Securities Crowdfunding." };

const team = [
  { name: "Tim Produk", role: "Merancang alur SCOUT agar sederhana untuk UKM" },
  { name: "Tim Kurasi Dokumen", role: "Membantu checklist legalitas dan keuangan" },
  { name: "Tim Pendamping SCF", role: "Menjelaskan paket dan kecocokan penyelenggara" },
];

export default function TimPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Tim Kami</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0D2063] sm:text-5xl">Kenali tim di balik SCOUT</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {team.map((member) => (<div key={member.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-lg font-black text-[#5170FF]">{member.name.charAt(4)}</div><p className="mt-4 text-sm font-extrabold text-[#0D2063]">{member.name}</p><p className="mt-2 text-xs leading-5 text-slate-500">{member.role}</p></div>))}
      </div>
      <Link href="/tentang" className="mt-8 inline-flex rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700">Tentang SCOUT</Link>
    </main>
  );
}
