import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSessionUser } from "@/modules/auth/utils/session";
import {
  getActiveTemplateByRequirementId,
  getUserTier,
  isAtLeastPremiumTier,
  normalizeTierCode,
} from "@/modules/auth/utils/db";
import {
  buildTemplatePdfBuffer,
  buildTemplatePreviewData,
} from "@/modules/auth/utils/templates";
import { getTemplateFile } from "@/modules/auth/utils/templateFiles";

async function resolveEffectiveTier(userId: string): Promise<string> {
  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (isServerless) {
    try {
      const raw = (await cookies()).get("scout_tier")?.value;
      if (raw) {
        const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string; tier?: string };
        if (parsed?.user_id === userId && parsed.tier) {
          return normalizeTierCode(parsed.tier);
        }
      }
    } catch {}
  }
  try {
    return getUserTier(userId);
  } catch {
    return "FREE";
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ requirementId: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." },
      { status: 401 }
    );
  }

  const { requirementId } = await context.params;
  if (!requirementId) {
    return NextResponse.json(
      { success: false, message: "Persyaratan dokumen tidak ditemukan." },
      { status: 400 }
    );
  }

  const tpl = getActiveTemplateByRequirementId(requirementId);
  if (!tpl) {
    return NextResponse.json(
      { success: false, message: "Templat untuk dokumen ini tidak tersedia." },
      { status: 404 }
    );
  }

  // Aturan keamanan US-09: Server memeriksa tingkat layanan setiap kali pratinjau atau unduhan diminta,
  // sehingga lokasi_file/endpoint tidak bisa dibuka langsung oleh akun FREE.
  const effectiveTier = await resolveEffectiveTier(user.id);
  if (!isAtLeastPremiumTier(effectiveTier)) {
    return NextResponse.json(
      {
        success: false,
        locked: true,
        message: "Templat dan contoh dokumen tersedia di paket PREMIUM atau lebih tinggi.",
      },
      { status: 403 }
    );
  }

  const preview = buildTemplatePreviewData(
    tpl.requirement_id,
    tpl.nama_dokumen,
    tpl.kategori,
    tpl.nama_file,
    tpl.diperbarui_pada
  );

  const mode = request.nextUrl.searchParams.get("mode");
  if (mode === "preview") {
    return NextResponse.json({ success: true, preview }, { status: 200 });
  }

  // Templat Excel asli dari client (8 Des 2026): sajikan file .xlsx apa adanya.
  // Bila belum ada file Excel untuk requirement ini, fallback ke PDF hasil generate.
  const xlsx = getTemplateFile(tpl.requirement_id);
  if (xlsx) {
    const bytes = Buffer.from(xlsx.base64, "base64");
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": xlsx.mimeType,
        "Content-Disposition": `attachment; filename="${xlsx.fileName}"`,
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const pdfBuffer = buildTemplatePdfBuffer(preview);
  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${tpl.nama_file}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
