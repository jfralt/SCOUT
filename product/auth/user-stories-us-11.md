# User Stories

## US-11 Form Permintaan Assisted Onboarding (F-11)
- Prioritas: Must | Ukuran: S | Sprint: berikutnya
- Sebagai pemilik UKM calon penerbit di tingkat CONSULTING atau
  FULL-SERVICE, saya ingin mengirim permintaan pendampingan onboarding,
  agar konsultan membantu saya mendaftar ke penyelenggara.

### Acceptance Criteria
1. Given akun tingkat CONSULTING atau FULL-SERVICE, When saya membuka
   halaman pendampingan, Then tampil form berisi penyelenggara tujuan,
   kebutuhan pendampingan, dan catatan.
2. Given ada kolom wajib yang kosong, When saya menekan Kirim, Then muncul
   pesan error dan permintaan tidak terkirim.
3. Given semua kolom wajib terisi, When saya menekan Kirim, Then permintaan
   tersimpan dengan status Diterima dan muncul konfirmasi.
4. Given akun tingkat FREE atau PREMIUM, When saya membuka halaman
   pendampingan, Then fitur terkunci dengan penjelasan dan tombol Lihat
   Paket.

### Referensi: BR-08
