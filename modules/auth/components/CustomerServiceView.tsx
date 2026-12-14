"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { UserProfile } from "../types";

interface ChatLink {
  label: string;
  href: string;
}

interface ChatMessage {
  id: string;
  from: "cs" | "user";
  text: string;
  links?: ChatLink[];
}

function nextChatMessageId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

const DEFAULT_TOPICS = [
  "Dokumen saya belum lengkap",
  "Cara upload dokumen",
  "Paket PREMIUM, CONSULTING & FULL-SERVICE",
  "Sertifikat Terverifikasi SCOUT",
];

export default function CustomerServiceView({ user }: { user: UserProfile }) {
  const storageKey = `scout_cs_chat_${user.id}`;
  const [quickTopics, setQuickTopics] = useState<string[]>(DEFAULT_TOPICS);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "cs-welcome",
      from: "cs",
      text: `Halo ${user.nama}, saya AI Customer Service SCOUT. Ada yang bisa saya bantu terkait dokumen SCF, penilaian AI, kecocokan penyelenggara OJK, sertifikat terverifikasi, atau paket layanan?`,
      links: [
        { label: "Buka Checklist", href: "/checklist" },
        { label: "Lihat Paket", href: "/paket" },
      ],
    },
  ]);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [providerLabel, setProviderLabel] = useState<string>("siap membantu");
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
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch {}
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, storageKey]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || isTyping) return;
    const userMsg: ChatMessage = { id: nextChatMessageId("user"), from: "user", text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft("");
    setIsTyping(true);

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
        reply?: string;
        providerLabel?: string;
        suggestedLinks?: ChatLink[];
        followUpQuestions?: string[];
      };

      if (data.providerLabel) {
        setProviderLabel(data.providerLabel);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextChatMessageId("cs"),
          from: "cs",
          text:
            data.reply ||
            "Terima kasih atas pertanyaan Anda. Anda dapat mengecek menu terkait di dasbor atau menghubungi konsultan pendampingan.",
          links: Array.isArray(data.suggestedLinks) ? data.suggestedLinks : undefined,
        },
      ]);

      if (Array.isArray(data.followUpQuestions) && data.followUpQuestions.length > 0) {
        setQuickTopics(data.followUpQuestions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextChatMessageId("cs-err"),
          from: "cs",
          text: "Koneksi sedang terganggu. Silakan coba kirim ulang pesan Anda sebentar lagi.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4FA] px-4 py-8 text-slate-800 font-sans">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link href="/checklist" className="text-xs font-bold text-slate-600 hover:text-[#5170FF]">
            ← Kembali ke Checklist
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/pendampingan" className="text-xs font-bold text-slate-600 hover:text-[#5170FF]">
              Pendampingan Konsultan
            </Link>
            <Link href="/dashboard" className="text-xs font-bold text-[#5170FF] hover:underline">
              Ke Dasbor
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D2063] text-sm font-black text-white">
                AI
              </div>
              <div>
                <h1 className="text-base font-black text-[#0D2063]">AI Customer Service SCOUT</h1>
                <p className="text-xs text-emerald-600 font-semibold">Online · {providerLabel}</p>
              </div>
            </div>
            <Link
              href="/laporan-terverifikasi"
              className="hidden sm:inline-flex items-center rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-[#5170FF] hover:bg-blue-100 transition"
            >
              Sertifikat Terverifikasi →
            </Link>
          </div>

          <div className="h-[420px] space-y-3 overflow-y-auto bg-slate-50/70 px-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex flex-col ${message.from === "user" ? "items-end" : "items-start"} gap-1.5`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs ${
                    message.from === "user"
                      ? "bg-[#5170FF] text-white rounded-br-md"
                      : "bg-white text-slate-700 border border-slate-200 rounded-bl-md"
                  }`}
                >
                  {message.text}
                </div>
                {message.from === "cs" && message.links && message.links.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pl-1">
                    {message.links.map((link) => (
                      <Link
                        key={`${message.id}-${link.href}`}
                        href={link.href}
                        className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#5170FF] hover:bg-blue-100 transition"
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && <div className="text-xs font-semibold text-slate-400">AI CS sedang memproses...</div>}
            <div ref={bottomRef} />
          </div>

          <div className="space-y-3 border-t border-slate-100 px-4 py-4">
            <div className="flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  disabled={isTyping}
                  onClick={() => sendMessage(topic)}
                  className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-[#5170FF] hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(draft);
              }}
              className="flex gap-2"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tulis pesan untuk AI Customer Service SCOUT..."
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 py-3 text-xs focus:border-[#5170FF] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isTyping || !draft.trim()}
                className="rounded-xl bg-[#0D2063] px-5 py-3 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
              >
                Kirim
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
