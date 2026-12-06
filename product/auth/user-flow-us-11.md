# User Flow: Permintaan Assisted Onboarding (US-11)

Tujuan: pemilik UKM di tingkat CONSULTING atau FULL-SERVICE dapat mengirim permintaan pendampingan onboarding, agar konsultan membantu proses pendaftaran ke penyelenggara.
Titik awal: pengguna login dan membuka halaman pendampingan.
Titik akhir: permintaan tersimpan dengan status Diterima, atau pengguna tahu bahwa fitur ini terkunci dan perlu upgrade.

```mermaid
flowchart TD
  A([Mulai]) --> B[Pengguna login]
  B --> C[Buka halaman pendampingan]
  C --> D{Akun CONSULTING atau FULL-SERVICE?}
  D -- Tidak --> E[Fitur terkunci, tampil penjelasan dan tombol Lihat Paket]
  E --> F{Pilih Lihat Paket?}
  F -- Ya --> G[Buka halaman paket]
  F -- Tidak --> Z([Selesai])
  G --> Z
  D -- Ya --> H[Tampilkan form: penyelenggara tujuan, kebutuhan pendampingan, catatan]
  H --> I[Pengguna mengisi form dan menekan Kirim]
  I --> J{Kolom wajib terisi?}
  J -- Tidak --> K[Tampil pesan error pada kolom, permintaan tidak terkirim]
  K --> I
  J -- Ya --> L{Permintaan berhasil disimpan?}
  L -- Tidak --> M[Tampil pesan error dan tombol Coba lagi]
  M --> I
  L -- Ya --> N[Permintaan tersimpan dengan status Diterima]
  N --> O[Tampil konfirmasi]
  O --> Z
```

## Terhubung ke

US-11 Form Permintaan Assisted Onboarding (F-11). Referensi: BR-08.
Pembatasan tingkat mengikuti US-08, dan ajakan upgrade mengarah ke halaman paket (US-38). Penyelenggara tujuan diambil dari profil (US-02 dan US-35). Status permintaan dilihat di US-39, perbaikan dokumen oleh konsultan ada di US-45, dan koordinasi pengajuan ada di US-46.
Halaman terkait: notifikasi status (US-10), halaman error dan loading (US-23).

## Jalur dan acuan acceptance criteria

| Jalur | Langkah | Acceptance criteria |
| --- | --- | --- |
| J1 | Akun CONSULTING atau FULL-SERVICE membuka halaman pendampingan, form berisi penyelenggara tujuan, kebutuhan pendampingan, dan catatan tampil | AC1 |
| J2 | Ada kolom wajib kosong, menekan Kirim, tampil pesan error dan permintaan tidak terkirim | AC2 |
| J3 | Semua kolom wajib terisi, menekan Kirim, permintaan tersimpan dengan status Diterima dan konfirmasi tampil | AC3 |
| J4 | Akun FREE atau PREMIUM, fitur terkunci dengan penjelasan dan tombol Lihat Paket | AC4 |
| J5 | Akun terkunci memilih Lihat Paket, halaman paket terbuka | Tambahan, aturan lengkap di US-38 |
| J6 | Penyimpanan permintaan gagal, tampil pesan error dan tombol Coba lagi | Tambahan (halaman error), aturan lengkap di US-23 |

## Dipakai role lain

- UI/UX: tiap kotak langkah menjadi satu layar atau komponen, yaitu form pendampingan (pilihan penyelenggara tujuan, kebutuhan pendampingan, catatan), pesan error di kolom wajib, konfirmasi terkirim, halaman terkunci dengan penjelasan paket yang membuka fitur ini, dan tombol Lihat Paket yang mudah dijangkau jempol.
- Vibe Coder: keputusan "Akun CONSULTING atau FULL-SERVICE?" menjadi pengecekan di server, bukan hanya menyembunyikan form, dan "Kolom wajib terisi?" menjadi validasi di server. Permintaan baru selalu berstatus Diterima.
- QA: tiap jalur J1 sampai J6 menjadi minimal satu skenario di `test-cases.xlsx`. Jalur J4 diuji dengan akun FREE dan PREMIUM, termasuk mencoba mengirim permintaan langsung ke server.
