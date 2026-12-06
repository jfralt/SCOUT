import React from "react";
import { LoginForm, AuthLayout } from "@/modules/auth";

export const metadata = {
  title: "Masuk ke Akun - SCOUT",
  description: "Masuk ke akun SCOUT Anda untuk mengelola dokumen legalitas dan memantau skor kesiapan SCF.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ loggedOut?: string; authRequired?: string }>;
}) {
  const resolved = await searchParams;
  const noticeType =
    resolved?.loggedOut === "1"
      ? "logged_out"
      : resolved?.authRequired === "1"
      ? "auth_required"
      : null;

  return (
    <AuthLayout>
      <LoginForm noticeType={noticeType} />
    </AuthLayout>
  );
}
