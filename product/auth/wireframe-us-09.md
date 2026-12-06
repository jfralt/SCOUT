# Wireframe US-09: Lihat Contoh & Unduh Templat Dokumen

## User Story

> **Sebagai** pemilik UKM calon penerbit di tingkat PREMIUM atau lebih tinggi,
> **saya ingin** melihat dan mengunduh contoh dokumen,
> **agar** saya bisa menyiapkan dokumen sesuai format yang diharapkan.

**Aktor:** Pemilik UKM (calon penerbit)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** Flowchart US-09 (`flowchart-us-09`)
**Berkaitan dengan:** US-38 (paket layanan; "PREMIUM atau lebih tinggi" mengikuti paket di sana) dan US-32 (rincian yang juga dikunci menurut tingkat akun)

> Yang berasal dari flowchart: pengguna sudah login, buka checklist dokumen, **pilih satu dokumen**, pemeriksaan **dokumen punya templat**, tombol **Lihat Contoh** dan **Unduh Templat**, pemeriksaan **akun PREMIUM atau lebih tinggi**, **tombol templat terkunci + ajakan upgrade** dengan pilihan **Lihat Paket**, **Pilih aksi** (Selesai, Lihat Contoh, Unduh Templat), **tampilkan contoh dokumen**, pemeriksaan **unduhan berhasil**, pesan error + **Coba lagi**, dan **file templat terunduh**.
> Yang merupakan **usulan** saya: tata letak, ikon, contoh dokumen, teks pesan, penanda "CONTOH" pada pratinjau, pesan "terunduh", dan penanganan edge case. **Halaman checklist dokumen sudah ada di bagian lain**, jadi wireframe ini hanya menggambar bagian yang berubah (area templat di rincian dokumen).

---

## 1. Ringkasan Aturan dari Flowchart

| Urutan | Pemeriksaan | Hasil |
|--------|-------------|-------|
| 0 | **Pengguna login**, buka checklist dokumen, **pilih satu dokumen** | Flowchart langsung memulai dari kondisi sudah login |
| 1 | **Dokumen punya templat?** | Tidak: **tombol templat tidak ditampilkan** → Selesai. Ya: tampil tombol **Lihat Contoh** dan **Unduh Templat** |
| 2 | **Akun PREMIUM atau lebih tinggi?** | Tidak: **tombol templat terkunci**, tampil **ajakan upgrade**. Ya: lanjut ke pilihan aksi |
| 3 | **Pilih aksi?** | **Selesai**, **Lihat Contoh**, atau **Unduh Templat** |
| 4 | **Unduhan berhasil?** | Tidak: pesan error + **Coba lagi**. Ya: **file templat terunduh** |

> Urutan pemeriksaannya penting: **ada tidaknya templat dicek lebih dulu daripada tingkat akun**. Dokumen tanpa templat tidak menampilkan tombol dan **tidak menampilkan ajakan upgrade**, bahkan untuk akun FREE.

**Jalur dokumen tanpa templat**
1. Dokumen dipilih → **tombol templat tidak ditampilkan** → Selesai

**Jalur akun bukan PREMIUM (dokumen punya templat)**
1. Tampil tombol **Lihat Contoh** dan **Unduh Templat**, tetapi dalam keadaan **terkunci**
2. Tampil **ajakan upgrade**
3. **Pilih Lihat Paket?**
   - **Ya** → buka halaman paket (US-38) → Selesai
   - **Tidak** → Selesai

**Jalur akun PREMIUM atau lebih tinggi (dokumen punya templat)**
1. **Pilih aksi?**
   - **Selesai** → Selesai
   - **Lihat Contoh** → tampil contoh dokumen → kembali ke **Pilih aksi**
   - **Unduh Templat** → **Unduhan berhasil?**
     - **Ya** → **file templat terunduh** → Selesai
     - **Tidak** → pesan error + **Coba lagi** → kembali ke **Pilih aksi**

---

## 2. Pemetaan Flowchart ke Layar

| # | Node Flowchart | Layar / State | Bagian |
|---|----------------|---------------|--------|
| 1 | Buka checklist dokumen → Pilih satu dokumen | **T1** Checklist dokumen (sudah ada) | 4 |
| 2 | Dokumen punya templat? = Tidak → Tombol templat tidak ditampilkan | **T2a** Rincian dokumen tanpa templat | 5 |
| 3 | Tampilkan tombol Lihat Contoh dan Unduh Templat + akun PREMIUM atau lebih tinggi = Ya | **T2b** Rincian dokumen dengan templat | 6 |
| 4 | Akun PREMIUM atau lebih tinggi? = Tidak → Tombol terkunci + ajakan upgrade | **T2c** Templat terkunci | 7 |
| 5 | Pilih Lihat Paket? = Ya → Buka halaman paket | Halaman paket (US-38) | 7 |
| 6 | Pilih aksi? = Lihat Contoh → Tampilkan contoh dokumen | **T3** Contoh dokumen | 8 |
| 7 | Pilih aksi? = Unduh Templat | **T4a** Mengunduh | 9 |
| 8 | Unduhan berhasil? = Ya → File templat terunduh | **T4b** Terunduh | 9 |
| 9 | Unduhan berhasil? = Tidak → Pesan error + Coba lagi | **T5** Unduhan gagal | 10 |
| 10 | Pilih aksi? = Selesai | Pengguna keluar tanpa aksi | 6 |

---

## 3. Diagram Alur Ringkas

```
Mulai
  ▼
Pengguna login
  ▼
Buka checklist dokumen
  ▼
Pilih satu dokumen
  ▼
Dokumen punya templat?
  │Tidak                         │Ya
  ▼                              ▼
Tombol templat           Tampilkan tombol Lihat Contoh
tidak ditampilkan        dan Unduh Templat
  ▼                              ▼
Selesai                  Akun PREMIUM atau lebih tinggi?
                           │Tidak                      │Ya
                           ▼                           ▼
              Tombol templat terkunci,         ┌─► Pilih aksi?
              tampil ajakan upgrade            │     │Selesai  │Lihat Contoh  │Unduh Templat
                           ▼                   │     ▼         ▼              ▼
                   Pilih Lihat Paket?          │  Selesai   Tampilkan     Unduhan berhasil?
                    │Tidak       │Ya           │            contoh          │Tidak      │Ya
                    ▼            ▼             │            dokumen         ▼           ▼
                 Selesai    Buka halaman       │              │       Pesan error +  File templat
                            paket              │              │       Coba lagi      terunduh
                              ▼                │              │            │            ▼
                           Selesai             └──────────────┴────────────┘         Selesai
```

---

## 4. T1: Checklist Dokumen (Konteks, Sudah Ada)

```
┌──────────────────────────────┐
│  ←  Checklist Dokumen        │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ NIB                  ▸ │  │
│  ├────────────────────────┤  │
│  │ NPWP                 ▸ │  │
│  ├────────────────────────┤  │
│  │ Laporan keuangan     ▸ │  │
│  ├────────────────────────┤  │
│  │ Proposal bisnis      ▸ │  │
│  └────────────────────────┘  │
│                              │
│    Pilih satu dokumen untuk  │
│    melihat rinciannya.       │
└──────────────────────────────┘
```

**Perilaku**
- Halaman ini **sudah ada** dan bukan bagian dari US-09. Ditampilkan hanya sebagai titik awal.
- Pengguna memilih **satu dokumen** (bukan beberapa sekaligus), lalu masuk ke rincian dokumen.
- Rincian dokumen di T2 memuat info dokumen yang sudah ada, ditambah **area templat** yang baru.

---

## 5. T2a: Dokumen Tanpa Templat

```
┌──────────────────────────────┐
│  ←  NIB                      │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ INFO DOKUMEN           │  │
│  ├────────────────────────┤  │
│  │ (mengikuti halaman     │  │
│  │ checklist yang sudah   │  │
│  │ ada)                   │  │
│  └────────────────────────┘  │
│                              │
│    ┄ tidak ada area templat ┄│
└──────────────────────────────┘
```

**Perilaku**
- Jika dokumen **tidak punya templat**, area templat dan kedua tombol **tidak ditampilkan** (sesuai flowchart). Tampilan rincian dokumen sama seperti sebelumnya.
- Tidak ada pesan "templat tidak tersedia" dan tidak ada ajakan upgrade, karena flowchart langsung menuju Selesai.
- Berlaku untuk semua tingkat akun, termasuk FREE.
- Garis putus-putus pada gambar hanya catatan wireframe, bukan elemen tampilan.
- Contoh dokumen tanpa templat di wireframe ini (NIB) hanya ilustrasi. Daftar dokumen yang punya templat belum diketahui (Pertanyaan Terbuka no. 2).

---

## 6. T2b: Dokumen dengan Templat, Akun PREMIUM atau Lebih Tinggi

```
┌──────────────────────────────┐
│  ←  Laporan keuangan         │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ INFO DOKUMEN           │  │
│  ├────────────────────────┤  │
│  │ (mengikuti halaman     │  │
│  │ checklist yang sudah   │  │
│  │ ada)                   │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ TEMPLAT DOKUMEN        │  │
│  ├────────────────────────┤  │
│  │ Lihat contoh atau      │  │
│  │ unduh templatnya agar  │  │
│  │ sesuai format yang     │  │
│  │ diharapkan.            │  │
│  │                        │  │
│  │ [   Lihat Contoh     ] │  │
│  │ [   Unduh Templat    ] │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Area **Templat dokumen** menampilkan dua tombol: **Lihat Contoh** dan **Unduh Templat** (sesuai flowchart).
- Setelah itu pengguna memilih aksi:
  - **Lihat Contoh** → T3, lalu kembali ke layar ini.
  - **Unduh Templat** → T4a atau T5.
  - **Selesai** → pengguna cukup keluar atau kembali ke checklist, tanpa perubahan data.
- Kedua tombol memakai gaya yang berbeda agar jelas mana tombol utama (usulan: **Unduh Templat** menjadi tombol utama, **Lihat Contoh** tombol sekunder).
- Teks penjelasan di dalam area templat adalah usulan.

---

## 7. T2c: Akun Bukan PREMIUM (Templat Terkunci)

```
┌──────────────────────────────┐
│  ←  Laporan keuangan         │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ INFO DOKUMEN           │  │
│  ├────────────────────────┤  │
│  │ (mengikuti halaman     │  │
│  │ checklist yang sudah   │  │
│  │ ada)                   │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ TEMPLAT DOKUMEN        │  │
│  ├────────────────────────┤  │
│  │ [▣  Lihat Contoh     ] │  │
│  │ [▣  Unduh Templat    ] │  │
│  │ Terkunci               │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ⓘ Templat tersedia di  │  │
│  │ paket PREMIUM atau     │  │
│  │ lebih tinggi.          │  │
│  │                        │  │
│  │ [     Lihat Paket    ] │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Jika dokumen punya templat tetapi akun **di bawah PREMIUM**, **tombol templat terkunci** dan tampil **ajakan upgrade** (sesuai flowchart).
- Di wireframe, ikon gembok digambarkan dengan simbol ▣. Tombol terkunci **tidak dapat diunduh dan tidak membuka contoh**.
- Flowchart tidak menjelaskan apakah **kedua** tombol terkunci atau hanya Unduh Templat. Wireframe mengunci keduanya, karena user story menyebut "melihat dan mengunduh" untuk PREMIUM ke atas (Pertanyaan Terbuka no. 1).
- Menekan tombol terkunci menggulir ke ajakan upgrade atau menampilkan keterangan singkat "Tersedia di paket PREMIUM" (usulan).
- Tombol **Lihat Paket** membuka halaman paket (US-38). Jika pengguna tidak menekannya, selesai tanpa perubahan.
- Teks ajakan upgrade hanya usulan; **tidak boleh menekan** dan tetap jelas manfaatnya.
- Setelah pengguna melakukan upgrade simulasi di US-38, tombol templat terbuka saat halaman dimuat ulang (usulan).
- **Keamanan:** kunci harus berlaku di sisi sistem. File templat dan contoh tidak boleh bisa diambil lewat alamat langsung oleh akun di bawah PREMIUM.

---

## 8. T3: Contoh Dokumen

```
┌──────────────────────────────┐
│  ←  Contoh Laporan keuangan  │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ CONTOH                 │  │
│  ├────────────────────────┤  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒       │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒           │  │
│  │                        │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒        │  │
│  │ ▒▒▒▒▒▒▒▒▒▒             │  │
│  │                        │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒          │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ⓘ Ini hanya contoh     │  │
│  │ format dokumen.        │  │
│  └────────────────────────┘  │
│                              │
│ [           Tutup           ]│
└──────────────────────────────┘
```

**Perilaku**
- Muncul setelah **Lihat Contoh** ditekan (hanya untuk akun PREMIUM atau lebih tinggi).
- Menampilkan **contoh dokumen** yang sesuai format yang diharapkan. Bentuknya bisa pratinjau halaman atau gambar (Pertanyaan Terbuka no. 3).
- Tanda **CONTOH** pada pratinjau dan keterangan "Ini hanya contoh format dokumen" membantu pengguna tidak mengira ini dokumen resmi atau isian yang benar (usulan).
- Isi contoh memakai data fiktif (usulan).
- **Tutup** mengembalikan pengguna ke layar rincian dokumen (T2b), yaitu langkah **Pilih aksi** pada flowchart. Dari sana pengguna dapat memilih Unduh Templat atau selesai.
- Tombol Unduh Templat tidak disediakan di dalam pratinjau, karena flowchart mengembalikan pengguna ke Pilih aksi setelah melihat contoh.

---

## 9. T4: Mengunduh dan Berhasil

### T4a: Sedang mengunduh

```
┌──────────────────────────────┐
│  ←  Laporan keuangan         │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ INFO DOKUMEN           │  │
│  ├────────────────────────┤  │
│  │ (mengikuti halaman     │  │
│  │ checklist yang sudah   │  │
│  │ ada)                   │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ TEMPLAT DOKUMEN        │  │
│  ├────────────────────────┤  │
│  │ [   Lihat Contoh     ] │  │
│  │ [ ◌ Mengunduh...     ] │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

### T4b: File templat terunduh

```
┌──────────────────────────────┐
│  ←  Laporan keuangan         │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ INFO DOKUMEN           │  │
│  ├────────────────────────┤  │
│  │ (mengikuti halaman     │  │
│  │ checklist yang sudah   │  │
│  │ ada)                   │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ TEMPLAT DOKUMEN        │  │
│  ├────────────────────────┤  │
│  │ [   Lihat Contoh     ] │  │
│  │ [   Unduh Templat    ] │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ✓ File templat         │  │
│  │ terunduh               │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Setelah **Unduh Templat** ditekan, tombol berubah menjadi keadaan **Mengunduh** dan nonaktif agar tidak terjadi unduhan ganda.
- Jika berhasil, **file templat terunduh** ke perangkat (sesuai flowchart), lalu selesai.
- Pesan "File templat terunduh" adalah usulan. Flowchart hanya menyebut file terunduh, tetapi pesan konfirmasi membantu terutama di ponsel yang tidak langsung menampilkan unduhan.
- **Lihat Contoh** tetap bisa ditekan selama proses mengunduh (usulan).
- Format dan nama file templat belum diketahui (Pertanyaan Terbuka no. 2).

---

## 10. T5: Unduhan Gagal

```
┌──────────────────────────────┐
│  ←  Laporan keuangan         │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ INFO DOKUMEN           │  │
│  ├────────────────────────┤  │
│  │ (mengikuti halaman     │  │
│  │ checklist yang sudah   │  │
│  │ ada)                   │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ TEMPLAT DOKUMEN        │  │
│  ├────────────────────────┤  │
│  │ [   Lihat Contoh     ] │  │
│  │ [   Unduh Templat    ] │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ⚠ Unduhan gagal        │  │
│  │ Periksa koneksi Anda   │  │
│  │ lalu coba lagi.        │  │
│  │                        │  │
│  │ [     Coba lagi      ] │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Jika unduhan gagal, tampil **pesan error** dan tombol **Coba lagi** (sesuai flowchart).
- Sesuai flowchart, **Coba lagi mengembalikan pengguna ke Pilih aksi**: pesan error ditutup dan pengguna kembali ke dua tombol, lalu menekan **Unduh Templat** lagi. Pilihan lain: Coba lagi langsung mengulang unduhan (Pertanyaan Terbuka no. 4).
- Pesan error tidak menyalahkan pengguna dan menyebut langkah yang bisa dilakukan.

---

## 11. Kriteria Penerimaan

- [ ] Jika dokumen yang dipilih **tidak punya templat**, tombol templat tidak ditampilkan, termasuk untuk akun FREE.
- [ ] Jika dokumen **punya templat**, tampil tombol **Lihat Contoh** dan **Unduh Templat**.
- [ ] Untuk akun **di bawah PREMIUM**, tombol templat **terkunci** dan tampil **ajakan upgrade** dengan pilihan **Lihat Paket**.
- [ ] **Lihat Paket** membuka halaman paket. Jika tidak ditekan, tidak ada perubahan data.
- [ ] Untuk akun **PREMIUM atau lebih tinggi**, pengguna dapat memilih aksi: Selesai, **Lihat Contoh**, atau **Unduh Templat**.
- [ ] **Lihat Contoh** menampilkan contoh dokumen, lalu pengguna kembali ke pilihan aksi.
- [ ] **Unduh Templat** yang berhasil menghasilkan **file templat yang terunduh**.
- [ ] **Unduh Templat** yang gagal menampilkan **pesan error** dan **Coba lagi**, lalu pengguna kembali ke pilihan aksi.
- [ ] Akun di bawah PREMIUM **tidak dapat** melihat contoh atau mengunduh templat, termasuk lewat cara teknis.
- [ ] Pengguna dapat memilih **satu dokumen** dalam satu waktu.

---

## 12. State Tambahan & Edge Case

| Situasi | Penanganan |
|---------|------------|
| Rincian dokumen atau checklist gagal dimuat | Pesan error + **Coba lagi** (usulan; flowchart US-09 tidak menggambar jalur ini, berbeda dengan US-32 dan US-38) |
| Sesi habis saat membuka dokumen | Arahkan ke login, lalu kembali ke dokumen yang sama (usulan; flowchart mulai dari sudah login) |
| Klik ganda **Unduh Templat** | Nonaktifkan tombol selama proses; hanya satu unduhan |
| Koneksi putus di tengah unduhan | Perlakukan sebagai gagal: tampil pesan error + Coba lagi |
| Contoh dokumen gagal dimuat | Pesan di dalam pratinjau dengan **Coba lagi** (usulan; tidak ada di flowchart) |
| Peramban memblokir atau menahan unduhan | Tampilkan petunjuk singkat cara mengizinkan unduhan (usulan) |
| Akun naik tingkat (US-38) saat halaman terbuka | Status tombol mengikuti tingkat akun saat halaman dimuat ulang |
| Akun turun dari PREMIUM | Tombol kembali terkunci dan ajakan upgrade tampil |
| Pengguna menekan tombol terkunci | Tidak ada unduhan atau pratinjau; tampil keterangan tersedia di paket PREMIUM |
| Dokumen tanpa templat untuk akun FREE | Tidak ada tombol maupun ajakan upgrade |
| Layar kecil | Tombol bertumpuk penuh lebar; pratinjau dapat digulir dan diperbesar |
| Pengguna *screen reader* | Tombol terkunci dibaca "Unduh Templat, terkunci, perlu paket PREMIUM atau lebih tinggi"; hasil unduhan diumumkan |

---

## 13. Catatan Responsif (Tablet / Layar Lebar)

```
┌──────────────────────┬──────────────────────────────────────────┐
│ Checklist Dokumen    │ Laporan keuangan                         │
│                      │                                          │
│   NIB                │ Info dokumen (dari checklist)            │
│   NPWP               │                                          │
│ ▸ Laporan keuangan   │ TEMPLAT DOKUMEN                          │
│   Proposal bisnis    │ [ Lihat Contoh ]  [ Unduh Templat ]      │
│                      │                                          │
│                      │ Contoh dibuka di kotak dialog.           │
│                      │ Akun bukan PREMIUM: tombol terkunci      │
└──────────────────────┴──────────────────────────────────────────┘
```

Di layar lebar, daftar checklist di kiri dan rincian dokumen di kanan. Contoh dokumen dibuka di **kotak dialog** di tengah halaman. Tombol terkunci dan ajakan upgrade tampil di panel kanan untuk akun bukan PREMIUM.

---

## 14. Pertanyaan Terbuka

1. **Tombol yang terkunci:** apakah kedua tombol (Lihat Contoh dan Unduh Templat) terkunci untuk akun di bawah PREMIUM, atau hanya Unduh Templat? Flowchart menyebut "tombol templat terkunci" tanpa merinci.
2. **Dokumen dan format templat:** dokumen apa saja yang punya templat, dan apa format filenya (misalnya DOCX, XLSX, atau PDF)? Contoh di wireframe hanya ilustrasi.
3. **Bentuk contoh dokumen:** apakah pratinjau halaman, gambar, atau PDF? Apakah perlu zoom, penanda **CONTOH** (watermark), dan data fiktif?
4. **Perilaku Coba lagi:** mengikuti flowchart, Coba lagi mengembalikan pengguna ke Pilih aksi. Apakah sebaiknya langsung mengulang unduhan agar lebih cepat?
5. **Pesan setelah unduh:** apakah perlu pesan konfirmasi "File templat terunduh", atau cukup mengandalkan notifikasi unduhan dari perangkat?
6. **Tingkat akun:** apakah "PREMIUM atau lebih tinggi" benar mencakup PREMIUM, CONSULTING, dan FULL-SERVICE seperti di US-38 (perlu konfirmasi)?
7. **Setelah upgrade:** jika pengguna membuka halaman paket dari ajakan upgrade lalu upgrade simulasi, apakah ia dikembalikan ke dokumen yang tadi dibuka?
8. **Gagal memuat:** apakah perlu jalur error untuk checklist atau rincian dokumen yang gagal dimuat? Flowchart ini tidak menggambarnya.
9. **Pengguna belum login:** flowchart mulai dari sudah login. Apakah perlu jalur untuk pengguna yang belum login atau sesinya habis?
10. **Batas atau riwayat unduhan:** apakah ada batas jumlah unduhan atau pencatatan siapa mengunduh apa?
