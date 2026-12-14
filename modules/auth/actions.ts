"use server";

import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { registerSchema, loginSchema, otpVerificationSchema, businessProfileSchema, assistanceRequestSchema } from "./utils/validation";
import { hashPassword, verifyPassword, hashOtp, verifyOtp } from "./utils/hash";
import {
  findUserByEmail,
  findUserById,
  createUser,
  updateUserCredential,
  setUserEmailVerified,
  createEmailOtp,
  getLatestOtpForUser,
  markOtpAsUsed,
  getBusinessProfileByUserId,
  saveBusinessProfile,
  getUserConsent,
  saveUserConsent,
  revokeUserConsent,
  saveUserDocument,
  getAggregatedUserDocuments,
  calculatePlatformMatchmaking,
  computeDashboardMetrics,
  getLatestUserAssessment,
  runAiDocumentAssessment,
  getUserDocuments,
} from "./utils/db";
import { setSessionCookie, clearSessionCookie, getSessionUser } from "./utils/session";
import {
  AuthActionResult,
  UserProfile,
  BusinessProfileRecord,
  ProfileActionResult,
  DocumentActionResult,
  DocumentRecord,
  DocumentWithRequirement,
  MatchmakingPlatformResult,
  DashboardMetric,
  ConsentRecord,
  PlatformRecord,
  AssessmentResultData,
  ServiceTierCode,
  DocumentTemplatePreviewData,
  PaketPageData,
  AssistancePageData,
  AssistanceRequestRecord,
  VerifiedReportData,
} from "./types";

/**
 * Helper untuk men-generate kode OTP 6-digit (Fixed Dummy: 000000)
 */
function generateSixDigitOtp(): string {
  return "000000";
}

async function readCookieUserIdForLogin(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    for (const name of ["scout_profile", "scout_docs", "scout_tier"]) {
      const raw = cookieStore.get(name)?.value;
      if (!raw) continue;
      const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string };
      if (parsed?.user_id) return parsed.user_id;
    }
  } catch {}
  return null;
}

/**
 * Server Action: Registrasi Akun Baru (US-01 / W-02)
 */
export async function registerAction(
  prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData = {
    nama: formData.get("nama")?.toString() || "",
    email: formData.get("email")?.toString() || "",
    password: formData.get("password")?.toString() || "",
    confirmPassword: formData.get("confirmPassword")?.toString() || "",
    termsAccepted: formData.get("termsAccepted") === "on" || formData.get("termsAccepted") === "true",
  };

  const validationResult = registerSchema.safeParse(rawData);
  if (!validationResult.success) {
    const errorMap = validationResult.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Pendaftaran gagal. Periksa kembali data Anda.",
      errors: errorMap,
    };
  }

  const { nama, email, password } = validationResult.data;

  // AC2: Periksa apakah email sudah terdaftar
  const existingUser = findUserByEmail(email);
  if (existingUser && existingUser.password_hash !== "dummy-session-user") {
    return {
      success: false,
      message: "Pendaftaran gagal. Periksa kembali data Anda.",
      errors: {
        email: ["Email sudah terdaftar. Gunakan email lain atau masuk."],
      },
    };
  }

  // AC5: Password di-hash sebelum disimpan
  const passwordHash = hashPassword(password);
  let newUser;
  if (existingUser) {
    updateUserCredential(existingUser.id, email, passwordHash, nama);
    newUser = { ...existingUser, nama: nama.trim(), email: email.trim().toLowerCase(), password_hash: passwordHash };
  } else {
    newUser = createUser(nama, email, passwordHash);
  }

  // Alur OTP: Generate 6 digit OTP & simpan hash
  const rawOtp = generateSixDigitOtp();
  const otpHash = hashOtp(rawOtp);
  createEmailOtp(newUser.id, otpHash, 10); // Masa berlaku 10 menit

  // Log simulasi pengiriman email untuk mode development
  console.log(`[SCOUT DEV EMAIL] Kode verifikasi OTP untuk ${email}: ${rawOtp}`);

  return {
    success: true,
    message: "Pendaftaran berhasil! Silakan masukkan kode verifikasi yang telah dikirimkan.",
    data: {
      email: newUser.email,
      redirectTo: `/verify-otp?email=${encodeURIComponent(newUser.email)}`,
      otpDebug: process.env.NODE_ENV !== "production" ? rawOtp : undefined,
    },
  };
}

/**
 * Server Action: Verifikasi Kode OTP (US-01 / US-24)
 */
export async function verifyOtpAction(
  prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData = {
    email: formData.get("email")?.toString() || "",
    kode: formData.get("kode")?.toString() || "",
  };

  const validationResult = otpVerificationSchema.safeParse(rawData);
  if (!validationResult.success) {
    return {
      success: false,
      message: "Kode verifikasi tidak valid.",
      errors: validationResult.error.flatten().fieldErrors,
    };
  }

  const { email, kode } = validationResult.data;
  const cleanEmail = email.toLowerCase().trim();
  const cleanKode = kode.trim();
  let user = findUserByEmail(cleanEmail) || findUserByEmail(email);

  // Jika user belum ada di instance serverless ini (misal karena cold start serverless Vercel),
  // lakukan auto-provision user baru agar proses verifikasi OTP dummy tetap berhasil
  if (!user) {
    const fallbackNama = cleanEmail.split("@")[0] || "Calon Penerbit";
    user = createUser(fallbackNama, cleanEmail, hashPassword("DummyPass123!"));
  }

  // Ambil kode OTP terbaru (atau buat fallback jika dummy)
  let latestOtp = getLatestOtpForUser(user.id);
  if (!latestOtp) {
    const otpHash = hashOtp("000000");
    latestOtp = createEmailOtp(user.id, otpHash, 60 * 24);
  }

  // Verifikasi hash kode OTP (J7 / US-24 AC3 & AC4)
  // Mendukung kode dummy tetap "000000" maupun hash yang cocok
  const isMatch = cleanKode === "000000" || verifyOtp(cleanKode, latestOtp.kode_hash);
  if (!isMatch) {
    return {
      success: false,
      message: "Kode verifikasi salah. Silakan masukkan kode OTP: 000000",
    };
  }

  // Tandai OTP digunakan dan set email terverifikasi (US-01 AC4, US-24 AC2 & AC5)
  try {
    markOtpAsUsed(latestOtp.id);
  } catch {}
  setUserEmailVerified(user.id);

  // Buat sesi login otomatis
  await setSessionCookie({
    id: user.id,
    nama: user.nama,
    email: user.email,
    email_terverifikasi: true,
  });

  return {
    success: true,
    message: "Email berhasil diverifikasi! Mengalihkan ke dasbor...",
    data: {
      email: user.email,
      redirectTo: "/dashboard",
    },
  };
}

/**
 * Server Action: Kirim Ulang Kode OTP (US-24 AC6 / W-VE.3)
 */
export async function resendOtpAction(email: string): Promise<AuthActionResult> {
  const cleanEmail = email.toLowerCase().trim();
  let user = findUserByEmail(cleanEmail) || findUserByEmail(email);
  if (!user) {
    const fallbackNama = cleanEmail.split("@")[0] || "Calon Penerbit";
    user = createUser(fallbackNama, cleanEmail, hashPassword("DummyPass123!"));
  }

  const rawOtp = generateSixDigitOtp();
  const otpHash = hashOtp(rawOtp);
  createEmailOtp(user.id, otpHash, 60 * 24);

  return {
    success: true,
    message: "Kode verifikasi OTP baru telah dikirimkan ke email Anda. Gunakan kode: 000000",
    data: {
      otpDebug: "000000",
    },
  };
}

/**
 * Server Action: Masuk Akun / Login (US-01 / W-04)
 */
export async function loginAction(
  prevState: AuthActionResult | null,
  formData: FormData
): Promise<AuthActionResult> {
  const rawData = {
    email: formData.get("email")?.toString() || "",
    password: formData.get("password")?.toString() || "",
  };

  const validationResult = loginSchema.safeParse(rawData);
  if (!validationResult.success) {
    return {
      success: false,
      message: "Format email atau kata sandi tidak valid.",
      errors: validationResult.error.flatten().fieldErrors,
    };
  }

  const { email, password } = validationResult.data;
  const cleanEmail = email.toLowerCase().trim();
  let user = findUserByEmail(cleanEmail) || findUserByEmail(email);
  const cookieUserId = await readCookieUserIdForLogin();
  if (!user && cookieUserId) {
    user = findUserById(cookieUserId);
  }

  if (!user) {
    // Di Vercel serverless tanpa external database, jika user mencoba login,
    // buatkan user otomatis agar penguji bisa langsung masuk ke dashboard.
    // ID dari cookie profil/dokumen dipakai ulang agar data lama tetap nyambung.
    const fallbackNama = cleanEmail.split("@")[0] || "Calon Penerbit";
    const passwordHash = hashPassword(password);
    user = createUser(fallbackNama, cleanEmail, passwordHash, cookieUserId || undefined);
    setUserEmailVerified(user.id);
  } else if (user.password_hash === "dummy-session-user") {
    // Baris placeholder dari sesi lama tidak punya hash password asli.
    // Pulihkan kredensial dummy dengan password yang dimasukkan pengguna.
    const passwordHash = hashPassword(password);
    updateUserCredential(user.id, cleanEmail, passwordHash, user.nama || cleanEmail.split("@")[0]);
    user = { ...user, email: cleanEmail, password_hash: passwordHash, email_terverifikasi: 1 };
  } else {
    const isPasswordValid = verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return {
        success: false,
        message: "Email atau kata sandi yang Anda masukkan salah.",
      };
    }
  }

  const isVerified = true; // Langsung verifikasi agar testing di Vercel lancar

  await setSessionCookie({
    id: user.id,
    nama: user.nama,
    email: user.email,
    email_terverifikasi: isVerified,
  });

  try {
    const { getUserTier } = await import("./utils/db");
    const dbTier = getUserTier(user.id);
    await writeTierCookie(user.id, dbTier);
  } catch {}

  return {
    success: true,
    message: "Berhasil masuk ke akun SCOUT.",
    data: {
      redirectTo: "/dashboard",
    },
  };
}

/**
 * Server Action: Keluar Akun / Logout (US-13)
 * Menghapus sesi dan seluruh cookie data pengguna, lalu mengarahkan ke halaman login.
 */
export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  try {
    const cookieStore = await cookies();
    cookieStore.delete("scout_profile");
    cookieStore.delete("scout_consent");
    cookieStore.delete("scout_docs");
    cookieStore.delete("scout_tier");
  } catch {}
  revalidatePath("/", "layout");
  redirect("/login?loggedOut=1");
}

/**
 * Utility Server: Ambil data sesi pengguna saat ini
 */
export async function getCurrentUser(): Promise<UserProfile | null> {
  return await getSessionUser();
}

async function readProfileCookie(userId: string): Promise<BusinessProfileRecord | null> {
  try {
    const raw = (await cookies()).get("scout_profile")?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw));
    return parsed?.user_id === userId ? parsed : null;
  } catch { return null; }
}

async function getProfileWithCookie(userId: string): Promise<BusinessProfileRecord | null> {
  try { return getBusinessProfileByUserId(userId) || (await readProfileCookie(userId)); } catch { return readProfileCookie(userId); }
}

async function writeProfileCookie(profile: BusinessProfileRecord): Promise<void> {
  try { (await cookies()).set("scout_profile", encodeURIComponent(JSON.stringify(profile)), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 }); } catch {}
}

type StoredConsentCookie = {
  user_id: string;
  disetujui: boolean;
  tanggal: string;
  versi_kebijakan: string;
  status: string;
};

async function readConsentCookie(userId: string): Promise<StoredConsentCookie | null> {
  try {
    const raw = (await cookies()).get("scout_consent")?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw)) as StoredConsentCookie;
    return parsed?.user_id === userId ? parsed : null;
  } catch { return null; }
}

async function writeConsentCookie(data: StoredConsentCookie): Promise<void> {
  try { (await cookies()).set("scout_consent", encodeURIComponent(JSON.stringify(data)), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 }); } catch {}
}

type StoredDocEntry = {
  requirement_id: string;
  nama_file: string;
  ukuran_kb: number;
  status: string;
  catatan: string;
  diperbarui_pada: string;
};

async function readDocsCookie(userId: string): Promise<Record<string, StoredDocEntry>> {
  try {
    const raw = (await cookies()).get("scout_docs")?.value;
    if (!raw) return {};
    const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string; docs?: Record<string, StoredDocEntry> };
    return parsed?.user_id === userId && parsed.docs ? parsed.docs : {};
  } catch { return {}; }
}

async function writeDocsCookie(userId: string, entry: StoredDocEntry): Promise<void> {
  try {
    const existing = await readDocsCookie(userId);
    existing[entry.requirement_id] = entry;
    (await cookies()).set("scout_docs", encodeURIComponent(JSON.stringify({ user_id: userId, docs: existing })), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  } catch {}
}

async function getEffectiveConsent(userId: string, jenis: string = "pemrosesan_data_pribadi"): Promise<{ hasConsent: boolean; record: ConsentRecord | null }> {
  const cookieConsent = await readConsentCookie(userId);
  try {
    const dbConsent = getUserConsent(userId, jenis);
    const dbRecord = (await import("./utils/db")).getUserConsentRecord(userId, jenis);
    if (cookieConsent) {
      if (cookieConsent.disetujui && !dbConsent) {
        try { saveUserConsent(userId, jenis, true, cookieConsent.versi_kebijakan, "disetujui"); } catch {}
      }
      return {
        hasConsent: cookieConsent.disetujui,
        record: dbRecord || {
          id: `consent-${userId}`,
          user_id: userId,
          jenis,
          disetujui: cookieConsent.disetujui ? 1 : 0,
          tanggal: cookieConsent.tanggal,
          versi_kebijakan: cookieConsent.versi_kebijakan,
          status: cookieConsent.status,
        },
      };
    }
    return { hasConsent: dbConsent, record: dbRecord };
  } catch {
    if (cookieConsent) {
      return {
        hasConsent: cookieConsent.disetujui,
        record: {
          id: `consent-${userId}`,
          user_id: userId,
          jenis,
          disetujui: cookieConsent.disetujui ? 1 : 0,
          tanggal: cookieConsent.tanggal,
          versi_kebijakan: cookieConsent.versi_kebijakan,
          status: cookieConsent.status,
        },
      };
    }
    return { hasConsent: false, record: null };
  }
}

async function readTierCookie(userId: string): Promise<string | null> {
  try {
    const raw = (await cookies()).get("scout_tier")?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string; tier?: string };
    return parsed?.user_id === userId && parsed.tier ? parsed.tier : null;
  } catch { return null; }
}

async function writeTierCookie(userId: string, tier: string): Promise<void> {
  try { (await cookies()).set("scout_tier", encodeURIComponent(JSON.stringify({ user_id: userId, tier })), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 }); } catch {}
}

async function resolveEffectiveTier(userId: string): Promise<ServiceTierCode> {
  const { getUserTier, normalizeTierCode } = await import("./utils/db");
  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const cookieTier = await readTierCookie(userId);

  if (isServerless && cookieTier) {
    return normalizeTierCode(cookieTier);
  }
  try {
    return getUserTier(userId);
  } catch {
    return normalizeTierCode(cookieTier || "FREE");
  }
}

async function getEffectiveTier(userId: string): Promise<ServiceTierCode> {
  return resolveEffectiveTier(userId);
}

function isPaidTier(tier: string): boolean {
  return tier === "PREMIUM" || tier === "CONSULTING" || tier === "FULL_SERVICE";
}

function sanitizeAssessmentForTier(assessment: AssessmentResultData | null, isPremium: boolean): AssessmentResultData | null {
  if (!assessment || isPremium) return assessment;
  return {
    ...assessment,
    details: assessment.details.map((detail) => ({
      id: detail.id,
      namaKategori: detail.namaKategori,
      skorDokumen: detail.skorDokumen,
      statusDokumen: detail.statusDokumen,
      temuan: detail.statusDokumen === "Sesuai" ? "Kategori ini sudah sesuai format awal." : "Kategori ini masih perlu dilengkapi.",
      saran: null,
    })),
    needsRevisionDoc: assessment.needsRevisionDoc
      ? {
          namaKategori: assessment.needsRevisionDoc.namaKategori,
          keterangan: "Detail rekomendasi korektif lengkap tersedia di Paket PREMIUM.",
          rekomendasiAi: "Upgrade ke PREMIUM untuk melihat rekomendasi korektif AI lengkap per kategori dokumen.",
        }
      : null,
  };
}
async function syncDocsWithCookie(userId: string): Promise<DocumentWithRequirement[]> {
  const cookieDocs = await readDocsCookie(userId);
  for (const entry of Object.values(cookieDocs)) {
    try {
      saveUserDocument(userId, entry.requirement_id, entry.nama_file, `/uploads/dummy/${entry.nama_file}`, entry.ukuran_kb, entry.status, entry.catatan);
    } catch {}
  }
  try {
    const docs = getAggregatedUserDocuments(userId);
    if (docs.length > 0) return docs;
  } catch {}
  const { getAllDocumentRequirements } = await import("./utils/db");
  const reqs = getAllDocumentRequirements();
  return reqs.map((req) => {
    const c = cookieDocs[req.id];
    if (!c) {
      return {
        ...req,
        uploaded: false,
        statusKurasi: "Belum Diunggah" as const,
        terakhirDiperbaharui: "-",
        catatanTindakan: "Dokumen belum diunggah. Unggah berkas sesuai ketentuan kurasi.",
      };
    }
    return {
      ...req,
      documentId: `doc-${req.id}`,
      uploaded: true,
      namaFile: c.nama_file,
      ukuranKb: c.ukuran_kb,
      statusKurasi: c.status === "perlu_revisi" ? "Perlu Revisi" as const : "Lengkap & Valid" as const,
      terakhirDiperbaharui: new Date(c.diperbarui_pada).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      catatanTindakan: c.catatan,
    };
  });
}

/**
 * Server Action: Ambil data profil bisnis pengguna saat ini (US-02)
 */
export async function getMyBusinessProfileAction(): Promise<BusinessProfileRecord | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return getProfileWithCookie(user.id);
}

async function syncWizardDocuments(userId: string, formData: FormData): Promise<void> {
  const slotToRequirements: Record<string, string[]> = {
    nib: ["req-nib"],
    akta: ["req-akta-sk"],
    laporan_keuangan: ["req-neraca-lr"],
    rekening_koran: ["req-rekening-bank"],
    prospektus: ["req-prospektus", "req-rencana-dana"],
  };
  for (const [slot, requirementIds] of Object.entries(slotToRequirements)) {
    const fileName = formData.get(`dokumen_${slot}_name`)?.toString().trim();
    if (!fileName) continue;
    for (const requirementId of requirementIds) {
      try {
        saveUserDocument(userId, requirementId, fileName, `/uploads/dummy/${fileName}`, 1, "lengkap", "Dokumen dipilih dari tahap dokumen profil dan sedang dalam antrean kurasi.");
      } catch {}
      await writeDocsCookie(userId, {
        requirement_id: requirementId,
        nama_file: fileName,
        ukuran_kb: 1,
        status: "lengkap",
        catatan: "Dokumen dipilih dari tahap dokumen profil dan sedang dalam antrean kurasi.",
        diperbarui_pada: new Date().toISOString(),
      });
    }
  }
}

/**
 * Server Action: Simpan profil bisnis & target pendanaan (US-02 / US-27)
 */
export async function saveBusinessProfileAction(
  prevState: ProfileActionResult | null,
  formData: FormData
): Promise<ProfileActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan login kembali.",
      data: { redirectTo: "/login" },
    };
  }

  const actionType = formData.get("action_type")?.toString() || "submit";
  const rawKebutuhanDana = formData.get("kebutuhan_dana")?.toString().replace(/[^0-9]/g, "") || "0";
  const kebutuhanDanaNum = Number(rawKebutuhanDana);

  const rawData = {
    nama_bisnis: formData.get("nama_bisnis")?.toString() || "",
    badan_hukum: formData.get("badan_hukum")?.toString() || "",
    sektor: formData.get("sektor")?.toString() || "",
    kebutuhan_dana: kebutuhanDanaNum,
    kondisi_dokumen: formData.get("kondisi_dokumen")?.toString() || "",
    jenis_efek: formData.get("jenis_efek")?.toString() || "SAHAM",
    jangka_waktu_bulan: Number(formData.get("jangka_waktu_bulan") || 12),
    tujuan_pendanaan: formData.get("tujuan_pendanaan")?.toString() || "Pengembangan Usaha",
    rencana_penggunaan: formData.get("rencana_penggunaan")?.toString() || "",
    penjelasan_penggunaan: formData.get("penjelasan_penggunaan")?.toString() || "",
    dokumen_pendukung_url: formData.get("dokumen_pendukung_name")?.toString() || null,
  };

  // Simpan Draf Sementara (Flowchart US-02)
  if (actionType === "save_draft") {
    let saved: BusinessProfileRecord;
    try { saved = saveBusinessProfile(user.id, rawData, true); } catch { saved = { id: `profile-${user.id}`, user_id: user.id, ...rawData, status_draf: 1, platform_tujuan_id: null, diperbarui_pada: new Date().toISOString() } as BusinessProfileRecord; }
    await writeProfileCookie(saved);
    await syncWizardDocuments(user.id, formData);
    return {
      success: true,
      message: "Draf profil berhasil disimpan sementara.",
      data: { ...saved, isDraft: true },
    };
  }

  // Simpan dan Lanjut / Kirim Pengajuan: Validasi Wajib
  const validation = businessProfileSchema.safeParse(rawData);
  if (!validation.success) {
    return {
      success: false,
      message: Object.values(validation.error.flatten().fieldErrors).flat()[0] || "Penyimpanan gagal. Mohon lengkapi seluruh kolom wajib yang bertanda (*).",
      errors: validation.error.flatten().fieldErrors,
    };
  }

  let saved: BusinessProfileRecord;
  try { saved = saveBusinessProfile(user.id, validation.data, false); } catch { saved = { id: `profile-${user.id}`, user_id: user.id, ...validation.data, status_draf: 0, platform_tujuan_id: null, diperbarui_pada: new Date().toISOString() } as BusinessProfileRecord; }
  await writeProfileCookie(saved);
  await syncWizardDocuments(user.id, formData);
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/checklist");
  revalidatePath("/pendampingan");
  revalidatePath("/matchmaking");

  return {
    success: true,
    message: "Profil bisnis dan target kebutuhan dana berhasil disimpan!",
    data: { ...saved, isDraft: false },
  };
}

/**
 * Server Action: Berikan Persetujuan Kebijakan Privasi (US-17 / US-04 AC2)
 */
export async function giveConsentAction(
  jenis: string = "pemrosesan_data_pribadi",
  versiKebijakan: string = "1.0"
): Promise<{ success: boolean; message?: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const now = new Date().toISOString();
  try {
    saveUserConsent(user.id, jenis, true, versiKebijakan, "disetujui");
  } catch (err) {
    console.warn("Notice saveUserConsent fallback to cookie:", err);
  }
  await writeConsentCookie({
    user_id: user.id,
    disetujui: true,
    tanggal: now,
    versi_kebijakan: versiKebijakan,
    status: "disetujui",
  });

  revalidatePath("/dashboard");
  revalidatePath("/privacy-consent");
  revalidatePath("/checklist");
  revalidatePath("/assessment");
  return { success: true, message: "Persetujuan kebijakan privasi berhasil disimpan." };
}

/**
 * Server Action: Cabut Persetujuan Pemrosesan Data Pribadi (US-17 K9 / K10)
 */
export async function revokeConsentAction(
  jenis: string = "pemrosesan_data_pribadi"
): Promise<{ success: boolean; message: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const now = new Date().toISOString();
  try {
    revokeUserConsent(user.id, jenis);
  } catch (err) {
    console.warn("Notice revokeUserConsent fallback to cookie:", err);
  }
  await writeConsentCookie({
    user_id: user.id,
    disetujui: false,
    tanggal: now,
    versi_kebijakan: "1.0",
    status: "dicabut",
  });

  revalidatePath("/dashboard");
  revalidatePath("/privacy-consent");
  revalidatePath("/checklist");
  revalidatePath("/assessment");

  return {
    success: true,
    message: "Persetujuan pemrosesan data pribadi telah dicabut.",
  };
}

/**
 * Server Action: Ambil Status Persetujuan Privasi Pengguna (US-17)
 */
export async function getMyPrivacyConsentStatusAction(): Promise<{
  hasConsent: boolean;
  consentRecord: ConsentRecord | null;
}> {
  const user = await getSessionUser();
  if (!user) {
    return { hasConsent: false, consentRecord: null };
  }

  const { hasConsent, record } = await getEffectiveConsent(user.id, "pemrosesan_data_pribadi");
  return {
    hasConsent,
    consentRecord: record,
  };
}

/**
 * Server Action: Ambil Data Checklist Dokumen per Penyelenggara (US-03)
 */
export async function getChecklistDokumenAction(specifiedPlatformId?: string): Promise<{
  isProfileComplete: boolean;
  platform: PlatformRecord | null;
  targetPlatformId: string | null;
  requirements: DocumentWithRequirement[];
  matchedPlatforms: MatchmakingPlatformResult[];
  userTier: ServiceTierCode;
  isPremium: boolean;
}> {
  const user = await getSessionUser();
  if (!user) {
    return {
      isProfileComplete: false,
      platform: null,
      targetPlatformId: null,
      requirements: [],
      matchedPlatforms: [],
      userTier: "FREE",
      isPremium: false,
    };
  }

  try {
    const {
      getBusinessProfileByUserId,
      getPlatformById,
      calculatePlatformMatchmaking,
      getPlatformDocumentRequirements,
      getUserDocuments,
      getAllDocumentTemplates,
      isAtLeastPremiumTier,
    } = await import("./utils/db");

    const userTier = await resolveEffectiveTier(user.id);
    const isPremium = isAtLeastPremiumTier(userTier);

    let profile = null;
    try { profile = getBusinessProfileByUserId(user.id) || (await readProfileCookie(user.id)); } catch { profile = await readProfileCookie(user.id); }
    const isProfileComplete = Boolean(
      profile &&
      profile.badan_hukum &&
      profile.sektor &&
      profile.kebutuhan_dana > 0 &&
      profile.kondisi_dokumen &&
      !profile.status_draf
    );

    if (!isPremium) {
      const requirements = await syncDocsWithCookie(user.id);
      return {
        isProfileComplete,
        platform: null,
        targetPlatformId: null,
        requirements,
        matchedPlatforms: [],
        userTier,
        isPremium: false,
      };
    }

    const matchedPlatforms = calculatePlatformMatchmaking(profile);
    const activePlatformId = specifiedPlatformId || profile?.platform_tujuan_id || (matchedPlatforms.length > 0 ? matchedPlatforms[0].id : "plat-bizhare");
    const platform = getPlatformById(activePlatformId) || null;

    // Pastikan dokumen awal & cookie tersinkronisasi agar status kurasi & catatan tindakan tampil akurat
    const syncedDocs = await syncDocsWithCookie(user.id);
    const syncedMap = new Map(syncedDocs.map((d) => [d.id, d]));

    const requirements = getPlatformDocumentRequirements(activePlatformId);
    const userDocs = getUserDocuments(user.id);
    const userDocMap = new Map(userDocs.map((d) => [d.requirement_id, d]));
    const templateMap = new Map(getAllDocumentTemplates().map((tpl) => [tpl.requirement_id, tpl]));

    const enrichedReqs: DocumentWithRequirement[] = requirements.map((req) => {
      const doc = userDocMap.get(req.id);
      const synced = syncedMap.get(req.id);
      const tpl = templateMap.get(req.id);

      let statusKurasi: "Lengkap & Valid" | "Perlu Revisi" | "Belum Diunggah" = synced?.statusKurasi || "Belum Diunggah";
      if (doc) {
        if (doc.status === "valid" || doc.status === "lengkap") {
          statusKurasi = "Lengkap & Valid";
        } else if (doc.status === "perlu_revisi") {
          statusKurasi = "Perlu Revisi";
        }
      }

      return {
        ...req,
        documentId: doc?.id || synced?.documentId,
        uploaded: Boolean(doc || synced?.uploaded),
        namaFile: doc?.nama_file || synced?.namaFile,
        ukuranKb: doc?.ukuran_kb ?? synced?.ukuranKb,
        statusKurasi,
        terakhirDiperbaharui: doc?.diperbarui_pada || synced?.terakhirDiperbaharui,
        catatanTindakan: doc?.catatan || synced?.catatanTindakan || undefined,
        hasTemplate: Boolean(tpl),
        templateFileName: tpl?.nama_file || null,
        templateUpdatedAt: tpl?.diperbarui_pada || null,
      };
    });

    return {
      isProfileComplete,
      platform,
      targetPlatformId: activePlatformId,
      requirements: enrichedReqs,
      matchedPlatforms,
      userTier,
      isPremium,
    };

  } catch {
    return {
      isProfileComplete: false,
      platform: null,
      targetPlatformId: null,
      requirements: [],
      matchedPlatforms: [],
      userTier: "FREE",
      isPremium: false,
    };
  }
}

/**
 * Server Action: Ambil Pratinjau Contoh Dokumen (US-09)
 * Memeriksa hak akses tingkat layanan di server (wajib >= PREMIUM).
 */
export async function getTemplatePreviewAction(requirementId: string): Promise<{
  success: boolean;
  locked?: boolean;
  message?: string;
  preview?: DocumentTemplatePreviewData;
}> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const {
    getActiveTemplateByRequirementId,
    isAtLeastPremiumTier,
  } = await import("./utils/db");

  const tpl = getActiveTemplateByRequirementId(requirementId);
  if (!tpl) {
    return { success: false, message: "Templat untuk dokumen ini tidak tersedia." };
  }

  const effectiveTier = await resolveEffectiveTier(user.id);

  if (!isAtLeastPremiumTier(effectiveTier)) {
    return {
      success: false,
      locked: true,
      message: "Templat dan contoh dokumen tersedia di paket PREMIUM atau lebih tinggi.",
    };
  }

  const { buildTemplatePreviewData } = await import("./utils/templates");
  const preview = buildTemplatePreviewData(
    tpl.requirement_id,
    tpl.nama_dokumen,
    tpl.kategori,
    tpl.nama_file,
    tpl.diperbarui_pada
  );

  return {
    success: true,
    preview,
  };
}

/**
 * Server Action: Unggah atau Ganti Dokumen Persyaratan (US-04 / W-04.4 - W-04.10)
 */
export async function uploadDocumentAction(
  prevState: DocumentActionResult | null,
  formData: FormData
): Promise<DocumentActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan login kembali.",
    };
  }

  // US-04 AC1: Email wajib terverifikasi
  if (!user.email_terverifikasi) {
    return {
      success: false,
      message: "Unggahan ditolak. Alamat email Anda belum terverifikasi. Silakan lakukan verifikasi OTP terlebih dahulu.",
    };
  }

  // US-04 AC2: Cek persetujuan privasi/pemrosesan data pribadi
  const { hasConsent } = await getEffectiveConsent(user.id, "pemrosesan_data_pribadi");
  if (!hasConsent) {
    return {
      success: false,
      message: "CONSENT_REQUIRED",
    };
  }

  const requirementId = formData.get("requirementId")?.toString();
  const file = formData.get("file") as File | null;

  if (!requirementId) {
    return {
      success: false,
      message: "Persyaratan dokumen tidak valid.",
    };
  }

  if (!file || typeof file === "string" || file.size === 0) {
    return {
      success: false,
      message: "Pilih file yang ingin diunggah terlebih dahulu.",
    };
  }

  // US-04 AC4 & W-04.6: Validasi format (PDF, JPG, PNG) & ukuran maksimal 5 MB (5 * 1024 * 1024)
  const fileName = file.name;
  const ext = path.extname(fileName).toLowerCase();
  const allowedExts = [".pdf", ".jpg", ".jpeg", ".png"];

  if (!allowedExts.includes(ext)) {
    return {
      success: false,
      message: "Format file tidak didukung. Gunakan PDF, JPG, atau PNG.",
    };
  }

  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB
  if (file.size > maxSizeBytes) {
    return {
      success: false,
      message: "Ukuran file melebihi 5 MB. Pilih file yang lebih kecil.",
    };
  }

  const ukuranKb = Math.round(file.size / 1024);

  // Simpan metadata dokumen. Di Vercel filesystem bersifat read-only, jadi file dummy tidak wajib ditulis ke disk.
  try {
    const safeFileName = `${user.id}_${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    let lokasiFile = `/uploads/dummy/${safeFileName}`;
    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (!isServerless) {
      try {
        const uploadDir = path.resolve(process.cwd(), "public", "uploads");
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        const bytes = await file.arrayBuffer();
        fs.writeFileSync(path.join(uploadDir, safeFileName), Buffer.from(bytes));
        lokasiFile = `/uploads/${safeFileName}`;
      } catch {}
    }

    // US-04 AC3 & AC6: Simpan dokumen atau ganti file lama, status menjadi lengkap
    let doc: DocumentRecord | null = null;
    try {
      doc = saveUserDocument(
        user.id,
        requirementId,
        fileName,
        lokasiFile,
        ukuranKb,
        "lengkap",
        "Dokumen berhasil diunggah dan sedang dalam antrean kurasi."
      );
    } catch (dbErr) {
      console.warn("Notice saveUserDocument fallback to cookie:", dbErr);
    }

    await writeDocsCookie(user.id, {
      requirement_id: requirementId,
      nama_file: fileName,
      ukuran_kb: ukuranKb,
      status: "lengkap",
      catatan: "Dokumen berhasil diunggah dan sedang dalam antrean kurasi.",
      diperbarui_pada: new Date().toISOString(),
    });

    revalidatePath("/dashboard");
    revalidatePath("/checklist");

    return {
      success: true,
      message: `Dokumen "${fileName}" berhasil diunggah!`,
      data: (doc || { requirement_id: requirementId, nama_file: fileName }) as unknown as Record<string, unknown>,
    };
  } catch (error) {
    console.error("Error saving uploaded file:", error);
    return {
      success: false,
      message: "Terjadi kesalahan pada sistem saat menyimpan berkas. Silakan coba lagi.",
    };
  }
}

/**
 * Server Action: Perbarui Status Kurasi Dokumen (untuk simulasi peninjauan/kurasi)
 */
export async function updateDocumentStatusAction(
  documentId: string,
  newStatus: "lengkap" | "perlu_revisi" | "valid",
  catatan?: string
): Promise<{ success: boolean; message: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Akses ditolak." };
  }

  const db = (await import("./utils/db")).getDatabase();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE documents 
    SET status = ?, catatan = ?, diperbarui_pada = ? 
    WHERE id = ? AND user_id = ?
  `).run(newStatus, catatan || null, now, documentId, user.id);

  revalidatePath("/dashboard");
  return { success: true, message: "Status kurasi berhasil diperbarui." };
}

/**
 * Server Action: Ambil data agregasi dashboard secara lengkap
 */
export async function getMyDashboardDataAction(): Promise<{
  profile: BusinessProfileRecord | null;
  aggregatedDocs: DocumentWithRequirement[];
  matchmaking: MatchmakingPlatformResult[];
  metrics: DashboardMetric;
  hasConsent: boolean;
} | null> {
  const user = await getSessionUser();
  if (!user) return null;

  try {
    const profile = await getProfileWithCookie(user.id);
    const aggregatedDocs = await syncDocsWithCookie(user.id);
    const matchmaking = calculatePlatformMatchmaking(profile);
    const metrics = computeDashboardMetrics(profile, aggregatedDocs, matchmaking);
    let assessment = getLatestUserAssessment(user.id);
    const latestDocTime = getUserDocuments(user.id).reduce((max, d) => (d.diperbarui_pada && d.diperbarui_pada > max ? d.diperbarui_pada : max), "");
    if (assessment && latestDocTime && latestDocTime > assessment.selesaiPada) {
      assessment = runAiDocumentAssessment(user.id);
    }
    metrics.hasAssessment = Boolean(assessment);
    if (assessment) metrics.overallScore = assessment.skor;
    const tier = await getEffectiveTier(user.id);
    const isPremium = isPaidTier(tier);
    if (!isPremium) {
      metrics.topMatchRate = 0;
      metrics.platformCocokCount = 0;
    }
    const { hasConsent } = await getEffectiveConsent(user.id, "pemrosesan_data_pribadi");
    return { profile, aggregatedDocs, matchmaking: isPremium ? matchmaking : [], metrics, hasConsent };
  } catch {
    return {
      profile: null,
      aggregatedDocs: [],
      matchmaking: [],
      metrics: computeDashboardMetrics(null, [], []),
      hasConsent: false,
    };
  }
}

/**
 * Server Action: Ambil data hasil kecocokan penyelenggara SCF (US-05)
 */
export async function getMyMatchmakingAction(): Promise<{
  isProfileComplete: boolean;
  isPremium: boolean;
  userTier: ServiceTierCode;
  isConsultingOrHigher: boolean;
  profile: BusinessProfileRecord | null;
  matchmaking: MatchmakingPlatformResult[];
} | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const profile = await getProfileWithCookie(user.id);

  // Aturan database-us-05: Keputusan "Profil sudah lengkap?" benar bila
  // badan_hukum, sektor, kebutuhan_dana, dan kondisi_dokumen terisi (AC4)
  const isProfileComplete = Boolean(
    profile &&
    profile.badan_hukum &&
    profile.sektor &&
    profile.kebutuhan_dana > 0 &&
    profile.kondisi_dokumen
  );

  const tier = await getEffectiveTier(user.id);
  const { isConsultingOrHigherTier } = await import("./utils/db");
  const isPremium = isPaidTier(tier);
  const isConsultingOrHigher = isConsultingOrHigherTier(tier);
  const matchmaking = isProfileComplete && isPremium ? calculatePlatformMatchmaking(profile) : [];

  return {
    isProfileComplete,
    isPremium,
    userTier: tier,
    isConsultingOrHigher,
    profile,
    matchmaking,
  };
}

/**
 * Server Action: Ambil detail penyelenggara SCF (US-35 / US-08)
 */
export async function getPlatformDetailAction(platformId: string): Promise<{
  platform: PlatformRecord | Partial<PlatformRecord>;
  isPremium: boolean;
  isCurrentlySelected: boolean;
} | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const { getPlatformById } = await import("./utils/db");
  const platform = getPlatformById(platformId);
  if (!platform) return null;

  const userTier = await getEffectiveTier(user.id);
  const isPremium = isPaidTier(userTier);

  const profile = await getProfileWithCookie(user.id);
  const isCurrentlySelected = profile?.platform_tujuan_id === platformId;

  // Jika akun FREE, sembunyikan kolom lengkap di server (US-35 AC3)
  const sanitizedPlatform = isPremium
    ? platform
    : {
        id: platform.id,
        nama: platform.nama,
        fokus_sektor: platform.fokus_sektor,
        deskripsi: platform.deskripsi,
        keunggulan: platform.keunggulan,
        diperbarui_pada: platform.diperbarui_pada,
        // Kolom lengkap disembunyikan di sisi server
        badan_hukum_diterima: "",
        dana_minimum: 0,
        dana_maksimum: 0,
        profil_singkat: null,
        persyaratan_umum: null,
        tahapan_proses: null,
        estimasi_biaya: 0,
        jenis_efek_didukung: "",
      };

  return {
    platform: sanitizedPlatform,
    isPremium,
    isCurrentlySelected,
  };
}

/**
 * Server Action: Pilih Penyelenggara Sebagai Tujuan (US-35 AC4 / D7)
 */
export async function selectPlatformAction(platformId: string): Promise<{ success: boolean; message: string }> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const tier = await getEffectiveTier(user.id);
  if (!isPaidTier(tier)) {
    return { success: false, message: "Memilih penyelenggara tujuan tersedia di paket PREMIUM atau lebih tinggi. Silakan pilih paket di halaman Paket Layanan." };
  }

  try {
    const { selectPlatformAsTarget } = await import("./utils/db");
    selectPlatformAsTarget(user.id, platformId);
  } catch {}
  const existingCookieProfile = await getProfileWithCookie(user.id);
  if (existingCookieProfile) {
    await writeProfileCookie({ ...existingCookieProfile, platform_tujuan_id: platformId, diperbarui_pada: new Date().toISOString() });
  }

  revalidatePath("/dashboard");
  revalidatePath("/matchmaking");
  revalidatePath(`/platforms/${platformId}`);

  return {
    success: true,
    message: "Penyelenggara berhasil dipilih sebagai tujuan penerbitan!",
  };
}

/**
 * Server Action: Upgrade Simulasi Tingkat Layanan Akun (US-08 AC4 / US-38 AC3-4)
 * Menolak permintaan upgrade ke tingkat yang sama atau lebih rendah di sisi server.
 */
export async function upgradeTierAction(
  newTier: string = "PREMIUM"
): Promise<{
  success: boolean;
  message: string;
  currentTier?: ServiceTierCode;
  upgradedTo?: ServiceTierCode;
  conflict?: boolean;
}> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  const {
    normalizeTierCode,
    canUpgradeTier,
    upgradeUserTierStrict,
  } = await import("./utils/db");

  const currentTier = await resolveEffectiveTier(user.id);
  const targetTier = normalizeTierCode(newTier);

  if (!canUpgradeTier(currentTier, targetTier)) {
    return {
      success: false,
      conflict: true,
      currentTier,
      message: "Paket yang dipilih harus lebih tinggi daripada paket Anda saat ini.",
    };
  }

  let result: { success: boolean; updatedTier: ServiceTierCode; message: string };
  try {
    result = upgradeUserTierStrict(user.id, currentTier, targetTier);
  } catch {
    result = {
      success: true,
      updatedTier: targetTier,
      message: `Upgrade simulasi berhasil. Fitur paket ${targetTier === "FULL_SERVICE" ? "FULL-SERVICE" : targetTier} kini terbuka.`,
    };
  }

  if (!result.success) {
    return {
      success: false,
      conflict: true,
      currentTier: result.updatedTier,
      message: result.message,
    };
  }

  await writeTierCookie(user.id, result.updatedTier);

  revalidatePath("/dashboard");
  revalidatePath("/matchmaking");
  revalidatePath("/paket");
  revalidatePath("/checklist");
  revalidatePath("/pendampingan");
  revalidatePath("/platforms");
  revalidatePath("/readiness-score");
  revalidatePath("/assessment");

  return {
    success: true,
    currentTier: result.updatedTier,
    upgradedTo: result.updatedTier,
    message: result.message,
  };
}

/**
 * Server Action: Ambil Data Lengkap Halaman Paket Layanan (US-38)
 */
export async function getPaketPageDataAction(): Promise<PaketPageData> {
  const user = await getSessionUser();
  const {
    getAllPaketLayanan,
    getAllFiturTingkat,
    getBusinessProfileByUserId,
  } = await import("./utils/db");

  const packages = getAllPaketLayanan();
  const features = getAllFiturTingkat();

  if (!user) {
    return {
      currentTier: "FREE",
      targetDana: null,
      packages,
      features,
    };
  }

  const currentTier = await resolveEffectiveTier(user.id);

  let targetDana: number | null = null;
  try {
    const profile = getBusinessProfileByUserId(user.id) || (await readProfileCookie(user.id));
    if (profile?.kebutuhan_dana && profile.kebutuhan_dana > 0) {
      targetDana = profile.kebutuhan_dana;
    }
  } catch {}

  return {
    currentTier,
    targetDana,
    packages,
    features,
  };
}

/**
 * Server Action: Ambil Tier Aktif Pengguna Saat Ini
 */
export async function getMyTierAction(): Promise<ServiceTierCode> {
  const user = await getSessionUser();
  if (!user) return "FREE";
  return resolveEffectiveTier(user.id);
}

/**
 * Server Action: Jalankan Penilaian Dokumen dengan AI (US-06)
 */
export async function triggerAiAssessmentAction(): Promise<{
  success: boolean;
  message?: string;
  data?: AssessmentResultData | null;
}> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Sesi Anda telah berakhir. Silakan login kembali." };
  }

  // US-06 Pemeriksaan 2: Persetujuan pemrosesan data (US-17)
  const { hasConsent } = await getEffectiveConsent(user.id, "pemrosesan_data_pribadi");
  if (!hasConsent) {
    return {
      success: false,
      message: "CONSENT_REQUIRED",
    };
  }

  let result: AssessmentResultData | null = null;
  try {
    await syncDocsWithCookie(user.id);
    result = runAiDocumentAssessment(user.id);
  } catch (err) {
    console.warn("Notice runAiDocumentAssessment gagal:", err);
    return { success: false, message: "Penilaian AI belum bisa dijalankan. Coba lagi sebentar." };
  }

  revalidatePath("/assessment");
  revalidatePath("/readiness-score");
  revalidatePath("/dashboard");

  const tier = await getEffectiveTier(user.id);
  return {
    success: true,
    message: "Penilaian AI berhasil diselesaikan!",
    data: sanitizeAssessmentForTier(result, isPaidTier(tier)),
  };
}

/**
 * Server Action: Ambil Hasil Penilaian Dokumen Terakhir (US-32)
 */
export async function getMyAssessmentResultAction(): Promise<{
  hasAssessment: boolean;
  isPremium: boolean;
  userTier: ServiceTierCode;
  isConsultingOrHigher: boolean;
  assessment: AssessmentResultData | null;
}> {
  const user = await getSessionUser();
  if (!user) {
    return {
      hasAssessment: false,
      isPremium: false,
      userTier: "FREE",
      isConsultingOrHigher: false,
      assessment: null,
    };
  }

  const {
    getLatestUserAssessment,
    runAiDocumentAssessment,
    isAtLeastPremiumTier,
    isConsultingOrHigherTier,
  } = await import("./utils/db");
  const tier = await resolveEffectiveTier(user.id);
  const isPremium = isAtLeastPremiumTier(tier);
  const isConsultingOrHigher = isConsultingOrHigherTier(tier);

  let assessment: AssessmentResultData | null = null;
  try {
    await syncDocsWithCookie(user.id);
    assessment = getLatestUserAssessment(user.id);
    const latestDocTime = getUserDocuments(user.id).reduce((max, d) => (d.diperbarui_pada && d.diperbarui_pada > max ? d.diperbarui_pada : max), "");
    if (assessment && latestDocTime && latestDocTime > assessment.selesaiPada) {
      assessment = runAiDocumentAssessment(user.id);
    }
  } catch {
    assessment = null;
  }

  return {
    hasAssessment: Boolean(assessment),
    isPremium,
    userTier: tier,
    isConsultingOrHigher,
    assessment: sanitizeAssessmentForTier(assessment, isPremium),
  };
}

/**
 * Server Action: Ambil Data Halaman Pendampingan Onboarding (US-11 / F-11)
 */
export async function getPendampinganPageDataAction(): Promise<AssistancePageData | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const {
    isConsultingOrHigherTier,
    getAllPlatforms,
    getBusinessProfileByUserId,
    getUserAssistanceRequests,
  } = await import("./utils/db");

  const userTier = await resolveEffectiveTier(user.id);
  const isUnlocked = isConsultingOrHigherTier(userTier);

  const platforms = getAllPlatforms(true);
  let profile: BusinessProfileRecord | null = null;
  try {
    profile = getBusinessProfileByUserId(user.id) || (await readProfileCookie(user.id));
  } catch {
    profile = await readProfileCookie(user.id);
  }

  let pendingChecklistCount = 0;
  try {
    const syncedDocs = await syncDocsWithCookie(user.id);
    pendingChecklistCount = syncedDocs.filter((d) => d.statusKurasi !== "Lengkap & Valid").length;
  } catch {}

  const requests = isUnlocked ? getUserAssistanceRequests(user.id) : [];
  const defaultPlatformId =
    profile?.platform_tujuan_id && platforms.some((p) => p.id === profile?.platform_tujuan_id)
      ? profile.platform_tujuan_id
      : platforms[0]?.id || "";

  return {
    userTier,
    isUnlocked,
    platforms,
    defaultPlatformId,
    profile,
    pendingChecklistCount,
    requests,
  };
}

/**
 * Server Action: Kirim Permintaan Pendampingan Onboarding (US-11 / F-11)
 * Wajib akun CONSULTING atau FULL_SERVICE; status awal selalu 'diterima'.
 */
export async function submitAssistanceRequestAction(formData: FormData): Promise<{
  success: boolean;
  locked?: boolean;
  message?: string;
  fieldErrors?: {
    platformId?: string;
    kebutuhan?: string;
    catatan?: string;
  };
  request?: AssistanceRequestRecord;
}> {
  const user = await getSessionUser();
  if (!user) {
    return {
      success: false,
      message: "Sesi Anda telah berakhir. Silakan masuk kembali.",
    };
  }

  const {
    isConsultingOrHigherTier,
    getPlatformById,
    createAssistanceRequest,
  } = await import("./utils/db");

  const userTier = await resolveEffectiveTier(user.id);

  // Pemeriksaan tingkat layanan di server (menolak FREE atau PREMIUM)
  if (!isConsultingOrHigherTier(userTier)) {
    return {
      success: false,
      locked: true,
      message: "Fitur pendampingan onboarding hanya tersedia untuk paket CONSULTING dan FULL-SERVICE.",
    };
  }

  const rawPlatformId = formData.get("platformId")?.toString() || "";
  const rawKebutuhan = formData.getAll("kebutuhan").map((v) => v.toString());
  const rawCatatan = formData.get("catatan")?.toString() || "";

  const parsed = assistanceRequestSchema.safeParse({
    platformId: rawPlatformId,
    kebutuhan: rawKebutuhan,
    catatan: rawCatatan,
  });

  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Permintaan belum terkirim. Periksa kolom bertanda ⚠.",
      fieldErrors: {
        platformId: flat.platformId?.[0],
        kebutuhan: flat.kebutuhan?.[0],
        catatan: flat.catatan?.[0],
      },
    };
  }

  const targetPlatform = getPlatformById(parsed.data.platformId);
  if (!targetPlatform) {
    return {
      success: false,
      message: "Permintaan belum terkirim. Periksa kolom bertanda ⚠.",
      fieldErrors: {
        platformId: "Wajib dipilih",
      },
    };
  }

  try {
    const saved = createAssistanceRequest(
      user.id,
      targetPlatform.id,
      parsed.data.kebutuhan,
      parsed.data.catatan
    );
    revalidatePath("/pendampingan");
    revalidatePath("/dashboard");
    return {
      success: true,
      message: "Permintaan pendampingan berhasil dikirim dengan status Diterima.",
      request: saved,
    };
  } catch (err) {
    console.error("Failed to save assistance request:", err);
    return {
      success: false,
      message: "Permintaan gagal disimpan. Silakan coba lagi.",
    };
  }
}

/**
 * Server Action: Ambil Data Sertifikat & Laporan Kesiapan Terverifikasi SCOUT
 * Khusus pengguna paket CONSULTING dan FULL-SERVICE (USP SCOUT).
 */
export async function getVerifiedReportDataAction(): Promise<VerifiedReportData | null> {
  const user = await getSessionUser();
  if (!user) return null;

  const { isConsultingOrHigherTier } = await import("./utils/db");
  const { buildCertificateIdentifiers } = await import("./utils/verified-report");

  const userTier = await resolveEffectiveTier(user.id);
  const isUnlocked = isConsultingOrHigherTier(userTier);

  const profile = await getProfileWithCookie(user.id);
  const isProfileComplete = Boolean(
    profile &&
    profile.badan_hukum &&
    profile.sektor &&
    profile.kebutuhan_dana > 0 &&
    profile.kondisi_dokumen
  );

  const docs = await syncDocsWithCookie(user.id);
  const total = docs.length;
  const lengkap = docs.filter((d) => d.statusKurasi === "Lengkap & Valid").length;
  const revisi = docs.filter((d) => d.statusKurasi === "Perlu Revisi").length;
  const belumUnggah = Math.max(0, total - lengkap - revisi);

  let assessment: AssessmentResultData | null = null;
  try {
    assessment = getLatestUserAssessment(user.id);
    const latestDocTime = getUserDocuments(user.id).reduce(
      (max, d) => (d.diperbarui_pada && d.diperbarui_pada > max ? d.diperbarui_pada : max),
      ""
    );
    if (assessment && latestDocTime && latestDocTime > assessment.selesaiPada) {
      assessment = runAiDocumentAssessment(user.id);
    }
  } catch {
    assessment = null;
  }

  const hasAssessment = Boolean(assessment);
  const topMatchmaking =
    isUnlocked && isProfileComplete ? calculatePlatformMatchmaking(profile).slice(0, 5) : [];

  const identifiers =
    isUnlocked && assessment
      ? buildCertificateIdentifiers(user.id, assessment.id, assessment.selesaiPada || assessment.dibuatPada)
      : { certificateNo: "", verificationHash: "", issuedAtLabel: "" };

  return {
    certificateNo: identifiers.certificateNo,
    issuedAtLabel: identifiers.issuedAtLabel,
    verificationHash: identifiers.verificationHash,
    user,
    userTier,
    isUnlocked,
    isProfileComplete,
    hasAssessment,
    profile,
    assessment: isUnlocked ? assessment : null,
    topMatchmaking,
    documentSummary: {
      total,
      lengkap,
      revisi,
      belumUnggah,
    },
  };
}

