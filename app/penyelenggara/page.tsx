import type { Metadata } from "next";
import { getAllPlatforms } from "@/modules/auth/utils/db";
import { getSessionUser } from "@/modules/auth/utils/session";
import { redirect } from "next/navigation";
import PenyelenggaraListView from "@/modules/auth/components/PenyelenggaraListView";
import { getMyTierAction } from "@/modules/auth/actions";

export const metadata: Metadata = {
  title: "Daftar Penyelenggara SCF Indonesia Berizin OJK - SCOUT",
  description: "Daftar lengkap 18 penyelenggara Securities Crowdfunding resmi berizin OJK dan terdaftar ALUDI di Indonesia.",
};

export default async function PenyelenggaraPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const platforms = getAllPlatforms(true);
  const tier = await getMyTierAction();
  const isPremium = tier === "PREMIUM" || tier === "CONSULTING" || tier === "FULL_SERVICE";
  return <PenyelenggaraListView platforms={platforms} isPremium={isPremium} />;
}
