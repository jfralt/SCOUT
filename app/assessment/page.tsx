import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import AssessmentLoadingView from "@/modules/auth/components/AssessmentLoadingView";

export const metadata = {
  title: "Penilaian Dokumen dengan AI - SCOUT",
  description: "Dapatkan analisis otomatis terhadap kelengkapan dan kesiapan dokumen usaha Anda menuju kurasi SCF.",
};

export default async function AssessmentPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return <AssessmentLoadingView />;
}
