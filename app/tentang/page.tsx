import Link from "next/link";

export const metadata = { title: "Tentang Kami - SCOUT", description: "Tentang SCOUT, platform pendamping pendanaan UKM melalui Securities Crowdfunding." };

export default function TentangPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-extrabold uppercase tracking-wider text-[#5170FF]">Tentang Kami</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-[#0D2063] sm:text-5xl">SCOUT membantu UKM siap pendanaan SCF</h1>
      <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">SCOUT adalah platform demo pendamping pendanaan UKM melalui Securities Crowdfunding. Kami membantu pelaku usaha memahami dokumen, menilai kesiapan, dan menemukan penyelenggara SCF yang sesuai.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {["Pendampingan dokumen", "Skor kesiapan SCF", "Pencocokan penyelenggara"].map((item) => (<div key={item} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-extrabold text-[#0D2063]">{item}</p><p className="mt-2 text-xs leading-5 text-slate-500">Dirancang agar alur tugas/demo mudah dipahami dari daftar sampai upload dokumen.</p></div>))}
      </div>
      <Link href="/register" className="mt-8 inline-flex rounded-xl bg-[#5170FF] px-6 py-3 text-sm font-bold text-white">Mulai Gratis</Link>
    </main>
  );
}
