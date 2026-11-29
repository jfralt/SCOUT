# Database: Persetujuan Data Pribadi dan Kebijakan Privasi (US-17)

Sumber: user-stories-us-17.md dan user-flow-us-17.md.
Pertanyaan kunci: dari story ini, data apa yang perlu diingat aplikasi?
Jawabannya: bukti bahwa pengguna sudah menyetujui pemrosesan data pribadi, beserta waktunya. Isi kebijakan privasi adalah teks tetap dan tidak disimpan di database.

## Tabel consents
| Kolom | Tipe | Keterangan |
|---|---|---|
| id | uuid | ID unik persetujuan |
| user_id | uuid | Pemilik (users.id) |
| jenis | string | Jenis persetujuan, misalnya pemrosesan_data_pribadi |
| disetujui | boolean | true setelah pengguna menekan Setuju |
| tanggal | Date | Waktu pengguna menekan Setuju |
| versi_kebijakan | string | Versi kebijakan privasi (misal: 1.0) |
| status | string | 'disetujui' atau 'dicabut' |
