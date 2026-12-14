"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

interface ChatLink {
  label: string;
  href: string;
}

interface ChatMessage {
  id: string;
  from: "user" | "bot";
  text: string;
  links?: ChatLink[];
}

function nextBotMessageId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

const DEFAULT_QUICK_QUESTIONS = [
  "Apa bedanya 4 paket SCOUT?",
  "Apa itu Sertifikat Terverifikasi SCOUT?",
  "Dokumen apa saja yang perlu disiapkan?",
  "Siapa saja 18 penyelenggara SCF OJK?",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "bot-welcome",
  from: "bot",
  text: "Halo! Saya AI Customer Service SCOUT. Tanyakan seputar 4 paket layanan, Sertifikat Terverifikasi, persiapan dokumen SCF, skor kesiapan AI, atau 18 penyelenggara SCF OJK.",
  links: [
    { label: "Bandingkan Paket", href: "/paket" },
    { label: "Cek Penyelenggara OJK", href: "/penyelenggara" },
  ],
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [providerLabel, setProviderLabel] = useState<string>("Panduan SCF & Layanan");
  const [quickQuestions, setQuickQuestions] = useState<string[]>(DEFAULT_QUICK_QUESTIONS);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const canSend = useMemo(() => input.trim().length > 0 && !isLoading, [input, isLoading]);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, isLoading]);

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || isLoading) return;

    const userMsg: ChatMessage = {
      id: nextBotMessageId("user"),
      from: "user",
      text: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          history: nextHistory.slice(-6).map((m) => ({ from: m.from, text: m.text })),
        }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        reply?: string;
        providerLabel?: string;
        suggestedLinks?: ChatLink[];
        followUpQuestions?: string[];
        message?: string;
      };

      if (data.providerLabel) {
        setProviderLabel(data.providerLabel);
      }

      const replyText =
        data.reply ||
        data.message ||
        "Maaf, respons belum tersedia saat ini. Silakan coba tanyakan ulang atau kunjungi halaman Bantuan.";

      setMessages((prev) => [
        ...prev,
        {
          id: nextBotMessageId("bot"),
          from: "bot",
          text: replyText,
          links: Array.isArray(data.suggestedLinks) ? data.suggestedLinks : undefined,
        },
      ]);

      if (Array.isArray(data.followUpQuestions) && data.followUpQuestions.length > 0) {
        setQuickQuestions(data.followUpQuestions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextBotMessageId("bot-err"),
          from: "bot",
          text: "Koneksi ke layanan AI Customer Service terputus. Silakan coba lagi atau buka halaman Bantuan.",
          links: [{ label: "Buka Halaman Bantuan", href: "/bantuan" }],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setQuickQuestions(DEFAULT_QUICK_QUESTIONS);
    setInput("");
  };

  return (
    <div className="fixed bottom-20 right-4 z-50 md:bottom-6 md:right-6">
      {open && (
        <div className="mb-3 w-[min(92vw,380px)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="bg-[#0D2063] px-4 py-3 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#5170FF] text-[11px] font-black">
                AI
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold truncate">AI Customer Service SCOUT</p>
                <p className="text-[11px] text-blue-100 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="truncate">Online · {providerLabel}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={resetChat}
                className="rounded-lg px-2 py-1 text-[10px] font-bold text-blue-100 hover:bg-white/10 transition cursor-pointer"
                title="Mulai percakapan baru"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup Chatbot SCOUT"
                className="rounded-lg px-2 py-1 text-xs font-bold text-blue-100 hover:bg-white/10 transition cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="max-h-80 space-y-3 overflow-y-auto bg-slate-50 p-3.5">
            {messages.map((m) => (
              <div key={m.id} className={m.from === "user" ? "flex justify-end" : "flex flex-col items-start gap-1.5"}>
                <div
                  className={
                    m.from === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-md bg-[#5170FF] px-3.5 py-2.5 text-xs leading-relaxed text-white shadow-2xs"
                      : "max-w-[90%] rounded-2xl rounded-bl-md border border-slate-200 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 shadow-2xs"
                  }
                >
                  {m.text}
                </div>
                {m.from === "bot" && m.links && m.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pl-1">
                    {m.links.map((link) => (
                      <Link
                        key={`${m.id}-${link.href}`}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="rounded-lg border border-blue-200 bg-blue-50/80 px-2.5 py-1 text-[10px] font-bold text-[#5170FF] hover:bg-blue-100 transition"
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="mr-auto rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-400">
                AI CS sedang memproses jawaban...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick Questions */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white p-2.5">
            {quickQuestions.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => send(q)}
                className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#5170FF] hover:bg-blue-100 transition disabled:opacity-50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 border-t border-slate-100 p-2.5 bg-white"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#5170FF]"
            />
            <button
              type="submit"
              disabled={!canSend}
              className="rounded-xl bg-[#0D2063] px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full bg-[#5170FF] hover:bg-[#3d57e8] px-4 py-3 text-xs font-extrabold text-white shadow-xl shadow-blue-500/25 transition hover:-translate-y-0.5 cursor-pointer"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-300" />
        <span>AI CS SCOUT</span>
      </button>
    </div>
  );
}
