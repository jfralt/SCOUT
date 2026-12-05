import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getMyTierAction } from "@/modules/auth/actions";
import PaketView from "@/modules/auth/components/PaketView";

export const metadata = {
  title: "Paket Layanan & Pendampingan - SCOUT",
  description: "Bandingkan paket Free, Pro, dan Konsultan SCF SCOUT berdasarkan perjalanan penggunanya.",
};

export default async function PaketPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const currentTier = await getMyTierAction();

  return <PaketView user={user} currentTier={currentTier} />;
}
