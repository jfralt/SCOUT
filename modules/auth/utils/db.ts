import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";
import os from "node:os";
import crypto from "node:crypto";
import type {
  UserRecord,
  EmailOtpRecord,
  BusinessProfileRecord,
  DocumentRequirementRecord,
  DocumentRecord,
  ConsentRecord,
  PlatformRecord,
  DocumentWithRequirement,
  MatchmakingPlatformResult,
  DashboardMetric,
  AssessmentResultData,
  ServiceTierCode,
  DocumentTemplateRecord,
  PaketLayananRecord,
  FiturTingkatRecord,
  AssistanceRequestRecord,
} from "../types/index";

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (dbInstance) return dbInstance;

  // Di Vercel / serverless environment, filesystem root bersifat read-only.
  // Salin file database template yang sudah ter-bundling di db/scout.db ke folder os.tmpdir()
  // agar dapat dibaca dan ditulis secara aman di lingkungan serverless tanpa melempar error EROFS atau file missing.
  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  let dbPath = path.resolve(process.cwd(), "db", "scout.db");

  if (isServerless) {
    const tmpDir = os.tmpdir() || "/tmp";
    const tmpDbPath = path.join(tmpDir, "scout.db");
    
    if (!fs.existsSync(tmpDbPath)) {
      try {
        if (fs.existsSync(dbPath)) {
          fs.copyFileSync(dbPath, tmpDbPath);
        }
      } catch (copyErr) {
        console.warn("Notice: could not copy existing scout.db to tmp:", copyErr);
      }
    }
    dbPath = tmpDbPath;
  } else {
    const dbDir = path.resolve(process.cwd(), "db");
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);

  // node:sqlite returns null-prototype row objects; Next.js rejects those when passed to Client Components.
  const originalPrepare = db.prepare.bind(db);
  db.prepare = ((sql: string) => {
    const stmt = originalPrepare(sql);
    const originalAll = stmt.all.bind(stmt);
    const originalGet = stmt.get.bind(stmt);
    stmt.all = ((...args: unknown[]) => JSON.parse(JSON.stringify(originalAll(...(args as never[]))))) as typeof stmt.all;
    stmt.get = ((...args: unknown[]) => {
      const row = originalGet(...(args as never[]));
      return row ? JSON.parse(JSON.stringify(row)) : row;
    }) as typeof stmt.get;
    return stmt;
  }) as typeof db.prepare;

  // Inisialisasi tabel users jika belum ada
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      email_terverifikasi INTEGER DEFAULT 0,
      dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Migrasi aman untuk users
  try {
    const tableInfo = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
    const columnNames = tableInfo.map((col) => col.name);

    if (!columnNames.includes("nama") && columnNames.includes("name")) {
      db.exec("ALTER TABLE users ADD COLUMN nama TEXT DEFAULT ''");
      db.exec("UPDATE users SET nama = name WHERE nama = ''");
    }
    if (!columnNames.includes("email_terverifikasi")) {
      db.exec("ALTER TABLE users ADD COLUMN email_terverifikasi INTEGER DEFAULT 0");
    }
    if (!columnNames.includes("dibuat_pada") && columnNames.includes("created_at")) {
      db.exec("ALTER TABLE users ADD COLUMN dibuat_pada DATETIME");
      db.exec("UPDATE users SET dibuat_pada = COALESCE(created_at, CURRENT_TIMESTAMP)");
    }
    if (!columnNames.includes("tingkat_layanan")) {
      db.exec("ALTER TABLE users ADD COLUMN tingkat_layanan TEXT DEFAULT 'FREE'");
    }
    if (!columnNames.includes("tingkat_diperbarui_pada")) {
      db.exec("ALTER TABLE users ADD COLUMN tingkat_diperbarui_pada DATETIME");
    }
  } catch (err) {
    console.error("Migration notice for users table:", err);
  }

  // Inisialisasi tabel email_otps (US-01 / US-24)
  db.exec(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      kode_hash TEXT NOT NULL,
      dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      kedaluwarsa_pada DATETIME NOT NULL,
      digunakan INTEGER DEFAULT 0,
      jumlah_percobaan INTEGER DEFAULT 0,
      tidak_berlaku INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_email_otps_user ON email_otps(user_id);
  `);

  // Inisialisasi tabel business_profiles (US-02 / US-05 / US-27)
  db.exec(`
    CREATE TABLE IF NOT EXISTS business_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      nama_bisnis TEXT DEFAULT '',
      badan_hukum TEXT NOT NULL,
      sektor TEXT NOT NULL,
      kebutuhan_dana REAL NOT NULL,
      kondisi_dokumen TEXT NOT NULL,
      lokasi_bisnis TEXT DEFAULT '',
      link_maps TEXT,
      foto_bisnis TEXT,
      target_pasar TEXT DEFAULT '',
      jenis_efek TEXT DEFAULT 'SAHAM',
      jangka_waktu_bulan INTEGER DEFAULT 12,
      tujuan_pendanaan TEXT DEFAULT 'Pengembangan Usaha',
      rencana_penggunaan TEXT DEFAULT '',
      penjelasan_penggunaan TEXT DEFAULT '',
      dokumen_pendukung_url TEXT,
      status_draf INTEGER DEFAULT 0,
      platform_tujuan_id TEXT,
      diperbarui_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_business_profiles_user ON business_profiles(user_id);
  `);

  // Migrasi kolom jenis_efek pada business_profiles jika belum ada
  try {
    const bpInfo = db.prepare("PRAGMA table_info(business_profiles)").all() as Array<{ name: string }>;
    const bpCols = bpInfo.map((col) => col.name);
    const bpColumns: Record<string, string> = {
      lokasi_bisnis: "TEXT DEFAULT ''",
      link_maps: "TEXT",
      foto_bisnis: "TEXT",
      target_pasar: "TEXT DEFAULT ''",
      jenis_efek: "TEXT DEFAULT 'SAHAM'",
      jangka_waktu_bulan: "INTEGER DEFAULT 12",
      tujuan_pendanaan: "TEXT DEFAULT 'Pengembangan Usaha'",
      rencana_penggunaan: "TEXT DEFAULT ''",
      penjelasan_penggunaan: "TEXT DEFAULT ''",
      dokumen_pendukung_url: "TEXT",
      status_draf: "INTEGER DEFAULT 0",
      platform_tujuan_id: "TEXT",
      diperbarui_pada: "DATETIME DEFAULT CURRENT_TIMESTAMP",
    };
    for (const [col, def] of Object.entries(bpColumns)) {
      if (!bpCols.includes(col)) db.exec(`ALTER TABLE business_profiles ADD COLUMN ${col} ${def}`);
    }
  } catch (err) {
    console.error("Migration notice for business_profiles table:", err);
  }

  // Inisialisasi tabel document_requirements (US-03 / US-04)
  db.exec(`
    CREATE TABLE IF NOT EXISTS document_requirements (
      id TEXT PRIMARY KEY,
      platform_id TEXT,
      kode TEXT UNIQUE NOT NULL,
      nama TEXT NOT NULL,
      kategori TEXT NOT NULL,
      deskripsi TEXT NOT NULL,
      wajib INTEGER DEFAULT 1,
      urutan INTEGER DEFAULT 0,
      aktif INTEGER DEFAULT 1
    );
  `);

  // Migrasi aman untuk document_requirements
  try {
    const drInfo = db.prepare("PRAGMA table_info(document_requirements)").all() as Array<{ name: string }>;
    const drCols = drInfo.map((c) => c.name);
    if (!drCols.includes("platform_id")) {
      db.exec("ALTER TABLE document_requirements ADD COLUMN platform_id TEXT");
    }
    if (!drCols.includes("aktif")) {
      db.exec("ALTER TABLE document_requirements ADD COLUMN aktif INTEGER DEFAULT 1");
    }
  } catch (err) {
    console.error("Migration notice for document_requirements:", err);
  }

  // Inisialisasi tabel documents (US-04)
  db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      requirement_id TEXT NOT NULL,
      nama_file TEXT NOT NULL,
      lokasi_file TEXT NOT NULL,
      ukuran_kb INTEGER NOT NULL,
      status TEXT DEFAULT 'lengkap',
      catatan TEXT,
      diunggah_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      diperbarui_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (requirement_id) REFERENCES document_requirements(id) ON DELETE CASCADE,
      UNIQUE (user_id, requirement_id)
    );
    CREATE INDEX IF NOT EXISTS idx_documents_user ON documents(user_id);
  `);

  // Inisialisasi tabel consents (US-17 / US-04)
  db.exec(`
    CREATE TABLE IF NOT EXISTS consents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      jenis TEXT NOT NULL,
      disetujui INTEGER DEFAULT 0,
      tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
      versi_kebijakan TEXT DEFAULT '1.0',
      status TEXT DEFAULT 'disetujui',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_consents_user_jenis ON consents(user_id, jenis);
  `);

  // Migrasi aman untuk consents US-17
  try {
    const consentInfo = db.prepare("PRAGMA table_info(consents)").all() as Array<{ name: string }>;
    const consentCols = consentInfo.map((c) => c.name);
    if (!consentCols.includes("versi_kebijakan")) {
      db.exec("ALTER TABLE consents ADD COLUMN versi_kebijakan TEXT DEFAULT '1.0'");
    }
    if (!consentCols.includes("status")) {
      db.exec("ALTER TABLE consents ADD COLUMN status TEXT DEFAULT 'disetujui'");
    }
  } catch (err) {
    console.error("Migration notice for consents:", err);
  }

  // Inisialisasi tabel platforms (US-05 / US-35)
  db.exec(`
    CREATE TABLE IF NOT EXISTS platforms (
      id TEXT PRIMARY KEY,
      nama TEXT NOT NULL,
      fokus_sektor TEXT NOT NULL,
      badan_hukum_diterima TEXT NOT NULL,
      dana_minimum REAL NOT NULL,
      dana_maksimum REAL NOT NULL,
      jenis_efek_didukung TEXT NOT NULL,
      estimasi_biaya REAL NOT NULL,
      deskripsi TEXT,
      profil_singkat TEXT,
      persyaratan_umum TEXT,
      tahapan_proses TEXT,
      keunggulan TEXT,
      aktif INTEGER DEFAULT 1,
      diperbarui_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Migrasi aman untuk platforms US-35
  try {
    const platInfo = db.prepare("PRAGMA table_info(platforms)").all() as Array<{ name: string }>;
    const platCols = platInfo.map((c) => c.name);
    if (!platCols.includes("profil_singkat")) {
      db.exec("ALTER TABLE platforms ADD COLUMN profil_singkat TEXT");
    }
    if (!platCols.includes("persyaratan_umum")) {
      db.exec("ALTER TABLE platforms ADD COLUMN persyaratan_umum TEXT");
    }
    if (!platCols.includes("tahapan_proses")) {
      db.exec("ALTER TABLE platforms ADD COLUMN tahapan_proses TEXT");
    }
    if (!platCols.includes("diperbarui_pada")) {
      db.exec("ALTER TABLE platforms ADD COLUMN diperbarui_pada DATETIME");
    }
  } catch (err) {
    console.error("Migration notice for platforms table:", err);
  }

  // Inisialisasi tabel assessments & assessment_details (US-06 / US-32)
  db.exec(`
    CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      platform_id TEXT,
      status TEXT DEFAULT 'selesai',
      skor INTEGER DEFAULT 0,
      kategori TEXT DEFAULT 'siap',
      status_tinjauan TEXT DEFAULT 'belum_ditinjau',
      dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      selesai_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (platform_id) REFERENCES platforms(id)
    );
    CREATE INDEX IF NOT EXISTS idx_assessments_user ON assessments(user_id);

    CREATE TABLE IF NOT EXISTS assessment_details (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL,
      document_id TEXT,
      nama_kategori TEXT NOT NULL,
      skor_dokumen INTEGER DEFAULT 0,
      status_dokumen TEXT DEFAULT 'sesuai',
      temuan TEXT,
      saran TEXT,
      FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_assessment_details_assessment ON assessment_details(assessment_id);

    -- Tabel document_templates (US-09)
    CREATE TABLE IF NOT EXISTS document_templates (
      id TEXT PRIMARY KEY,
      requirement_id TEXT UNIQUE NOT NULL,
      nama_file TEXT NOT NULL,
      lokasi_file TEXT NOT NULL,
      diperbarui_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (requirement_id) REFERENCES document_requirements(id) ON DELETE CASCADE
    );

    -- Tabel paket_layanan (US-38)
    CREATE TABLE IF NOT EXISTS paket_layanan (
      id TEXT PRIMARY KEY,
      kode TEXT UNIQUE NOT NULL,
      nama TEXT NOT NULL,
      urutan INTEGER NOT NULL,
      deskripsi TEXT NOT NULL
    );

    -- Tabel fitur_tingkat (US-08 / US-09 / US-11 / US-38)
    CREATE TABLE IF NOT EXISTS fitur_tingkat (
      id TEXT PRIMARY KEY,
      kode_fitur TEXT UNIQUE NOT NULL,
      nama_fitur TEXT NOT NULL,
      tingkat_penuh TEXT NOT NULL,
      versi_dasar_free INTEGER DEFAULT 0,
      urutan INTEGER DEFAULT 0
    );

    -- Tabel assistance_requests (US-11 / F-11)
    CREATE TABLE IF NOT EXISTS assistance_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      platform_id TEXT NOT NULL,
      kebutuhan TEXT NOT NULL,
      catatan TEXT,
      status TEXT DEFAULT 'diterima',
      dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      diperbarui_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (platform_id) REFERENCES platforms(id)
    );
    CREATE INDEX IF NOT EXISTS idx_assistance_requests_user ON assistance_requests(user_id);
  `);

  // Seeding default document requirements & platforms jika masih kosong
  seedDefaultRequirementsAndPlatforms(db);
  // Seeding templat dokumen (US-09), paket_layanan (US-38), dan fitur_tingkat (US-08)
  seedTemplatesAndPackages(db);

  dbInstance = db;
  return dbInstance;
}

/**
 * Seed data awal document requirements & platforms SCF resmi berizin OJK
 */
function seedDefaultRequirementsAndPlatforms(db: DatabaseSync): void {
  // Seed Document Requirements
  const reqCount = db.prepare("SELECT COUNT(*) as count FROM document_requirements").get() as { count: number };
  if (reqCount.count === 0) {
    const defaultReqs = [
      {
        id: "req-akta-sk",
        kode: "DOC-AKTA-SK",
        nama: "Akta Pendirian PT & SK Kemenkumham Terakhir",
        kategori: "Legalitas",
        deskripsi: "Akta pendirian perseroan terbatas beserta seluruh akta perubahan anggaran dasar dan surat keputusan pengesahan dari Kemenkumham RI.",
        wajib: 1,
        urutan: 1,
      },
      {
        id: "req-nib",
        kode: "DOC-NIB-OSS",
        nama: "Nomor Induk Berusaha (NIB) Berbasis Risiko",
        kategori: "Legalitas",
        deskripsi: "NIB aktif yang diterbitkan melalui OSS-RBA memuat nomor KBLI sesuai dengan kegiatan usaha utama yang dimintakan pendanaan.",
        wajib: 1,
        urutan: 2,
      },
      {
        id: "req-neraca-lr",
        kode: "DOC-KEU-NERACA",
        nama: "Laporan Neraca & Laba Rugi (2024–2025)",
        kategori: "Keuangan",
        deskripsi: "Laporan keuangan komprehensif neraca saldo dan laba rugi minimal 1-2 tahun buku terakhir yang siap diperiksa/diaudit.",
        wajib: 1,
        urutan: 3,
      },
      {
        id: "req-skdu",
        kode: "DOC-SKDU-DOMISILI",
        nama: "Surat Keterangan Domisili Usaha (SKDU)",
        kategori: "Legalitas",
        deskripsi: "Surat domisili usaha atau izin lokasi operasional tempat usaha yang sah dan masih berlaku.",
        wajib: 1,
        urutan: 4,
      },
      {
        id: "req-arus-kas",
        kode: "DOC-KEU-ARUSKAS",
        nama: "Laporan Arus Kas Usaha (Januari–Oktober)",
        kategori: "Keuangan",
        deskripsi: "Laporan arus kas bulanan beserta mutasi rekening koran operasional 3-6 bulan terakhir.",
        wajib: 1,
        urutan: 5,
      },
      {
        id: "req-prospektus",
        kode: "DOC-PROSPEKTUS",
        nama: "Profil Usaha & Rencana Bisnis",
        kategori: "Prospektus",
        deskripsi: "Dokumen proposal penawaran, model bisnis, analisis pasar, proyeksi keuangan, serta rencana penggunaan dana SCF.",
        wajib: 1,
        urutan: 1,
      },
      {
        id: "req-akta-sk",
        kode: "DOC-AKTA-SK",
        nama: "Dokumen Legalitas (NPWP, NIB, & Akta Pendirian)",
        kategori: "Legalitas",
        deskripsi: "Akta pendirian perseroan terbatas beserta seluruh akta perubahan anggaran dasar, SK Kemenkumham, NPWP, dan NIB berbasis risiko.",
        wajib: 1,
        urutan: 2,
      },
      {
        id: "req-neraca-lr",
        kode: "DOC-KEU-NERACA",
        nama: "Laporan Keuangan 2 Tahun Terakhir",
        kategori: "Keuangan",
        deskripsi: "Laporan keuangan komprehensif neraca saldo dan laba rugi minimal 1-2 tahun buku terakhir yang siap diperiksa/diaudit.",
        wajib: 1,
        urutan: 3,
      },
      {
        id: "req-rencana-dana",
        kode: "DOC-RENCANA-DANA",
        nama: "Rencana Penggunaan Dana SCF",
        kategori: "Prospektus",
        deskripsi: "Rincian alokasi penggunaan dana hasil penawaran efek (belanja modal, modal kerja, ekspansi usaha).",
        wajib: 1,
        urutan: 4,
      },
      {
        id: "req-rekening-bank",
        kode: "DOC-MUTASI-BANK",
        nama: "Rekening Bank (Mutasi Rekening 3 Bulan Terakhir)",
        kategori: "Keuangan",
        deskripsi: "Rekening koran bank operasional usaha minimal 3 bulan terakhir untuk validasi solvabilitas dan arus kas harian.",
        wajib: 0,
        urutan: 5,
      },
      {
        id: "req-dok-pendukung",
        kode: "DOC-PENDUKUNG-LAIN",
        nama: "Dokumen Pendukung Lainnya",
        kategori: "Operasional",
        deskripsi: "Surat perjanjian kerja sama, sertifikasi halal/BPOM, HAKI, atau kontrak pemasok/pembeli jika ada.",
        wajib: 0,
        urutan: 6,
      },
      {
        id: "req-skdu",
        kode: "DOC-SKDU-DOMISILI",
        nama: "Surat Keterangan Domisili Usaha (SKDU)",
        kategori: "Legalitas",
        deskripsi: "Surat domisili usaha atau izin lokasi operasional tempat usaha yang sah dan masih berlaku.",
        wajib: 1,
        urutan: 7,
      },
      {
        id: "req-arus-kas",
        kode: "DOC-KEU-ARUSKAS",
        nama: "Laporan Arus Kas Usaha (Januari–Oktober)",
        kategori: "Keuangan",
        deskripsi: "Laporan arus kas bulanan beserta mutasi rekening koran operasional 3-6 bulan terakhir.",
        wajib: 1,
        urutan: 8,
      },
    ];

    const insertReq = db.prepare(`
      INSERT OR IGNORE INTO document_requirements (id, kode, nama, kategori, deskripsi, wajib, urutan)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const r of defaultReqs) {
      insertReq.run(r.id, r.kode, r.nama, r.kategori, r.deskripsi, r.wajib, r.urutan);
    }
  } else {
    // Pastikan persyaratan tambahan masuk jika belum ada
    const insertReq = db.prepare(`
      INSERT OR IGNORE INTO document_requirements (id, kode, nama, kategori, deskripsi, wajib, urutan)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const extraReqs = [
      {
        id: "req-rencana-dana",
        kode: "DOC-RENCANA-DANA",
        nama: "Rencana Penggunaan Dana SCF",
        kategori: "Prospektus",
        deskripsi: "Rincian alokasi penggunaan dana hasil penawaran efek (belanja modal, modal kerja, ekspansi usaha).",
        wajib: 1,
        urutan: 4,
      },
      {
        id: "req-rekening-bank",
        kode: "DOC-MUTASI-BANK",
        nama: "Rekening Bank (Mutasi Rekening 3 Bulan Terakhir)",
        kategori: "Keuangan",
        deskripsi: "Rekening koran bank operasional usaha minimal 3 bulan terakhir untuk validasi solvabilitas dan arus kas harian.",
        wajib: 0,
        urutan: 5,
      },
      {
        id: "req-dok-pendukung",
        kode: "DOC-PENDUKUNG-LAIN",
        nama: "Dokumen Pendukung Lainnya",
        kategori: "Operasional",
        deskripsi: "Surat perjanjian kerja sama, sertifikasi halal/BPOM, HAKI, atau kontrak pemasok/pembeli jika ada.",
        wajib: 0,
        urutan: 6,
      },
    ];
    for (const r of extraReqs) {
      insertReq.run(r.id, r.kode, r.nama, r.kategori, r.deskripsi, r.wajib, r.urutan);
    }
  }

  // Seed 18 Penyelenggara SCF Resmi Berizin OJK & Anggota ALUDI Indonesia
  const defaultPlatforms = [
    {
      id: "plat-bizhare",
      nama: "Bizhare",
      fokus_sektor: "F&B, Ritel, Jasa, Waralaba",
      badan_hukum_diterima: "PT",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, SUKUK, OBLIGASI",
      estimasi_biaya: 25000000,
      deskripsi: "Platform SCF terdepan untuk waralaba kuliner, ritel modern, dan ekspansi cabang bisnis consumer goods.",
      profil_singkat: "Bizhare (PT Investasi Digital Nusantara) adalah penyelenggara Securities Crowdfunding berizin OJK yang berfokus pada ekspansi gerai kuliner, waralaba nasional, dan ritel modern dengan basis investor ritel luas di Indonesia.",
      persyaratan_umum: "1. Bentuk badan usaha wajib berbadan hukum Perseroan Terbatas (PT)\n2. Memiliki NIB aktif berbasis risiko OSS RBA\n3. Laporan keuangan historis minimal 1-2 tahun buku terakhir\n4. Prospektus bisnis komprehensif dan proyeksi arus kas realistis",
      tahapan_proses: "Tahap 1: Pendaftaran profil & initial screening (3 hari kerja)\nTahap 2: Legal, financial, & operational due diligence (2 minggu)\nTahap 3: Listing penawaran umum efek kepada pemodal (maksimal 45 hari)\nTahap 4: Penutupan penawaran, distribusi dana, dan pelaporan berkala",
      keunggulan: "Basis investor ritel besar di sektor F&B dan waralaba nasional.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-santara",
      nama: "Santara",
      fokus_sektor: "F&B, Manufaktur, Agrikultur, Ritel",
      badan_hukum_diterima: "PT",
      dana_minimum: 1000000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM",
      estimasi_biaya: 30000000,
      deskripsi: "Pelopor equity crowdfunding di Indonesia yang berfokus pada UKM skala berkembang dengan rekam jejak solid.",
      profil_singkat: "Santara (PT Santara Daya Inspiratama) merupakan pionir urun dana ekuitas berizin resmi OJK di Indonesia, memprioritaskan UKM dengan aset produktif dan rekam jejak operasional matang.",
      persyaratan_umum: "1. Berbadan hukum PT dengan legalitas AHU lengkap\n2. Memiliki rekam jejak bisnis berjalan minimal 2 tahun\n3. Laporan laba rugi positif dan neraca seimbang\n4. Komitmen transparansi keterbukaan informasi publik",
      tahapan_proses: "Tahap 1: Verifikasi dokumen awal & wawancara manajemen\nTahap 2: Audit kelayakan finansial & inspeksi lapangan\nTahap 3: Kampanye penawaran saham di platform Santara\nTahap 4: Pembagian dividen dan pencatatan kepemilikan saham pemodal",
      keunggulan: "Spesialisasi penerbitan saham ekuitas UKM dengan likuiditas pasar sekunder.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-shafiq",
      nama: "SHAFIQ",
      fokus_sektor: "F&B, Jasa, Kesehatan, Properti, Teknologi",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SUKUK, SAHAM",
      estimasi_biaya: 20000000,
      deskripsi: "Penyelenggara Securities Crowdfunding Syariah berizin OJK & DSN-MUI dengan skema akad sukuk dan saham syariah.",
      profil_singkat: "SHAFIQ (PT Shafiq Digital Indonesia) adalah platform SCF syariah berizin dan diawasi OJK serta DSN-MUI, memfasilitasi pendanaan efek syariah untuk UKM melalui akad Mudharabah, Musyarakah, maupun Saham Syariah.",
      persyaratan_umum: "1. Badan usaha PT atau CV dengan kegiatan operasional halal\n2. Tidak terlibat aktivitas usaha yang bertentangan dengan prinsip syariah\n3. Laporan keuangan terstruktur dan mutasi rekening koran operasional\n4. Rencana kerja atau proyek penawaran sukuk/saham yang jelas",
      tahapan_proses: "Tahap 1: Analisis kesesuaian prinsip syariah oleh Dewan Pengawas Syariah\nTahap 2: Kurasi risiko dan penetapan struktur akad\nTahap 3: Penawaran efek syariah di platform SHAFIQ\nTahap 4: Distribusi bagi hasil/dividen secara berkala",
      keunggulan: "Kepatuhan syariah ketat berizin OJK & DSN-MUI dengan komunitas investor syariah aktif.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-landx",
      nama: "ICX (ex LandX)",
      fokus_sektor: "Teknologi, Properti, F&B, Manufaktur, Jasa",
      badan_hukum_diterima: "PT",
      dana_minimum: 1000000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 28000000,
      deskripsi: "Platform urun dana efek terkemuka (transformasi dari LandX) untuk startup dan bisnis beraset produktif.",
      profil_singkat: "ICX / Indonesia Crowdfunding Exchange (PT ICX Bangun Indonesia, sebelumnya LandX) adalah penyelenggara SCF berizin OJK yang menghubungkan bisnis bertumbuh tinggi dan startup dengan investor ritel maupun angel investor.",
      persyaratan_umum: "1. Badan hukum PT dengan akta pendirian & SK Kemenkumham lengkap\n2. Memiliki model bisnis teruji dan arus kas positif atau aset produktif\n3. Laporan keuangan historis dan proyeksi ekspansi 3-5 tahun\n4. Kesiapan tata kelola perusahaan dan pelaporan berkala",
      tahapan_proses: "Tahap 1: Pengajuan proposal penawaran & screening awal\nTahap 2: Due diligence komite kurasi ICX\nTahap 3: Penawaran efek kepada pemodal terdaftar\nTahap 4: Pencatatan efek di KSEI & distribusi dana",
      keunggulan: "Jaringan investor ritel dan privat yang kuat untuk startup teknologi maupun bisnis properti/F&B.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-crowddana",
      nama: "Crowddana",
      fokus_sektor: "Properti, F&B, Ritel, Jasa",
      badan_hukum_diterima: "PT",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 24000000,
      deskripsi: "Platform SCF berizin OJK yang berfokus pada pendanaan properti komersial, F&B, dan bisnis ritel mapan.",
      profil_singkat: "Crowddana (PT Crowddana Teknologi Indonusa) adalah salah satu penyelenggara equity crowdfunding pertama yang memperoleh izin resmi OJK untuk mendanai ekspansi properti dan gerai komersial UKM.",
      persyaratan_umum: "1. Berbadan hukum PT dengan legalitas lengkap\n2. Memiliki rekam jejak operasional dan arus kas stabil\n3. Aset atau lokasi usaha terverifikasi\n4. Laporan keuangan 2 tahun buku terakhir",
      tahapan_proses: "Tahap 1: Evaluasi proposal & kelengkapan legal\nTahap 2: Uji tuntas finansial dan valuasi saham\nTahap 3: Listing penawaran efek di portal Crowddana\nTahap 4: Pengelolaan kepemilikan saham & dividen",
      keunggulan: "Fokus kuat pada bisnis properti komersial dan ekspansi cabang ritel.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-danasaham",
      nama: "Danasaham",
      fokus_sektor: "Ritel, F&B, Manufaktur, Agrikultur",
      badan_hukum_diterima: "PT",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM",
      estimasi_biaya: 25000000,
      deskripsi: "Penyelenggara urun dana saham resmi OJK yang mendukung UKM dan perusahaan lokal menuju akses modal publik.",
      profil_singkat: "Danasaham (PT Dana Saham Bersama) adalah penyelenggara Layanan Urun Dana berbasis ekuitas berizin OJK yang membantu UKM mendapatkan pendanaan tanpa beban utang berbunga melalui penerbitan saham.",
      persyaratan_umum: "1. Berbadan hukum PT di Indonesia\n2. Memiliki NIB, NPWP, dan izin operasional sesuai KBLI\n3. Laporan neraca & laba rugi historis\n4. Proyeksi penggunaan dana dan kebijakan pembagian dividen",
      tahapan_proses: "Tahap 1: Registrasi penerbit & kurasi dokumen awal\nTahap 2: Audit due diligence dan penetapan valuasi\nTahap 3: Masa penawaran saham kepada pemodal\nTahap 4: Penyerahan modal dan laporan kinerja rutin",
      keunggulan: "Pendampingan valuasi saham yang transparan bagi UKM sektor riil.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-fundex",
      nama: "FundEx",
      fokus_sektor: "Teknologi, Jasa, Manufaktur, Kesehatan",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 22000000,
      deskripsi: "Platform SCF berizin OJK untuk startup inovatif, bisnis teknologi, dan perusahaan berorientasi proyek/B2B.",
      profil_singkat: "FundEx (PT Dana Investasi Bersama) adalah platform Securities Crowdfunding berizin OJK yang memfokuskan kurasi pada perusahaan rintisan potensial, proyek B2B, serta penerbitan efek saham dan obligasi.",
      persyaratan_umum: "1. Badan usaha PT atau CV (khusus efek bersifat utang berbasis proyek)\n2. Kontrak kerja / SPK jelas untuk pembiayaan obligasi proyek\n3. Legalitas OSS RBA aktif & laporan keuangan\n4. Rencana bisnis terukur",
      tahapan_proses: "Tahap 1: Screening kelayakan bisnis/proyek\nTahap 2: Due diligence oleh tim analis FundEx\nTahap 3: Penawaran efek di platform FundEx\nTahap 4: Distribusi dana & monitoring pelunasan/dividen",
      keunggulan: "Mendukung pembiayaan berbasis kontrak/proyek B2B maupun ekuitas startup.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-ekuid",
      nama: "Ekuid",
      fokus_sektor: "Jasa, Ritel, Properti, Manufaktur, Kesehatan",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 300000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "OBLIGASI, SAHAM, SUKUK",
      estimasi_biaya: 18000000,
      deskripsi: "Platform SCF berizin OJK dengan unggulan pembiayaan proyek jangka pendek-menengah (obligasi/sukuk) dan ekuitas.",
      profil_singkat: "Ekuid (PT Likuid Jaya Pratama) adalah penyelenggara SCF resmi OJK yang menyediakan solusi pendanaan cepat berbasis proyek (invoice/PO financing melalui efek utang/sukuk) serta ekuitas UKM.",
      persyaratan_umum: "1. Berbadan hukum PT atau CV aktif\n2. Memiliki kontrak/PO valid dari payor tepercaya (untuk skema obligasi proyek)\n3. Mutasi rekening koran 6 bulan terakhir\n4. Legalitas usaha lengkap",
      tahapan_proses: "Tahap 1: Verifikasi kontrak/invoice & profil penerbit\nTahap 2: Analisis kredit & kelayakan proyek\nTahap 3: Penawaran umum efek di Ekuid\nTahap 4: Pencairan dana dan penyelesaian saat proyek cair",
      keunggulan: "Proses kurasi ringkas untuk modal kerja proyek berbasis kontrak atau PO.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-udana",
      nama: "Udana",
      fokus_sektor: "F&B, Ritel, Jasa, Teknologi",
      badan_hukum_diterima: "PT",
      dana_minimum: 300000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 20000000,
      deskripsi: "Platform SCF berizin OJK untuk waralaba, gerai ritel, dan UKM bertumbuh dengan proses kurasi digital.",
      profil_singkat: "Udana (PT Dana Rintis Indonesia) merupakan platform Securities Crowdfunding berizin OJK yang menjembatani UKM waralaba dan bisnis lokal dengan ribuan pemodal melalui skema saham dan efek utang.",
      persyaratan_umum: "1. Berbadan hukum PT\n2. Operasional berjalan minimal 1 tahun\n3. Laporan keuangan dan arus kas sehat\n4. Rencana ekspansi dan penggunaan dana yang jelas",
      tahapan_proses: "Tahap 1: Registrasi & unggah dokumen awal\nTahap 2: Kurasi dan verifikasi lapangan\nTahap 3: Penawaran efek kepada investor\nTahap 4: Pencairan modal & pelaporan kuartalan",
      keunggulan: "Fokus ramah UKM waralaba & ritel bertumbuh dengan minimum pengajuan terjangkau.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-lbs",
      nama: "LBS Urun Dana",
      fokus_sektor: "F&B, Jasa, Properti, Agrikultur, Ritel",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SUKUK, SAHAM",
      estimasi_biaya: 20000000,
      deskripsi: "Penyelenggara SCF Syariah berizin OJK yang mengutamakan pembiayaan halal bebas riba melalui sukuk dan saham syariah.",
      profil_singkat: "LBS Urun Dana (PT LBS Urun Dana) adalah platform SCF berbasis prinsip syariah yang telah berizin OJK dan didampingi pembina syariah berpengalaman, melayani penerbitan Sukuk (Mudharabah/Musyarakah/Murabahah) dan Saham Syariah.",
      persyaratan_umum: "1. PT atau CV dengan bidang usaha halal\n2. Lolos screening syariah & rasio keuangan sesuai ketentuan OJK\n3. Laporan keuangan dan mutasi rekening 6 bulan terakhir\n4. Memiliki underlying proyek/aset yang jelas untuk skema sukuk",
      tahapan_proses: "Tahap 1: Pemeriksaan syariah & dokumen legal\nTahap 2: Uji kelayakan usaha dan penentuan akad\nTahap 3: Masa penawaran sukuk/saham syariah\nTahap 4: Penyaluran dana dan bagi hasil sesuai akad",
      keunggulan: "Akad syariah murni dengan komite kurasi dan pengawasan syariah yang ketat.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-fulusme",
      nama: "FuLusme",
      fokus_sektor: "Jasa, Konstruksi, Properti, Manufaktur, Kesehatan",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 300000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "OBLIGASI, SUKUK, SAHAM",
      estimasi_biaya: 19000000,
      deskripsi: "Platform SCF berizin OJK yang kuat di pendanaan efek utang/sukuk proyek pengadaan dan infrastruktur UKM.",
      profil_singkat: "FuLusme (PT Fintek Andalan Solusi Teknologi) adalah penyelenggara Securities Crowdfunding berizin OJK yang dikenal dalam pembiayaan proyek pengadaan pemerintah/korporasi melalui efek utang dan sukuk proyek.",
      persyaratan_umum: "1. Badan usaha PT atau CV\n2. Memiliki kontrak kerja / PO proyek yang jelas\n3. Dokumen legalitas & pajak (NPWP, SPT) teratur\n4. Laporan arus kas dan rekam jejak penyelesaian proyek",
      tahapan_proses: "Tahap 1: Verifikasi kontrak & legalitas usaha\nTahap 2: Scoring risiko proyek oleh tim analis\nTahap 3: Penawaran efek di platform FuLusme\nTahap 4: Pencairan dana & pembayaran imbal hasil",
      keunggulan: "Spesialis pembiayaan modal kerja proyek vendor B2B dan B2G.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-visiku",
      nama: "Visiku",
      fokus_sektor: "F&B, Ritel, Teknologi, Jasa, Manufaktur",
      badan_hukum_diterima: "PT",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 23000000,
      deskripsi: "Penyelenggara SCF berizin OJK yang berfokus pada pengembangan UKM potensial serta sektor kreatif dan digital.",
      profil_singkat: "Visiku (PT Amantra Investama Indodana) adalah platform Securities Crowdfunding resmi berizin OJK yang membuka akses pendanaan jangka panjang bagi UKM berbadan hukum PT melalui penerbitan saham maupun obligasi.",
      persyaratan_umum: "1. Berbadan hukum PT\n2. Memiliki NIB dan izin usaha aktif\n3. Laporan keuangan 1-2 tahun terakhir\n4. Proposal ekspansi dan tata kelola bisnis yang baik",
      tahapan_proses: "Tahap 1: Pengajuan profil bisnis\nTahap 2: Proses kurasi legalitas dan keuangan\nTahap 3: Publikasi kampanye penawaran efek\nTahap 4: Distribusi dana dan pelaporan emiten",
      keunggulan: "Dukungan bagi UKM sektor kreatif, teknologi, dan perdagangan.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-aindo",
      nama: "Angel Investor Indonesia (Aindo)",
      fokus_sektor: "Teknologi, Jasa, Kesehatan, Manufaktur",
      badan_hukum_diterima: "PT",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM",
      estimasi_biaya: 26000000,
      deskripsi: "Platform SCF berizin OJK yang menghubungkan startup dan perusahaan inovatif dengan jaringan angel investor nasional.",
      profil_singkat: "Angel Investor Indonesia / Aindo (PT Angel Investor Indonesia) merupakan penyelenggara urun dana ekuitas berizin OJK yang memfasilitasi pendanaan saham untuk bisnis inovatif berpotensi pertumbuhan tinggi.",
      persyaratan_umum: "1. Berbadan hukum PT\n2. Memiliki produk/layanan dengan traksi pasar jelas\n3. Laporan keuangan & proyeksi pertumbuhan\n4. Struktur kepemilikan saham (cap table) rapi",
      tahapan_proses: "Tahap 1: Kurasi pitch deck & legalitas PT\nTahap 2: Due diligence model bisnis & valuasi\nTahap 3: Penawaran saham di portal Aindo\nTahap 4: Pengesahan pemegang saham & pencairan dana",
      keunggulan: "Akses ke jaringan angel investor strategis yang juga dapat memberikan mentoring.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-vestora",
      nama: "Vestora",
      fokus_sektor: "F&B, Ritel, Agrikultur, Properti, Jasa",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 300000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SUKUK, SAHAM",
      estimasi_biaya: 20000000,
      deskripsi: "Penyelenggara SCF Syariah berizin OJK yang berfokus pada pendanaan UKM halal melalui sukuk proyek dan ekuitas.",
      profil_singkat: "Vestora (PT Halalvestor Global Asia) adalah platform urun dana efek syariah berizin OJK yang mendampingi UKM halal mendapatkan permodalan berbasis akad syariah tanpa bunga.",
      persyaratan_umum: "1. Berbadan hukum PT atau CV\n2. Aktivitas bisnis halal dan tidak melanggar prinsip syariah\n3. Laporan keuangan dan rekening koran usaha\n4. Rencana proyek atau ekspansi terukur",
      tahapan_proses: "Tahap 1: Uji kepatuhan syariah & verifikasi berkas\nTahap 2: Due diligence finansial & penetapan akad\nTahap 3: Penawaran efek kepada pemodal Vestora\nTahap 4: Pencairan dana & laporan bagi hasil berkala",
      keunggulan: "Fokus pada ekosistem industri halal dan UKM berbasis syariah.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-urunri",
      nama: "URUN-RI",
      fokus_sektor: "Agrikultur, F&B, Properti, Jasa, Manufaktur",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 300000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SUKUK, SAHAM",
      estimasi_biaya: 19000000,
      deskripsi: "Platform SCF Syariah berizin OJK yang menghubungkan sektor riil dan UKM produktif dengan investor berbasis syariah.",
      profil_singkat: "URUN-RI (PT Urun Bangun Negeri) adalah penyelenggara Securities Crowdfunding berizin OJK yang menghadirkan skema pendanaan syariah (Sukuk & Saham Syariah) untuk mengakselerasi ekonomi riil UKM di daerah maupun nasional.",
      persyaratan_umum: "1. Badan hukum PT atau CV dengan NIB aktif\n2. Kegiatan usaha sesuai prinsip syariah Islam\n3. Laporan arus kas & keuangan historis\n4. Proposal penggunaan dana yang transparan",
      tahapan_proses: "Tahap 1: Evaluasi prinsip syariah & legalitas\nTahap 2: Analisis risiko proyek & kelayakan usaha\nTahap 3: Masa penawaran di portal URUN-RI\nTahap 4: Penyaluran modal dan distribusi bagi hasil",
      keunggulan: "Menjangkau UKM sektor riil & agrikultur di berbagai daerah dengan skema syariah.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-danamart",
      nama: "Danamart",
      fokus_sektor: "F&B, Ritel, Agrikultur, Manufaktur, Jasa",
      badan_hukum_diterima: "PT",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 22000000,
      deskripsi: "Penyelenggara SCF berizin OJK berorientasi ESG & keberlanjutan untuk pendanaan UKM berdampak positif.",
      profil_singkat: "Danamart (PT Dana Aguna Nusantara) adalah penyelenggara Securities Crowdfunding berizin OJK yang mengintegrasikan prinsip keberlanjutan (ESG) dalam menyeleksi UKM penerbit efek saham maupun obligasi.",
      persyaratan_umum: "1. Berbadan hukum PT dengan tata kelola baik\n2. Memiliki NIB, NPWP, dan perizinan lingkungan bila relevan\n3. Laporan keuangan min. 1 tahun terakhir\n4. Rencana bisnis yang berkelanjutan",
      tahapan_proses: "Tahap 1: Pendaftaran & penilaian ESG awal\nTahap 2: Due diligence legalitas & finansial\nTahap 3: Listing penawaran efek di Danamart\nTahap 4: Distribusi dana & pelaporan dampak/kinerja",
      keunggulan: "Fokus unik pada bisnis berkelanjutan (ESG) dan pembiayaan inklusif UKM.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-sfund",
      nama: "SFUND",
      fokus_sektor: "Properti, Manufaktur, Jasa, Kesehatan, Teknologi",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "OBLIGASI, SUKUK, SAHAM",
      estimasi_biaya: 24000000,
      deskripsi: "Platform SCF berizin OJK bagian dari ekosistem keuangan Surya Fajar untuk penerbitan saham, obligasi, dan sukuk.",
      profil_singkat: "SFUND (PT Surya Fajar Urun Dana) adalah platform Securities Crowdfunding resmi OJK yang didukung grup konsultansi & pasar modal berpengalaman untuk membantu UKM skala menengah naik kelas ke pasar modal.",
      persyaratan_umum: "1. Badan hukum PT atau CV (untuk obligasi/sukuk proyek)\n2. Rekam jejak bisnis atau proyek berjalan baik\n3. Laporan keuangan teraudit atau disusun sesuai SAK EMKM\n4. Rencana bisnis dan penggunaan dana rinci",
      tahapan_proses: "Tahap 1: Advisory & screening struktur efek\nTahap 2: Legal & financial due diligence\nTahap 3: Penawaran umum efek di SFUND\nTahap 4: Monitoring & pendampingan tata kelola pasca-emisi",
      keunggulan: "Didukung ekosistem pasar modal berpengalaman yang siap membimbing UKM menuju skala lebih besar.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
    {
      id: "plat-prodana",
      nama: "Prodana",
      fokus_sektor: "Properti, Ritel, Jasa, Manufaktur",
      badan_hukum_diterima: "PT, CV",
      dana_minimum: 500000000,
      dana_maksimum: 10000000000,
      jenis_efek_didukung: "SAHAM, OBLIGASI",
      estimasi_biaya: 23000000,
      deskripsi: "Penyelenggara SCF berizin OJK untuk pendanaan bisnis produktif, properti komersial, dan kemitraan usaha.",
      profil_singkat: "Prodana (PT Protemus Dana Bersama) merupakan penyelenggara Layanan Urun Dana berizin OJK yang memfasilitasi penghimpunan dana masyarakat melalui efek bersifat ekuitas dan utang bagi UKM di Indonesia.",
      persyaratan_umum: "1. Berbadan hukum PT atau CV dengan legalitas lengkap\n2. Usaha operasional aktif & menghasilkan pendapatan\n3. Laporan keuangan dan mutasi rekening usaha\n4. Rencana penggunaan dana ekspansi atau modal kerja",
      tahapan_proses: "Tahap 1: Pengajuan berkas & verifikasi awal\nTahap 2: Audit kelayakan bisnis dan aset\nTahap 3: Penawaran efek di platform Prodana\nTahap 4: Penyaluran modal dan pelaporan berkala",
      keunggulan: "Pendekatan kurasi komprehensif untuk bisnis produktif dan properti komersial.",
      diperbarui_pada: "04 Des 2026",
      aktif: 1,
    },
  ];

  // Nonaktifkan entri lama non-penyelenggara SCF OJK (jika pernah ada)
  try {
    db.prepare("UPDATE platforms SET aktif = 0 WHERE id = 'plat-bca'").run();
  } catch {}

  const insertOrUpdatePlat = db.prepare(`
    INSERT INTO platforms (id, nama, fokus_sektor, badan_hukum_diterima, dana_minimum, dana_maksimum, jenis_efek_didukung, estimasi_biaya, deskripsi, profil_singkat, persyaratan_umum, tahapan_proses, keunggulan, diperbarui_pada, aktif)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      nama = excluded.nama,
      fokus_sektor = excluded.fokus_sektor,
      badan_hukum_diterima = excluded.badan_hukum_diterima,
      dana_minimum = excluded.dana_minimum,
      dana_maksimum = excluded.dana_maksimum,
      jenis_efek_didukung = excluded.jenis_efek_didukung,
      estimasi_biaya = excluded.estimasi_biaya,
      deskripsi = excluded.deskripsi,
      profil_singkat = excluded.profil_singkat,
      persyaratan_umum = excluded.persyaratan_umum,
      tahapan_proses = excluded.tahapan_proses,
      keunggulan = excluded.keunggulan,
      diperbarui_pada = excluded.diperbarui_pada,
      aktif = excluded.aktif
  `);

    for (const p of defaultPlatforms) {
    insertOrUpdatePlat.run(
      p.id,
      p.nama,
      p.fokus_sektor,
      p.badan_hukum_diterima,
      p.dana_minimum,
      p.dana_maksimum,
      p.jenis_efek_didukung,
      p.estimasi_biaya,
      p.deskripsi,
      p.profil_singkat,
      p.persyaratan_umum,
      p.tahapan_proses,
      p.keunggulan,
      p.diperbarui_pada,
      p.aktif
    );
  }
}

/**
 * Seed data awal document_templates (US-09), paket_layanan (US-38), dan fitur_tingkat (US-08)
 */
function seedTemplatesAndPackages(db: DatabaseSync): void {
  const now = "2026-12-06T09:00:00.000Z";

  // Catatan: Sengaja hanya sebagian dokumen yang memiliki templat (Keuangan & Prospektus),
  // sementara dokumen legalitas standar (NIB, Akta, SKDU) tidak punya templat agar AC4 US-09
  // ("Dokumen tidak punya templat -> area/tombol templat tidak ditampilkan") berjalan akurat.
  const defaultTemplates = [
    {
      id: "tpl-neraca-lr",
      requirement_id: "req-neraca-lr",
      nama_file: "TEMPLATE_NERACA_LABA_RUGI_SCOUT.xlsx",
      lokasi_file: "/private-templates/TEMPLATE_NERACA_LABA_RUGI_SCOUT.xlsx",
      diperbarui_pada: "2026-12-08T16:00:00.000Z",
    },
    {
      id: "tpl-arus-kas",
      requirement_id: "req-arus-kas",
      nama_file: "TEMPLATE_ARUS_KAS.xlsx",
      lokasi_file: "/private-templates/TEMPLATE_ARUS_KAS.xlsx",
      diperbarui_pada: "2026-12-08T16:00:00.000Z",
    },
    {
      id: "tpl-prospektus",
      requirement_id: "req-prospektus",
      nama_file: "TEMPLATE_PROFIL_PERUSAHAAN_DAN_PROSPEKTUS.xlsx",
      lokasi_file: "/private-templates/TEMPLATE_PROFIL_PERUSAHAAN_DAN_PROSPEKTUS.xlsx",
      diperbarui_pada: "2026-12-08T16:00:00.000Z",
    },
    {
      id: "tpl-rencana-dana",
      requirement_id: "req-rencana-dana",
      nama_file: "TEMPLATE_RENCANA_PENGGUNAAN_DANA_SCOUT.xlsx",
      lokasi_file: "/private-templates/TEMPLATE_RENCANA_PENGGUNAAN_DANA_SCOUT.xlsx",
      diperbarui_pada: "2026-12-08T16:00:00.000Z",
    },
  ];

  const upsertTemplate = db.prepare(`
    INSERT INTO document_templates (id, requirement_id, nama_file, lokasi_file, diperbarui_pada)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(requirement_id) DO UPDATE SET
      nama_file = excluded.nama_file,
      lokasi_file = excluded.lokasi_file,
      diperbarui_pada = excluded.diperbarui_pada
  `);

  for (const t of defaultTemplates) {
    upsertTemplate.run(t.id, t.requirement_id, t.nama_file, t.lokasi_file, t.diperbarui_pada);
  }

  // 4 Paket Layanan berurutan sesuai US-38
  const defaultPackages = [
    {
      id: "pkg-free",
      kode: "FREE",
      nama: "FREE",
      urutan: 1,
      deskripsi: "Paket dasar untuk mengenal SCOUT dan mengecek kesiapan awal.",
    },
    {
      id: "pkg-premium",
      kode: "PREMIUM",
      nama: "PREMIUM",
      urutan: 2,
      deskripsi: "Menyiapkan dokumen sendiri dengan bantuan AI, templat standar, dan matchmaking penuh.",
    },
    {
      id: "pkg-consulting",
      kode: "CONSULTING",
      nama: "CONSULTING",
      urutan: 3,
      deskripsi: "Butuh bantuan profesional peninjauan & perbaikan dokumen, sebagian proses tetap mandiri.",
    },
    {
      id: "pkg-full-service",
      kode: "FULL_SERVICE",
      nama: "FULL-SERVICE",
      urutan: 4,
      deskripsi: "Pendampingan menyeluruh hingga pengajuan dan koordinasi langsung penyelenggara SCF.",
    },
  ];

  const upsertPaket = db.prepare(`
    INSERT INTO paket_layanan (id, kode, nama, urutan, deskripsi)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(kode) DO UPDATE SET
      nama = excluded.nama,
      urutan = excluded.urutan,
      deskripsi = excluded.deskripsi
  `);

  for (const pkg of defaultPackages) {
    upsertPaket.run(pkg.id, pkg.kode, pkg.nama, pkg.urutan, pkg.deskripsi);
  }

  // Aturan fitur tiap tingkat layanan sesuai US-08, US-09, US-32, US-35, & US-38
  const defaultFeatures = [
    {
      id: "fit-f03",
      kode_fitur: "F-03",
      nama_fitur: "Checklist dokumen & skor kesiapan dasar",
      tingkat_penuh: "FREE",
      versi_dasar_free: 1,
      urutan: 1,
    },
    {
      id: "fit-f05",
      kode_fitur: "F-05",
      nama_fitur: "Informasi penyelenggara SCF",
      tingkat_penuh: "FREE",
      versi_dasar_free: 1,
      urutan: 2,
    },
    {
      id: "fit-f06",
      kode_fitur: "F-06",
      nama_fitur: "AI Document Assessment (Penilaian dokumen terperinci)",
      tingkat_penuh: "PREMIUM",
      versi_dasar_free: 1,
      urutan: 3,
    },
    {
      id: "fit-f32",
      kode_fitur: "F-32",
      nama_fitur: "Rekomendasi perbaikan rinci",
      tingkat_penuh: "PREMIUM",
      versi_dasar_free: 0,
      urutan: 4,
    },
    {
      id: "fit-f35",
      kode_fitur: "F-35",
      nama_fitur: "Kecocokan dengan penyelenggara SCF",
      tingkat_penuh: "PREMIUM",
      versi_dasar_free: 0,
      urutan: 5,
    },
    {
      id: "fit-f09",
      kode_fitur: "F-09",
      nama_fitur: "Templat & panduan dokumen",
      tingkat_penuh: "PREMIUM",
      versi_dasar_free: 0,
      urutan: 6,
    },
    {
      id: "fit-f38",
      kode_fitur: "F-38",
      nama_fitur: "Pendampingan konsultan profesional",
      tingkat_penuh: "CONSULTING",
      versi_dasar_free: 0,
      urutan: 7,
    },
    {
      id: "fit-f39",
      kode_fitur: "F-39",
      nama_fitur: "Report detail penilaian AI (bisa diunduh)",
      tingkat_penuh: "PREMIUM",
      versi_dasar_free: 0,
      urutan: 8,
    },
    {
      id: "fit-f40",
      kode_fitur: "F-40",
      nama_fitur: "Pengajuan Sertifikat Kesiapan SCF",
      tingkat_penuh: "PREMIUM",
      versi_dasar_free: 0,
      urutan: 9,
    },
    {
      id: "fit-cert",
      kode_fitur: "F-38-CERT",
      nama_fitur: "Sertifikat & Laporan Kesiapan Terverifikasi SCOUT (Skor AI & Kecocokan SCF)",
      tingkat_penuh: "CONSULTING",
      versi_dasar_free: 0,
      urutan: 10,
    },
    {
      id: "fit-fs",
      kode_fitur: "F-38-FS",
      nama_fitur: "Pendampingan menyeluruh & koordinasi penyelenggara",
      tingkat_penuh: "FULL_SERVICE",
      versi_dasar_free: 0,
      urutan: 11,
    },
    {
      id: "fit-f41",
      kode_fitur: "F-41",
      nama_fitur: "Timeline progress UKM bertanggal",
      tingkat_penuh: "FREE",
      versi_dasar_free: 1,
      urutan: 12,
    },
  ];

  const upsertFeature = db.prepare(`
    INSERT INTO fitur_tingkat (id, kode_fitur, nama_fitur, tingkat_penuh, versi_dasar_free, urutan)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(kode_fitur) DO UPDATE SET
      nama_fitur = excluded.nama_fitur,
      tingkat_penuh = excluded.tingkat_penuh,
      versi_dasar_free = excluded.versi_dasar_free,
      urutan = excluded.urutan
  `);

  // Bersihkan kode lama F-38-C2 jika sebelumnya pernah terseed sebelum diganti menjadi F-11
  // Bersihkan juga tiga baris pendampingan lama (F-38-C1, F-11, F-38-FS) yang
  // digabung jadi satu baris "Pendampingan konsultan profesional" (F-38) 8 Des 2026
  try {
    db.prepare("DELETE FROM fitur_tingkat WHERE kode_fitur = 'F-38-C2'").run();
    db.prepare("DELETE FROM fitur_tingkat WHERE kode_fitur IN ('F-38-C1', 'F-11', 'F-38-FS')").run();
  } catch {}

  for (const f of defaultFeatures) {
    upsertFeature.run(f.id, f.kode_fitur, f.nama_fitur, f.tingkat_penuh, f.versi_dasar_free, f.urutan);
  }
}

// ==========================================
// User & Auth DB Queries
// ==========================================

export function findUserByEmail(email: string): UserRecord | null {
  const db = getDatabase();
  const query = db.prepare(`
    SELECT 
      id, 
      COALESCE(nama, name, '') as nama, 
      email, 
      password_hash, 
      COALESCE(email_terverifikasi, 0) as email_terverifikasi, 
      COALESCE(dibuat_pada, created_at, CURRENT_TIMESTAMP) as dibuat_pada,
      updated_at
    FROM users 
    WHERE email = ? COLLATE NOCASE
  `);
  const row = query.get(email.trim().toLowerCase()) as UserRecord | undefined;
  return row || null;
}

export function ensureUserRecord(user: { id: string; nama?: string; email?: string; email_terverifikasi?: boolean }): void {
  const db = getDatabase();
  const existingById = db.prepare("SELECT id FROM users WHERE id = ?").get(user.id) as { id: string } | undefined;
  if (existingById) return;

  const displayName = (user.nama || user.email?.split("@")[0] || "Pengguna SCOUT").trim();
  const normalizedEmail = (user.email || `${user.id}@scout.local`).trim().toLowerCase();

  const tableInfo = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
  const hasNameCol = tableInfo.some((col) => col.name === "name");

  // Jika email sudah dipakai baris lain dengan ID berbeda, perbarui ID secara aman atau gunakan email unik cadangan
  const existingByEmail = db.prepare("SELECT id FROM users WHERE email = ? COLLATE NOCASE").get(normalizedEmail) as { id: string } | undefined;
  const emailToInsert = existingByEmail ? `${user.id}+${normalizedEmail}` : normalizedEmail;

  const now = new Date().toISOString();
  if (hasNameCol) {
    db.prepare(`
      INSERT OR IGNORE INTO users (id, nama, name, email, password_hash, email_terverifikasi, dibuat_pada, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(user.id, displayName, displayName, emailToInsert, "dummy-session-user", user.email_terverifikasi ? 1 : 0, now, now);
  } else {
    db.prepare(`
      INSERT OR IGNORE INTO users (id, nama, email, password_hash, email_terverifikasi, dibuat_pada, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(user.id, displayName, emailToInsert, "dummy-session-user", user.email_terverifikasi ? 1 : 0, now, now);
  }
}

export function findUserById(id: string): UserRecord | null {
  const db = getDatabase();
  const query = db.prepare(`
    SELECT 
      id, 
      COALESCE(nama, name, '') as nama, 
      email, 
      password_hash, 
      COALESCE(email_terverifikasi, 0) as email_terverifikasi, 
      COALESCE(dibuat_pada, created_at, CURRENT_TIMESTAMP) as dibuat_pada,
      updated_at
    FROM users 
    WHERE id = ?
  `);
  const row = query.get(id) as UserRecord | undefined;
  return row || null;
}

export function createUser(nama: string, email: string, passwordHash: string, providedId?: string): UserRecord {
  const db = getDatabase();
  const normalizedEmail = email.trim().toLowerCase();
  const id = providedId || `user-${crypto.createHash("sha256").update(normalizedEmail).digest("hex").slice(0, 32)}`;
  const now = new Date().toISOString();

  const tableInfo = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
  const hasNameCol = tableInfo.some((col) => col.name === "name");

  if (hasNameCol) {
    const insert = db.prepare(`
      INSERT INTO users (id, nama, name, email, password_hash, email_terverifikasi, dibuat_pada, updated_at)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?)
    `);
    insert.run(id, nama.trim(), nama.trim(), normalizedEmail, passwordHash, now, now);
  } else {
    const insert = db.prepare(`
      INSERT INTO users (id, nama, email, password_hash, email_terverifikasi, dibuat_pada, updated_at)
      VALUES (?, ?, ?, ?, 0, ?, ?)
    `);
    insert.run(id, nama.trim(), normalizedEmail, passwordHash, now, now);
  }

  return {
    id,
    nama: nama.trim(),
    email: normalizedEmail,
    password_hash: passwordHash,
    email_terverifikasi: 0,
    dibuat_pada: now,
    updated_at: now,
  };
}

export function setUserEmailVerified(userId: string): void {
  const db = getDatabase();
  const now = new Date().toISOString();
  const update = db.prepare(`
    UPDATE users 
    SET email_terverifikasi = 1, updated_at = ? 
    WHERE id = ?
  `);
  update.run(now, userId);
}

export function updateUserCredential(userId: string, email: string, passwordHash: string, nama?: string): void {
  const db = getDatabase();
  const now = new Date().toISOString();
  const normalizedEmail = email.trim().toLowerCase();
  const tableInfo = db.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
  const hasNameCol = tableInfo.some((col) => col.name === "name");
  if (hasNameCol) {
    db.prepare(`
      UPDATE users
      SET nama = COALESCE(NULLIF(?, ''), nama), name = COALESCE(NULLIF(?, ''), name), email = ?, password_hash = ?, email_terverifikasi = 1, updated_at = ?
      WHERE id = ?
    `).run(nama?.trim() || "", nama?.trim() || "", normalizedEmail, passwordHash, now, userId);
  } else {
    db.prepare(`
      UPDATE users
      SET nama = COALESCE(NULLIF(?, ''), nama), email = ?, password_hash = ?, email_terverifikasi = 1, updated_at = ?
      WHERE id = ?
    `).run(nama?.trim() || "", normalizedEmail, passwordHash, now, userId);
  }
}

// ==========================================
// OTP DB Queries (US-01 / US-24)
// ==========================================

export function createEmailOtp(
  userId: string,
  kodeHash: string,
  expireMinutes: number = 10
): EmailOtpRecord {
  const db = getDatabase();
  const id = crypto.randomUUID();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + expireMinutes * 60 * 1000);

  const createdAtIso = now.toISOString();
  const expiresAtIso = expiresAt.toISOString();

  // Invaliasi kode OTP lama milik pengguna ini
  invalidateUserOtps(userId);

  const insert = db.prepare(`
    INSERT INTO email_otps (id, user_id, kode_hash, dibuat_pada, kedaluwarsa_pada, digunakan, jumlah_percobaan, tidak_berlaku)
    VALUES (?, ?, ?, ?, ?, 0, 0, 0)
  `);

  insert.run(id, userId, kodeHash, createdAtIso, expiresAtIso);

  return {
    id,
    user_id: userId,
    kode_hash: kodeHash,
    dibuat_pada: createdAtIso,
    kedaluwarsa_pada: expiresAtIso,
    digunakan: 0,
    jumlah_percobaan: 0,
    tidak_berlaku: 0,
  };
}

export function getLatestOtpForUser(userId: string): EmailOtpRecord | null {
  const db = getDatabase();
  const query = db.prepare(`
    SELECT * FROM email_otps 
    WHERE user_id = ? AND tidak_berlaku = 0
    ORDER BY dibuat_pada DESC, rowid DESC 
    LIMIT 1
  `);
  const row = query.get(userId) as EmailOtpRecord | undefined;
  return row || null;
}

export function markOtpAsUsed(otpId: string): void {
  const db = getDatabase();
  const update = db.prepare(`
    UPDATE email_otps 
    SET digunakan = 1 
    WHERE id = ?
  `);
  update.run(otpId);
}

export function incrementOtpAttempts(otpId: string): number {
  const db = getDatabase();
  const update = db.prepare(`
    UPDATE email_otps 
    SET jumlah_percobaan = jumlah_percobaan + 1 
    WHERE id = ?
  `);
  update.run(otpId);

  const query = db.prepare("SELECT jumlah_percobaan FROM email_otps WHERE id = ?");
  const row = query.get(otpId) as { jumlah_percobaan: number } | undefined;
  return row?.jumlah_percobaan || 0;
}

export function invalidateOtp(otpId: string): void {
  const db = getDatabase();
  const update = db.prepare(`
    UPDATE email_otps 
    SET tidak_berlaku = 1 
    WHERE id = ?
  `);
  update.run(otpId);
}

export function invalidateUserOtps(userId: string): void {
  const db = getDatabase();
  const update = db.prepare(`
    UPDATE email_otps 
    SET tidak_berlaku = 1, digunakan = 1 
    WHERE user_id = ? AND tidak_berlaku = 0
  `);
  update.run(userId);
}

// ==========================================
// Business Profile DB Queries (US-02 / US-27)
// ==========================================

export function getBusinessProfileByUserId(userId: string): BusinessProfileRecord | null {
  const db = getDatabase();
  const query = db.prepare("SELECT * FROM business_profiles WHERE user_id = ?");
  const row = query.get(userId) as BusinessProfileRecord | undefined;
  return row || null;
}

export function saveBusinessProfile(
  userId: string,
  data: {
    nama_bisnis: string;
    badan_hukum: string;
    sektor: string;
    kebutuhan_dana: number;
    kondisi_dokumen: string;
    lokasi_bisnis?: string;
    link_maps?: string | null;
    foto_bisnis?: string | null;
    target_pasar?: string;
    jenis_efek?: string;
    jangka_waktu_bulan?: number;
    tujuan_pendanaan?: string;
    rencana_penggunaan?: string;
    penjelasan_penggunaan?: string;
    dokumen_pendukung_url?: string | null;
  },
  isDraft: boolean = false
): BusinessProfileRecord {
  const db = getDatabase();
  ensureUserRecord({ id: userId });
  const existing = getBusinessProfileByUserId(userId);
  const now = new Date().toISOString();

  if (existing) {
    const update = db.prepare(`
      UPDATE business_profiles SET
        nama_bisnis = ?,
        badan_hukum = ?,
        sektor = ?,
        kebutuhan_dana = ?,
        kondisi_dokumen = ?,
        lokasi_bisnis = ?,
        link_maps = ?,
        foto_bisnis = ?,
        target_pasar = ?,
        jenis_efek = ?,
        jangka_waktu_bulan = ?,
        tujuan_pendanaan = ?,
        rencana_penggunaan = ?,
        penjelasan_penggunaan = ?,
        dokumen_pendukung_url = ?,
        status_draf = ?,
        diperbarui_pada = ?
      WHERE user_id = ?
    `);

    update.run(
      data.nama_bisnis || "",
      data.badan_hukum || "",
      data.sektor || "",
      data.kebutuhan_dana || 0,
      data.kondisi_dokumen || "",
      data.lokasi_bisnis || "",
      data.link_maps || null,
      data.foto_bisnis || null,
      data.target_pasar || "",
      data.jenis_efek || "SAHAM",
      data.jangka_waktu_bulan || 12,
      data.tujuan_pendanaan || "Pengembangan Usaha",
      data.rencana_penggunaan || "",
      data.penjelasan_penggunaan || "",
      data.dokumen_pendukung_url || null,
      isDraft ? 1 : 0,
      now,
      userId
    );

    return {
      ...existing,
      ...data,
      lokasi_bisnis: data.lokasi_bisnis || "",
      link_maps: data.link_maps || null,
      foto_bisnis: data.foto_bisnis || null,
      target_pasar: data.target_pasar || "",
      jenis_efek: data.jenis_efek || "SAHAM",
      jangka_waktu_bulan: data.jangka_waktu_bulan || 12,
      tujuan_pendanaan: data.tujuan_pendanaan || "Pengembangan Usaha",
      rencana_penggunaan: data.rencana_penggunaan || "",
      penjelasan_penggunaan: data.penjelasan_penggunaan || "",
      dokumen_pendukung_url: data.dokumen_pendukung_url || null,
      status_draf: isDraft ? 1 : 0,
      diperbarui_pada: now,
    };
  }

  const id = crypto.randomUUID();
  const insert = db.prepare(`
    INSERT INTO business_profiles (
      id, user_id, nama_bisnis, badan_hukum, sektor, kebutuhan_dana,
      kondisi_dokumen, lokasi_bisnis, link_maps, foto_bisnis, target_pasar, jenis_efek, jangka_waktu_bulan, tujuan_pendanaan, rencana_penggunaan,
      penjelasan_penggunaan, dokumen_pendukung_url, status_draf, diperbarui_pada
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insert.run(
    id,
    userId,
    data.nama_bisnis || "",
    data.badan_hukum || "",
    data.sektor || "",
    data.kebutuhan_dana || 0,
    data.kondisi_dokumen || "",
    data.lokasi_bisnis || "",
    data.link_maps || null,
    data.foto_bisnis || null,
    data.target_pasar || "",
    data.jenis_efek || "SAHAM",
    data.jangka_waktu_bulan || 12,
    data.tujuan_pendanaan || "Pengembangan Usaha",
    data.rencana_penggunaan || "",
    data.penjelasan_penggunaan || "",
    data.dokumen_pendukung_url || null,
    isDraft ? 1 : 0,
    now
  );

  return {
    id,
    user_id: userId,
    nama_bisnis: data.nama_bisnis || "",
    badan_hukum: data.badan_hukum || "",
    sektor: data.sektor || "",
    kebutuhan_dana: data.kebutuhan_dana || 0,
    kondisi_dokumen: data.kondisi_dokumen || "",
    lokasi_bisnis: data.lokasi_bisnis || "",
    link_maps: data.link_maps || null,
    foto_bisnis: data.foto_bisnis || null,
    target_pasar: data.target_pasar || "",
    jenis_efek: data.jenis_efek || "SAHAM",
    jangka_waktu_bulan: data.jangka_waktu_bulan || 12,
    tujuan_pendanaan: data.tujuan_pendanaan || "Pengembangan Usaha",
    rencana_penggunaan: data.rencana_penggunaan || "",
    penjelasan_penggunaan: data.penjelasan_penggunaan || "",
    dokumen_pendukung_url: data.dokumen_pendukung_url || null,
    status_draf: isDraft ? 1 : 0,
    diperbarui_pada: now,
  };
}

// ==========================================
// Consent DB Queries (US-17 / US-04)
// ==========================================

export function getUserConsent(userId: string, jenis: string = "pemrosesan_data_pribadi"): boolean {
  const db = getDatabase();
  const row = db.prepare("SELECT disetujui FROM consents WHERE user_id = ? AND jenis = ?").get(userId, jenis) as { disetujui: number } | undefined;
  return Boolean(row && row.disetujui === 1);
}

export function getUserConsentRecord(userId: string, jenis: string = "pemrosesan_data_pribadi"): ConsentRecord | null {
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM consents WHERE user_id = ? AND jenis = ?").get(userId, jenis) as ConsentRecord | undefined;
  return row || null;
}

export function saveUserConsent(
  userId: string,
  jenis: string = "pemrosesan_data_pribadi",
  disetujui: boolean = true,
  versiKebijakan: string = "1.0",
  status: string = "disetujui"
): ConsentRecord {
  const db = getDatabase();
  ensureUserRecord({ id: userId });
  const existing = db.prepare("SELECT * FROM consents WHERE user_id = ? AND jenis = ?").get(userId, jenis) as ConsentRecord | undefined;
  const now = new Date().toISOString();

  if (existing) {
    db.prepare(`
      UPDATE consents 
      SET disetujui = ?, tanggal = ?, versi_kebijakan = ?, status = ?
      WHERE id = ?
    `).run(disetujui ? 1 : 0, now, versiKebijakan, status, existing.id);

    return {
      ...existing,
      disetujui: disetujui ? 1 : 0,
      tanggal: now,
      versi_kebijakan: versiKebijakan,
      status,
    };
  } else {
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO consents (id, user_id, jenis, disetujui, tanggal, versi_kebijakan, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      userId,
      jenis,
      disetujui ? 1 : 0,
      now,
      versiKebijakan,
      status
    );

    return {
      id,
      user_id: userId,
      jenis,
      disetujui: disetujui ? 1 : 0,
      tanggal: now,
      versi_kebijakan: versiKebijakan,
      status,
    };
  }
}

export function revokeUserConsent(userId: string, jenis: string = "pemrosesan_data_pribadi"): ConsentRecord {
  return saveUserConsent(userId, jenis, false, "1.0", "dicabut");
}

// ==========================================
// Document Tracking DB Queries (US-04)
// ==========================================

export function getAllDocumentRequirements(): DocumentRequirementRecord[] {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM document_requirements WHERE aktif = 1 ORDER BY urutan ASC").all() as DocumentRequirementRecord[];
  return rows;
}

export function getPlatformDocumentRequirements(platformId?: string | null): DocumentRequirementRecord[] {
  const db = getDatabase();
  if (platformId) {
    const rows = db.prepare(`
      SELECT * FROM document_requirements 
      WHERE (platform_id = ? OR platform_id IS NULL) AND aktif = 1 
      ORDER BY urutan ASC
    `).all(platformId) as DocumentRequirementRecord[];
    if (rows.length > 0) return rows;
  }
  return getAllDocumentRequirements();
}

export function getUserDocuments(userId: string): DocumentRecord[] {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM documents WHERE user_id = ? ORDER BY diunggah_pada ASC").all(userId) as DocumentRecord[];
  return rows;
}

export function getUserDocumentByRequirement(userId: string, requirementId: string): DocumentRecord | null {
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM documents WHERE user_id = ? AND requirement_id = ?").get(userId, requirementId) as DocumentRecord | undefined;
  return row || null;
}

export function saveUserDocument(
  userId: string,
  requirementId: string,
  namaFile: string,
  lokasiFile: string,
  ukuranKb: number,
  status: string = "lengkap",
  catatan?: string
): DocumentRecord {
  const db = getDatabase();
  ensureUserRecord({ id: userId });
  const existing = getUserDocumentByRequirement(userId, requirementId);
  const now = new Date().toISOString();

  if (existing) {
    // US-04 AC6: Ganti file lama dengan file baru dan perbarui status
    db.prepare(`
      UPDATE documents SET
        nama_file = ?,
        lokasi_file = ?,
        ukuran_kb = ?,
        status = ?,
        catatan = ?,
        diperbarui_pada = ?
      WHERE id = ?
    `).run(namaFile, lokasiFile, ukuranKb, status, catatan || existing.catatan || null, now, existing.id);

    return {
      ...existing,
      nama_file: namaFile,
      lokasi_file: lokasiFile,
      ukuran_kb: ukuranKb,
      status,
      catatan: catatan || existing.catatan || null,
      diperbarui_pada: now,
    };
  }

  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO documents (id, user_id, requirement_id, nama_file, lokasi_file, ukuran_kb, status, catatan, diunggah_pada, diperbarui_pada)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, userId, requirementId, namaFile, lokasiFile, ukuranKb, status, catatan || null, now, now);

  return {
    id,
    user_id: userId,
    requirement_id: requirementId,
    nama_file: namaFile,
    lokasi_file: lokasiFile,
    ukuran_kb: ukuranKb,
    status,
    catatan: catatan || null,
    diunggah_pada: now,
    diperbarui_pada: now,
  };
}

/**
 * Mengambil daftar persyaratan teragregasi dengan dokumen yang diunggah pengguna.
 * Pengguna baru mulai dari keadaan kosong: semua dokumen berstatus Belum Diunggah
 * sampai benar-benar ada berkas yang diunggah.
 */
export function getAggregatedUserDocuments(userId: string): DocumentWithRequirement[] {
  const requirements = getAllDocumentRequirements();
  const userDocs = getUserDocuments(userId);

  const docMap = new Map<string, DocumentRecord>();
  userDocs.forEach((d) => docMap.set(d.requirement_id, d));

  const templateMap = new Map<string, DocumentTemplateRecord>();
  try {
    getAllDocumentTemplates().forEach((tpl) => templateMap.set(tpl.requirement_id, tpl));
  } catch {}

  return requirements.map((req) => {
    const doc = docMap.get(req.id);
    const tpl = templateMap.get(req.id);
    const templateMeta = {
      hasTemplate: Boolean(tpl),
      templateFileName: tpl?.nama_file || null,
      templateUpdatedAt: tpl?.diperbarui_pada || null,
    };
    if (!doc) {
      return {
        ...req,
        ...templateMeta,
        uploaded: false,
        statusKurasi: "Belum Diunggah",
        terakhirDiperbaharui: "-",
        catatanTindakan: "Dokumen belum diunggah. Unggah berkas sesuai ketentuan kurasi.",
      };
    }

    let statusKurasi: "Lengkap & Valid" | "Perlu Revisi" | "Belum Diunggah" = "Lengkap & Valid";
    if (doc.status === "perlu_revisi") {
      statusKurasi = "Perlu Revisi";
    } else if (doc.status === "valid" || doc.status === "lengkap") {
      statusKurasi = "Lengkap & Valid";
    }

    // Format tanggal ramah pengguna
    let tanggalTeks = "Baru saja";
    if (doc.diperbarui_pada) {
      try {
        const d = new Date(doc.diperbarui_pada);
        tanggalTeks = d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      } catch {
        tanggalTeks = doc.diperbarui_pada;
      }
    }

    return {
      ...req,
      ...templateMeta,
      documentId: doc.id,
      uploaded: true,
      namaFile: doc.nama_file,
      ukuranKb: doc.ukuran_kb,
      statusKurasi,
      terakhirDiperbaharui: tanggalTeks,
      catatanTindakan: doc.catatan || "Dokumen telah memenuhi ketentuan format awal.",
    };
  });
}

// ==========================================
// Platform Matchmaking Engine (US-05 / F-06 / BR-06 / BR-07)
// ==========================================

export function getAllPlatforms(activeOnly: boolean = true): PlatformRecord[] {
  const db = getDatabase();
  const query = activeOnly
    ? db.prepare("SELECT * FROM platforms WHERE aktif = 1")
    : db.prepare("SELECT * FROM platforms");
  return query.all() as PlatformRecord[];
}

export function calculatePlatformMatchmaking(
  profile: BusinessProfileRecord | null
): MatchmakingPlatformResult[] {
  const platforms = getAllPlatforms(true);
  if (!profile) return [];

  const results: MatchmakingPlatformResult[] = platforms.map((plat) => {
    // 4 Kriteria Pencocokan Objektif (BR-06)
    // 1. Sektor Usaha
    const sektorNormal = (profile.sektor || "").toLowerCase();
    const platSektor = plat.fokus_sektor.toLowerCase();
    const sektorTokens = sektorNormal.split(/[\s&/,]+/).filter((t) => t.length >= 3 && t !== "dan" && t !== "lainnya");
    const matchSektor =
      sektorNormal.includes("f&b") || sektorNormal.includes("kuliner")
        ? platSektor.includes("f&b") || platSektor.includes("kuliner")
        : sektorTokens.some((token) => platSektor.includes(token.slice(0, 4)));

    // 2. Badan Hukum
    const badanHukum = (profile.badan_hukum || "PT").toUpperCase();
    const matchBadanHukum = plat.badan_hukum_diterima.toUpperCase().includes(badanHukum);

    // 3. Kebutuhan Dana (berada di rentang dana_minimum sampai dana_maksimum)
    const dana = profile.kebutuhan_dana || 0;
    const matchDana = dana >= plat.dana_minimum && dana <= plat.dana_maksimum;

    // 4. Jenis Efek
    const efek = (profile.jenis_efek || "SAHAM").toUpperCase();
    const matchEfek = plat.jenis_efek_didukung.toUpperCase().includes(efek);

    // Hitung jumlah kriteria terpenuhi
    const criteria = [matchSektor, matchBadanHukum, matchDana, matchEfek];
    const passedCount = criteria.filter(Boolean).length;

    // Persentase & Kompatibilitas
    let persentase = 35;
    let tingkat: "Tinggi" | "Sedang" | "Rendah" = "Rendah";

    if (passedCount === 4) {
      persentase = 95;
      tingkat = "Tinggi";
    } else if (passedCount === 3) {
      persentase = 75;
      tingkat = "Sedang";
    } else if (passedCount === 2) {
      persentase = 55;
      tingkat = "Sedang";
    } else {
      persentase = 35;
      tingkat = "Rendah";
    }

    // Alasan singkat transparan (BR-06)
    const alasanParts: string[] = [];
    if (matchSektor) {
      alasanParts.push("Sektor usaha sesuai fokus penyelenggara");
    } else {
      alasanParts.push("Sektor usaha di luar fokus utama");
    }

    if (matchDana) {
      alasanParts.push("target dana masuk rentang plafon");
    } else if (dana < plat.dana_minimum) {
      alasanParts.push("target dana di bawah batas minimum");
    } else {
      alasanParts.push("target dana melebihi batas maksimum");
    }

    if (!matchBadanHukum) {
      alasanParts.push(`persyaratan badan hukum mensyaratkan ${plat.badan_hukum_diterima}`);
    }

    const alasanSingkat = alasanParts.join(", ") + ".";

    // Format estimasi biaya (juta Rupiah)
    const biayaJuta = Math.round(plat.estimasi_biaya / 1000000);
    const estimasiBiayaTeks = `Rp ${biayaJuta - 5} - ${biayaJuta + 5} juta`;

    return {
      id: plat.id,
      nama: plat.nama,
      peringkat: 0,
      tingkatKompatibilitas: tingkat,
      persentaseKecocokan: persentase,
      isPalingCocok: false,
      estimasiBiayaTeks,
      alasanSingkat,
      kriteriaCocok: {
        sektor: matchSektor,
        badanHukum: matchBadanHukum,
        kebutuhanDana: matchDana,
        jenisEfek: matchEfek,
      },
      detailPlatform: plat,
    };
  });

  // Urutkan dari yang paling cocok (persentase tertinggi)
  results.sort((a, b) => b.persentaseKecocokan - a.persentaseKecocokan);

  // Tandai peringkat & label PALING COCOK pada elemen teratas
  return results.map((item, index) => ({
    ...item,
    peringkat: index + 1,
    isPalingCocok: index === 0 && item.persentaseKecocokan >= 70,
  }));
}

// ==========================================
// Dashboard Metrics & SCF Readiness Score
// ==========================================


export function computeReadinessScore(
  profile: BusinessProfileRecord | null,
  aggregatedDocs: DocumentWithRequirement[]
): number {
  const profileComplete = Boolean(
    profile && profile.nama_bisnis && profile.badan_hukum && profile.sektor && profile.kebutuhan_dana > 0 && !profile.status_draf
  );
  const profileScore = profileComplete ? 25 : profile ? 10 : 0;
  const total = aggregatedDocs.length || 1;
  const points = aggregatedDocs.reduce((sum, d) => {
    if (d.statusKurasi === "Lengkap & Valid") return sum + 1;
    if (d.statusKurasi === "Perlu Revisi") return sum + 0.4;
    return sum;
  }, 0);
  const docScore = Math.round((points / total) * 75);
  return Math.max(0, Math.min(100, profileScore + docScore));
}

/**
 * Bangun hasil penilaian AI secara deterministik dari profil + dokumen efektif.
 * Fungsi murni: input sama selalu menghasilkan skor dan detail yang sama,
 * di instance serverless mana pun. Dipakai dashboard, halaman penilaian,
 * dan readiness score agar tidak ada lagi skor yang berubah sendiri.
 */
export function buildAssessmentResult(
  userId: string,
  profile: BusinessProfileRecord | null,
  aggregatedDocs: DocumentWithRequirement[],
  timestamp: string
): AssessmentResultData {
  const totalScore = computeReadinessScore(profile, aggregatedDocs);

  const catScore = (docs: DocumentWithRequirement[]) => {
    if (docs.length === 0) return 0;
    const points = docs.reduce((sum, d) => sum + (d.statusKurasi === "Lengkap & Valid" ? 1 : d.statusKurasi === "Perlu Revisi" ? 0.4 : 0), 0);
    return Math.round((points / docs.length) * 100);
  };
  const catDetail = (nama: string, docs: DocumentWithRequirement[]) => {
    const skor = catScore(docs);
    const uploaded = docs.filter((d) => d.uploaded).length;
    const sesuai = skor >= 75;
    return {
      id: `detail-${nama.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      namaKategori: nama,
      skorDokumen: skor,
      statusDokumen: (sesuai ? "Sesuai" : "Perlu Diperbaiki") as "Sesuai" | "Perlu Diperbaiki",
      temuan: sesuai
        ? "Dokumen kategori ini sudah terunggah dan sesuai format awal."
        : uploaded > 0
          ? "Sebagian dokumen kategori ini sudah terunggah, sisanya masih perlu dilengkapi."
          : "Dokumen kategori ini belum diunggah.",
      saran: sesuai
        ? "Pertahankan dokumen kategori ini tetap terkini."
        : "Unggah dokumen kategori ini agar skor kesiapan naik.",
    };
  };
  const profileComplete = Boolean(profile && profile.nama_bisnis && profile.badan_hukum && profile.sektor && profile.kebutuhan_dana > 0 && !profile.status_draf);
  const details = [
    {
      id: "detail-profil-usaha",
      namaKategori: "Profil Usaha",
      skorDokumen: profileComplete ? 100 : profile ? 40 : 0,
      statusDokumen: (profileComplete ? "Sesuai" : "Perlu Diperbaiki") as "Sesuai" | "Perlu Diperbaiki",
      temuan: profileComplete ? "Profil usaha sudah lengkap." : "Profil usaha belum lengkap.",
      saran: profileComplete ? "Pertahankan profil usaha terkini." : "Lengkapi profil usaha dan target pendanaan.",
    },
    catDetail("Legalitas Usaha", aggregatedDocs.filter((d) => d.kategori === "Legalitas")),
    catDetail("Rencana Usaha", aggregatedDocs.filter((d) => d.kategori === "Prospektus" || d.nama.toLowerCase().includes("rencana") || d.nama.toLowerCase().includes("prospektus"))),
    catDetail("Laporan Keuangan", aggregatedDocs.filter((d) => d.kategori === "Keuangan")),
  ];
  const revDoc = [...details].sort((a, b) => a.skorDokumen - b.skorDokumen).find((d) => d.statusDokumen === "Perlu Diperbaiki");

  return {
    id: `assessment-${userId}`,
    userId,
    platformId: profile?.platform_tujuan_id ?? null,
    status: "selesai",
    skor: totalScore,
    kategori: totalScore >= 75 ? "Siap Mendaftar" : totalScore >= 50 ? "Butuh Perbaikan" : "Belum Siap",
    statusTinjauan: "Siap Mendaftar",
    dibuatPada: timestamp,
    selesaiPada: timestamp,
    details,
    needsRevisionDoc: revDoc
      ? {
          namaKategori: revDoc.namaKategori,
          keterangan: revDoc.temuan,
          rekomendasiAi: revDoc.saran,
        }
      : null,
  };
}

export function computeDashboardMetrics(
  profile: BusinessProfileRecord | null,
  aggregatedDocs: DocumentWithRequirement[],
  matchmaking: MatchmakingPlatformResult[]
): DashboardMetric {
  const totalDokumen = aggregatedDocs.length || 6;
  const dokumenLengkap = aggregatedDocs.filter((d) => d.statusKurasi === "Lengkap & Valid").length;
  const dokumenRevisi = aggregatedDocs.filter((d) => d.statusKurasi === "Perlu Revisi").length;
  const dokumenKosong = totalDokumen - (dokumenLengkap + dokumenRevisi);

  const score = computeReadinessScore(profile, aggregatedDocs);

  // Status Kelayakan berdasarkan skor PRD (0-49 Belum Siap, 50-74 Butuh Perbaikan, 75-100 Siap Kurasi)
  let statusKelayakan: "Siap Kurasi" | "Butuh Perbaikan" | "Belum Siap" = "Siap Kurasi";
  let badgeWarna: "emerald" | "amber" | "rose" = "emerald";

  if (score >= 75) {
    statusKelayakan = "Siap Kurasi";
    badgeWarna = "emerald";
  } else if (score >= 50) {
    statusKelayakan = "Butuh Perbaikan";
    badgeWarna = "amber";
  } else {
    statusKelayakan = "Belum Siap";
    badgeWarna = "rose";
  }

  const persentaseSelesai = Math.round((dokumenLengkap / totalDokumen) * 100);
  const platformCocokCount = matchmaking.filter((m) => m.tingkatKompatibilitas !== "Rendah").length;
  const topMatchRate = matchmaking[0]?.persentaseKecocokan || 0;

  let estimasiWaktuSiap = "1 minggu";
  if (dokumenRevisi > 0) {
    estimasiWaktuSiap = "2 minggu (Setelah Revisi Laporan)";
  } else if (dokumenKosong > 2) {
    estimasiWaktuSiap = "3-4 minggu";
  }

  return {
    overallScore: score,
    statusKelayakan,
    badgeWarna,
    totalDokumen,
    dokumenLengkap,
    dokumenRevisi,
    dokumenKosong,
    persentaseSelesai,
    platformCocokCount,
    topMatchRate,
    estimasiWaktuSiap,
  };
}

// ==========================================
// Platform Detail & Target Platform Selection (US-35)
// ==========================================

export function getPlatformById(id: string): PlatformRecord | null {
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM platforms WHERE id = ?").get(id) as PlatformRecord | undefined;
  return row || null;
}

export function selectPlatformAsTarget(userId: string, platformId: string): void {
  const db = getDatabase();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE business_profiles 
    SET platform_tujuan_id = ?, diperbarui_pada = ? 
    WHERE user_id = ?
  `).run(platformId, now, userId);
}

// ==========================================
// Service Tier Operations (US-08 / US-38)
// ==========================================

const TIER_ORDER: Record<ServiceTierCode, number> = {
  FREE: 1,
  PREMIUM: 2,
  CONSULTING: 3,
  FULL_SERVICE: 4,
};

export function normalizeTierCode(tier?: string | null): ServiceTierCode {
  const upper = (tier || "FREE").trim().toUpperCase().replace("-", "_");
  if (upper === "PREMIUM" || upper === "CONSULTING" || upper === "FULL_SERVICE") {
    return upper;
  }
  return "FREE";
}

export function getTierOrder(tier?: string | null): number {
  return TIER_ORDER[normalizeTierCode(tier)];
}

export function isAtLeastPremiumTier(tier?: string | null): boolean {
  return getTierOrder(tier) >= TIER_ORDER.PREMIUM;
}

export function isConsultingOrHigherTier(tier?: string | null): boolean {
  return getTierOrder(tier) >= TIER_ORDER.CONSULTING;
}

// ==========================================
// Assisted Onboarding Operations (US-11 / F-11)
// ==========================================

export function createAssistanceRequest(
  userId: string,
  platformId: string,
  kebutuhanList: string[],
  catatan?: string | null
): AssistanceRequestRecord {
  const db = getDatabase();
  ensureUserRecord({ id: userId });

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const cleanList = kebutuhanList.map((k) => k.trim()).filter(Boolean);
  const kebutuhanSerialized = cleanList.join(", ");
  const cleanCatatan = catatan && catatan.trim() ? catatan.trim() : null;

  db.prepare(`
    INSERT INTO assistance_requests (id, user_id, platform_id, kebutuhan, catatan, status, dibuat_pada, diperbarui_pada)
    VALUES (?, ?, ?, ?, ?, 'diterima', ?, ?)
  `).run(id, userId, platformId, kebutuhanSerialized, cleanCatatan, now, now);

  const plat = getPlatformById(platformId);

  return {
    id,
    user_id: userId,
    platform_id: platformId,
    platform_nama: plat?.nama || "Penyelenggara SCF",
    kebutuhan: kebutuhanSerialized,
    kebutuhan_list: cleanList,
    catatan: cleanCatatan,
    status: "diterima",
    dibuat_pada: now,
    diperbarui_pada: now,
  };
}

export function getUserAssistanceRequests(userId: string): AssistanceRequestRecord[] {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT ar.*, COALESCE(p.nama, 'Penyelenggara SCF') as platform_nama
    FROM assistance_requests ar
    LEFT JOIN platforms p ON p.id = ar.platform_id
    WHERE ar.user_id = ?
    ORDER BY ar.dibuat_pada DESC
  `).all(userId) as Array<AssistanceRequestRecord>;

  return rows.map((r) => ({
    ...r,
    kebutuhan_list: r.kebutuhan
      ? r.kebutuhan.split(",").map((s) => s.trim()).filter(Boolean)
      : [],
  }));
}

export function canUpgradeTier(currentTier?: string | null, targetTier?: string | null): boolean {
  return getTierOrder(targetTier) > getTierOrder(currentTier);
}

export function getUserTier(userId: string): ServiceTierCode {
  const db = getDatabase();
  const row = db.prepare("SELECT COALESCE(tingkat_layanan, 'FREE') as tier FROM users WHERE id = ?").get(userId) as { tier: string } | undefined;
  return normalizeTierCode(row?.tier);
}

export function upgradeUserTier(userId: string, newTier: string): ServiceTierCode {
  const db = getDatabase();
  const normalized = normalizeTierCode(newTier);
  const now = new Date().toISOString();
  ensureUserRecord({ id: userId });
  db.prepare(`
    UPDATE users 
    SET tingkat_layanan = ?, tingkat_diperbarui_pada = ? 
    WHERE id = ?
  `).run(normalized, now, userId);
  return normalized;
}

export function upgradeUserTierStrict(
  userId: string,
  currentTier: string,
  targetTier: string
): { success: boolean; updatedTier: ServiceTierCode; message: string } {
  const normalizedCurrent = normalizeTierCode(currentTier);
  const normalizedTarget = normalizeTierCode(targetTier);
  if (!canUpgradeTier(normalizedCurrent, normalizedTarget)) {
    return {
      success: false,
      updatedTier: normalizedCurrent,
      message: "Paket yang dipilih harus lebih tinggi daripada paket Anda saat ini.",
    };
  }
  const updated = upgradeUserTier(userId, normalizedTarget);
  return {
    success: true,
    updatedTier: updated,
    message: `Upgrade simulasi berhasil. Fitur paket ${updated === "FULL_SERVICE" ? "FULL-SERVICE" : updated} kini terbuka.`,
  };
}

export function getAllPaketLayanan(): PaketLayananRecord[] {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM paket_layanan ORDER BY urutan ASC").all() as Array<{
    id: string;
    kode: string;
    nama: string;
    urutan: number;
    deskripsi: string;
  }>;
  return rows.map((r) => ({
    ...r,
    kode: normalizeTierCode(r.kode),
  }));
}

export function getAllFiturTingkat(): FiturTingkatRecord[] {
  const db = getDatabase();
  const rows = db.prepare("SELECT * FROM fitur_tingkat ORDER BY urutan ASC").all() as Array<{
    id: string;
    kode_fitur: string;
    nama_fitur: string;
    tingkat_penuh: string;
    versi_dasar_free: number;
    urutan: number;
  }>;
  return rows.map((r) => ({
    ...r,
    tingkat_penuh: normalizeTierCode(r.tingkat_penuh),
  }));
}

// ==========================================
// Document Templates Queries (US-09)
// ==========================================

export function getAllDocumentTemplates(): DocumentTemplateRecord[] {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT dt.*
    FROM document_templates dt
    INNER JOIN document_requirements dr ON dr.id = dt.requirement_id
    WHERE dr.aktif = 1
  `).all() as DocumentTemplateRecord[];
  return rows;
}

export function getActiveTemplateByRequirementId(
  requirementId: string
): (DocumentTemplateRecord & { nama_dokumen: string; kategori: string }) | null {
  const db = getDatabase();
  const row = db.prepare(`
    SELECT dt.*, dr.nama as nama_dokumen, dr.kategori as kategori
    FROM document_templates dt
    INNER JOIN document_requirements dr ON dr.id = dt.requirement_id
    WHERE dt.requirement_id = ? AND dr.aktif = 1
  `).get(requirementId) as (DocumentTemplateRecord & { nama_dokumen: string; kategori: string }) | undefined;
  return row || null;
}

// ==========================================
// Aktivitas Terbaru (US-16 / Mockup Dashboard)
// ==========================================

export function getRecentActivities(): Array<{
  id: string;
  judul: string;
  tanggal: string;
  tipe: "revisi" | "valid" | "info";
}> {
  return [
    {
      id: "act-1",
      judul: "Laporan arus kas ditandai perlu revisi",
      tanggal: "10 Nov 2026",
      tipe: "revisi",
    },
    {
      id: "act-2",
      judul: "NIB berhasil diverifikasi",
      tanggal: "08 Nov 2026",
      tipe: "valid",
    },
    {
      id: "act-3",
      judul: "Akta pendirian dinyatakan valid",
      tanggal: "10 Nov 2026",
      tipe: "valid",
    },
  ];
}

// ==========================================
// AI Document Assessment Operations (US-06 / US-32)
// ==========================================

interface RawAssessmentRow {
  id: string;
  user_id: string;
  platform_id?: string | null;
  status: string;
  skor: number;
  dibuat_pada: string;
  status_tinjauan?: string;
  selesai_pada?: string;
}

interface RawAssessmentDetailRow {
  id: string;
  nama_kategori: string;
  skor_dokumen: number;
  status_dokumen: string;
  temuan?: string | null;
  saran?: string | null;
}

export function getLatestUserAssessment(userId: string): AssessmentResultData | null {
  const db = getDatabase();
  const assessment = db.prepare(`
    SELECT * FROM assessments 
    WHERE user_id = ? AND status = 'selesai' 
    ORDER BY dibuat_pada DESC 
    LIMIT 1
  `).get(userId) as RawAssessmentRow | undefined;

  if (!assessment) return null;

  const details = db.prepare(`
    SELECT * FROM assessment_details 
    WHERE assessment_id = ? 
    ORDER BY skor_dokumen ASC
  `).all(assessment.id) as RawAssessmentDetailRow[];

  const formattedDetails = details.map((d) => ({
    id: d.id,
    namaKategori: d.nama_kategori,
    skorDokumen: d.skor_dokumen,
    statusDokumen: (d.status_dokumen === "sesuai" ? "Sesuai" : "Perlu Diperbaiki") as "Sesuai" | "Perlu Diperbaiki",
    temuan: d.temuan,
    saran: d.saran,
  }));

  const revDoc = formattedDetails.find((d) => d.statusDokumen === "Perlu Diperbaiki");

  return {
    id: assessment.id,
    userId: assessment.user_id,
    platformId: assessment.platform_id,
    status: assessment.status,
    skor: assessment.skor,
    kategori: assessment.skor >= 80 ? "Siap Mendaftar" : assessment.skor >= 60 ? "Siap Mendaftar" : "Belum Siap",
    statusTinjauan: assessment.status_tinjauan || "Siap Mendaftar",
    dibuatPada: assessment.dibuat_pada,
    selesaiPada: assessment.selesai_pada || assessment.dibuat_pada,
    details: formattedDetails,
    needsRevisionDoc: revDoc ? {
      namaKategori: revDoc.namaKategori,
      keterangan: revDoc.temuan || "Mohon lengkapi bagian strategi bisnis dan proyeksi keuangan secara lebih rinci.",
      rekomendasiAi: revDoc.saran || "Lengkapi detail pada dokumen Rencana Usaha untuk meningkatkan skor kesiapan Anda. Pastikan informasi mencakup strategi pemasaran, proyeksi pertumbuhan, dan rencana pengembangan usaha.",
    } : null,
  };
}

export function runAiDocumentAssessment(userId: string): AssessmentResultData {
  const db = getDatabase();
  ensureUserRecord({ id: userId });
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const profile = getBusinessProfileByUserId(userId);
  const aggregatedDocs = getAggregatedUserDocuments(userId);
  const totalScore = computeReadinessScore(profile, aggregatedDocs);
  const kategori = totalScore >= 75 ? "siap" : totalScore >= 50 ? "hampir_siap" : "belum_siap";

  db.prepare(`
    INSERT INTO assessments (id, user_id, status, skor, kategori, status_tinjauan, dibuat_pada, selesai_pada)
    VALUES (?, ?, 'selesai', ?, ?, 'belum_ditinjau', ?, ?)
  `).run(id, userId, totalScore, kategori, now, now);

  const catScore = (docs: DocumentWithRequirement[]) => {
    if (docs.length === 0) return 0;
    const points = docs.reduce((sum, d) => sum + (d.statusKurasi === "Lengkap & Valid" ? 1 : d.statusKurasi === "Perlu Revisi" ? 0.4 : 0), 0);
    return Math.round((points / docs.length) * 100);
  };
  const catDetail = (nama: string, docs: DocumentWithRequirement[]) => {
    const skor = catScore(docs);
    const uploaded = docs.filter((d) => d.uploaded).length;
    const sesuai = skor >= 75;
    return {
      kategori: nama,
      skor,
      status: sesuai ? "sesuai" : "perlu_diperbaiki",
      temuan: sesuai
        ? "Dokumen kategori ini sudah terunggah dan sesuai format awal."
        : uploaded > 0
          ? "Sebagian dokumen kategori ini sudah terunggah, sisanya masih perlu dilengkapi."
          : "Dokumen kategori ini belum diunggah.",
      saran: sesuai
        ? "Pertahankan dokumen kategori ini tetap terkini."
        : "Unggah dokumen kategori ini agar skor kesiapan naik.",
    };
  };
  const profileComplete = Boolean(profile && profile.nama_bisnis && profile.badan_hukum && profile.sektor && profile.kebutuhan_dana > 0 && !profile.status_draf);
  const standardCategories = [
    {
      kategori: "Profil Usaha",
      skor: profileComplete ? 100 : profile ? 40 : 0,
      status: profileComplete ? "sesuai" : "perlu_diperbaiki",
      temuan: profileComplete ? "Profil usaha sudah lengkap." : "Profil usaha belum lengkap.",
      saran: profileComplete ? "Pertahankan profil usaha terkini." : "Lengkapi profil usaha dan target pendanaan.",
    },
    catDetail("Legalitas Usaha", aggregatedDocs.filter((d) => d.kategori === "Legalitas")),
    catDetail("Rencana Usaha", aggregatedDocs.filter((d) => d.kategori === "Prospektus" || d.nama.toLowerCase().includes("rencana") || d.nama.toLowerCase().includes("prospektus"))),
    catDetail("Laporan Keuangan", aggregatedDocs.filter((d) => d.kategori === "Keuangan")),
  ];

  const insertDetail = db.prepare(`
    INSERT INTO assessment_details (id, assessment_id, nama_kategori, skor_dokumen, status_dokumen, temuan, saran)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const cat of standardCategories) {
    insertDetail.run(
      crypto.randomUUID(),
      id,
      cat.kategori,
      cat.skor,
      cat.status,
      cat.temuan,
      cat.saran
    );
  }

  return getLatestUserAssessment(userId)!;
}
