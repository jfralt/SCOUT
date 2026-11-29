# User Stories

## US-17 Persetujuan Data Pribadi dan Kebijakan Privasi (F-17)
- Prioritas: Must | Ukuran: S | Sprint: minggu ini
- Sebagai pemilik UKM calon penerbit, saya ingin membaca kebijakan privasi
  dan menyatakan persetujuan pemrosesan data saya, agar saya yakin data dan
  dokumen saya diperlakukan dengan jelas.

### Acceptance Criteria
1. Given saya membuka kebijakan privasi, Then tampil penjelasan data yang
   dikumpulkan, tujuannya, dan siapa yang bisa mengaksesnya.
2. Given saya belum pernah menyetujui, When saya diminta persetujuan, Then
   tampil pernyataan persetujuan dengan kotak centang dan tombol Setuju.
3. Given kotak centang belum dicentang, Then tombol Setuju nonaktif.
4. Given saya menekan Setuju, Then persetujuan tersimpan beserta waktunya
   dan saya bisa melanjutkan mengunggah dokumen.
5. Given saya sudah pernah menyetujui, Then persetujuan tidak diminta lagi.

### Referensi: BR-04, Non-Fungsional (kepatuhan UU PDP)
