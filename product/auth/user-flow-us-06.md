# User Flow: AI Document Assessment & Readiness Score (US-06 & US-32)

Tujuan: pemilik UKM calon penerbit mendapat penilaian otomatis atas dokumennya, agar tahu seberapa siap dokumennya sebelum mendaftar ke penyelenggara.
Titik awal: pengguna login dan membuka halaman dokumen / assessment.
Titik akhir: skor kesiapan tampil sesuai tingkat layanan beserta pernyataan indikatif, atau pengguna diminta mengunggah dokumen dulu.

```mermaid
flowchart TD
  A([Mulai]) --> B[Login]
  B --> C[Buka halaman dokumen]
  C --> D{Sudah ada dokumen terunggah?}
  D -- Tidak --> E[Tampilkan error, minta unggah dokumen dulu]
  E --> F[Unggah dokumen]
  F --> C
  D -- Ya --> G[Tekan Nilai Dokumen]
  G --> H[AI menilai dokumen: Proses Analisis]
  H --> I{Penilaian berhasil?}
  I -- Tidak --> J[Tampilkan error dan tombol Coba Lagi]
  J --> G
  I -- Ya --> K{Akun PREMIUM atau lebih tinggi?}
  K -- Tidak --> L[Tampilkan skor dasar, rincian terkunci, ajakan upgrade]
  K -- Ya --> M[Tampilkan skor dan rincian per dokumen]
  L --> N[Tampilkan pernyataan indikatif dan dapat ditinjau manusia]
  M --> N
  N --> O([Selesai])
```
