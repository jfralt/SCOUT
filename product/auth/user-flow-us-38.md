# User Flow: Halaman Paket dan Simulasi Upgrade (US-38)

Tujuan: pemilik UKM calon penerbit membandingkan paket layanan dan mencoba upgrade, agar tahu paket yang sesuai kebutuhannya.
Titik awal: pengguna login dan membuka halaman paket, biasanya lewat tombol Lihat Paket atau ajakan upgrade.
Titik akhir: pengguna selesai membandingkan paket, atau tingkat akunnya berubah lewat upgrade simulasi dan fitur baru terbuka.

```mermaid
flowchart TD
  A([Mulai]) --> B[Pengguna login]
  B --> C[Buka halaman paket]
  C --> D{Halaman berhasil dimuat?}
  D -- Tidak --> E[Tampil pesan error dan tombol Coba lagi]
  E --> C
  D -- Ya --> F[Tampilkan tabel FREE, PREMIUM, CONSULTING, dan FULL-SERVICE beserta fitur tiap paket]
  F --> G[Tandai paket yang sedang dipakai dan tampilkan keterangan pembayaran nyata belum tersedia]
  G --> H{Pilih aksi?}
  H -- Hanya membandingkan --> Z([Selesai])
  H -- Tekan Pilih pada paket yang lebih tinggi --> I[Tampilkan ringkasan paket dan tombol Konfirmasi Upgrade simulasi]
  I --> J{Konfirmasi upgrade?}
  J -- Batal --> H
  J -- Ya --> K[Tingkat akun berubah tanpa pembayaran nyata]
  K --> L[Tampil pesan bahwa ini simulasi dan fitur sesuai tingkat baru terbuka]
  L --> Z
```

## Terhubung ke

US-38 Halaman Paket dan Simulasi Upgrade (F-38). Referensi: PRD bagian 5 (pembayaran nyata tidak dibuat), BR-08, dan tabel tingkat layanan.
Halaman ini adalah tujuan tombol Lihat Paket dan ajakan upgrade di fitur terkunci: US-06, US-07, US-08, US-09, US-11, US-32, dan US-35. Tingkat akun yang berubah dibaca oleh seluruh pengecekan tingkat layanan (US-08), dan menu ke halaman ini ada di US-15.
Halaman terkait: dashboard (US-16), halaman error dan loading (US-23).

## Jalur dan acuan acceptance criteria

| Jalur | Langkah | Acceptance criteria |
| --- | --- | --- |
| J1 | Membuka halaman paket, tabel FREE, PREMIUM, CONSULTING, dan FULL-SERVICE beserta fitur tiap paket tampil | AC1 |
| J2 | Paket yang sedang dipakai ditandai sesuai tingkat akun | AC2 |
| J3 | Menekan Pilih pada paket yang lebih tinggi, ringkasan paket dan tombol Konfirmasi Upgrade (simulasi) tampil | AC3 |
| J4 | Menekan Konfirmasi Upgrade, tingkat akun berubah tanpa pembayaran nyata dan tampil pesan simulasi | AC4 |
| J5 | Halaman paket menampilkan keterangan bahwa pembayaran nyata belum tersedia | AC5 |
| J6 | Hanya membandingkan paket lalu selesai | AC1 |
| J7 | Membatalkan konfirmasi upgrade, kembali ke pilihan aksi dan tingkat akun tidak berubah | Tambahan |
| J8 | Halaman paket gagal dimuat, tampil pesan error dan tombol Coba lagi | Tambahan (halaman error), aturan lengkap di US-23 |

## Dipakai role lain

- UI/UX: tiap kotak langkah menjadi satu layar atau komponen, yaitu tabel atau kartu empat paket yang nyaman dibaca di ponsel, penanda paket yang sedang dipakai, tombol Pilih pada paket yang lebih tinggi, ringkasan paket dengan fitur tambahan yang akan terbuka, tombol Konfirmasi Upgrade yang jelas bertanda simulasi, dan keterangan pembayaran nyata belum tersedia.
- Vibe Coder: tabel fitur per paket dibangun dari aturan fitur per tingkat, dan Konfirmasi Upgrade mengubah tingkat akun di server hanya ke tingkat yang lebih tinggi, tanpa memproses pembayaran. Tingkat baru langsung berlaku di semua pengecekan fitur.
- QA: tiap jalur J1 sampai J8 menjadi minimal satu skenario di `test-cases.xlsx`. Jalur J4 diuji dengan memeriksa fitur terkunci yang terbuka setelah upgrade, dan J7 diuji dengan memastikan tingkat tidak berubah.
