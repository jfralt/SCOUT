# User Flow: Persetujuan Data Pribadi dan Kebijakan Privasi (US-17)

Tujuan: pemilik UKM calon penerbit membaca kebijakan privasi dan menyatakan persetujuan pemrosesan datanya, agar yakin data dan dokumennya diperlakukan dengan jelas.
Titik awal: pengguna login dan akan mengunggah dokumen atau diminta persetujuan.
Titik akhir: persetujuan tersimpan beserta waktunya dan pengguna bisa melanjutkan mengunggah dokumen.

```mermaid
flowchart TD
  A([Mulai]) --> B[Login]
  B --> C{Sudah pernah menyetujui?}
  C -- Ya --> N[Lanjut mengunggah dokumen]
  C -- Tidak --> E[Tampilkan pernyataan persetujuan dengan kotak centang, tombol Setuju nonaktif]
  E --> F{Ingin membaca kebijakan privasi?}
  F -- Ya --> G0[Buka halaman kebijakan privasi]
  G0 --> G1{Berhasil dimuat?}
  G1 -- Tidak --> G2[Tampil halaman error dan tombol Coba Lagi]
  G2 --> G0
  G1 -- Ya --> G[Tampilkan data yang dikumpulkan, tujuan, dan pihak yang bisa mengakses]
  G --> H0[Pengguna mengatur kotak centang]
  F -- Tidak --> H0
  H0 --> H{Kotak sudah dicentang?}
  H -- Tidak --> I[Tombol Setuju tetap nonaktif]
  I --> H0
  H -- Ya --> J[Tombol Setuju aktif, pengguna menekan Setuju]
  J --> L[Simpan persetujuan beserta waktunya]
  L --> N
  N --> M([Selesai])
```
