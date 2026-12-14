# US-39/40/41 — Report Penilaian AI, Sertifikat Kesiapan, Timeline Progress

Permintaan client 13 Desember 2026.

## US-39 Report Penilaian AI (F-39, PREMIUM)
- Di halaman Readiness Score ada tombol "Generate Report Detail".
- Report (`/readiness-score/report`) berisi penjelasan skor (profil 25 poin + dokumen 75 poin),
  penjelasan per aspek, status seluruh dokumen, daftar kekurangan, dan langkah tindakan
  konkret berurutan. Data berasal dari profil/dokumen/skor pengguna sebenarnya.
- Report bisa diunduh sebagai file dan dicetak/simpan PDF dari browser.
- Akun FREE melihat penjelasan terkunci dan diarahkan ke paket; isi report tidak dikirim server.

## US-40 Pengajuan Sertifikat Kesiapan SCF (F-40, PREMIUM)
- Halaman `/sertifikat`. Syarat: paket PREMIUM+, profil bisnis lengkap, sudah Penilaian AI
  dengan kategori Siap Mendaftar (skor >= 75, ambang kategori yang sudah ada), dan seluruh
  dokumen wajib lengkap & valid.
- Belum memenuhi syarat: alasan kekurangan ditampilkan satu per satu dengan tombol ke halaman
  perbaikan, bukan tombol mati.
- Status pengajuan: diajukan -> diproses (verifikasi otomatis demo) -> terbit, persisten di
  cookie state `scout_progress`. Sertifikat terbit menampilkan nomor, nama bisnis, skor,
  tanggal pengajuan/penerbitan, bisa diunduh dan dicetak. Sertifikat bersifat indikatif,
  bukan persetujuan pendanaan penyelenggara/OJK.

## US-41 Timeline Progress UKM (F-41, FREE)
- Halaman `/timeline`, dimulai dari Checklist Dokumen (sesuai arahan client), lalu Penilaian AI,
  List Penyelenggara, Kecocokan, Pendampingan, dan Pengajuan Sertifikat.
- Setiap tahap berstatus selesai/berjalan/belum dan menampilkan tanggal kejadian sebenarnya
  (unggah berkas, penilaian, kunjungan penyelenggara/kecocokan, pendampingan/konsul,
  pengajuan/penerbitan sertifikat) dari event aktivitas cookie + timestamp dokumen lama.
- Data lama tanpa timestamp ditampilkan selesai tanpa tanggal palsu ("Tanggal tidak tercatat").
