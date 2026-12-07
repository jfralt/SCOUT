import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth/utils/session";

export const metadata = {
  title: "Contoh & Template Dokumen - SCOUT",
  description: "Unduh contoh format dokumen persyaratan SCF di Checklist Dokumen.",
};

export default async function TemplatePage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?authRequired=1");
  }
  // Dialihkan ke /checklist agar pengecekan hak akses paket (US-09 >= PREMIUM) dan pratinjau CONTOH berlaku konsisten.
  redirect("/checklist");
}
