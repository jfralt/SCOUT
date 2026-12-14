import type { Metadata } from "next";
import { getAllPlatforms } from "@/modules/auth/utils/db";
import { getSessionUser } from "@/modules/auth/utils/session";
import { redirect } from "next/navigation";
import PenyelenggaraListView from "@/modules/auth/components/PenyelenggaraListView";
import { getMyTierAction } from "@/modules/auth/actions";
import RecordActivity from "@/modules/auth/components/RecordActivity";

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
  const visiblePlatforms = isPremium
    ? platforms
    : platforms.map((platform) => ({
        id: platform.id,
        nama: platform.nama,
        fokus_sektor: platform.fokus_sektor,
        badan_hukum_diterima: "",
        dana_minimum: 0,
        dana_maksimum: 0,
        jenis_efek_didukung: "",
        estimasi_biaya: 0,
        deskripsi: platform.deskripsi,
        keunggulan: platform.keunggulan,
        aktif: platform.aktif,
        diperbarui_pada: platform.diperbarui_pada,
        dibuat_pada: platform.dibuat_pada,
      }));
  return (<><RecordActivity type="penyelenggara_list_viewed" /><PenyelenggaraListView platforms={visiblePlatforms} isPremium={isPremium} /></>);
}
