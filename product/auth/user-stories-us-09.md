# User Stories

## US-09 Templat atau Contoh Dokumen (F-09)
- Prioritas: Must | Ukuran: S | Sprint: berikutnya
- Sebagai pemilik UKM calon penerbit di tingkat PREMIUM atau lebih tinggi,
  saya ingin melihat dan mengunduh contoh dokumen, agar saya bisa
  menyiapkan dokumen sesuai format yang diharapkan.

### Acceptance Criteria
1. Given dokumen di checklist punya templat, When saya membuka dokumen
   tersebut, Then muncul tombol Lihat Contoh.
2. Given akun PREMIUM atau lebih tinggi, When saya menekan Unduh Templat,
   Then file templat terunduh.
3. Given akun FREE, When saya membuka tombol templat, Then tombol terkunci
   dengan ajakan upgrade.
4. Given dokumen tidak punya templat, Then tombol templat tidak
   ditampilkan.

### Referensi: tabel tingkat layanan
