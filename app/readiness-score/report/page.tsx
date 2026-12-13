import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getAssessmentReportAction } from "@/modules/auth/actions";
import AssessmentReportView from "@/modules/auth/components/AssessmentReportView";

export const metadata = {
  title: "Report Penilaian AI - SCOUT",
  description: "Report detail hasil Penilaian AI: penjelasan skor per aspek, kekurangan, dan langkah perbaikan berurutan yang bisa diunduh.",
};

export default async function AssessmentReportPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { hasAssessment, isPremium, report } = await getAssessmentReportAction();
  return <AssessmentReportView report={report} isPremium={isPremium} hasAssessment={hasAssessment} />;
}
