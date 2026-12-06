import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getPaketPageDataAction } from "@/modules/auth/actions";
import PaketView from "@/modules/auth/components/PaketView";

export const metadata = {
  title: "Paket Layanan & Simulasi Upgrade - SCOUT",
  description: "Bandingkan paket FREE, PREMIUM, CONSULTING, dan FULL-SERVICE serta coba simulasi upgrade di SCOUT.",
};

export default async function PaketPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const initialData = await getPaketPageDataAction();
  const plainUser = JSON.parse(JSON.stringify(user));
  const plainData = JSON.parse(JSON.stringify(initialData));

  return <PaketView user={plainUser} initialData={plainData} />;
}
