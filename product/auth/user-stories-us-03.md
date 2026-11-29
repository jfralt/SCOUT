# User Stories

## US-03 Melihat Checklist Dokumen per Penyelenggara (F-03)
- Prioritas: Must | Ukuran: M | Sprint: minggu ini
- Sebagai pemilik UKM calon penerbit, saya ingin melihat daftar dokumen
  yang dibutuhkan penyelenggara SCF pilihan saya, agar saya tahu dokumen
  apa yang harus disiapkan.

### Acceptance Criteria
1. Given profil saya sudah terisi, When saya memilih penyelenggara tujuan,
   Then tampil daftar dokumen yang dibutuhkan penyelenggara tersebut.
2. Given checklist tampil, Then setiap dokumen punya status lengkap, perlu
   revisi, atau belum ada, dan status awalnya belum ada.
3. Given saya mengganti penyelenggara, When daftar dimuat ulang, Then
   daftar dokumen menyesuaikan dengan penyelenggara yang baru.
4. Given profil belum terisi, When saya membuka checklist, Then saya
   diarahkan untuk melengkapi profil dulu.

### Referensi: BR-09, data persyaratan penyelenggara (dummy untuk MVP)
