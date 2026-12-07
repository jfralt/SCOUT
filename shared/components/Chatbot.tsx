"use client";

import React, { useMemo, useState } from "react";

const quickQuestions = [
  "Apa itu SCOUT?",
  "Bedanya FREE, PREMIUM, CONSULTING, FULL-SERVICE?",
  "Dokumen apa saja yang perlu disiapkan?",
  "Bagaimana cara upload dokumen?",
];

function answerFor(question: string) {
  const q = question.toLowerCase();
  if (q.includes("free") || q.includes("premium") || q.includes("consulting") || q.includes("full") || q.includes("paket")) {
    return "SCOUT memiliki 4 paket: FREE (Gratis, checklist & skor dasar), PREMIUM (Rp3 juta/tahun, AI assessment rinci, matchmaking 18 penyelenggara OJK & templat dokumen), CONSULTING (0,5% target dana min Rp7,5 jt–maks Rp15 jt, review & pendampingan onboarding), serta FULL-SERVICE (1,5% biaya awal min Rp25 jt–maks Rp45 jt + success fee 1%, pendampingan menyeluruh). Pembayaran nyata belum tersedia — upgrade di halaman Paket Layanan bersifat simulasi.";
  }
  if (q.includes("dokumen") || q.includes("upload")) return "Siapkan legalitas usaha, NIB, laporan keuangan, rencana penggunaan dana, dan dokumen pendukung. Setelah login, buka menu Checklist untuk melihat rincian & templat (PREMIUM+) serta unggah berkas di Dasbor.";
  if (q.includes("ktp")) return "Verifikasi KTP di SCOUT ini masih dummy untuk demo. Masukkan NIK 16 digit dan unggah foto KTP contoh pada tahap 3 Dokumen di Profil usaha.";
  if (q.includes("penyelenggara") || q.includes("scf")) return "Terdapat 18 penyelenggara SCF resmi berizin OJK di Indonesia pada SCOUT, antara lain Bizhare, Santara, SHAFIQ, ICX (ex LandX), Crowddana, Danasaham, FundEx, Ekuid, Udana, LBS Urun Dana, FuLusme, Visiku, Aindo, Vestora, URUN-RI, Danamart, SFUND, dan Prodana.";
  return "SCOUT membantu UKM menyiapkan dokumen dan mencocokkan usaha dengan 18 penyelenggara SCF resmi berizin OJK. Ini versi demo/simulasi untuk persiapan pra-kurasi.";
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([{ from: "bot", text: "Halo, saya asisten SCOUT. Tanya soal paket, dokumen, KTP dummy, atau penyelenggara SCF ya." }]);
  const canSend = useMemo(() => input.trim().length > 0, [input]);
  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }, { from: "bot", text: answerFor(clean) }]);
    setInput("");
  };
  return (
    <div className="fixed bottom-20 right-4 z-50 md:bottom-6 md:right-6">
      {open && (
        <div className="mb-3 w-[min(92vw,360px)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          <div className="bg-[#0D2063] px-4 py-3 text-white">
            <p className="text-sm font-extrabold">Chatbot SCOUT</p>
            <p className="text-[11px] text-blue-100">Jawaban cepat untuk demo tugas</p>
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto bg-slate-50 p-3">
            {messages.map((m, i) => (
              <div key={i} className={m.from === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-[#5170FF] px-3 py-2 text-xs text-white" : "mr-auto max-w-[85%] rounded-2xl bg-white px-3 py-2 text-xs text-slate-700 shadow-sm"}>{m.text}</div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 p-2">
            {quickQuestions.map((q) => <button key={q} type="button" onClick={() => send(q)} className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#5170FF]">{q}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-slate-100 p-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tulis pertanyaan..." className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#5170FF]" />
            <button disabled={!canSend} className="rounded-xl bg-[#0D2063] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Kirim</button>
          </form>
        </div>
      )}
      <button type="button" onClick={() => setOpen((v) => !v)} className="rounded-full bg-[#5170FF] px-4 py-3 text-xs font-extrabold text-white shadow-xl shadow-blue-500/25 transition hover:-translate-y-0.5">Chat SCOUT</button>
    </div>
  );
}
