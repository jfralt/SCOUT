# Database: Permintaan Assisted Onboarding (US-11)

Sumber: user-stories-us-11.md dan user-flow-us-11.md.
Pertanyaan kunci: dari story ini, data apa yang perlu diingat aplikasi?
Jawabannya: permintaan pendampingan yang dikirim UKM, yaitu penyelenggara tujuan, kebutuhan pendampingan, catatan, dan statusnya.

## Tabel assistance_requests
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik permintaan |
| user_id | uuid | Pemilik permintaan (users.id) |
| platform_id | uuid | Penyelenggara tujuan yang akan didampingi (platforms.id) |
| kebutuhan | string | Kebutuhan pendampingan, pilihan [__] |
| catatan | string | Catatan tambahan dari pengguna, boleh kosong [__] |
| status | string | diterima, diproses, atau selesai |
| dibuat_pada | Date | Waktu permintaan dikirim |
| diperbarui_pada | Date | Waktu status terakhir berubah |

## Tabel yang dibaca story ini
| Tabel | Kolom | Dipakai untuk |
|---|---|---|
| users | tingkat_layanan | Menentukan form terbuka atau terkunci (database-us-08.md) |
| fitur_tingkat | kode_fitur, tingkat_penuh, versi_dasar_free | Aturan bahwa F-11 terbuka mulai CONSULTING (database-us-08.md) |
| business_profiles | platform_tujuan_id | Mengisi awal pilihan penyelenggara tujuan (database-us-02.md) |
| platforms | id, nama | Daftar pilihan penyelenggara (database-us-05.md) |

## Hubungan antar tabel
- assistance_requests.user_id menunjuk ke users.id.
- assistance_requests.platform_id menunjuk ke platforms.id.
- Satu user bisa punya banyak assistance_requests.

## Aturan data
- Form hanya terbuka untuk users.tingkat_layanan bernilai consulting atau full_service, dan F-11 terdaftar di fitur_tingkat dengan tingkat_penuh consulting serta versi_dasar_free false (AC1 dan AC4).
- Server memeriksa tingkat layanan saat permintaan dikirim, sehingga akun FREE atau PREMIUM yang mengirim langsung ditolak (AC4).
- Kolom wajib adalah platform_id dan kebutuhan, dan permintaan hanya disimpan bila keduanya terisi (AC2).
- Pilihan penyelenggara tujuan terisi awal dengan business_profiles.platform_tujuan_id bila sudah ada, dan bisa diubah pengguna.
- Mengirim permintaan membuat baris baru dengan status diterima, dibuat_pada, dan diperbarui_pada terisi (AC3).
- Status diproses dan selesai diubah oleh admin atau konsultan yang berwenang dan ditampilkan di US-39.
- Permintaan hanya bisa dilihat oleh pemilik dan admin atau konsultan yang berwenang (BR-05 dan BR-08).
- Setiap query assistance_requests oleh pengguna difilter dengan user_id pengguna yang login.

## Catatan

- Struktur boleh berubah di tiap sprint. Catat perubahan di commit.
- Pilihan kebutuhan pendampingan (misalnya persiapan dokumen atau pengajuan ke penyelenggara) belum ditentukan, jadi ditulis [__].
- Apakah catatan wajib diisi belum jelas di kriteria, dan di sini diperlakukan boleh kosong [__].
- Belum diputuskan apakah pengguna boleh mengirim permintaan baru untuk penyelenggara yang sama selagi permintaan sebelumnya belum selesai [__].
- Kolom untuk catatan dari konsultan ditambahkan saat database US-39 dibuat.
- Pekerjaan konsultan dilakukan di luar aplikasi, dan aplikasi hanya mencatat permintaan, status, serta catatannya.

## Terhubung ke

US-11 Form Permintaan Assisted Onboarding (F-11). Berkaitan dengan US-08 (tingkat layanan), US-38 (halaman paket), US-02 dan US-35 (penyelenggara tujuan), US-39 (status permintaan), US-45 dan US-46 (layanan konsultan), serta US-10 (notifikasi). Referensi: BR-05 dan BR-08.

## Contoh prompt ke AI

"Baca docs/database-us-11.md, lalu buat tabelnya di Supabase."
