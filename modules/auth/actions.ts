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
  buildAssessmentResult,
  getLatestUserAssessment,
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
  ScoutActivityEvent,
  ScoutActivityType,
  CertificateRecord,
  CertificateEligibility,
  TimelineStage,
  AssessmentReportData,
} from "./types";
import {
  buildAssessmentReport,
  buildTimeline,
  checkCertificateEligibility,
} from "./utils/progress";

/**
 * Helper untuk men-generate kode OTP 6-digit (Fixed Dummy: 000000)
 */
function generateSixDigitOtp(): string {
  return "000000";
}

/**
 * Model state demo SCOUT di serverless:
 * SQLite di Vercel bersifat per-instance (salinan /tmp sendiri-sendiri), jadi
 * state per-akun (profil, dokumen, tier, consent, flag penilaian) disimpan di
 * cookie sebagai sumber kebenaran. Database instance hanya cache + data statis
 * (persyaratan, platform, paket, template). Cookie scout_identity mengikat
 * state tersebut ke email pemiliknya agar akun lain di browser yang sama
 * tidak mewarisi dokumen/skor akun sebelumnya.
 */
const STATE_COOKIE_NAMES = ["scout_profile", "scout_docs", "scout_tier", "scout_consent", "scout_assessment", "scout_progress"] as const;
const STATE_COOKIE_OPTS = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 } as const;

async function readIdentityCookie(): Promise<{ user_id: string; email: string } | null> {
  try {
    const raw = (await cookies()).get("scout_identity")?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string; email?: string };
    return parsed?.user_id && parsed?.email ? { user_id: parsed.user_id, email: parsed.email.toLowerCase() } : null;
  } catch { return null; }
}

async function writeIdentityCookie(userId: string, email: string): Promise<void> {
  try {
    (await cookies()).set("scout_identity", encodeURIComponent(JSON.stringify({ user_id: userId, email: email.toLowerCase() })), STATE_COOKIE_OPTS);
  } catch {}
}

async function clearStateCookies(): Promise<void> {
  try {
    const cookieStore = await cookies();
    for (const name of STATE_COOKIE_NAMES) cookieStore.delete(name);
  } catch {}
}

async function readCookieUserIdForLogin(): Promise<{ userId: string; email: string | null } | null> {
  const identity = await readIdentityCookie();
  if (identity) return { userId: identity.user_id, email: identity.email };
  try {
    const cookieStore = await cookies();
    for (const name of ["scout_profile", "scout_docs", "scout_tier"]) {
      const raw = cookieStore.get(name)?.value;
      if (!raw) continue;
      const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string };
      if (parsed?.user_id) return { userId: parsed.user_id, email: null };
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
  const cleanEmail = email.trim().toLowerCase();

  // Akun baru di browser yang sama tidak boleh mewarisi state akun sebelumnya.
  const identity = await readIdentityCookie();
  if (identity && identity.email !== cleanEmail) {
    await clearStateCookies();
  }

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
  } else if (identity && identity.email === cleanEmail) {
    // Registrasi ulang email yang sama di instance lain: pakai id lama agar
    // state cookie (profil/dokumen) tetap nyambung ke akun yang sama.
    newUser = createUser(nama, email, passwordHash, identity.user_id);
  } else {
    newUser = createUser(nama, email, passwordHash);
  }
  await writeIdentityCookie(newUser.id, newUser.email);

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
  await writeIdentityCookie(user.id, user.email);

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
  const cookieIdentity = await readCookieUserIdForLogin();
  // State cookie hanya boleh dipakai ulang oleh pemiliknya (email sama).
  // Cookie lama tanpa email tetap diterima sekali agar akun existing tidak putus.
  const cookieUserId =
    cookieIdentity && (!cookieIdentity.email || cookieIdentity.email === cleanEmail)
      ? cookieIdentity.userId
      : null;
  if (cookieIdentity?.email && cookieIdentity.email !== cleanEmail) {
    await clearStateCookies();
  }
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

  await writeIdentityCookie(user.id, user.email);

  try {
    // Jangan turunkan tier cookie dari database instance yang mungkin kosong:
    // ambil tier tertinggi antara cookie (sumber kebenaran) dan database.
    const { getUserTier, getTierOrder, normalizeTierCode } = await import("./utils/db");
    const dbTier = getUserTier(user.id);
    const cookieTier = await readTierCookie(user.id);
    const effectiveTier =
      cookieTier && getTierOrder(cookieTier) > getTierOrder(dbTier)
        ? normalizeTierCode(cookieTier)
        : dbTier;
    await writeTierCookie(user.id, effectiveTier);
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
 * Hanya menghapus sesi. Cookie state (profil/dokumen/tier/consent) SENGAJA
 * dipertahankan: di serverless cookie adalah satu-satunya penyimpanan state
 * akun yang konsisten antar-instance, dan pembacanya selalu memeriksa
 * user_id + email pemilik, jadi akun lain tidak bisa melihatnya. Menghapus
 * cookie state saat logout adalah penyebab dokumen/skor "hilang" setelah
 * login kembali.
 */
export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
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
  const cookieProfile = await readProfileCookie(userId);
  let dbProfile: BusinessProfileRecord | null = null;
  try { dbProfile = getBusinessProfileByUserId(userId); } catch {}
  if (!cookieProfile) return dbProfile;
  if (!dbProfile) return cookieProfile;
  // Cookie adalah sumber kebenaran; database instance bisa berisi versi lama.
  // Ambil yang paling baru agar profil tidak berubah-ubah antar-instance.
  const cookieTime = cookieProfile.diperbarui_pada || "";
  const dbTime = dbProfile.diperbarui_pada || "";
  return cookieTime >= dbTime ? cookieProfile : dbProfile;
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
  return (await readDocsCookieState(userId)).docs;
}

/**
 * `present` membedakan "belum ada cookie dokumen" (pakai database instance
 * sebagai fallback lama) dari "cookie ada" (cookie adalah daftar dokumen
 * yang sebenarnya — dokumen yang hanya ada di database instance lain tidak
 * boleh tiba-tiba muncul).
 */
async function readDocsCookieState(userId: string): Promise<{ present: boolean; docs: Record<string, StoredDocEntry> }> {
  try {
    const raw = (await cookies()).get("scout_docs")?.value;
    if (!raw) return { present: false, docs: {} };
    const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string; docs?: Record<string, StoredDocEntry> };
    if (parsed?.user_id !== userId) return { present: false, docs: {} };
    return { present: true, docs: parsed.docs || {} };
  } catch { return { present: false, docs: {} }; }
}

async function writeDocsCookie(userId: string, entry: StoredDocEntry): Promise<void> {
  try {
    const state = await readDocsCookieState(userId);
    let existing = state.docs;
    if (!state.present) {
      // Penulisan pertama: bawa dokumen lama dari database instance ini ke
      // cookie agar tidak hilang saat cookie mulai jadi sumber kebenaran.
      existing = {};
      try {
        for (const doc of getUserDocuments(userId)) {
          existing[doc.requirement_id] = {
            requirement_id: doc.requirement_id,
            nama_file: doc.nama_file,
            ukuran_kb: doc.ukuran_kb,
            status: doc.status,
            catatan: doc.catatan || "",
            diperbarui_pada: doc.diperbarui_pada || doc.diunggah_pada || new Date().toISOString(),
          };
        }
      } catch {}
    }
    existing[entry.requirement_id] = entry;
    (await cookies()).set("scout_docs", encodeURIComponent(JSON.stringify({ user_id: userId, docs: existing })), STATE_COOKIE_OPTS);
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
  const cookieTier = await readTierCookie(userId);

  // Cookie tier adalah sumber kebenaran (konsisten antar-instance).
  if (cookieTier) {
    return normalizeTierCode(cookieTier);
  }
  try {
    return getUserTier(userId);
  } catch {
    return "FREE";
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
/**
 * Daftar dokumen efektif pengguna — satu-satunya sumber yang dipakai
 * dashboard, checklist, penilaian AI, dan readiness score.
 *
 * Bila cookie dokumen ada, cookie adalah kebenaran: dokumen hanya yang
 * tercatat di cookie, persis sama di instance mana pun. Dokumen yang hanya
 * tersimpan di SQLite satu instance tidak dimunculkan (itu penyebab dokumen
 * "tiba-tiba muncul/hilang"). Tanpa cookie (akun lama / dev lokal), pakai
 * agregasi database seperti sebelumnya.
 */
async function syncDocsWithCookie(userId: string): Promise<DocumentWithRequirement[]> {
  const { present, docs: cookieDocs } = await readDocsCookieState(userId);
  if (!present) {
    try {
      const docs = getAggregatedUserDocuments(userId);
      if (docs.length > 0) return docs;
    } catch {}
  }
  const { getAllDocumentRequirements, getAllDocumentTemplates } = await import("./utils/db");
  const reqs = getAllDocumentRequirements();
  const templateMap = new Map<string, { nama_file: string; diperbarui_pada: string }>();
  try {
    getAllDocumentTemplates().forEach((tpl) => templateMap.set(tpl.requirement_id, tpl));
  } catch {}
  return reqs.map((req) => {
    const tpl = templateMap.get(req.id);
    const templateMeta = {
      hasTemplate: Boolean(tpl),
      templateFileName: tpl?.nama_file || null,
      templateUpdatedAt: tpl?.diperbarui_pada || null,
    };
    const c = cookieDocs[req.id];
    if (!c) {
      return {
        ...req,
        ...templateMeta,
        uploaded: false,
        statusKurasi: "Belum Diunggah" as const,
        terakhirDiperbaharui: "-",
        catatanTindakan: "Dokumen belum diunggah. Unggah berkas sesuai ketentuan kurasi.",
      };
    }
    return {
      ...req,
      ...templateMeta,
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
 * Flag "penilaian AI pernah dijalankan" disimpan di cookie agar konsisten
 * antar-instance. Skornya sendiri selalu dihitung ulang deterministik dari
 * profil + dokumen efektif, bukan dibaca dari baris assessments per-instance.
 */
async function readAssessmentFlag(userId: string): Promise<string | null> {
  try {
    const raw = (await cookies()).get("scout_assessment")?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw)) as { user_id?: string; ran_at?: string };
    return parsed?.user_id === userId && parsed.ran_at ? parsed.ran_at : null;
  } catch { return null; }
}

async function writeAssessmentFlag(userId: string, ranAt: string): Promise<void> {
  try {
    (await cookies()).set("scout_assessment", encodeURIComponent(JSON.stringify({ user_id: userId, ran_at: ranAt })), STATE_COOKIE_OPTS);
  } catch {}
}

async function hasRunAssessment(userId: string): Promise<boolean> {
  if (await readAssessmentFlag(userId)) return true;
  try { return Boolean(getLatestUserAssessment(userId)); } catch { return false; }
}

/**
 * State progress US-39/40/41 di cookie scout_progress: event aktivitas
 * bertanggal (timeline) + pengajuan sertifikat + salinan permintaan
 * pendampingan. Sama seperti state lain, cookie adalah sumber kebenaran
 * antar-instance serverless dan terikat user_id pemiliknya.
 */
type StoredProgress = {
  user_id: string;
  events: ScoutActivityEvent[];
  certificate: CertificateRecord | null;
  assistance: AssistanceRequestRecord[];
};

async function readProgress(userId: string): Promise<StoredProgress> {
  const empty: StoredProgress = { user_id: userId, events: [], certificate: null, assistance: [] };
  try {
    const raw = (await cookies()).get("scout_progress")?.value;
    if (!raw) return empty;
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<StoredProgress>;
    if (parsed?.user_id !== userId) return empty;
    return {
      user_id: userId,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      certificate: parsed.certificate || null,
      assistance: Array.isArray(parsed.assistance) ? parsed.assistance : [],
    };
  } catch { return empty; }
}

async function writeProgress(progress: StoredProgress): Promise<void> {
  try {
    (await cookies()).set("scout_progress", encodeURIComponent(JSON.stringify(progress)), STATE_COOKIE_OPTS);
  } catch {}
}

/** Catat event aktivitas bertanggal. Event tahap sekali-jalan tidak diduplikat. */
async function recordActivity(
  userId: string,
  type: ScoutActivityType,
  label: string,
  at: string = new Date().toISOString()
): Promise<void> {
  const onceTypes: ScoutActivityType[] = ["penyelenggara_list_viewed", "matchmaking_viewed"];
  const progress = await readProgress(userId);
  if (onceTypes.includes(type) && progress.events.some((e) => e.type === type)) return;
  progress.events = [...progress.events, { type, label, at }].slice(-60);
  await writeProgress(progress);
}

/** Timestamp deterministik dari state: perubahan terakhir profil/dokumen. */
async function effectiveStateTimestamp(
  userId: string,
  profile: BusinessProfileRecord | null
): Promise<string> {
  const { docs } = await readDocsCookieState(userId);
  const times = [
    profile?.diperbarui_pada || "",
    ...Object.values(docs).map((d) => d.diperbarui_pada || ""),
    (await readAssessmentFlag(userId)) || "",
  ].filter(Boolean).sort();
  return times[times.length - 1] || new Date().toISOString();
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
      const uploadedAt = new Date().toISOString();
      await writeDocsCookie(userId, {
        requirement_id: requirementId,
        nama_file: fileName,
        ukuran_kb: 1,
        status: "lengkap",
        catatan: "Dokumen dipilih dari tahap dokumen profil dan sedang dalam antrean kurasi.",
        diperbarui_pada: uploadedAt,
      });
      await recordActivity(userId, "document_uploaded", `Unggah berkas ${fileName}`, uploadedAt);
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
    lokasi_bisnis: formData.get("lokasi_bisnis")?.toString() || "",
    link_maps: formData.get("link_maps")?.toString() || null,
    foto_bisnis: formData.get("foto_bisnis")?.toString() || null,
    target_pasar: formData.get("target_pasar")?.toString() || "",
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
      getPlatformById,
      calculatePlatformMatchmaking,
      getPlatformDocumentRequirements,
      getAllDocumentTemplates,
      isAtLeastPremiumTier,
    } = await import("./utils/db");

    const userTier = await resolveEffectiveTier(user.id);
    const isPremium = isAtLeastPremiumTier(userTier);

    let profile = null;
    try { profile = await getProfileWithCookie(user.id); } catch { profile = await readProfileCookie(user.id); }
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

    // Dokumen efektif dari cookie adalah satu-satunya sumber status unggahan;
    // dokumen yang hanya ada di SQLite instance ini tidak dimunculkan.
    const syncedDocs = await syncDocsWithCookie(user.id);
    const syncedMap = new Map(syncedDocs.map((d) => [d.id, d]));

    const requirements = getPlatformDocumentRequirements(activePlatformId);
    const templateMap = new Map(getAllDocumentTemplates().map((tpl) => [tpl.requirement_id, tpl]));

    const enrichedReqs: DocumentWithRequirement[] = requirements.map((req) => {
      const synced = syncedMap.get(req.id);
      const tpl = templateMap.get(req.id);

      return {
        ...req,
        documentId: synced?.documentId,
        uploaded: Boolean(synced?.uploaded),
        namaFile: synced?.namaFile,
        ukuranKb: synced?.ukuranKb,
        statusKurasi: synced?.statusKurasi || "Belum Diunggah",
        terakhirDiperbaharui: synced?.terakhirDiperbaharui,
        catatanTindakan: synced?.catatanTindakan || undefined,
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
  // Jalur dummy (modal unggah): metadata file saja, tanpa byte isi file.
  // Byte file 1-5 MB menabrak batas body Server Action (default 1 MB) dan
  // payload function Vercel (~4,5 MB) padahal ketentuan menjanjikan 5 MB,
  // dan isi file memang tidak disimpan di serverless.
  const metaFileName = formData.get("fileName")?.toString().trim() || "";
  const metaFileSize = Number(formData.get("fileSize") || 0);
  const hasRealFile = Boolean(file && typeof file !== "string" && file.size > 0);
  const fileName = hasRealFile ? (file as File).name : metaFileName;
  const fileSize = hasRealFile ? (file as File).size : metaFileSize;

  if (!requirementId) {
    return {
      success: false,
      message: "Persyaratan dokumen tidak valid.",
    };
  }

  if (!fileName || !Number.isFinite(fileSize) || fileSize <= 0) {
    return {
      success: false,
      message: "Pilih file yang ingin diunggah terlebih dahulu.",
    };
  }

  // US-04 AC4 & W-04.6: Validasi format (PDF, JPG, PNG) & ukuran maksimal 5 MB (5 * 1024 * 1024)
  const ext = path.extname(fileName).toLowerCase();
  const allowedExts = [".pdf", ".jpg", ".jpeg", ".png"];

  if (!allowedExts.includes(ext)) {
    return {
      success: false,
      message: "Format file tidak didukung. Gunakan PDF, JPG, atau PNG.",
    };
  }

  const maxSizeBytes = 5 * 1024 * 1024; // 5 MB
  if (fileSize > maxSizeBytes) {
    return {
      success: false,
      message: "Ukuran file melebihi 5 MB. Pilih file yang lebih kecil.",
    };
  }

  const ukuranKb = Math.round(fileSize / 1024);

  // Simpan metadata dokumen. Di Vercel filesystem bersifat read-only, jadi file dummy tidak wajib ditulis ke disk.
  try {
    const safeFileName = `${user.id}_${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    let lokasiFile = `/uploads/dummy/${safeFileName}`;
    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (!isServerless && hasRealFile) {
      try {
        const uploadDir = path.resolve(process.cwd(), "public", "uploads");
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        const bytes = await (file as File).arrayBuffer();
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

    const uploadedAt = new Date().toISOString();
    await writeDocsCookie(user.id, {
      requirement_id: requirementId,
      nama_file: fileName,
      ukuran_kb: ukuranKb,
      status: "lengkap",
      catatan: "Dokumen berhasil diunggah dan sedang dalam antrean kurasi.",
      diperbarui_pada: uploadedAt,
    });
    await recordActivity(user.id, "document_uploaded", `Unggah berkas ${fileName}`, uploadedAt);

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
  try {
    db.prepare(`
      UPDATE documents
      SET status = ?, catatan = ?, diperbarui_pada = ?
      WHERE id = ? AND user_id = ?
    `).run(newStatus, catatan || null, now, documentId, user.id);
  } catch {}

  // Cookie dokumen adalah sumber kebenaran: perbarui status di sana juga
  // agar tidak berubah lagi saat request pindah instance.
  const { present, docs } = await readDocsCookieState(user.id);
  if (present) {
    const requirementId = documentId.startsWith("doc-") ? documentId.slice(4) : documentId;
    const entry = docs[requirementId];
    if (entry) {
      await writeDocsCookie(user.id, {
        ...entry,
        status: newStatus,
        catatan: catatan || entry.catatan,
        diperbarui_pada: now,
      });
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/checklist");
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
    // Skor selalu dari rumus yang sama atas profil + dokumen efektif,
    // identik dengan halaman penilaian dan readiness score.
    const metrics = computeDashboardMetrics(profile, aggregatedDocs, matchmaking);
    metrics.hasAssessment = await hasRunAssessment(user.id);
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
  try {
    const { getPlatformById } = await import("./utils/db");
    const plat = getPlatformById(platformId);
    await recordActivity(user.id, "platform_selected", `Memilih ${plat?.nama || "penyelenggara"} sebagai tujuan penerbitan`);
  } catch {}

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
    const profile = await getProfileWithCookie(user.id);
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
    const profile = await getProfileWithCookie(user.id);
    const aggregatedDocs = await syncDocsWithCookie(user.id);
    const ranAt = new Date().toISOString();
    result = buildAssessmentResult(user.id, profile, aggregatedDocs, ranAt);
    await writeAssessmentFlag(user.id, ranAt);
    await recordActivity(user.id, "assessment_completed", `Penilaian AI selesai, skor ${result.skor}/100 (${result.kategori})`, ranAt);
  } catch (err) {
    console.warn("Notice penilaian AI gagal:", err);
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

  const { isAtLeastPremiumTier, isConsultingOrHigherTier } = await import("./utils/db");
  const tier = await resolveEffectiveTier(user.id);
  const isPremium = isAtLeastPremiumTier(tier);
  const isConsultingOrHigher = isConsultingOrHigherTier(tier);

  let assessment: AssessmentResultData | null = null;
  try {
    if (await hasRunAssessment(user.id)) {
      const profile = await getProfileWithCookie(user.id);
      const aggregatedDocs = await syncDocsWithCookie(user.id);
      const timestamp = await effectiveStateTimestamp(user.id, profile);
      assessment = buildAssessmentResult(user.id, profile, aggregatedDocs, timestamp);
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
    getUserAssistanceRequests,
  } = await import("./utils/db");

  const userTier = await resolveEffectiveTier(user.id);
  const isUnlocked = isConsultingOrHigherTier(userTier);

  const platforms = getAllPlatforms(true);
  let profile: BusinessProfileRecord | null = null;
  try {
    profile = await getProfileWithCookie(user.id);
  } catch {
    profile = await readProfileCookie(user.id);
  }

  let pendingChecklistCount = 0;
  try {
    const syncedDocs = await syncDocsWithCookie(user.id);
    pendingChecklistCount = syncedDocs.filter((d) => d.statusKurasi !== "Lengkap & Valid").length;
  } catch {}

  const progress = await readProgress(user.id);
  const dbRequests = isUnlocked ? getUserAssistanceRequests(user.id) : [];
  const seenIds = new Set(dbRequests.map((r) => r.id));
  const requests = isUnlocked
    ? [...dbRequests, ...progress.assistance.filter((r) => !seenIds.has(r.id))].sort((a, b) =>
        b.dibuat_pada.localeCompare(a.dibuat_pada)
      )
    : [];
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
    const progress = await readProgress(user.id);
    progress.assistance = [saved, ...progress.assistance.filter((r) => r.id !== saved.id)].slice(0, 20);
    progress.events = [
      ...progress.events,
      {
        type: "assistance_requested" as const,
        label: `Permintaan pendampingan ke ${targetPlatform.nama} dikirim`,
        at: saved.dibuat_pada,
      },
    ].slice(-60);
    await writeProgress(progress);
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
    if (await hasRunAssessment(user.id)) {
      const timestamp = await effectiveStateTimestamp(user.id, profile);
      assessment = buildAssessmentResult(user.id, profile, docs, timestamp);
    } else {
      assessment = getLatestUserAssessment(user.id);
      if (assessment) {
        const timestamp = await effectiveStateTimestamp(user.id, profile);
        assessment = buildAssessmentResult(user.id, profile, docs, timestamp);
      }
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

// ==========================================
// US-39 Report Penilaian AI, US-40 Sertifikat, US-41 Timeline
// ==========================================

/**
 * Catat kunjungan tahap timeline dari client (halaman server tidak bisa
 * menulis cookie). Hanya tipe kunjungan yang diterima dari client.
 */
export async function recordPageActivityAction(
  type: "penyelenggara_list_viewed" | "matchmaking_viewed"
): Promise<{ success: boolean }> {
  const user = await getSessionUser();
  if (!user) return { success: false };
  const label =
    type === "penyelenggara_list_viewed"
      ? "Membuka daftar penyelenggara SCF"
      : "Melihat hasil kecocokan penyelenggara";
  await recordActivity(user.id, type, label);
  return { success: true };
}

async function currentAssessment(userId: string): Promise<{
  profile: BusinessProfileRecord | null;
  docs: DocumentWithRequirement[];
  hasAssessment: boolean;
  assessment: AssessmentResultData | null;
  isPremium: boolean;
  tier: ServiceTierCode;
}> {
  const profile = await getProfileWithCookie(userId);
  const docs = await syncDocsWithCookie(userId);
  const has = await hasRunAssessment(userId);
  const tier = await resolveEffectiveTier(userId);
  let assessment: AssessmentResultData | null = null;
  if (has) {
    const timestamp = await effectiveStateTimestamp(userId, profile);
    assessment = buildAssessmentResult(userId, profile, docs, timestamp);
  }
  return { profile, docs, hasAssessment: has, assessment, isPremium: isPaidTier(tier), tier };
}

/**
 * US-39: Report detail penilaian AI. Rekomendasi rinci adalah fitur
 * PREMIUM (F-32/F-39), jadi akun FREE tidak menerima isi report dari server.
 */
export async function getAssessmentReportAction(): Promise<{
  hasAssessment: boolean;
  isPremium: boolean;
  report: AssessmentReportData | null;
}> {
  const user = await getSessionUser();
  if (!user) return { hasAssessment: false, isPremium: false, report: null };
  const { profile, docs, hasAssessment, assessment, isPremium } = await currentAssessment(user.id);
  if (!hasAssessment || !assessment) return { hasAssessment: false, isPremium, report: null };
  if (!isPremium) return { hasAssessment: true, isPremium: false, report: null };
  return {
    hasAssessment: true,
    isPremium: true,
    report: buildAssessmentReport({
      pemilik: user.nama,
      profile,
      docs,
      assessment,
      dibuatPada: new Date().toISOString(),
    }),
  };
}

export async function getCertificatePageDataAction(): Promise<{
  eligibility: CertificateEligibility;
  certificate: CertificateRecord | null;
  namaBisnis: string;
} | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const { profile, docs, hasAssessment, assessment, isPremium } = await currentAssessment(user.id);
  const progress = await readProgress(user.id);
  return {
    eligibility: checkCertificateEligibility({ isPremium, hasAssessment, assessment, docs, profile }),
    certificate: progress.certificate,
    namaBisnis: profile?.nama_bisnis || "",
  };
}

/**
 * US-40: Ajukan Sertifikat Kesiapan SCF. Syarat diperiksa ulang di server:
 * paket PREMIUM+, profil lengkap, sudah discoring kategori Siap Mendaftar
 * (skor >= 75), dan seluruh dokumen wajib lengkap & valid.
 */
export async function submitCertificateAction(): Promise<{
  success: boolean;
  message: string;
  certificate?: CertificateRecord;
  reasons?: CertificateEligibility["reasons"];
}> {
  const user = await getSessionUser();
  if (!user) return { success: false, message: "Sesi Anda telah berakhir. Silakan masuk kembali." };
  const progress = await readProgress(user.id);
  if (progress.certificate) {
    return {
      success: true,
      message: "Pengajuan sertifikat Anda sudah tercatat.",
      certificate: progress.certificate,
    };
  }
  const { profile, docs, hasAssessment, assessment, isPremium } = await currentAssessment(user.id);
  const eligibility = checkCertificateEligibility({ isPremium, hasAssessment, assessment, docs, profile });
  if (!eligibility.eligible || !assessment) {
    return {
      success: false,
      message: "Pengajuan belum bisa dilakukan. Penuhi dulu syarat berikut:",
      reasons: eligibility.reasons,
    };
  }
  let platformTujuan: string | null = null;
  if (profile?.platform_tujuan_id) {
    try {
      const { getPlatformById } = await import("./utils/db");
      platformTujuan = getPlatformById(profile.platform_tujuan_id)?.nama || null;
    } catch {}
  }
  const now = new Date();
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const certificate: CertificateRecord = {
    nomor: `SCOUT-CERT-${now.getFullYear()}-${suffix}`,
    status: "diajukan",
    namaBisnis: profile?.nama_bisnis || user.nama,
    skor: assessment.skor,
    kategori: assessment.kategori,
    diajukanPada: now.toISOString(),
    diterbitkanPada: null,
    platformTujuan,
  };
  progress.certificate = certificate;
  progress.events = [
    ...progress.events,
    { type: "certificate_submitted" as const, label: `Pengajuan sertifikat ${certificate.nomor} dikirim`, at: certificate.diajukanPada },
  ].slice(-60);
  await writeProgress(progress);
  revalidatePath("/sertifikat");
  revalidatePath("/timeline");
  return { success: true, message: "Pengajuan sertifikat berhasil dikirim.", certificate };
}

/**
 * Verifikasi otomatis demo: diajukan -> diproses -> terbit.
 * Dipanggil client halaman sertifikat; tiap tahap persisten di cookie.
 */
export async function advanceCertificateAction(): Promise<{
  success: boolean;
  certificate: CertificateRecord | null;
}> {
  const user = await getSessionUser();
  if (!user) return { success: false, certificate: null };
  const progress = await readProgress(user.id);
  const cert = progress.certificate;
  if (!cert) return { success: false, certificate: null };
  if (cert.status === "terbit") return { success: true, certificate: cert };
  if (cert.status === "diajukan") {
    cert.status = "diproses";
  } else {
    cert.status = "terbit";
    cert.diterbitkanPada = new Date().toISOString();
    progress.events = [
      ...progress.events,
      { type: "certificate_issued" as const, label: `Sertifikat ${cert.nomor} terbit`, at: cert.diterbitkanPada },
    ].slice(-60);
  }
  progress.certificate = cert;
  await writeProgress(progress);
  revalidatePath("/sertifikat");
  revalidatePath("/timeline");
  return { success: true, certificate: cert };
}

/** US-41: Timeline progress UKM mulai dari checklist dokumen. */
export async function getTimelineAction(): Promise<{ stages: TimelineStage[] } | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const { profile, docs, hasAssessment, assessment, isPremium } = await currentAssessment(user.id);
  const progress = await readProgress(user.id);
  const { docs: cookieDocs } = await readDocsCookieState(user.id);
  const docUploadedAt: Record<string, string> = {};
  for (const [reqId, entry] of Object.entries(cookieDocs)) {
    if (entry.diperbarui_pada) docUploadedAt[reqId] = entry.diperbarui_pada;
  }
  const eligibility = checkCertificateEligibility({ isPremium, hasAssessment, assessment, docs, profile });
  let assistanceRequests: Array<{ platform_nama?: string; dibuat_pada: string; status: string }> =
    progress.assistance;
  if (assistanceRequests.length === 0) {
    try {
      const { getUserAssistanceRequests } = await import("./utils/db");
      assistanceRequests = getUserAssistanceRequests(user.id);
    } catch {}
  }
  return {
    stages: buildTimeline({
      docs,
      docUploadedAt,
      hasAssessment,
      assessmentAt: await readAssessmentFlag(user.id),
      events: progress.events,
      platformTujuanId: profile?.platform_tujuan_id || null,
      assistanceRequests,
      certificate: progress.certificate,
      certificateEligible: eligibility.eligible,
    }),
  };
}
