import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getMyPrivacyConsentStatusAction } from "@/modules/auth/actions";
import PrivacyConsentView from "@/modules/auth/components/PrivacyConsentView";

export const metadata = {
  title: "Kebijakan Privasi & Persetujuan Pemrosesan Data - SCOUT",
  description: "Pernyataan persetujuan pemrosesan data pribadi calon penerbit UKM untuk kebutuhan penawaran efek SCF.",
};

export default async function PrivacyConsentPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const { hasConsent, consentRecord } = await getMyPrivacyConsentStatusAction();

  return (
    <PrivacyConsentView
      user={user}
      initialConsent={hasConsent}
      consentRecord={consentRecord}
    />
  );
}
