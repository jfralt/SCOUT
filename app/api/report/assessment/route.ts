import { NextResponse } from "next/server";
import { getAssessmentReportAction } from "@/modules/auth/actions";
import { getSessionUser } from "@/modules/auth/utils/session";
import { buildAssessmentReportPdfBuffer } from "@/modules/auth/utils/verified-report";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." },
      { status: 401 }
    );
  }

  const { hasAssessment, isPremium, report } = await getAssessmentReportAction();
  if (!hasAssessment) {
    return NextResponse.json(
      {
        success: false,
        message: "Jalankan Penilaian AI terlebih dahulu untuk mengunduh report.",
      },
      { status: 400 }
    );
  }

  if (!isPremium || !report) {
    return NextResponse.json(
      {
        success: false,
        locked: true,
        message: "Report detail penilaian AI tersedia di paket PREMIUM atau lebih tinggi.",
      },
      { status: 403 }
    );
  }

  const pdfBuffer = buildAssessmentReportPdfBuffer(report);
  const slug = report.namaBisnis
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const filename = `report-penilaian-ai-scout-${slug || "usaha"}.pdf`;

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
