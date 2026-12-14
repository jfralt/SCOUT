import { NextResponse } from "next/server";
import { getVerifiedReportDataAction } from "@/modules/auth/actions";
import { buildVerifiedReportPdfBuffer } from "@/modules/auth/utils/verified-report";

export async function GET() {
  const report = await getVerifiedReportDataAction();
  if (!report) {
    return NextResponse.json(
      { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." },
      { status: 401 }
    );
  }

  if (!report.isUnlocked) {
    return NextResponse.json(
      {
        success: false,
        locked: true,
        message:
          "Sertifikat & Laporan Kesiapan Terverifikasi SCOUT tersedia khusus untuk paket CONSULTING dan FULL-SERVICE.",
      },
      { status: 403 }
    );
  }

  if (!report.hasAssessment || !report.isProfileComplete) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Lengkapi profil usaha dan jalankan penilaian dokumen AI terlebih dahulu untuk menerbitkan sertifikat terverifikasi.",
      },
      { status: 400 }
    );
  }

  const pdfBuffer = buildVerifiedReportPdfBuffer(report);
  const filename = `${report.certificateNo || "Sertifikat-Terverifikasi-SCOUT"}.pdf`;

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
