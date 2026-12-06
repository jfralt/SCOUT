# User Flow: Templat atau Contoh Dokumen (US-09)

Tujuan: pemilik UKM di tingkat PREMIUM atau lebih tinggi dapat melihat dan mengunduh contoh dokumen, agar bisa menyiapkan dokumen sesuai format yang diharapkan.
Titik awal: pengguna login dan membuka checklist dokumen.
Titik akhir: pengguna selesai melihat contoh atau mengunduh templat, atau tahu bahwa fitur ini terkunci dan perlu upgrade.

```mermaid
flowchart TD
  A([Mulai]) --> B[Pengguna login]
  B --> C[Buka checklist dokumen]
  C --> D[Pilih satu dokumen]
  D --> E{Dokumen punya templat?}
  E -- Tidak --> F[Tombol templat tidak ditampilkan]
  F --> Z([Selesai])
  E -- Ya --> G[Tampilkan tombol Lihat Contoh dan Unduh Templat]
  G --> H{Akun PREMIUM atau lebih tinggi?}
  H -- Tidak --> I[Tombol templat terkunci, tampil ajakan upgrade]
  I --> J{Pilih Lihat Paket?}
  J -- Ya --> K[Buka halaman paket]
  J -- Tidak --> Z
  K --> Z
  H -- Ya --> L{Pilih aksi}
  L -- Lihat Contoh --> M[Tampilkan contoh dokumen]
  M --> L
  L -- Unduh Templat --> N{Unduhan berhasil?}
  N -- Ya --> O[File templat terunduh]
  O --> Z
  N -- Tidak --> P[Tampil pesan error dan tombol Coba lagi]
  P --> L
  L -- Selesai --> Z
```

## Terhubung ke

US-09 Templat atau Contoh Dokumen (F-09). Referensi: tabel tingkat layanan.
Dokumen dan checklist berasal dari US-03, petunjuk menyiapkan dokumen ada di US-28, dan unggah dokumen ada di US-04. Pembatasan tingkat mengikuti US-08, dan ajakan upgrade mengarah ke halaman paket (US-38).
Halaman terkait: halaman error dan loading (US-23).

## Jalur dan acuan acceptance criteria

| Jalur | Langkah | Acceptance criteria |
| --- | --- | --- |
| J1 | Dokumen punya templat, membuka dokumen di checklist, tombol Lihat Contoh dan Unduh Templat tampil | AC1 |
| J2 | Akun PREMIUM atau lebih tinggi menekan Unduh Templat, file templat terunduh | AC2 |
| J3 | Akun FREE, tombol templat terkunci dengan ajakan upgrade | AC3 |
| J4 | Dokumen tidak punya templat, tombol templat tidak ditampilkan | AC4 |
| J5 | Akun PREMIUM atau lebih tinggi menekan Lihat Contoh, contoh dokumen tampil | AC1 |
| J6 | Unduhan gagal, tampil pesan error dan tombol Coba lagi | Tambahan (halaman error), aturan lengkap di US-23 |
| J7 | Akun FREE memilih Lihat Paket dari ajakan upgrade, halaman paket terbuka | Tambahan, aturan lengkap di US-38 |

## Dipakai role lain

- UI/UX: tiap kotak langkah menjadi satu layar atau komponen, yaitu tombol Lihat Contoh dan Unduh Templat di halaman dokumen, tampilan contoh dokumen yang nyaman dibaca di ponsel, tombol terkunci dengan ikon kunci dan ajakan upgrade untuk akun FREE, serta pesan error unduhan.
- Vibe Coder: keputusan "Dokumen punya templat?" membaca ada tidaknya templat untuk dokumen itu, dan "Akun PREMIUM atau lebih tinggi?" menjadi pengecekan di server termasuk saat file templat diunduh. Dokumen tanpa templat tidak menampilkan tombol sama sekali.
- QA: tiap jalur J1 sampai J7 menjadi minimal satu skenario di `test-cases.xlsx`. Jalur J3 diuji dengan akun FREE, termasuk mencoba membuka alamat file templat langsung.
