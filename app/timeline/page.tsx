import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import { getTimelineAction } from "@/modules/auth/actions";
import TimelineView from "@/modules/auth/components/TimelineView";

export const metadata = {
  title: "Timeline Progress UKM - SCOUT",
  description: "Timeline perjalanan UKM dari checklist dokumen, Penilaian AI, penyelenggara, pendampingan, sampai pengajuan sertifikat kesiapan SCF.",
};

export default async function TimelinePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const data = await getTimelineAction();
  if (!data) redirect("/login");
  return <TimelineView stages={data.stages} />;
}
