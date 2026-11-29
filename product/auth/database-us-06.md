# Database: AI Document Assessment & Readiness Score (US-06 & US-32)

## Tabel assessments
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik penilaian |
| user_id | uuid | Pemilik (users.id) |
| platform_id | uuid | Penyelenggara tujuan saat penilaian dijalankan (platforms.id) |
| status | string | berjalan, selesai, atau gagal |
| skor | number:int | Readiness score (0-100) |
| kategori | string | siap, hampir_siap, atau belum_siap |
| status_tinjauan | string | belum_ditinjau, sudah_ditinjau, atau tidak_ditinjau |
| dibuat_pada | Date | Waktu Nilai Dokumen ditekan |
| selesai_pada | Date | Waktu penilaian selesai atau gagal |

## Tabel assessment_details
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik rincian |
| assessment_id | uuid | Penilaian induk (assessments.id) |
| document_id | uuid | Dokumen yang dinilai (documents.id) |
| nama_kategori | string | Nama kategori (Profil Usaha, Legalitas, Rencana Usaha, Laporan Keuangan) |
| skor_dokumen | number:int | Skor per dokumen |
| status_dokumen | string | sesuai, perlu_diperbaiki |
| temuan | string | Temuan atau kekurangan |
| saran | string | Saran perbaikan dokumen |
