import { z } from "zod";

// Skema Validasi Registrasi (US-01 / W-02)
export const registerSchema = z
  .object({
    nama: z
      .string()
      .trim()
      .min(1, "Kolom ini wajib diisi.")
      .min(2, "Nama lengkap minimal 2 karakter."),
    email: z
      .string()
      .trim()
      .min(1, "Kolom ini wajib diisi.")
      .email("Format email tidak valid."),
    password: z
      .string()
      .min(1, "Kolom ini wajib diisi.")
      .min(8, "Password minimal 8 karakter, kombinasi huruf dan angka.")
      .regex(/^(?=.*[A-Za-z])(?=.*\d)/, "Password minimal 8 karakter, kombinasi huruf dan angka."),
    confirmPassword: z
      .string()
      .min(1, "Konfirmasi kata sandi wajib diisi."),
    termsAccepted: z
      .boolean()
      .refine((val) => val === true, "Anda harus menyetujui Syarat & Ketentuan dan Kebijakan Privasi."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

// Skema Validasi Login (US-01 / W-04)
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z
    .string()
    .min(1, "Kata sandi wajib diisi."),
});

// Skema Validasi Verifikasi OTP (US-01 / US-24)
export const otpVerificationSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Format email tidak valid."),
  kode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus berupa 6 digit angka."),
});

// Skema Validasi Profil Bisnis & Kebutuhan Dana (US-02 / US-27)
export const businessProfileSchema = z.object({
  nama_bisnis: z
    .string()
    .trim()
    .min(1, "Nama bisnis wajib diisi.")
    .min(2, "Nama bisnis minimal 2 karakter."),
  badan_hukum: z
    .string()
    .min(1, "Bentuk badan hukum wajib dipilih."),
  sektor: z
    .string()
    .min(1, "Sektor usaha wajib dipilih."),
  kebutuhan_dana: z
    .number()
    .min(50000000, "Minimum pengajuan dana adalah Rp 50.000.000."),
  kondisi_dokumen: z
    .string()
    .min(1, "Kondisi dokumen wajib dipilih."),
  // Revisi 8 Des 2026 (request client): lokasi maps, foto bisnis, target pasar.
  lokasi_bisnis: z
    .string()
    .trim()
    .min(1, "Lokasi bisnis wajib diisi.")
    .min(2, "Lokasi bisnis minimal 2 karakter."),
  link_maps: z.string().trim().nullable().optional(),
  foto_bisnis: z.string().nullable().optional(),
  target_pasar: z
    .string()
    .trim()
    .min(1, "Target pasar wajib diisi.")
    .min(2, "Target pasar minimal 2 karakter."),
  jenis_efek: z
    .string()
    .optional()
    .default("SAHAM"),
  jangka_waktu_bulan: z
    .number()
    .default(12),
  tujuan_pendanaan: z
    .string()
    .min(1, "Tujuan pendanaan wajib dipilih."),
  rencana_penggunaan: z
    .string()
    .min(1, "Rencana penggunaan dana wajib dipilih."),
  penjelasan_penggunaan: z
    .string()
    .trim()
    .min(1, "Uraian rencana penggunaan dana wajib diisi.")
    .min(10, "Uraian rencana penggunaan minimal 10 karakter."),
  dokumen_pendukung_url: z
    .string()
    .nullable()
    .optional(),
});

// Skema Validasi Permintaan Assisted Onboarding (US-11)
export const ASSISTANCE_NEED_OPTIONS = [
  "Persiapan dokumen",
  "Pengisian formulir pendaftaran",
  "Strategi pengajuan",
  "Lainnya",
] as const;

export const assistanceRequestSchema = z.object({
  platformId: z
    .string()
    .trim()
    .min(1, "Wajib dipilih"),
  kebutuhan: z
    .array(z.string().trim().min(1))
    .min(1, "Pilih minimal satu"),
  catatan: z
    .string()
    .trim()
    .max(1000, "Catatan maksimal 1.000 karakter.")
    .optional()
    .default(""),
});
