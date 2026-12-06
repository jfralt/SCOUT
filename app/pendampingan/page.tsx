import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getMyDashboardDataAction, getMyTierAction, PendampinganView } from "@/modules/auth";

export const metadata = {
  title: "Pendampingan Konsultan - SCOUT",
  description: "Ruang pendampingan 1-on-1 untuk pengguna Paket Konsultan SCOUT.",
};

export default async function PendampinganPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const dashboardData = await getMyDashboardDataAction();
  if (!dashboardData) {
    redirect("/login");
  }
  const tier = await getMyTierAction();

  return (
    <PendampinganView
      user={user}
      tier={tier}
      profile={dashboardData.profile}
      docs={dashboardData.aggregatedDocs}
      metrics={dashboardData.metrics}
    />
  );
}
