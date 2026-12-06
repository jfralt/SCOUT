# Database: Templat atau Contoh Dokumen (US-09)

Sumber: user-stories-us-09.md dan user-flow-us-09.md.
Pertanyaan kunci: dari story ini, data apa yang perlu diingat aplikasi?
Jawabannya: file templat atau contoh untuk tiap dokumen yang diminta penyelenggara. Tingkat layanan pengguna dibaca dari tabel lain.

## Tabel document_templates
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik templat |
| requirement_id | uuid | Persyaratan dokumen yang dicontohkan (document_requirements.id), unik |
| nama_file | string | Nama file templat |
| lokasi_file | string | Lokasi penyimpanan file templat |
| diperbarui_pada | Date | Waktu file templat terakhir diperbarui |

## Tabel yang dibaca story ini
| Tabel | Kolom | Dipakai untuk |
|---|---|---|
| document_requirements | id, nama_dokumen, aktif | Dokumen di checklist (database-us-03.md) |
| users | tingkat_layanan | Menentukan tombol terbuka atau terkunci (database-us-08.md) |
| fitur_tingkat | kode_fitur, tingkat_penuh, versi_dasar_free | Aturan bahwa F-09 terbuka mulai PREMIUM (database-us-08.md) |

## Hubungan antar tabel
- document_templates.requirement_id menunjuk ke document_requirements.id.
- Satu persyaratan dokumen punya paling banyak satu templat.

## Aturan data
- Dokumen punya templat bila ada baris document_templates dengan requirement_id yang sama, dan bila tidak ada, tombol templat tidak ditampilkan (AC1 dan AC4).
- Fitur ini terdaftar di fitur_tingkat sebagai F-09 dengan tingkat_penuh premium dan versi_dasar_free bernilai false.
- Akun PREMIUM atau lebih tinggi bisa melihat contoh dan mengunduh templat (AC2), sedangkan akun FREE hanya melihat tombol terkunci dengan ajakan upgrade (AC3).
- Server memeriksa tingkat layanan setiap kali pratinjau atau unduhan diminta, sehingga lokasi_file tidak bisa dibuka langsung oleh akun FREE.
- Templat adalah data umum yang sama untuk semua pengguna, jadi tidak difilter dengan user_id, tetapi aksesnya dibatasi tingkat layanan.
- Templat milik persyaratan yang tidak aktif (aktif bernilai false) tidak ditampilkan.
- Unduhan yang gagal tidak mengubah data apa pun dan hanya menampilkan pesan error (US-23).

## Catatan

- Struktur boleh berubah di tiap sprint. Catat perubahan di commit.
- Isi templat berupa file contoh yang diisi kelompok sebagai data awal, dan format file (misalnya PDF atau DOCX) belum ditentukan [__].
- Story ini memakai satu file untuk Lihat Contoh dan Unduh Templat. Bila contoh dan templat kosong ternyata dua file berbeda, tabel ini perlu dua kolom lokasi [__].
- Pengelolaan templat oleh admin belum ada di story mana pun, termasuk US-42, sehingga perlu diputuskan apakah dibutuhkan [__].

## Terhubung ke

US-09 Templat atau Contoh Dokumen (F-09). Berkaitan dengan US-03 (checklist dan document_requirements), US-08 (tingkat layanan), US-38 (halaman paket), US-28 (petunjuk dokumen), dan US-04 (unggah dokumen). Referensi: tabel tingkat layanan.

## Contoh prompt ke AI

"Baca docs/database-us-09.md, lalu buat tabelnya di Supabase."
