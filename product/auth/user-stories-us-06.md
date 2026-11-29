# User Stories

## US-06 AI Document Assessment (F-05)
- Prioritas: Must | Ukuran: XL | Sprint: berikutnya
- Sebagai pemilik UKM calon penerbit, saya ingin dokumen saya dinilai
  otomatis oleh AI, agar saya tahu seberapa siap dokumen saya sebelum
  mendaftar ke penyelenggara.

### Acceptance Criteria
1. Given sudah ada dokumen terunggah, When saya menekan Nilai Dokumen, Then
   readiness score tampil dalam beberapa detik.
2. Given akun tingkat FREE, When penilaian selesai, Then hanya skor dasar
   yang tampil dan rincian per dokumen terkunci dengan ajakan upgrade.
3. Given akun tingkat PREMIUM atau lebih tinggi, When penilaian selesai,
   Then skor dan rincian per dokumen tampil.
4. Given belum ada dokumen terunggah, When saya menekan Nilai Dokumen, Then
   muncul pesan error agar saya mengunggah dokumen dulu.
5. Given hasil tampil, Then ada pernyataan bahwa hasil bersifat indikatif
   dan dapat ditinjau manusia.
6. Given penilaian gagal atau melewati batas waktu, Then muncul pesan error
   dan saya bisa mencoba lagi.

### Referensi: BR-01, BR-02, BR-03, tabel tingkat layanan
