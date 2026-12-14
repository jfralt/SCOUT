import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { AuthLayout, BusinessProfileWizard, getMyBusinessProfileAction, getMyDashboardDataAction } from "@/modules/auth";

export const metadata = {
  title: "Profil Bisnis & Target Pendanaan - SCOUT",
  description: "Lengkapi profil badan hukum, sektor industri, dan target kebutuhan dana UKM Anda.",
};

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const initialProfile = await getMyBusinessProfileAction();
  const dashboardData = await getMyDashboardDataAction();
  const cookieStore = await cookies();
  const initialKtpVerified = cookieStore.get("scout_ktp_dummy_verified")?.value === "1";
  const initialBiometricVerified = cookieStore.get("scout_biometric_dummy_verified")?.value === "1";

  return (
    <AuthLayout>
      <BusinessProfileWizard initialData={initialProfile} initialDocuments={dashboardData?.aggregatedDocs ?? []} initialKtpVerified={initialKtpVerified} initialBiometricVerified={initialBiometricVerified} />
    </AuthLayout>
  );
}
