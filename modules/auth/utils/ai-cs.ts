import { SCOUT_PACKAGES, formatTierDisplayName } from "./packages";
import type { ServiceTierCode } from "../types";

export interface AiCsSuggestedLink {
  label: string;
  href: string;
}

export interface AiCsHistoryMessage {
  from: "user" | "bot" | "cs";
  text: string;
}

export interface AiCsReplyResult {
  reply: string;
  suggestedLinks: AiCsSuggestedLink[];
  followUpQuestions: string[];
  mode: "gemini" | "openai" | "groq" | "openrouter" | "knowledge-engine";
  providerLabel: string;
}

interface KnowledgeTopic {
  id: string;
  keywords: string[];
  weight: number;
  buildReply: (q: string, userName?: string, tierLabel?: string) => Omit<AiCsReplyResult, "mode" | "providerLabel">;
}

const OJK_OPERATORS_SUMMARY =
  "Bizhare, Santara, SHAFIQ, ICX (ex LandX), Crowddana, Danasaham, FundEx, Ekuid, Udana, LBS Urun Dana, FuLusme, Visiku, Angel Investor Indonesia (Aindo), Vestora, URUN-RI, Danamart, SFUND, dan Prodana";

const SYARIAH_OPERATORS = ["SHAFIQ", "LBS Urun Dana", "Vestora", "URUN-RI"];

const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: "greeting",
    keywords: ["halo", "hai", "hi", "selamat pagi", "selamat siang", "selamat sore", "selamat malam", "permisi", "assalamualaikum", "p"],
    weight: 1,
    buildReply: (_q, userName, tierLabel) => ({
      reply: `Halo${userName ? ` ${userName}` : ""}! Saya AI Customer Service SCOUT.${tierLabel ? ` Akun Anda saat ini berada di paket ${tierLabel}.` : ""} Saya siap membantu seputar persiapan dokumen SCF, skor kesiapan AI, pencocokan 18 penyelenggara SCF OJK, sertifikat terverifikasi, maupun pilihan paket layanan.`,
      suggestedLinks: [
        { label: "Bandingkan 4 Paket", href: "/paket" },
        { label: "Daftar Penyelenggara OJK", href: "/penyelenggara" },
      ],
      followUpQuestions: [
        "Bedanya 4 paket SCOUT apa saja?",
        "Apa itu Sertifikat Terverifikasi SCOUT?",
        "Bagaimana cara cek kesiapan SCF?",
      ],
    }),
  },
  {
    id: "certificate",
    keywords: ["sertifikat", "report", "laporan terverifikasi", "terverifikasi", "usp", "pdf kesiapan", "bukti kesiapan"],
    weight: 5,
    buildReply: (_q, _userName, tierLabel) => ({
      reply:
        "Sertifikat & Laporan Kesiapan Terverifikasi SCOUT adalah fitur eksklusif bagi pengguna paket CONSULTING dan FULL-SERVICE. Dokumen ini terbit setelah profil usaha & Asesmen AI selesai, berisi nomor sertifikat & kode verifikasi SCOUT, SCF Readiness Score (0–100), ringkasan kelengkapan berkas, serta rekomendasi top penyelenggara SCF OJK beserta tingkat kompatibilitasnya — dapat dilihat maupun diunduh dalam PDF (bersifat indikatif pra-kurasi, bukan jaminan lolos kurasi final).",
      suggestedLinks: [
        { label: "Buka Laporan Terverifikasi", href: "/laporan-terverifikasi" },
        { label: tierLabel === "CONSULTING" || tierLabel === "FULL-SERVICE" ? "Lihat Hasil AI" : "Upgrade ke CONSULTING+", href: tierLabel === "CONSULTING" || tierLabel === "FULL-SERVICE" ? "/readiness-score" : "/paket" },
      ],
      followUpQuestions: [
        "Bagaimana cara mendapatkan paket CONSULTING?",
        "Apa perbedaan CONSULTING dan FULL-SERVICE?",
        "Apakah sertifikat menjamin lolos OJK?",
      ],
    }),
  },
  {
    id: "pricing_packages",
    keywords: [
      "paket",
      "harga",
      "biaya",
      "bayar",
      "pembayaran",
      "upgrade",
      "free",
      "premium",
      "consulting",
      "full-service",
      "full service",
      "langganan",
      "success fee",
    ],
    weight: 4,
    buildReply: () => {
      const summary = SCOUT_PACKAGES.map((p) => {
        const priceText = p.priceUnit ? `${p.priceMain} ${p.priceUnit}` : p.priceMain;
        return `${p.nama} (${priceText} — ${p.cocokUntuk})`;
      }).join("; ");
      return {
        reply: `SCOUT menyediakan 4 tingkat layanan: ${summary}. Sertifikat & Laporan Terverifikasi serta Pendampingan Onboarding terbuka khusus mulai paket CONSULTING & FULL-SERVICE. Catatan: pembayaran nyata belum tersedia, proses upgrade di platform ini bersifat simulasi tanpa transaksi uang asli.`,
        suggestedLinks: [
          { label: "Lihat Halaman Paket", href: "/paket" },
          { label: "Laporan Terverifikasi", href: "/laporan-terverifikasi" },
        ],
        followUpQuestions: [
          "Apa keunggulan paket PREMIUM dibanding FREE?",
          "Apa saja isi Sertifikat Terverifikasi SCOUT?",
          "Bagaimana alur pendampingan di CONSULTING?",
        ],
      };
    },
  },
  {
    id: "syariah_instruments",
    keywords: ["syariah", "sukuk", "halal", "dsn", "obligasi", "saham", "efek", "mudharabah", "musyarakah", "ijarah"],
    weight: 4,
    buildReply: () => ({
      reply: `Berdasarkan POJK No. 57/POJK.04/2020, UKM dapat menerbitkan efek Saham (ekuitas), Sukuk (syariah), atau Obligasi melalui SCF dengan plafon hingga Rp10 miliar/12 bulan. Di ekosistem 18 penyelenggara OJK pada SCOUT, platform berizin syariah antara lain ${SYARIAH_OPERATORS.join(", ")}. Secara statistik nasional OJK & ALUDI, porsi efek didominasi Saham (≥50%) dan Sukuk (40%–45%), sementara Obligasi <5%.`,
      suggestedLinks: [
        { label: "Cek Kecocokan SCF", href: "/matchmaking" },
        { label: "Daftar 18 Penyelenggara", href: "/penyelenggara" },
      ],
      followUpQuestions: [
        "Siapa saja 18 penyelenggara SCF OJK?",
        "Apakah CV bisa mengajukan pendanaan SCF?",
        "Berapa rata-rata dana yang bisa dihimpun?",
      ],
    }),
  },
  {
    id: "platforms_matchmaking",
    keywords: [
      "penyelenggara",
      "platform",
      "matchmaking",
      "kecocokan",
      "ojk",
      "aludi",
      "bizhare",
      "santara",
      "shafiq",
      "icx",
      "landx",
      "lbs",
      "crowddana",
      "danasaham",
      "fundex",
      "ekuid",
      "udana",
      "fulusme",
      "visiku",
      "aindo",
      "vestora",
      "urun-ri",
      "danamart",
      "sfund",
      "prodana",
    ],
    weight: 4,
    buildReply: () => ({
      reply: `SCOUT memetakan 18 penyelenggara SCF resmi berizin OJK di Indonesia: ${OJK_OPERATORS_SUMMARY}. Fitur Matchmaking (tersedia di paket PREMIUM ke atas) mencocokkan profil usaha Anda berdasarkan 4 kriteria — sektor industri, badan hukum, kebutuhan dana, dan jenis efek — disertai estimasi biaya penerbit. Hasil kecocokan bersifat indikatif; keputusan kurasi akhir berada di masing-masing platform SCF.`,
      suggestedLinks: [
        { label: "Lihat 18 Penyelenggara", href: "/penyelenggara" },
        { label: "Buka Matchmaking", href: "/matchmaking" },
      ],
      followUpQuestions: [
        "Mana platform SCF syariah di Indonesia?",
        "Bagaimana cara membuka detail persyaratan tiap platform?",
        "Apakah hasil matchmaking masuk ke sertifikat?",
      ],
    }),
  },
  {
    id: "assessment_score",
    keywords: ["skor", "score", "readiness", "asesmen", "assessment", "nilai", "ai", "kurasi", "layak", "kelayakan"],
    weight: 4,
    buildReply: () => ({
      reply:
        "AI Document Assessment di SCOUT mengevaluasi kelengkapan dan format dokumen usaha Anda terhadap standar pra-kurasi OJK, menghasilkan SCF Readiness Score (0–100) dengan kategori Siap Mendaftar (≥75), Butuh Perbaikan (50–74), atau Belum Siap (<50). Paket FREE melihat skor & status kategori, sedangkan PREMIUM+ membuka temuan rinci & rekomendasi korektif AI, dan CONSULTING+ memperoleh Sertifikat Terverifikasi.",
      suggestedLinks: [
        { label: "Jalankan Penilaian AI", href: "/assessment" },
        { label: "Lihat Hasil Skor", href: "/readiness-score" },
      ],
      followUpQuestions: [
        "Dokumen apa saja yang dinilai AI?",
        "Bagaimana cara menaikkan Readiness Score?",
        "Apakah hasil AI bisa jadi sertifikat laporan?",
      ],
    }),
  },
  {
    id: "documents_templates",
    keywords: [
      "dokumen",
      "checklist",
      "upload",
      "unggah",
      "berkas",
      "template",
      "templat",
      "contoh",
      "pdf",
      "akta",
      "nib",
      "oss",
      "laporan keuangan",
      "neraca",
      "arus kas",
      "prospektus",
      "sak emkm",
      "skdu",
    ],
    weight: 4,
    buildReply: () => ({
      reply:
        "Berkas utama pra-kurasi SCF di SCOUT mencakup Akta Pendirian & SK Kemenkumham, NIB OSS RBA, Laporan Keuangan (Neraca, Laba Rugi, Arus Kas SAK EMKM), Rencana Penggunaan Dana/Prospektus, Mutasi Rekening 3 Bulan Terakhir, dan Dokumen Pendukung. Anda dapat memantau status serta melihat contoh/templat PDF resmi (paket PREMIUM+) di menu Checklist Dokumen dan mengunggah berkas melalui Dasbor.",
      suggestedLinks: [
        { label: "Buka Checklist & Templat", href: "/checklist" },
        { label: "Unggah via Dasbor", href: "/dashboard" },
      ],
      followUpQuestions: [
        "Bagaimana cara membuka contoh format PDF dokumen?",
        "Apa syarat badan hukum untuk daftar SCF?",
        "Bagaimana AI menilai dokumen saya?",
      ],
    }),
  },
  {
    id: "onboarding_consulting",
    keywords: ["pendampingan", "konsultan", "onboarding", "bantu", "damping", "review manual", "koordinasi"],
    weight: 4,
    buildReply: () => ({
      reply:
        "Layanan Pendampingan Onboarding tersedia untuk pengguna paket CONSULTING dan FULL-SERVICE. Anda dapat memilih penyelenggara SCF tujuan, menentukan kebutuhan pendampingan (persiapan dokumen, pengisian formulir pendaftaran, strategi pengajuan, atau lainnya), berdiskusi langsung lewat fitur Chat Konsultan, dan mendapatkan Sertifikat Kesiapan Terverifikasi SCOUT.",
      suggestedLinks: [
        { label: "Buka Pendampingan", href: "/pendampingan" },
        { label: "Lihat Paket Layanan", href: "/paket" },
      ],
      followUpQuestions: [
        "Apa beda CONSULTING dan FULL-SERVICE?",
        "Apa itu Sertifikat Terverifikasi SCOUT?",
      ],
    }),
  },
  {
    id: "account_profile_auth",
    keywords: ["daftar", "register", "login", "masuk", "otp", "email", "password", "akun", "profil", "ktp", "nik", "cv", "pt", "badan hukum"],
    weight: 3,
    buildReply: () => ({
      reply:
        "Untuk memulai di SCOUT: 1) Daftar akun lalu verifikasi OTP 6 digit; 2) Lengkapi Profil Bisnis (badan hukum PT/CV, sektor usaha, target pendanaan, preferensi efek, serta verifikasi identitas usaha); 3) Kelola dokumen di Dasbor & Checklist, lalu jalankan Penilaian AI. Pada SCF resmi, mayoritas platform mewajibkan PT, dan beberapa platform (seperti SHAFIQ, LBS Urun Dana, Vestora, URUN-RI, dll.) juga menerima CV.",
      suggestedLinks: [
        { label: "Lengkapi Profil Usaha", href: "/profile" },
        { label: "Masuk / Daftar Akun", href: "/login" },
      ],
      followUpQuestions: [
        "Dokumen apa saja yang wajib disiapkan?",
        "Berapa biaya layanan SCOUT?",
      ],
    }),
  },
  {
    id: "regulations_legal",
    keywords: ["pojk", "57", "aturan", "regulasi", "privasi", "syarat", "ketentuan", "keamanan", "aman", "jaminan", "limit", "plafon"],
    weight: 3,
    buildReply: () => ({
      reply:
        "SCOUT mengacu pada regulasi POJK No. 57/POJK.04/2020 tentang Layanan Urun Dana (batas penghimpunan dana maksimal Rp10 miliar per penerbit dalam 12 bulan). SCOUT berperan sebagai pendamping persiapan pra-kurasi (bukan penyelenggara SCF atau penasihat investasi), sehingga hasil skor, matchmaking, maupun sertifikat verifikasi SCOUT bersifat indikatif. Detail batas layanan tersedia di halaman Syarat & Ketentuan.",
      suggestedLinks: [
        { label: "Syarat & Ketentuan", href: "/terms" },
        { label: "Persetujuan Privasi", href: "/privacy-consent" },
      ],
      followUpQuestions: [
        "Apa saja 18 penyelenggara SCF berizin OJK?",
        "Bagaimana keamanan data dokumen usaha saya?",
      ],
    }),
  },
];

export function generateLocalAiCsReply(
  question: string,
  history: AiCsHistoryMessage[] = [],
  context?: { userName?: string; userTier?: ServiceTierCode }
): AiCsReplyResult {
  const normalized = question.toLowerCase().trim();
  const lastUserHistory = history
    .filter((m) => m.from === "user")
    .slice(-2, -1)
    .map((m) => m.text.toLowerCase())
    .join(" ");
  const queryContext = normalized.length <= 28 && lastUserHistory ? `${lastUserHistory} ${normalized}` : normalized;
  const tierLabel = context?.userTier ? formatTierDisplayName(context.userTier) : undefined;

  let bestTopic: KnowledgeTopic | null = null;
  let bestScore = 0;

  for (const topic of KNOWLEDGE_TOPICS) {
    let matches = 0;
    for (const kw of topic.keywords) {
      if (queryContext.includes(kw)) matches += 1;
    }
    const score = matches * topic.weight;
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  if (bestTopic && bestScore > 0) {
    return {
      ...bestTopic.buildReply(question, context?.userName, tierLabel),
      mode: "knowledge-engine",
      providerLabel: "SCOUT Knowledge Engine",
    };
  }

  return {
    reply:
      "Terima kasih telah menghubungi AI Customer Service SCOUT. Saya dapat membantu menjelaskan 4 paket layanan (FREE, PREMIUM, CONSULTING, FULL-SERVICE), Sertifikat Kesiapan Terverifikasi, persiapan checklist dokumen SCF, cara kerja AI Readiness Score, pencocokan 18 penyelenggara SCF berizin OJK, maupun kendala akun. Topik mana yang ingin Anda tanyakan lebih lanjut?",
    suggestedLinks: [
      { label: "Buka Dasbor", href: "/dashboard" },
      { label: "Lihat 4 Paket Layanan", href: "/paket" },
      { label: "Halaman Bantuan CS", href: "/bantuan" },
    ],
    followUpQuestions: [
      "Bedanya 4 paket SCOUT apa saja?",
      "Apa itu Sertifikat Terverifikasi SCOUT?",
      "Dokumen apa yang perlu disiapkan untuk SCF?",
    ],
    mode: "knowledge-engine",
    providerLabel: "SCOUT Knowledge Engine",
  };
}

function buildGeminiSystemPrompt(userName?: string, tierLabel?: string): string {
  return [
    "Anda adalah AI Customer Service resmi platform SCOUT (Pendamping Pra-Kurasi Securities Crowdfunding untuk UKM di Indonesia).",
    "Jawab selalu dalam Bahasa Indonesia yang formal, ramah, ringkas (maksimal 4-5 kalimat), akurat, dan mudah dipahami pelaku UKM.",
    "FAKTA WAJIB SCOUT (dilarang mengarang di luar fakta ini):",
    "1. Fitur Inti: Document Tracking (/checklist), AI Document Assessment dengan SCF Readiness Score 0-100 (/assessment & /readiness-score), Platform Matchmaking 18 penyelenggara OJK (/matchmaking), Pendampingan Onboarding (/pendampingan), dan Sertifikat & Laporan Terverifikasi (/laporan-terverifikasi).",
    "2. 4 Paket Layanan:",
    "   - FREE: Rp0 (checklist & skor dasar, info umum 18 penyelenggara).",
    "   - PREMIUM: Rp3 juta/tahun (± Rp250 ribu/bulan) — AI assessment rinci, rekomendasi perbaikan, matchmaking penuh, templat & contoh PDF dokumen.",
    "   - CONSULTING: 0,5% dari target dana (min Rp7,5 juta, maks Rp15 juta, tanpa success fee) — review & perbaikan konsultan, assisted onboarding, serta Sertifikat & Laporan Terverifikasi SCOUT.",
    "   - FULL-SERVICE: 1,5% biaya awal (min Rp25 juta, maks Rp45 juta + success fee 1%) — pendampingan menyeluruh & koordinasi langsung penyelenggara SCF, termasuk Sertifikat & Laporan Terverifikasi SCOUT.",
    "   - Pembayaran nyata belum tersedia; upgrade di halaman Paket Layanan bersifat simulasi.",
    `3. 18 Penyelenggara SCF Berizin OJK: ${OJK_OPERATORS_SUMMARY} (syariah: ${SYARIAH_OPERATORS.join(", ")}).`,
    "4. Regulasi: POJK No. 57/POJK.04/2020 (maksimal penghimpunan dana Rp10 miliar per penerbit dalam 12 bulan). SCOUT bukan penyelenggara SCF dan bukan pemberi jaminan lolos kurasi.",
    userName || tierLabel
      ? `Konteks pengguna saat ini: ${userName || "Pengguna"} (Paket aktif: ${tierLabel || "FREE"}).`
      : "Pengguna sedang mengakses chatbot dari halaman publik/umum.",
  ].join("\n");
}

async function callOpenAiCompatibleProvider(params: {
  url: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  history: AiCsHistoryMessage[];
  question: string;
  extraHeaders?: Record<string, string>;
}): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const messages = [
      { role: "system", content: params.systemPrompt },
      ...params.history.slice(-8).map((m) => ({
        role: m.from === "user" ? "user" : "assistant",
        content: m.text,
      })),
      { role: "user", content: params.question },
    ];

    const response = await fetch(params.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${params.apiKey}`,
        ...(params.extraHeaders || {}),
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: params.model,
        messages,
        temperature: 0.4,
        max_tokens: 500,
      }),
    });

    if (!response.ok) return null;
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return payload.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callGeminiProvider(params: {
  apiKey: string;
  model: string;
  systemPrompt: string;
  history: AiCsHistoryMessage[];
  question: string;
}): Promise<string | null> {
  const contents = [
    ...params.history.slice(-8).map((m) => ({
      role: m.from === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    })),
    { role: "user", parts: [{ text: params.question }] },
  ];

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: params.systemPrompt }],
    },
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 500,
    },
  });

  const endpoints = [
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(params.model)}:generateContent`,
  ];
  if (params.apiKey.startsWith("AQ.")) {
    endpoints.push(
      `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(params.model)}:generateContent?key=${encodeURIComponent(params.apiKey)}`
    );
  }

  for (const url of endpoints) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": params.apiKey,
        },
        signal: controller.signal,
        body: requestBody,
      });

      if (!response.ok) continue;
      const payload = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    } catch {
      // Coba endpoint berikutnya bila tersedia
    } finally {
      clearTimeout(timeout);
    }
  }

  return null;
}

/**
 * Menghasilkan respons AI Customer Service SCOUT menggunakan model AI aktif
 * (Gemini / Groq / OpenAI / OpenRouter via environment variable), dengan fallback
 * otomatis ke SCOUT Knowledge Engine bila API key belum dikonfigurasi.
 */
export async function generateAiCsReply(
  question: string,
  history: AiCsHistoryMessage[] = [],
  context?: { userName?: string; userTier?: ServiceTierCode }
): Promise<AiCsReplyResult> {
  const localFallback = generateLocalAiCsReply(question, history, context);
  const tierLabel = context?.userTier ? formatTierDisplayName(context.userTier) : undefined;
  const systemPrompt = buildGeminiSystemPrompt(context?.userName, tierLabel);
  const modelOverride = process.env.SCOUT_AI_MODEL?.trim();

  const geminiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GOOGLE_API_KEY
  )?.trim();
  if (geminiKey) {
    const aiText = await callGeminiProvider({
      apiKey: geminiKey,
      model: modelOverride || "gemini-2.5-flash",
      systemPrompt,
      history,
      question,
    });
    if (aiText) {
      return {
        reply: aiText,
        suggestedLinks: localFallback.suggestedLinks,
        followUpQuestions: localFallback.followUpQuestions,
        mode: "gemini",
        providerLabel: "Gemini AI",
      };
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const aiText = await callOpenAiCompatibleProvider({
      url: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: groqKey,
      model: modelOverride || "llama-3.3-70b-versatile",
      systemPrompt,
      history,
      question,
    });
    if (aiText) {
      return {
        reply: aiText,
        suggestedLinks: localFallback.suggestedLinks,
        followUpQuestions: localFallback.followUpQuestions,
        mode: "groq",
        providerLabel: "Groq AI",
      };
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  if (openAiKey) {
    const aiText = await callOpenAiCompatibleProvider({
      url: "https://api.openai.com/v1/chat/completions",
      apiKey: openAiKey,
      model: modelOverride || "gpt-4o-mini",
      systemPrompt,
      history,
      question,
    });
    if (aiText) {
      return {
        reply: aiText,
        suggestedLinks: localFallback.suggestedLinks,
        followUpQuestions: localFallback.followUpQuestions,
        mode: "openai",
        providerLabel: "OpenAI",
      };
    }
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    const aiText = await callOpenAiCompatibleProvider({
      url: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: openRouterKey,
      model: modelOverride || "google/gemini-2.5-flash",
      systemPrompt,
      history,
      question,
    });
    if (aiText) {
      return {
        reply: aiText,
        suggestedLinks: localFallback.suggestedLinks,
        followUpQuestions: localFallback.followUpQuestions,
        mode: "openrouter",
        providerLabel: "OpenRouter AI",
      };
    }
  }

  return localFallback;
}
