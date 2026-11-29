# Wireframe US-17: Kebijakan Privasi & Persetujuan Pemrosesan Data

## User Story

> **Sebagai** pemilik UKM calon penerbit,
> **saya ingin** membaca kebijakan privasi dan menyatakan persetujuan pemrosesan data saya,
> **agar** saya yakin data dan dokumen saya diperlakukan dengan jelas.

**Aktor:** Pemilik UKM (calon penerbit)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** User flow US-17 (`user-flow-us-17`)

---

## 1. Ringkasan Aturan dari Flowchart

| Urutan | Pemeriksaan | Hasil |
|--------|-------------|-------|
| 1 | **Sudah login sebagai calon penerbit?** | Tidak: arahkan ke login, lalu kembali ke halaman Kebijakan Privasi |
| 2 | **Halaman berhasil dimuat?** | Tidak: pesan error + **Coba lagi**, halaman dimuat ulang |
| 3 | **Sudah pernah menyatakan persetujuan?** | Belum: jalur persetujuan. Ya: jalur status Disetujui |

**Jalur "Belum" (menyatakan persetujuan)**
1. Tampil kebijakan: data yang dikumpulkan, tujuan, penyimpanan, hak pengguna
2. Pengguna membaca **sampai bagian akhir**
3. **Kotak persetujuan dan tombol Setuju aktif**
4. Pilih aksi:
   - **Centang dan tekan Setuju** → simpan persetujuan + **waktu dan versi kebijakan** → konfirmasi berhasil → Selesai
   - **Tekan Tidak setuju** → penjelasan bahwa **unggah data dan dokumen belum bisa dilakukan** → Selesai

**Jalur "Ya" (sudah menyetujui)**
1. Tampil kebijakan + status **Disetujui** + **tanggal persetujuan** + tombol **Cabut persetujuan**
2. Pilih aksi:
   - **Cabut persetujuan** → konfirmasi pencabutan → simpan status **Dicabut** → Selesai
   - **Hanya membaca** → Selesai
