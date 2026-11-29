import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getChecklistDokumenAction } from "@/modules/auth/actions";
import ChecklistDocumentView from "@/modules/auth/components/ChecklistDocumentView";

export const metadata = {
  title: "Daftar Dokumen Penyelenggara SCF - SCOUT",
  description: "Lihat daftar dokumen persyaratan yang dibutuhkan oleh penyelenggara SCF pilihan Anda.",
};

export default async function ChecklistPage({
  searchParams,
}: {
  searchParams: Promise<{ platformId?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const resolvedParams = await searchParams;
  const data = await getChecklistDokumenAction(resolvedParams?.platformId);

  return (
    <ChecklistDocumentView
      user={user}
      isProfileComplete={data.isProfileComplete}
      platform={data.platform}
      targetPlatformId={data.targetPlatformId}
      requirements={data.requirements}
      matchedPlatforms={data.matchedPlatforms}
    />
  );
}
