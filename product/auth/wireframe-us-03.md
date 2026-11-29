# Wireframe US-03: Checklist Dokumen Penyelenggara

## User Story

> **Sebagai** pemilik UKM calon penerbit,
> **saya ingin** melihat daftar dokumen yang dibutuhkan penyelenggara SCF pilihan saya,
> **agar** saya tahu dokumen apa yang harus disiapkan.

**Aktor:** Pemilik UKM (calon penerbit)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** Flowchart "Checklist Dokumen"

---

## 1. Ringkasan Aturan dari Flowchart

Pemeriksaan dijalankan **berurutan**. Pengguna hanya sampai ke daftar dokumen bila semua syarat terpenuhi.

| Urutan | Pemeriksaan | Jika tidak terpenuhi |
|--------|-------------|----------------------|
| 1 | **Login sebagai penerbit?** | Ke halaman login, lalu kembali ke Checklist Dokumen |
| 2 | **Profil sudah diisi?** | Ajakan melengkapi profil bisnis → halaman Profil Bisnis → Selesai |
| 3 | **Berhasil dimuat?** | Pesan error + Coba lagi → halaman Checklist Dokumen dimuat ulang |
| 4 | **Penyelenggara dipilih?** | Belum: daftar penyelenggara cocok → pilih satu. Sudah: tampil terpilih + tombol **Ganti** |
| 5 | Tampil daftar dokumen | Nama, keterangan, status |
| 6 | **Pilih aksi** | Ganti penyelenggara / Pilih satu dokumen / Hanya melihat |
