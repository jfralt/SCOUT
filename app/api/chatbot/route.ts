import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/modules/auth/utils/session";
import { generateAiCsReply, type AiCsHistoryMessage } from "@/modules/auth/utils/ai-cs";
import { getUserTier } from "@/modules/auth/utils/db";
import type { ServiceTierCode } from "@/modules/auth/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as {
      message?: unknown;
      history?: unknown;
    } | null;

    const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";
    if (!rawMessage) {
      return NextResponse.json(
        { success: false, message: "Pesan pertanyaan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const message = rawMessage.slice(0, 800);
    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const history: AiCsHistoryMessage[] = rawHistory
      .filter(
        (item): item is { from: "user" | "bot" | "cs"; text: string } =>
          Boolean(item) &&
          typeof item === "object" &&
          ("from" in item) &&
          (item.from === "user" || item.from === "bot" || item.from === "cs") &&
          typeof (item as { text?: unknown }).text === "string"
      )
      .slice(-6)
      .map((item) => ({ from: item.from, text: item.text.slice(0, 600) }));

    let userName: string | undefined;
    let userTier: ServiceTierCode | undefined;
    try {
      const user = await getSessionUser();
      if (user) {
        userName = user.nama;
        userTier = getUserTier(user.id);
      }
    } catch {}

    const result = await generateAiCsReply(message, history, { userName, userTier });

    return NextResponse.json(
      {
        success: true,
        ...result,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Layanan AI Customer Service sedang sibuk. Silakan coba kembali." },
      { status: 500 }
    );
  }
}
