export interface UserRecord {
  id: string;
  nama: string;
  email: string;
  password_hash: string;
  email_terverifikasi: number | boolean;
  tingkat_layanan?: string;
  tingkat_diperbarui_pada?: string | null;
  dibuat_pada: string;
  updated_at?: string;
}

export interface EmailOtpRecord {
  id: string;
  user_id: string;
  kode_hash: string;
  dibuat_pada: string;
  kedaluwarsa_pada: string;
  digunakan: number | boolean;
  jumlah_percobaan?: number;
  tidak_berlaku?: number | boolean;
}

export interface UserProfile {
  id: string;
  nama: string;
  email: string;
  email_terverifikasi: boolean;
  tingkat_layanan?: string;
}

export interface AuthActionResult {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: {
    email?: string;
    redirectTo?: string;
    otpDebug?: string;
    [key: string]: unknown;
  };
}

export interface BusinessProfileRecord {
  id: string;
  user_id: string;
  nama_bisnis: string;
  badan_hukum: string;
  sektor: string;
  kebutuhan_dana: number;
  kondisi_dokumen: string;
  /** Lokasi bisnis — revisi 8 Des 2026 (request client): alamat usaha. */
  lokasi_bisnis?: string;
  /** Link Google Maps — revisi 8 Des 2026: opsional, boleh kosong. */
  link_maps?: string | null;
  /** Foto bisnis — revisi 8 Des 2026: nama file dummy, opsional (pola sama seperti dokumen). */
  foto_bisnis?: string | null;
  /** Target pasar — revisi 8 Des 2026: segmen pelanggan yang dituju. */
  target_pasar?: string;
  jenis_efek?: string;
  jangka_waktu_bulan: number;
  tujuan_pendanaan: string;
  rencana_penggunaan: string;
  penjelasan_penggunaan: string;
  dokumen_pendukung_url?: string | null;
  status_draf: number | boolean;
  platform_tujuan_id?: string | null;
  diperbarui_pada: string;
}

export interface ProfileActionResult {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: Partial<BusinessProfileRecord> & {
    isDraft?: boolean;
    redirectTo?: string;
  };
}

export interface DocumentRequirementRecord {
  id: string;
  platform_id?: string | null;
  kode: string;
  nama: string;
  kategori: "Legalitas" | "Keuangan" | "Operasional" | "Prospektus" | string;
  deskripsi: string;
  wajib: number | boolean;
  urutan: number;
  aktif?: number | boolean;
}

export interface DocumentRecord {
  id: string;
  user_id: string;
  requirement_id: string;
  nama_file: string;
  lokasi_file: string;
  ukuran_kb: number;
  status: "lengkap" | "perlu_revisi" | "valid" | string;
  catatan?: string | null;
  diunggah_pada: string;
  diperbarui_pada: string;
}

export type ServiceTierCode = "FREE" | "PREMIUM" | "CONSULTING" | "FULL_SERVICE";

export interface DocumentWithRequirement extends DocumentRequirementRecord {
  documentId?: string;
  uploaded: boolean;
  namaFile?: string;
  ukuranKb?: number;
  statusKurasi: "Lengkap & Valid" | "Perlu Revisi" | "Belum Diunggah";
  terakhirDiperbaharui?: string;
  catatanTindakan?: string;
  hasTemplate?: boolean;
  templateFileName?: string | null;
  templateUpdatedAt?: string | null;
}

export interface DocumentTemplateRecord {
  id: string;
  requirement_id: string;
  nama_file: string;
  lokasi_file: string;
  diperbarui_pada: string;
}

export interface DocumentTemplatePreviewData {
  requirementId: string;
  namaDokumen: string;
  kategori: string;
  namaFile: string;
  diperbaruiPada: string;
  watermarkLabel: "CONTOH";
  bannerNotice: string;
  companySampleName: string;
  periodLabel: string;
  sections: Array<{
    heading: string;
    rows: Array<{ label: string; value: string; note?: string }>;
  }>;
  catatanFormat: string[];
}

export interface PaketLayananRecord {
  id: string;
  kode: ServiceTierCode;
  nama: string;
  urutan: number;
  deskripsi: string;
}

export interface FiturTingkatRecord {
  id: string;
  kode_fitur: string;
  nama_fitur: string;
  tingkat_penuh: ServiceTierCode;
  versi_dasar_free: number | boolean;
  urutan: number;
}

export interface PaketPageData {
  currentTier: ServiceTierCode;
  targetDana: number | null;
  packages: PaketLayananRecord[];
  features: FiturTingkatRecord[];
}

export interface AssistanceRequestRecord {
  id: string;
  user_id: string;
  platform_id: string;
  platform_nama?: string;
  kebutuhan: string;
  kebutuhan_list?: string[];
  catatan?: string | null;
  status: "diterima" | "diproses" | "selesai" | string;
  dibuat_pada: string;
  diperbarui_pada: string;
}

export interface AssistancePageData {
  userTier: ServiceTierCode;
  isUnlocked: boolean;
  platforms: PlatformRecord[];
  defaultPlatformId: string;
  profile: BusinessProfileRecord | null;
  pendingChecklistCount: number;
  requests: AssistanceRequestRecord[];
}

export interface ConsentRecord {
  id: string;
  user_id: string;
  jenis: string;
  disetujui: number | boolean;
  tanggal: string;
  versi_kebijakan?: string;
  status?: string;
}

export interface PlatformRecord {
  id: string;
  nama: string;
  fokus_sektor: string;
  badan_hukum_diterima: string;
  dana_minimum: number;
  dana_maksimum: number;
  jenis_efek_didukung: string;
  estimasi_biaya: number;
  deskripsi?: string | null;
  profil_singkat?: string | null;
  persyaratan_umum?: string | null;
  tahapan_proses?: string | null;
  keunggulan?: string | null;
  aktif: number | boolean;
  diperbarui_pada?: string;
  dibuat_pada: string;
}

export interface MatchmakingPlatformResult {
  id: string;
  nama: string;
  peringkat: number;
  tingkatKompatibilitas: "Tinggi" | "Sedang" | "Rendah";
  persentaseKecocokan: number;
  isPalingCocok: boolean;
  estimasiBiayaTeks: string;
  alasanSingkat: string;
  kriteriaCocok: {
    sektor: boolean;
    badanHukum: boolean;
    kebutuhanDana: boolean;
    jenisEfek: boolean;
  };
  detailPlatform: PlatformRecord;
}

export interface DocumentActionResult {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data?: Record<string, unknown> | null;
}

export type SektorUsaha =
  | "fnb"
  | "ritel"
  | "manufaktur"
  | "jasa"
  | "agrikultur"
  | "kesehatan"
  | "teknologi";

export type BentukBadanHukum = "PT" | "CV" | "BELUM_BERBADAN_HUKUM";

export type StatusLaporanKeuangan =
  | "audited_2_tahun"
  | "internal_2_tahun"
  | "internal_1_tahun"
  | "sederhana_kas";

export type TargetPendanaan =
  | "bawah_500jt"
  | "500jt_2m"
  | "2m_5m"
  | "5m_10m";

export type JenisInstrumen = "SAHAM" | "SUKUK" | "OBLIGASI_EKUITAS";

export type TingkatKesiapan = "SIAP_KURASI" | "BUTUH_PERBAIKAN" | "BELUM_SIAP";

export interface UkmAssessmentInput {
  namaBisnis: string;
  sektor: SektorUsaha;
  badanHukum: BentukBadanHukum;
  usiaOperasionalTahun: number;
  laporanKeuangan: StatusLaporanKeuangan;
  targetPendanaan: TargetPendanaan;
}

export interface DokumenWajibItem {
  id: string;
  kategori: "LEGALITAS" | "KEUANGAN" | "OPERASIONAL" | "PROSPEKTUS";
  nama: string;
  wajib: boolean;
  status: "LENGKAP" | "PERLU_REVISI" | "BELUM_DIUNGGAH";
  catatanKorektif: string;
}

export interface ScfPlatformMitra {
  id: string;
  nama: string;
  fokusSektor: string[];
  instrumen: JenisInstrumen[];
  rentangDana: string;
  matchScore: number;
  keunggulan: string;
}

export interface ScfAssessmentResult {
  skorKesiapan: number; // 0 - 100
  tingkatKesiapan: TingkatKesiapan;
  labelTingkat: string;
  warnaBadge: string;
  rekomendasiInstrumen: JenisInstrumen;
  labelInstrumen: string;
  penjelasanInstrumen: string;
  estimasiPersiapanMinggu: number;
  checklistDokumen: DokumenWajibItem[];
  platformRekomendasi: ScfPlatformMitra[];
  poinKunci: string[];
}

export interface DashboardMetric {
  overallScore: number;
  statusKelayakan: "Siap Kurasi" | "Butuh Perbaikan" | "Belum Siap";
  badgeWarna: "emerald" | "amber" | "rose";
  totalDokumen: number;
  dokumenLengkap: number;
  dokumenRevisi: number;
  dokumenKosong: number;
  persentaseSelesai: number;
  platformCocokCount: number;
  topMatchRate: number;
  estimasiWaktuSiap: string;
  hasAssessment?: boolean;
}

export interface AssessmentResultData {
  id: string;
  userId: string;
  platformId?: string | null;
  status: string;
  skor: number;
  kategori: "Siap Mendaftar" | "Butuh Perbaikan" | "Belum Siap";
  statusTinjauan: string;
  dibuatPada: string;
  selesaiPada: string;
  details: Array<{
    id: string;
    namaKategori: string;
    skorDokumen: number;
    statusDokumen: "Sesuai" | "Perlu Diperbaiki";
    temuan?: string | null;
    saran?: string | null;
  }>;
  needsRevisionDoc?: {
    namaKategori: string;
    keterangan: string;
    rekomendasiAi: string;
  } | null;
}

export interface VerifiedReportData {
  certificateNo: string;
  issuedAtLabel: string;
  verificationHash: string;
  user: UserProfile;
  userTier: ServiceTierCode;
  isUnlocked: boolean;
  isProfileComplete: boolean;
  hasAssessment: boolean;
  profile: BusinessProfileRecord | null;
  assessment: AssessmentResultData | null;
  topMatchmaking: MatchmakingPlatformResult[];
  documentSummary: {
    total: number;
    lengkap: number;
    revisi: number;
    belumUnggah: number;
  };
}

// ==========================================
// Report Penilaian AI, Sertifikat, Timeline (US-39/40/41)
// ==========================================

export type ScoutActivityType =
  | "document_uploaded"
  | "assessment_completed"
  | "penyelenggara_list_viewed"
  | "matchmaking_viewed"
  | "platform_selected"
  | "assistance_requested"
  | "certificate_submitted"
  | "certificate_issued"
  | "report_generated";

export interface ScoutActivityEvent {
  type: ScoutActivityType;
  at: string; // ISO timestamp kejadian sebenarnya
  label: string;
}

export type CertificateStatus = "diajukan" | "diproses" | "terbit";

export interface CertificateRecord {
  nomor: string;
  status: CertificateStatus;
  namaBisnis: string;
  skor: number;
  kategori: string;
  diajukanPada: string;
  diterbitkanPada: string | null;
  platformTujuan: string | null;
}

export interface CertificateEligibility {
  eligible: boolean;
  isPremium: boolean;
  hasAssessment: boolean;
  skor: number;
  kategori: string;
  dokumenWajibLengkap: number;
  dokumenWajibTotal: number;
  reasons: Array<{ text: string; href: string; cta: string }>;
}

export interface TimelineStageEvent {
  label: string;
  at: string | null; // null = data lama tanpa timestamp, jangan mengarang tanggal
}

export interface TimelineStage {
  id: string;
  judul: string;
  deskripsi: string;
  status: "selesai" | "berjalan" | "belum";
  tanggal: string | null;
  events: TimelineStageEvent[];
  href: string;
  cta: string;
}

export interface AssessmentReportData {
  namaBisnis: string;
  pemilik: string;
  sektor: string;
  badanHukum: string;
  targetDana: number;
  skor: number;
  kategori: string;
  penjelasanSkor: string;
  aspek: AssessmentResultData["details"];
  dokumen: Array<{
    nama: string;
    kategori: string;
    wajib: boolean;
    status: string;
    namaFile: string | null;
    catatan: string;
  }>;
  kekurangan: string[];
  langkah: Array<{ judul: string; detail: string }>;
  dibuatPada: string;
}
