# User Stories

## US-23 Halaman Error dan Loading (F-23)
- Prioritas: Must | Ukuran: S | Sprint: berikutnya
- Sebagai pengguna, saya ingin melihat pesan yang jelas saat terjadi masalah
  dan penanda saat halaman memuat, agar saya tidak mengira aplikasi macet.

### Acceptance Criteria
1. Given saya membuka alamat yang tidak ada, Then tampil halaman 404 dengan
   tombol Kembali ke Beranda.
2. Given terjadi kesalahan di server, Then tampil pesan ramah tanpa detail
   teknis dan ada tombol Coba Lagi.
3. Given halaman atau data sedang dimuat, Then tampil indikator loading.
4. Given unggah dokumen atau penilaian sedang berjalan, Then tombol aksi
   nonaktif dan indikator proses tampil sampai selesai.

### Referensi: Non-Fungsional (kemudahan)
