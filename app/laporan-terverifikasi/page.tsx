import React from "react";
import { redirect } from "next/navigation";
import { getVerifiedReportDataAction } from "@/modules/auth/actions";
import VerifiedReportView from "@/modules/auth/components/VerifiedReportView";

export const metadata = {
  title: "Laporan & Sertifikat Terverifikasi - SCOUT",
  description:
    "Sertifikat dan laporan kesiapan SCF terverifikasi oleh SCOUT khusus paket CONSULTING dan FULL-SERVICE.",
};

export default async function LaporanTerverifikasiPage() {
  const data = await getVerifiedReportDataAction();
  if (!data) {
    redirect("/login");
  }

  return <VerifiedReportView data={data} />;
}
