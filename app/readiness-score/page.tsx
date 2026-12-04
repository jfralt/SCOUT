import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getMyAssessmentResultAction } from "@/modules/auth/actions";
import ReadinessScoreView from "@/modules/auth/components/ReadinessScoreView";

export const metadata = {
  title: "Hasil Readiness Score AI - SCOUT",
  description: "Hasil evaluasi kesiapan dokumen SCF oleh mesin diagnosa AI SCOUT.",
};

export default async function ReadinessScorePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const { isPremium, assessment } = await getMyAssessmentResultAction();
  if (!assessment) {
    redirect("/assessment");
  }

  return (
    <ReadinessScoreView
      user={user}
      isPremium={isPremium}
      assessment={assessment}
    />
  );
}
