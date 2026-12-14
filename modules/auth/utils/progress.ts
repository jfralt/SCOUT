import type {
  AssessmentReportData,
  AssessmentResultData,
  BusinessProfileRecord,
  CertificateEligibility,
  CertificateRecord,
  DocumentWithRequirement,
  ScoutActivityEvent,
  TimelineStage,
} from "../types";

/**
 * Logika murni US-39/40/41: report penilaian AI, kelayakan sertifikat,
 * dan timeline progress UKM. Semua diturunkan dari state sebenarnya
 * (profil + dokumen efektif + event aktivitas), tanpa data karangan.
 */

/** Ambang "siap" mengikuti kategori skor yang sudah ada: >= 75 = Siap Mendaftar. */
export const CERTIFICATE_MIN_SCORE = 75;

export function formatTanggalID(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export function isProfileComplete(profile: BusinessProfileRecord | null): boolean {
  return Boolean(
    profile &&
      profile.nama_bisnis &&
      profile.badan_hukum &&
      profile.sektor &&
      profile.kebutuhan_dana > 0 &&
      !profile.status_draf
  );
}

export function checkCertificateEligibility(input: {
  isPremium: boolean;
  hasAssessment: boolean;
  assessment: AssessmentResultData | null;
  docs: DocumentWithRequirement[];
  profile: BusinessProfileRecord | null;
}): CertificateEligibility {
  const { isPremium, hasAssessment, assessment, docs, profile } = input;
  const wajib = docs.filter((d) => Boolean(d.wajib));
  const wajibLengkap = wajib.filter((d) => d.statusKurasi === "Lengkap & Valid");
  const skor = assessment?.skor ?? 0;
  const reasons: CertificateEligibility["reasons"] = [];

  if (!isPremium) {
    reasons.push({
      text: "Pengajuan sertifikat tersedia di paket PREMIUM atau lebih tinggi.",
      href: "/paket",
      cta: "Lihat Paket Layanan",
    });
  }
  if (!isProfileComplete(profile)) {
    reasons.push({
      text: "Profil bisnis belum lengkap. Lengkapi nama bisnis, badan hukum, sektor, dan target pendanaan.",
      href: "/profile",
      cta: "Lengkapi Profil Bisnis",
    });
  }
  if (!hasAssessment) {
    reasons.push({
      text: "Anda belum menjalankan Penilaian AI. Sertifikat hanya untuk UKM yang sudah discoring.",
      href: "/assessment",
      cta: "Jalankan Penilaian AI",
    });
  } else if (skor < CERTIFICATE_MIN_SCORE) {
    reasons.push({
      text: `Skor kesiapan Anda ${skor}/100, belum mencapai kategori Siap Mendaftar (minimal ${CERTIFICATE_MIN_SCORE}). Lengkapi dokumen lalu nilai ulang.`,
      href: "/readiness-score/report",
      cta: "Lihat Report & Saran Perbaikan",
    });
  }
  const kurang = wajib.filter((d) => d.statusKurasi !== "Lengkap & Valid");
  if (kurang.length > 0) {
    reasons.push({
      text: `Dokumen wajib belum lengkap (${wajibLengkap.length} dari ${wajib.length}): ${kurang.map((d) => d.nama).join("; ")}.`,
      href: "/checklist",
      cta: "Lengkapi Checklist Dokumen",
    });
  }

  return {
    eligible: reasons.length === 0,
    isPremium,
    hasAssessment,
    skor,
    kategori: assessment?.kategori ?? "Belum Dinilai",
    dokumenWajibLengkap: wajibLengkap.length,
    dokumenWajibTotal: wajib.length,
    reasons,
  };
}

export function buildAssessmentReport(input: {
  pemilik: string;
  profile: BusinessProfileRecord | null;
  docs: DocumentWithRequirement[];
  assessment: AssessmentResultData;
  dibuatPada: string;
}): AssessmentReportData {
  const { pemilik, profile, docs, assessment, dibuatPada } = input;
  const profileOk = isProfileComplete(profile);
  const total = docs.length || 1;
  const points = docs.reduce(
    (sum, d) => sum + (d.statusKurasi === "Lengkap & Valid" ? 1 : d.statusKurasi === "Perlu Revisi" ? 0.4 : 0),
    0
  );
  const docScore = Math.round((points / total) * 75);
  const profileScore = profileOk ? 25 : profile ? 10 : 0;

  const kekurangan: string[] = [];
  if (!profileOk) kekurangan.push("Profil bisnis belum lengkap (nama bisnis, badan hukum, sektor, atau target pendanaan).");
  for (const d of docs) {
    if (d.statusKurasi === "Belum Diunggah") {
      kekurangan.push(`${d.nama} (${d.kategori}${d.wajib ? ", wajib" : ", opsional"}) belum diunggah.`);
    } else if (d.statusKurasi === "Perlu Revisi") {
      kekurangan.push(`${d.nama} (${d.kategori}) perlu revisi${d.catatanTindakan ? `: ${d.catatanTindakan}` : "."}`);
    }
  }

  const langkah: AssessmentReportData["langkah"] = [];
  if (!profileOk) {
    langkah.push({
      judul: "Lengkapi profil bisnis",
      detail:
        "Isi nama bisnis, bentuk badan hukum, sektor usaha, dan target pendanaan di halaman Profil Bisnis. Profil yang lengkap menyumbang 25 poin dari skor kesiapan.",
    });
  }
  const urut = [...docs].sort((a, b) => Number(Boolean(b.wajib)) - Number(Boolean(a.wajib)) || a.urutan - b.urutan);
  for (const d of urut) {
    if (d.statusKurasi === "Belum Diunggah") {
      langkah.push({
        judul: `Unggah ${d.nama}`,
        detail: `${d.deskripsi} Unggah berkasnya di halaman Checklist Dokumen (format PDF/JPG/PNG, maksimal 5 MB).`,
      });
    } else if (d.statusKurasi === "Perlu Revisi") {
      langkah.push({
        judul: `Perbaiki ${d.nama}`,
        detail: `${d.catatanTindakan || "Dokumen ini ditandai perlu revisi."} Ganti berkasnya di halaman Checklist Dokumen, lalu jalankan ulang Penilaian AI.`,
      });
    }
  }
  if (kekurangan.length > 0) {
    langkah.push({
      judul: "Nilai ulang dengan Penilaian AI",
      detail:
        "Setelah dokumen dilengkapi, jalankan lagi Penilaian AI agar skor kesiapan diperbarui. Target kategori Siap Mendaftar adalah skor 75 atau lebih.",
    });
  }
  langkah.push({
    judul: "Lihat kecocokan penyelenggara SCF",
    detail:
      "Buka halaman Kecocokan SCF untuk melihat penyelenggara yang paling sesuai dengan sektor, badan hukum, dan target dana Anda, lalu pilih satu sebagai tujuan.",
  });
  if (assessment.skor >= CERTIFICATE_MIN_SCORE && docs.filter((d) => d.wajib).every((d) => d.statusKurasi === "Lengkap & Valid")) {
    langkah.push({
      judul: "Ajukan Sertifikat Kesiapan SCF dari SCOUT",
      detail:
        "Skor Anda sudah kategori Siap Mendaftar dan dokumen wajib lengkap. Ajukan sertifikat kesiapan di halaman Sertifikat sebagai bukti UKM Anda siap diajukan ke penyelenggara SCF.",
    });
  } else {
    langkah.push({
      judul: "Pertimbangkan pendampingan konsultan",
      detail:
        "Jika kesulitan melengkapi dokumen, paket CONSULTING dan FULL-SERVICE menyediakan pendampingan profesional sampai pengajuan ke penyelenggara.",
    });
  }

  return {
    namaBisnis: profile?.nama_bisnis || "Belum diisi",
    pemilik,
    sektor: profile?.sektor || "Belum diisi",
    badanHukum: profile?.badan_hukum || "Belum diisi",
    targetDana: profile?.kebutuhan_dana || 0,
    skor: assessment.skor,
    kategori: assessment.kategori,
    penjelasanSkor:
      `Skor kesiapan ${assessment.skor}/100 (kategori ${assessment.kategori}) dihitung dari dua bagian: ` +
      `profil bisnis ${profileScore} dari 25 poin dan kelengkapan dokumen ${docScore} dari 75 poin ` +
      `(${docs.filter((d) => d.statusKurasi === "Lengkap & Valid").length} dari ${docs.length} dokumen lengkap & valid). ` +
      `Kategori Siap Mendaftar dimulai dari skor ${CERTIFICATE_MIN_SCORE}.`,
    aspek: assessment.details,
    dokumen: docs.map((d) => ({
      nama: d.nama,
      kategori: d.kategori,
      wajib: Boolean(d.wajib),
      status: d.statusKurasi,
      namaFile: d.namaFile || null,
      catatan: d.catatanTindakan || "",
    })),
    kekurangan,
    langkah,
    dibuatPada,
  };
}

export interface TimelineInput {
  docs: DocumentWithRequirement[];
  /** Tanggal unggah per requirement dari cookie dokumen (data lama tetap punya tanggal asli). */
  docUploadedAt: Record<string, string>;
  hasAssessment: boolean;
  assessmentAt: string | null;
  events: ScoutActivityEvent[];
  platformTujuanId: string | null;
  assistanceRequests: Array<{ platform_nama?: string; dibuat_pada: string; status: string }>;
  certificate: CertificateRecord | null;
  certificateEligible: boolean;
}

function firstEvent(events: ScoutActivityEvent[], type: ScoutActivityEvent["type"]): ScoutActivityEvent | undefined {
  return events.filter((e) => e.type === type).sort((a, b) => a.at.localeCompare(b.at))[0];
}

export function buildTimeline(input: TimelineInput): TimelineStage[] {
  const { docs, docUploadedAt, hasAssessment, assessmentAt, events, platformTujuanId, assistanceRequests, certificate, certificateEligible } = input;
  const wajib = docs.filter((d) => Boolean(d.wajib));
  const wajibLengkap = wajib.filter((d) => d.statusKurasi === "Lengkap & Valid");
  const uploaded = docs.filter((d) => d.uploaded);

  const checklistEvents = uploaded
    .map((d) => ({
      label: `Unggah ${d.nama}${d.namaFile ? ` (${d.namaFile})` : ""}`,
      at: docUploadedAt[d.id] || null,
    }))
    .sort((a, b) => (a.at || "9999").localeCompare(b.at || "9999"));
  const checklistDone = wajib.length > 0 && wajibLengkap.length === wajib.length;
  const checklistDate = checklistDone
    ? wajib.map((d) => docUploadedAt[d.id]).filter(Boolean).sort().pop() || null
    : null;

  const assessmentEvents: Array<{ label: string; at: string | null }> = events
    .filter((e) => e.type === "assessment_completed")
    .map((e) => ({ label: e.label, at: e.at }));
  if (hasAssessment && assessmentEvents.length === 0) {
    assessmentEvents.push({ label: "Penilaian AI selesai dijalankan", at: assessmentAt });
  }

  const listViewed = firstEvent(events, "penyelenggara_list_viewed");
  const matchViewed = firstEvent(events, "matchmaking_viewed");
  const platformSelected = events.filter((e) => e.type === "platform_selected");
  const kecocokanDone = Boolean(matchViewed || platformSelected.length > 0 || platformTujuanId);

  const assistanceEvents = assistanceRequests.map((r) => ({
    label: `Permintaan pendampingan${r.platform_nama ? ` ke ${r.platform_nama}` : ""} (status: ${r.status})`,
    at: r.dibuat_pada,
  }));

  const stages: TimelineStage[] = [
    {
      id: "checklist",
      judul: "Checklist Dokumen",
      deskripsi: `${wajibLengkap.length} dari ${wajib.length} dokumen wajib lengkap & valid.`,
      status: checklistDone ? "selesai" : uploaded.length > 0 ? "berjalan" : "belum",
      tanggal: checklistDate,
      events: checklistEvents,
      href: "/checklist",
      cta: checklistDone ? "Lihat Checklist" : "Lengkapi Dokumen",
    },
    {
      id: "penilaian-ai",
      judul: "Penilaian AI Readiness Score",
      deskripsi: hasAssessment
        ? "Skor kesiapan SCF sudah dihitung dari profil dan dokumen Anda."
        : "Jalankan Penilaian AI untuk mendapatkan skor kesiapan SCF.",
      status: hasAssessment ? "selesai" : "belum",
      tanggal: assessmentEvents[0]?.at || assessmentAt,
      events: assessmentEvents,
      href: hasAssessment ? "/readiness-score" : "/assessment",
      cta: hasAssessment ? "Lihat Hasil Skor" : "Mulai Penilaian AI",
    },
    {
      id: "list-penyelenggara",
      judul: "List Penyelenggara SCF",
      deskripsi: "Lihat daftar penyelenggara Securities Crowdfunding berizin OJK.",
      status: listViewed || kecocokanDone ? "selesai" : "belum",
      tanggal: listViewed?.at || null,
      events: listViewed ? [{ label: "Membuka daftar penyelenggara SCF", at: listViewed.at }] : [],
      href: "/penyelenggara",
      cta: "Lihat Penyelenggara",
    },
    {
      id: "kecocokan",
      judul: "Kecocokan dengan Penyelenggara",
      deskripsi: platformTujuanId
        ? "Penyelenggara tujuan sudah dipilih."
        : "Lihat penyelenggara yang paling cocok dan pilih sebagai tujuan.",
      status: kecocokanDone ? "selesai" : "belum",
      tanggal: matchViewed?.at || platformSelected[0]?.at || null,
      events: [
        ...(matchViewed ? [{ label: "Melihat hasil kecocokan penyelenggara", at: matchViewed.at }] : []),
        ...platformSelected.map((e) => ({ label: e.label, at: e.at })),
      ],
      href: "/matchmaking",
      cta: "Lihat Kecocokan",
    },
    {
      id: "pendampingan",
      judul: "Pendampingan",
      deskripsi:
        assistanceRequests.length > 0
          ? "Permintaan pendampingan/konsultasi sudah dikirim."
          : "Minta pendampingan konsultan untuk persiapan pengajuan (paket CONSULTING/FULL-SERVICE).",
      status: assistanceRequests.length > 0 ? "selesai" : "belum",
      tanggal: assistanceEvents[0]?.at || null,
      events: assistanceEvents,
      href: "/pendampingan",
      cta: assistanceRequests.length > 0 ? "Lihat Pendampingan" : "Minta Pendampingan",
    },
    {
      id: "sertifikat",
      judul: "Pengajuan Sertifikat Kesiapan SCF",
      deskripsi: certificate
        ? certificate.status === "terbit"
          ? `Sertifikat ${certificate.nomor} sudah terbit.`
          : `Pengajuan sertifikat ${certificate.nomor} sedang ${certificate.status}.`
        : certificateEligible
          ? "UKM Anda sudah siap: skor Siap Mendaftar dan dokumen wajib lengkap. Ajukan sertifikat kesiapan dari SCOUT."
          : "Sertifikat untuk UKM yang sudah discoring Siap Mendaftar (skor 75+) dan dokumen wajibnya lengkap.",
      status: certificate?.status === "terbit" ? "selesai" : certificate || certificateEligible ? "berjalan" : "belum",
      tanggal: certificate?.diterbitkanPada || certificate?.diajukanPada || null,
      events: certificate
        ? [
            { label: `Pengajuan sertifikat ${certificate.nomor} dikirim`, at: certificate.diajukanPada },
            ...(certificate.diterbitkanPada
              ? [{ label: `Sertifikat ${certificate.nomor} terbit`, at: certificate.diterbitkanPada }]
              : []),
          ]
        : [],
      href: "/sertifikat",
      cta: certificate?.status === "terbit" ? "Lihat Sertifikat" : "Ajukan Sertifikat",
    },
  ];

  // Tahap belum pertama setelah tahap selesai = tahap berjalan saat ini.
  const firstBelum = stages.findIndex((s) => s.status === "belum");
  if (firstBelum >= 0 && !stages.some((s) => s.status === "berjalan")) {
    stages[firstBelum].status = "berjalan";
  }
  return stages;
}
