import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import TemplateView from "@/modules/auth/components/TemplateView";

export const metadata = {
  title: "Contoh & Template Dokumen - SCOUT",
  description: "Unduh contoh format dokumen persyaratan SCF.",
};

export default async function TemplatePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return <TemplateView />;
}
