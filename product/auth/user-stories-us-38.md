# User Stories

## US-38 Halaman Paket dan Simulasi Upgrade (F-38)
- Prioritas: Must | Ukuran: S | Sprint: berikutnya
- Sebagai pemilik UKM calon penerbit, saya ingin membandingkan paket
  layanan dan mencoba upgrade, agar saya tahu paket yang sesuai kebutuhan
  saya.

### Acceptance Criteria
1. Given saya membuka halaman paket, Then tampil tabel FREE, PREMIUM,
   CONSULTING, dan FULL-SERVICE beserta fitur tiap paket.
2. Given tingkat akun saya, Then paket yang sedang dipakai ditandai.
3. Given saya menekan Pilih pada paket yang lebih tinggi, Then tampil
   ringkasan paket dan tombol Konfirmasi Upgrade (simulasi).
4. Given saya menekan Konfirmasi Upgrade, Then tingkat akun berubah tanpa
   pembayaran nyata dan muncul pesan bahwa ini simulasi.
5. Given halaman paket tampil, Then ada keterangan bahwa pembayaran nyata
   belum tersedia.

### Referensi: PRD bagian 5 (pembayaran nyata tidak dibuat), BR-08
