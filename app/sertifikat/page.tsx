import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getCertificatePageDataAction } from "@/modules/auth/actions";
import CertificateView from "@/modules/auth/components/CertificateView";

export const metadata = {
  title: "Pengajuan Sertifikat Kesiapan SCF - SCOUT",
  description:
    "Ajukan Sertifikat Kesiapan SCF dari SCOUT untuk UKM yang sudah discoring Siap Mendaftar dan dokumen wajibnya lengkap.",
};

export default async function SertifikatPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const data = await getCertificatePageDataAction();
  if (!data) redirect("/login");
  return (
    <CertificateView
      eligibility={data.eligibility}
      initialCertificate={data.certificate}
      namaBisnis={data.namaBisnis}
    />
  );
}
