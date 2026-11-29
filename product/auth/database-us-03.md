# Database: Melihat Checklist Dokumen per Penyelenggara (US-03)

Sumber: user-stories-us-03.md dan user-flow-us-03.md.
Pertanyaan kunci: dari story ini, data apa yang perlu diingat aplikasi?
Jawabannya: daftar dokumen yang diminta tiap penyelenggara. Penyelenggara tujuan UKM dan status tiap dokumen dibaca dari tabel lain.

## Tabel document_requirements
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik persyaratan dokumen |
| platform_id | uuid | Penyelenggara pemilik syarat (platforms.id) |
| nama_dokumen | string | Nama dokumen yang diminta |
| wajib | boolean | true bila dokumen wajib |
| urutan | number:int | Urutan tampil di checklist |
| aktif | boolean | false bila persyaratan sudah tidak diminta |
