"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UserProfile } from "../types";

interface ChatMessage {
  id: string;
  from: "cs" | "user";
  text: string;
}

const quickTopics = ["Dokumen saya belum lengkap", "Cara upload dokumen", "Paket PREMIUM dan CONSULTING", "Kendala login"];

function csReply(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("login") || lower.includes("masuk")) return "Siap kak, untuk kendala login coba pastikan email dan password yang dipakai sama seperti saat daftar. Kalau masih gagal, ceritakan pesan error yang muncul ya kak.";
  if (lower.includes("upload") || lower.includes("unggah") || lower.includes("dokumen")) return "Untuk dokumen, kakak bisa cek statusnya di menu Checklist Dokumen. Dokumen yang belum lengkap bisa dilengkapi dari dasbor, lalu skor kesiapannya akan ikut terbarui.";
  if (lower.includes("premium") || lower.includes("consulting") || lower.includes("full") || lower.includes("konsultan") || lower.includes("paket")) return "SCOUT memiliki 4 paket: FREE (checklist & skor dasar), PREMIUM (Rp3 juta/tahun untuk AI Document Assessment & templat), CONSULTING (0,5% target dana untuk review & assisted onboarding konsultan), dan FULL-SERVICE (1,5% biaya awal + 1% success fee untuk pendampingan menyeluruh).";
  if (lower.includes("bayar") || lower.includes("payment") || lower.includes("pembayaran")) return "Pembayaran nyata belum tersedia di SCOUT. Upgrade di platform ini bersifat simulasi tanpa pembayaran nyata, dan paket aktif setelah tahap simulasi selesai.";
  return "Siap kak, pesan kakak sudah saya terima. Boleh ceritakan kendalanya lebih detail? Nanti saya bantu arahkan ke menu yang tepat.";
}

export default function CustomerServiceView({ user }: { user: UserProfile }) {
  const storageKey = `scout_cs_chat_${user.id}`;
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "cs-welcome", from: "cs", text: `Halo ${user.nama}, saya CS SCOUT. Ada yang bisa saya bantu terkait dokumen, paket, atau kendala penggunaan?` },
  ]);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as ChatMessage[];
          if (Array.isArray(parsed) && parsed.length > 0) setMessages(parsed);
        }
      } catch {}
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(messages)); } catch {}
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, storageKey]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean || isTyping) return;
    setMessages((prev) => [...prev, { id: `user-${Date.now()}`, from: "user", text: clean }]);
    setDraft("");
    setIsTyping(true);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { id: `cs-${Date.now()}`, from: "cs", text: csReply(clean) }]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <div className="min-h-screen bg-[#F0F4FA] px-4 py-8 text-slate-800 font-sans">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link href="/checklist" className="text-xs font-bold text-slate-600 hover:text-[#5170FF]">← Kembali ke Checklist</Link>
          <Link href="/dashboard" className="text-xs font-bold text-[#5170FF] hover:underline">Ke Dasbor</Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D2063] text-sm font-black text-white">CS</div>
            <div>
              <h1 className="text-base font-black text-[#0D2063]">Customer Service SCOUT</h1>
              <p className="text-xs text-emerald-600 font-semibold">Online · siap membantu</p>
            </div>
          </div>

          <div className="h-[420px] space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.from === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${message.from === "user" ? "bg-[#5170FF] text-white rounded-br-md" : "bg-white text-slate-700 border border-slate-200 rounded-bl-md"}`}>
                  {message.text}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-xs font-semibold text-slate-400">CS sedang mengetik...</div>}
            <div ref={bottomRef} />
          </div>

          <div className="space-y-3 border-t border-slate-100 px-4 py-4">
            <div className="flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <button key={topic} type="button" onClick={() => sendMessage(topic)} className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-[#5170FF] hover:bg-blue-100 cursor-pointer">
                  {topic}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => { e.preventDefault(); sendMessage(draft); }}
              className="flex gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tulis pesan untuk CS..."
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 py-3 text-xs focus:border-[#5170FF] focus:outline-none"
              />
              <button type="submit" disabled={isTyping || !draft.trim()} className="rounded-xl bg-[#0D2063] px-5 py-3 text-xs font-bold text-white disabled:opacity-50 cursor-pointer">
                Kirim
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
