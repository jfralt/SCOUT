import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getPendampinganPageDataAction } from "@/modules/auth/actions";
import PendampinganView from "@/modules/auth/components/PendampinganView";

export const metadata = {
  title: "Pendampingan Onboarding - SCOUT",
  description: "Kirim permintaan pendampingan onboarding ke penyelenggara SCF bersama konsultan SCOUT.",
};

export default async function PendampinganPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?authRequired=1");
  }

  const initialData = await getPendampinganPageDataAction();
  if (!initialData) {
    redirect("/login?authRequired=1");
  }

  return (
    <PendampinganView
      user={JSON.parse(JSON.stringify(user))}
      initialData={JSON.parse(JSON.stringify(initialData))}
    />
  );
}
