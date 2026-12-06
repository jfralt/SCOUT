# User Flow: Halaman Error dan Loading (US-23)

Tujuan: pengguna melihat pesan yang jelas saat terjadi masalah dan penanda saat halaman memuat, agar tidak mengira aplikasi macet.
Titik awal: pengguna membuka sebuah alamat, membuka halaman, atau menjalankan aksi seperti unggah dokumen dan penilaian.
Titik akhir: halaman atau hasil tampil normal, pengguna kembali ke beranda dari halaman 404, atau pengguna tahu masalahnya dan bisa mencoba lagi.

```mermaid
flowchart TD
  A([Mulai]) --> B[Pengguna membuka alamat atau menjalankan aksi]
  B --> C{Alamat ada?}
  C -- Tidak --> D[Tampilkan halaman 404 dengan tombol Kembali ke Beranda]
  D --> E[Pengguna menekan Kembali ke Beranda]
  E --> F[Buka beranda]
  F --> Z([Selesai])
  C -- Ya --> G{Aksi unggah dokumen atau penilaian?}
  G -- Ya --> H[Tombol aksi nonaktif dan indikator proses tampil]
  G -- Tidak --> I[Tampilkan indikator loading]
  H --> J{Proses selesai tanpa kesalahan?}
  I --> J
  J -- Ya --> K[Indikator hilang, halaman atau hasil tampil, tombol aktif kembali]
  K --> Z
  J -- Tidak --> M[Tampilkan pesan ramah tanpa detail teknis dan tombol Coba Lagi]
  M --> N{Pilih Coba Lagi?}
  N -- Ya --> G
  N -- Tidak --> Z
```

## Terhubung ke

US-23 Halaman Error dan Loading (F-23). Referensi: Non-Fungsional (kemudahan).
Halaman 404 mengarah ke beranda (US-14). Indikator proses dan tombol nonaktif dipakai oleh unggah dokumen (US-04) dan penilaian (US-06 dan US-33). Langkah "Berhasil dimuat?" di user flow story lain merujuk ke aturan di sini.
Halaman terkait: menu (US-15), dashboard (US-16).

## Jalur dan acuan acceptance criteria

| Jalur | Langkah | Acceptance criteria |
| --- | --- | --- |
| J1 | Membuka alamat yang tidak ada, halaman 404 tampil dengan tombol Kembali ke Beranda | AC1 |
| J2 | Terjadi kesalahan di server, pesan ramah tanpa detail teknis dan tombol Coba Lagi tampil | AC2 |
| J3 | Halaman atau data sedang dimuat, indikator loading tampil | AC3 |
| J4 | Unggah dokumen atau penilaian berjalan, tombol aksi nonaktif dan indikator proses tampil sampai selesai | AC4 |
| J5 | Menekan Kembali ke Beranda dari halaman 404, beranda terbuka | Tambahan, aturan lengkap di US-14 |
| J6 | Menekan Coba Lagi setelah kesalahan, proses diulang | Tambahan |
| J7 | Proses selesai tanpa kesalahan, indikator hilang, halaman atau hasil tampil, dan tombol aktif kembali | AC3 dan AC4 (akhir proses) |

## Dipakai role lain

- UI/UX: tiap kotak langkah menjadi satu layar atau komponen, yaitu halaman 404 dengan tombol Kembali ke Beranda, pesan kesalahan yang ramah dengan tombol Coba Lagi, indikator loading, indikator proses, dan tampilan tombol nonaktif yang berbeda dari tombol aktif. Tombol dibuat mudah dijangkau jempol di layar ponsel.
- Vibe Coder: keputusan "Alamat ada?" menjadi penanganan rute tidak ditemukan, dan "Proses selesai tanpa kesalahan?" menjadi penanganan error server. Tombol unggah dan penilaian dinonaktifkan selama proses berjalan untuk mencegah pengiriman ganda, dan detail teknis kesalahan hanya dicatat di sistem, tidak ditampilkan ke pengguna.
- QA: tiap jalur J1 sampai J7 menjadi minimal satu skenario di `test-cases.xlsx`. Jalur J2 diuji dengan mensimulasikan kesalahan server, dan J4 diuji dengan mencoba menekan tombol berulang saat proses berjalan.
