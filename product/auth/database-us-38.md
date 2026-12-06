# Database: Halaman Paket dan Simulasi Upgrade (US-38)

Sumber: user-stories-us-38.md dan user-flow-us-38.md.
Pertanyaan kunci: dari story ini, data apa yang perlu diingat aplikasi?
Jawabannya: informasi tiap paket layanan, dan tingkat layanan akun yang berubah saat upgrade simulasi dikonfirmasi.

## Tabel paket_layanan
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik paket |
| kode | string | free, premium, consulting, atau full_service, sama dengan nilai users.tingkat_layanan |
| nama | string | Nama paket yang tampil, misalnya FREE atau FULL-SERVICE |
| urutan | number:int | Urutan tingkat: 1 untuk FREE sampai 4 untuk FULL-SERVICE |
| deskripsi | string | Penjelasan singkat paket untuk tabel dan ringkasan |

## Tabel yang dipakai story ini
| Tabel | Kolom | Dipakai untuk |
|---|---|---|
| users | tingkat_layanan, tingkat_diperbarui_pada | Dibaca untuk menandai paket yang sedang dipakai, dan diubah saat Konfirmasi Upgrade (database-us-08.md) |
| fitur_tingkat | kode_fitur, nama_fitur, tingkat_penuh, versi_dasar_free | Menyusun daftar fitur tiap paket (database-us-08.md) |

## Hubungan antar tabel
- paket_layanan.kode dicocokkan dengan users.tingkat_layanan, dan tidak ada kolom penunjuk antar keduanya.
- paket_layanan.urutan dibandingkan dengan urutan tingkat_penuh milik tiap fitur di fitur_tingkat.

## Aturan data
- Halaman paket menampilkan keempat baris paket_layanan, diurutkan menurut urutan (AC1).
- Fitur tiap paket dihitung dari fitur_tingkat: sebuah fitur terbuka penuh di paket bila urutan paket sama dengan atau lebih tinggi dari tingkat_penuh, dan ditandai versi dasar di paket FREE bila versi_dasar_free bernilai true (AC1).
- Paket yang sedang dipakai adalah paket dengan kode sama dengan users.tingkat_layanan (AC2).
- Tombol Pilih hanya tersedia pada paket dengan urutan lebih tinggi dari paket yang sedang dipakai (AC3).
- Konfirmasi Upgrade mengubah users.tingkat_layanan menjadi kode paket yang dipilih dan mengisi tingkat_diperbarui_pada dengan waktu saat itu, tanpa pembayaran nyata (AC4).
- Server menolak permintaan upgrade ke tingkat yang sama atau lebih rendah, dan hanya mengubah akun milik user yang login.
- Setelah tingkat berubah, fitur yang sesuai langsung terbuka karena pengecekan tingkat di setiap fitur membaca users.tingkat_layanan yang baru (AC4).
- Keterangan bahwa pembayaran nyata belum tersedia dan bahwa ini simulasi adalah teks tetap di halaman (AC5), sehingga tidak disimpan di tabel.
- Tidak ada tabel pembayaran karena pembayaran nyata tidak dibuat di MVP.

## Catatan

- Struktur boleh berubah di tiap sprint. Catat perubahan di commit.
- Isi nama dan deskripsi paket diisi kelompok sebagai data awal, dan apakah harga paket ditampilkan sebagai gambaran perlu diputuskan [__].
- Riwayat upgrade (siapa naik ke tingkat apa kapan) belum disimpan, dan bila dibutuhkan untuk demo atau pengujian, tabel pencatatnya ditambahkan [__].
- Turun paket (downgrade) tidak ada di kriteria, sehingga tidak ada aturan datanya.
- Layanan manusia pada CONSULTING dan FULL-SERVICE dikerjakan di luar aplikasi, jadi upgrade ke kedua paket itu di MVP hanya membuka fiturnya di aplikasi.

## Terhubung ke

US-38 Halaman Paket dan Simulasi Upgrade (F-38). Berkaitan dengan US-08 (tingkat layanan dan tabel fitur_tingkat), US-15 (menu dan penanda kunci), US-16 (dashboard), serta semua fitur terkunci yang mengarah ke halaman ini seperti US-06, US-09, US-11, dan US-35. Referensi: PRD bagian 5 (pembayaran nyata tidak dibuat) dan BR-08.

## Contoh prompt ke AI

"Baca docs/database-us-38.md, lalu buat tabelnya di Supabase."
