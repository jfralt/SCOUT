# Wireframe US-23: Pesan Masalah yang Jelas & Penanda Memuat

## User Story

> **Sebagai** pengguna,
> **saya ingin** melihat pesan yang jelas saat terjadi masalah dan penanda saat halaman memuat,
> **agar** saya tidak mengira aplikasi macet.

**Aktor:** Pengguna (semua jenis akun)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** Flowchart US-23 (`flowchart-us-23`)
**Sifat:** User story lintas halaman. Wireframe ini menjadi **acuan pola** untuk keadaan memuat, error, dan alamat tidak ditemukan di seluruh aplikasi.
**Berkaitan dengan:** layar memuat dan gagal di US-06, US-09, US-11, US-32, dan US-38, serta pengalihan ke login di US-13

> Yang berasal dari flowchart: pemeriksaan **alamat ada**, **halaman 404 dengan tombol Kembali ke Beranda**, **buka beranda**, pemeriksaan **aksi unggah dokumen atau penilaian** (tombol aksi nonaktif + indikator proses) atau **indikator loading** (halaman biasa), pemeriksaan **proses selesai tanpa kesalahan**, **indikator hilang + halaman atau hasil tampil + tombol aktif kembali**, **pesan ramah tanpa detail teknis + tombol Coba Lagi**, dan pemeriksaan **pilih Coba Lagi**.
> Yang merupakan **usulan** saya: tata letak, ikon, jenis indikator (spinner, bar, skeleton), teks pesan, contoh halaman, dua bentuk pesan error (satu halaman dan di dalam halaman), dan penanganan edge case.

---

## 1. Ringkasan Aturan dari Flowchart

| Urutan | Pemeriksaan | Hasil |
|--------|-------------|-------|
| 1 | **Alamat ada?** | Tidak: **halaman 404** dengan tombol **Kembali ke Beranda**. Ya: lanjut |
| 2 | **Aksi unggah dokumen atau penilaian?** | Ya: **tombol aksi nonaktif** dan **indikator proses** tampil. Tidak: **indikator loading** tampil |
| 3 | **Proses selesai tanpa kesalahan?** | Ya: indikator hilang, halaman atau hasil tampil, tombol aktif kembali. Tidak: **pesan ramah tanpa detail teknis** dan tombol **Coba Lagi** |
| 4 | **Pilih Coba Lagi?** | Ya: proses diulang (kembali ke pemeriksaan jenis aksi). Tidak: Selesai |

**Jalur alamat tidak ada**
1. Pengguna membuka alamat yang tidak ada
2. Tampil **halaman 404** dengan tombol **Kembali ke Beranda**
3. Pengguna menekan **Kembali ke Beranda** → **buka beranda** → Selesai

**Jalur aksi unggah dokumen atau penilaian**
1. Aksi dijalankan → **tombol aksi nonaktif** dan **indikator proses** tampil
2. **Proses selesai tanpa kesalahan?**
   - **Ya** → indikator hilang, hasil tampil, tombol aktif kembali → Selesai
   - **Tidak** → pesan ramah + **Coba Lagi** → **Pilih Coba Lagi?** Ya: ulangi. Tidak: Selesai

**Jalur memuat halaman biasa**
1. Halaman dibuka → **indikator loading** tampil
2. **Proses selesai tanpa kesalahan?** → sama seperti di atas (halaman tampil, atau pesan ramah + Coba Lagi)

---

## 2. Pemetaan Flowchart ke Layar

| # | Node Flowchart | Layar / State | Bagian |
|---|----------------|---------------|--------|
| 1 | Alamat ada? = Tidak → Halaman 404 + Kembali ke Beranda | **E1** Halaman 404 | 4 |
| 2 | Pengguna menekan Kembali ke Beranda → Buka beranda | Beranda | 4 |
| 3 | Aksi unggah atau penilaian? = Tidak → Indikator loading | **E2** Memuat halaman | 5 |
| 4 | Aksi unggah atau penilaian? = Ya (unggah) → Tombol nonaktif + indikator proses | **E3** Mengunggah dokumen | 6 |
| 5 | Aksi unggah atau penilaian? = Ya (penilaian) → Tombol nonaktif + indikator proses | **E4** Menilai dokumen | 6 |
| 6 | Proses selesai tanpa kesalahan? = Ya → Indikator hilang, hasil tampil, tombol aktif | **E5** Proses selesai | 7 |
| 7 | Proses selesai tanpa kesalahan? = Tidak → Pesan ramah + Coba Lagi | **E6a / E6b** Pesan error | 8 |
| 8 | Pilih Coba Lagi? = Ya | Proses diulang (kembali ke E2, E3, atau E4) | 8 |
| 9 | Pilih Coba Lagi? = Tidak | Selesai | 8 |

---

## 3. Diagram Alur Ringkas

```
Mulai
  ▼
Pengguna membuka alamat atau menjalankan aksi
  ▼
Alamat ada?
  │Tidak                                  │Ya
  ▼                                       ▼
Halaman 404 +                  ┌─► Aksi unggah dokumen atau penilaian?
tombol Kembali ke Beranda      │     │Ya                    │Tidak
  ▼                            │     ▼                      ▼
Pengguna menekan               │  Tombol aksi nonaktif   Indikator loading
Kembali ke Beranda             │  + indikator proses        │
  ▼                            │     └──────────┬───────────┘
Buka beranda                   │                ▼
  ▼                            │     Proses selesai tanpa kesalahan?
Selesai                        │        │Ya                  │Tidak
                               │        ▼                    ▼
                               │  Indikator hilang,    Pesan ramah tanpa detail
                               │  hasil tampil,        teknis + tombol Coba Lagi
                               │  tombol aktif              ▼
                               │        ▼             Pilih Coba Lagi?
                               │     Selesai            │Ya        │Tidak
                               │                        │          ▼
                               └────────────────────────┘       Selesai
```

---

## 4. E1: Halaman 404 (Alamat Tidak Ada)

```
┌──────────────────────────────┐
│  SCOUT                       │
├──────────────────────────────┤
│                              │
│              404             │
│                              │
│   Halaman tidak ditemukan    │
│                              │
│   Alamat yang Anda tuju      │
│   tidak ditemukan.           │
│                              │
│  [   Kembali ke Beranda   ]  │
│                              │
└──────────────────────────────┘
```

**Perilaku**
- Muncul jika alamat yang dibuka **tidak ada** (sesuai flowchart). Tampil halaman 404 dengan tombol **Kembali ke Beranda**.
- Pengguna menekan **Kembali ke Beranda** → **beranda terbuka** → Selesai.
- Pesan singkat, ramah, tanpa kata teknis. Tidak menyalahkan pengguna ("Anda salah mengetik").
- Tombol **Kembali ke Beranda** adalah satu-satunya aksi, ditampilkan menonjol di tengah layar.
- 404 hanya untuk alamat yang **tidak ada**. Halaman yang ada tetapi terkunci menurut tingkat akun (US-09, US-11, US-32) memakai tampilan terkunci masing-masing, dan halaman yang butuh login diarahkan ke login (US-13).
- Layar ini tidak menampilkan data pengguna, sehingga aman ditampilkan walaupun pengguna belum login.

---

## 5. E2: Memuat Halaman

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│             ◌                │
│         Memuat...            │
│                              │
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒         │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒               │  │
│  ├────────────────────────┤  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒        │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒           │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Untuk **halaman biasa** (bukan unggah atau penilaian), tampil **indikator loading** selama halaman dimuat (sesuai flowchart).
- Bentuknya gabungan **spinner dan kerangka (skeleton)** yang menyerupai susunan halaman akhir, agar pengguna tahu halaman sedang disiapkan dan tidak berubah-ubah bentuk saat selesai (usulan).
- Indikator hilang setelah halaman tampil (lihat E5).
- Indikator **diumumkan oleh *screen reader*** sebagai "Memuat".
- Layar-layar memuat di wireframe lain (US-06 P1, US-11 D1, US-32 R1, US-38 P1) mengikuti pola ini.

---

## 6. E3 & E4: Aksi Unggah Dokumen atau Penilaian Berjalan

### E3: Mengunggah dokumen

```
┌──────────────────────────────┐
│  ←  Checklist Dokumen        │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ Laporan keuangan       │  │
│  ├────────────────────────┤  │
│  │ laporan-q3.pdf         │  │
│  │ [██████░░░░] 60%       │  │
│  └────────────────────────┘  │
│                              │
│  [ ◌ Mengunggah...        ]  │
│    (tombol nonaktif)         │
└──────────────────────────────┘
```

### E4: Menilai dokumen

```
┌──────────────────────────────┐
│  ←  Penilaian Kesiapan       │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ☑ NIB                  │  │
│  │ ☑ NPWP                 │  │
│  │ ☑ Laporan keuangan     │  │
│  └────────────────────────┘  │
│                              │
│             ◌                │
│    AI sedang menilai         │
│    dokumen Anda...           │
│                              │
│  [ ◌ Menilai...           ]  │
│    (tombol nonaktif)         │
└──────────────────────────────┘
```

**Perilaku**
- Untuk **aksi unggah dokumen atau penilaian**, **tombol aksi menjadi nonaktif** dan **indikator proses tampil** (sesuai flowchart). Tujuannya dua: pengguna tahu proses berjalan, dan aksi tidak terkirim dua kali.
- Tombol berubah teks menjadi keadaan sedang berjalan ("Mengunggah...", "Menilai...") dan terlihat jelas **tidak bisa ditekan**, bukan sekadar abu-abu tanpa penjelasan.
- Pada **unggah**, bar progres dengan persentase ditampilkan jika kemajuan bisa diukur. Jika tidak, cukup spinner dan teks (usulan).
- Pada **penilaian**, pilihan dokumen dikunci selama proses berjalan (selaras dengan US-06 P6).
- Pengguna tetap diberi tahu apa yang terjadi lewat teks, tidak hanya animasi.
- Jika proses berlangsung lama, tampilkan teks tambahan "Masih berjalan, mohon tunggu" agar tidak dikira macet (usulan; batas waktunya perlu diputuskan).

---

## 7. E5: Proses Selesai Tanpa Kesalahan

```
┌──────────────────────────────┐
│  ←  Penilaian Kesiapan       │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ✓ Penilaian selesai    │  │
│  ├────────────────────────┤  │
│  │ (hasil tampil di sini) │  │
│  └────────────────────────┘  │
│                              │
│  [    Nilai dengan AI     ]  │
│    (tombol aktif kembali)    │
└──────────────────────────────┘
```

**Perilaku**
- Jika proses **selesai tanpa kesalahan**: **indikator hilang**, **halaman atau hasil tampil**, dan **tombol aktif kembali** (sesuai flowchart). Selesai.
- Peralihan dari indikator ke hasil tidak membuat tata letak melompat (kerangka E2 sudah menyerupai tampilan akhir).
- Hasil diumumkan oleh *screen reader* (contoh "Penilaian selesai").
- Tombol aktif kembali supaya pengguna dapat menjalankan aksi lagi bila perlu (misalnya menilai ulang).

---

## 8. E6: Pesan Error & Coba Lagi

### E6a: Halaman gagal dimuat (satu halaman penuh)

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│                              │
│             ⚠                │
│                              │
│    Terjadi kendala           │
│                              │
│   Kami belum bisa            │
│   menampilkan halaman ini.   │
│   Silakan coba lagi.         │
│                              │
│      [   Coba Lagi   ]       │
│                              │
└──────────────────────────────┘
```

### E6b: Aksi gagal (pesan di dalam halaman)

```
┌──────────────────────────────┐
│  ←  Checklist Dokumen        │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ⚠ Dokumen belum        │  │
│  │ terunggah. Silakan     │  │
│  │ coba lagi.             │  │
│  │                        │  │
│  │ [     Coba Lagi      ] │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ Laporan keuangan       │  │
│  ├────────────────────────┤  │
│  │ laporan-q3.pdf         │  │
│  └────────────────────────┘  │
│                              │
│  [       Unggah         ]    │
└──────────────────────────────┘
```

**Perilaku**
- Jika proses **tidak selesai tanpa kesalahan**, tampil **pesan ramah tanpa detail teknis** dan tombol **Coba Lagi** (sesuai flowchart).
- Dua bentuk (usulan):
  - **E6a:** seluruh halaman gagal dimuat → pesan memenuhi halaman.
  - **E6b:** aksi di dalam halaman gagal (misalnya unggah) → pesan tampil sebagai kotak di atas isi halaman, dan isi halaman tetap terlihat.
- **Pilih Coba Lagi?**
  - **Ya** → proses **diulang** dari pemeriksaan jenis aksi. Tombol yang tadi nonaktif menjadi nonaktif lagi selama proses.
  - **Tidak** → Selesai. Pengguna tetap di halaman dengan pesan terlihat atau keluar sendiri.
- Isian atau pilihan pengguna **tidak hilang** saat error (misalnya dokumen yang dipilih untuk dinilai).
- Klik ganda pada Coba Lagi tidak memicu dua permintaan.
- Pesan error diumumkan oleh *screen reader* dan fokus pindah ke pesan atau tombol Coba Lagi.

**Pedoman isi pesan (usulan)**

| Konteks | Contoh pesan ramah |
|---------|--------------------|
| Halaman gagal dimuat | "Kami belum bisa menampilkan halaman ini. Silakan coba lagi." |
| Unggah gagal | "Dokumen belum terunggah. Silakan coba lagi." |
| Penilaian gagal | "Penilaian belum berhasil. Silakan coba lagi." |

Pesan **tidak boleh** memuat kode error, kata seperti *timeout*, *server error*, *exception*, rincian sistem, atau alamat internal (sesuai flowchart: tanpa detail teknis). Pesan menyebut **apa yang terjadi** dan **apa yang bisa dilakukan** dengan bahasa awam.

---

## 9. Kriteria Penerimaan

- [ ] Alamat yang tidak ada menampilkan **halaman 404** dengan tombol **Kembali ke Beranda**.
- [ ] **Kembali ke Beranda** membuka beranda.
- [ ] Halaman biasa yang sedang dimuat menampilkan **indikator loading**.
- [ ] Saat **unggah dokumen** atau **penilaian** berjalan, **tombol aksi nonaktif** dan **indikator proses** tampil.
- [ ] Jika proses selesai tanpa kesalahan, **indikator hilang**, **halaman atau hasil tampil**, dan **tombol aktif kembali**.
- [ ] Jika terjadi kesalahan, tampil **pesan ramah tanpa detail teknis** dan tombol **Coba Lagi**.
- [ ] **Coba Lagi** mengulang proses; jika tidak ditekan, tidak ada tindakan otomatis.
- [ ] Tidak ada kode error, nama sistem, atau rincian teknis di pesan mana pun.
- [ ] Isian atau pilihan pengguna tidak hilang saat terjadi error.
- [ ] Indikator memuat dan pesan error diumumkan oleh *screen reader*.

---

## 10. State Tambahan & Edge Case

| Situasi | Penanganan |
|---------|------------|
| Proses sangat cepat (indikator muncul sekejap) | Tunda munculnya indikator beberapa saat agar tidak berkedip (usulan; waktu tundanya perlu diputuskan) |
| Proses sangat lama | Tampilkan "Masih berjalan, mohon tunggu"; setelah batas waktu tertentu perlakukan sebagai gagal (usulan; batas perlu diputuskan) |
| Koneksi internet terputus | Pesan ramah khusus: "Tidak ada koneksi internet. Periksa sambungan Anda." + Coba Lagi (usulan) |
| Gagal berulang kali | Tetap tampilkan Coba Lagi; tambahkan keterangan bantuan jika ada jalur dukungan (usulan; lihat Pertanyaan Terbuka no. 9) |
| Pengguna meninggalkan halaman saat proses berjalan | Proses unggah atau penilaian dihentikan atau dilanjutkan sesuai keputusan tim; pengguna tidak melihat error palsu (usulan) |
| Dua aksi dijalankan bersamaan | Tombol aksi lain tetap nonaktif sampai proses pertama selesai |
| Alamat salah ketik | 404 yang sama; tidak ada saran alamat otomatis (usulan) |
| Alamat ada tetapi butuh login dan sesi tidak aktif | Arahkan ke halaman login (US-13), bukan 404 |
| Alamat ada tetapi fitur terkunci menurut tingkat akun | Tampilan terkunci masing-masing fitur (US-09, US-11, US-32), bukan 404 |
| Pengguna yang pengaturannya mengurangi gerak animasi | Spinner diganti indikator statis dengan teks "Memuat..." (usulan) |
| Layar kecil | Pesan error dan tombol Coba Lagi tidak terpotong; tombol penuh lebar dan mudah ditekan |

---

## 11. Catatan Responsif (Tablet / Layar Lebar)

```
┌──────────────────────────────────────────────────────────────┐
│ SCOUT                                      [Avatar ▾]        │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│                             404                              │
│                                                              │
│                   Halaman tidak ditemukan                    │
│            Alamat yang Anda tuju tidak ditemukan.            │
│                                                              │
│                    [ Kembali ke Beranda ]                    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

Di layar lebar, halaman 404 dan pesan error satu halaman tampil di tengah dengan lebar terbatas. Kotak error di dalam halaman (E6b) mengikuti lebar kolom konten. Indikator proses tetap berada di dekat tombol yang ditekan.

---

## 12. Pertanyaan Terbuka

1. **Ambang waktu:** setelah berapa lama indikator mulai tampil, kapan muncul teks "masih berjalan", dan berapa batas waktu sebelum proses dianggap gagal?
2. **Jenis indikator:** apakah memakai spinner, bar progres, atau kerangka (skeleton), dan di konteks mana masing-masing dipakai? Apakah persentase unggah perlu ditampilkan?
3. **Teks pesan:** apakah ada satu pesan umum atau pesan berbeda per konteks? Apakah perlu kode referensi untuk membantu tim dukungan tanpa menampilkan detail teknis?
4. **Perilaku Coba Lagi:** apakah mengulang aksi yang sama persis? Untuk unggah, apakah pengguna perlu memilih file lagi?
5. **Tujuan Kembali ke Beranda:** beranda yang mana, terutama untuk pengguna yang belum login?
6. **Koneksi terputus:** apakah perlu pesan khusus, atau cukup pesan ramah yang umum?
7. **404 dan akses:** apakah perlu membedakan alamat yang tidak ada, halaman yang butuh login, dan fitur yang terkunci menurut paket, seperti yang kutulis di edge case?
8. **Cakupan pola:** apakah pola memuat dan error ini diterapkan seragam di semua halaman (US-06, US-09, US-11, US-32, US-38)? Beberapa wireframe lain masih memakai teks yang sedikit berbeda ("Coba lagi" dan "Coba Lagi").
9. **Bantuan:** apakah ada kontak atau halaman bantuan untuk pengguna yang gagal berulang kali?
10. **Setelah Coba Lagi tidak ditekan:** apakah pengguna dibiarkan di halaman dengan pesan, dan apakah tombol aksi aktif kembali agar bisa mencoba sendiri?
