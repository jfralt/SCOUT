# User Stories

## US-32 Readiness Score dan Rincian Perbaikan (F-32)
- Prioritas: Must | Ukuran: M | Sprint: berikutnya
- Sebagai pemilik UKM calon penerbit, saya ingin melihat readiness score
  beserta rincian dokumen yang perlu diperbaiki, agar saya tahu apa yang
  harus saya lengkapi lebih dulu.

### Acceptance Criteria
1. Given penilaian AI sudah selesai, When saya membuka halaman hasil, Then
   tampil readiness score dalam angka dan kategori (misalnya Siap, Hampir
   Siap, Belum Siap).
2. Given akun PREMIUM atau lebih tinggi, Then tampil rincian per dokumen
   berisi temuan dan saran perbaikan.
3. Given akun FREE, Then rincian per dokumen terkunci dengan ajakan upgrade
   dan skor tetap tampil.
4. Given hasil tampil, Then ada pernyataan bahwa skor bersifat indikatif
   dan bukan skor investasi.
5. Given belum ada penilaian, Then tampil pesan Belum ada penilaian dengan
   tombol menuju penilaian dokumen.

### Referensi: BR-01, BR-02, BR-03, tabel tingkat layanan
