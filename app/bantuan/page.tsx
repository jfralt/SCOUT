import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";
import CustomerServiceView from "@/modules/auth/components/CustomerServiceView";

export const metadata = {
  title: "Customer Service - SCOUT",
  description: "Chat dengan Customer Service SCOUT untuk bantuan penggunaan dan dokumen.",
};

export default async function BantuanPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return <CustomerServiceView user={JSON.parse(JSON.stringify(user))} />;
}
