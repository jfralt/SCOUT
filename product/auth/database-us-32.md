# Database: Readiness Score dan Rincian Perbaikan (US-32)

Halaman US-32 membaca data dari tabel `assessments` dan `assessment_details` yang dihasilkan oleh fitur US-06 (AI Document Assessment).
Tingkat akun (`users.tingkat_layanan`) menentukan apakah rincian temuan dan rekomendasi perbaikan dikirimkan penuh (PREMIUM) atau disamarkan dengan ajakan upgrade (FREE).
