# Wireframe US-11: Kirim Permintaan Pendampingan Onboarding

## User Story

> **Sebagai** pemilik UKM calon penerbit di tingkat CONSULTING atau FULL-SERVICE,
> **saya ingin** mengirim permintaan pendampingan onboarding,
> **agar** konsultan membantu saya mendaftar ke penyelenggara.

**Aktor:** Pemilik UKM (calon penerbit)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** Flowchart US-11 (`flowchart-us-11`)
**Berkaitan dengan:** US-38 (paket layanan; halaman paket dibuka dari fitur terkunci), US-09 dan US-32 (fitur lain yang dikunci menurut tingkat akun)

> Yang berasal dari flowchart: pengguna sudah login, buka halaman pendampingan, pemeriksaan **akun CONSULTING atau FULL-SERVICE**, **fitur terkunci + penjelasan + tombol Lihat Paket**, **form dengan tiga isian (penyelenggara tujuan, kebutuhan pendampingan, catatan)**, tombol **Kirim**, pemeriksaan **kolom wajib terisi** dengan **pesan error pada kolom** (permintaan tidak terkirim), pemeriksaan **permintaan berhasil disimpan** dengan **pesan error + Coba lagi**, **permintaan tersimpan dengan status Diterima**, dan **konfirmasi**.
> Yang merupakan **usulan** saya: tata letak, ikon, jenis isian (dropdown, kotak centang, teks), pilihan kebutuhan contoh, kolom mana yang wajib, teks pesan, tombol Tutup, dan penanganan edge case. **Isian dan aturan wajib belum dijelaskan di flowchart**, jadi bagian itu perlu dikonfirmasi.

---

## 1. Ringkasan Aturan dari Flowchart

| Urutan | Pemeriksaan | Hasil |
|--------|-------------|-------|
| 0 | **Pengguna login**, buka halaman pendampingan | Flowchart langsung memulai dari kondisi sudah login |
| 1 | **Akun CONSULTING atau FULL-SERVICE?** | Tidak: fitur terkunci, tampil penjelasan dan tombol **Lihat Paket**. Ya: tampil form |
| 2 | **Kolom wajib terisi?** | Tidak: pesan error pada kolom, **permintaan tidak terkirim**, kembali ke pengisian form. Ya: lanjut disimpan |
| 3 | **Permintaan berhasil disimpan?** | Tidak: pesan error + **Coba lagi**, kembali ke pengisian form. Ya: tersimpan dengan status **Diterima** |

> Perhatikan: fitur ini **hanya untuk CONSULTING atau FULL-SERVICE**. Akun **PREMIUM** tidak termasuk, walaupun PREMIUM sudah bisa melihat rincian dokumen (US-32) dan mengunduh templat (US-09).

**Jalur akun bukan CONSULTING atau FULL-SERVICE**
1. **Fitur terkunci**, tampil **penjelasan** dan tombol **Lihat Paket**
2. **Pilih Lihat Paket?**
   - **Ya** → buka halaman paket (US-38) → Selesai
   - **Tidak** → Selesai

**Jalur akun CONSULTING atau FULL-SERVICE**
1. Tampil **form**: penyelenggara tujuan, kebutuhan pendampingan, catatan
2. Pengguna **mengisi form dan menekan Kirim**
3. **Kolom wajib terisi?**
   - **Tidak** → tampil pesan error pada kolom, permintaan tidak terkirim → kembali ke langkah 2
   - **Ya** → **Permintaan berhasil disimpan?**
     - **Tidak** → pesan error + **Coba lagi** → kembali ke langkah 2
     - **Ya** → permintaan **tersimpan dengan status Diterima** → tampil **konfirmasi** → Selesai

---

## 2. Pemetaan Flowchart ke Layar

| # | Node Flowchart | Layar / State | Bagian |
|---|----------------|---------------|--------|
| 1 | Buka halaman pendampingan | **D1** Memuat | 4 |
| 2 | Akun CONSULTING atau FULL-SERVICE? = Tidak → Fitur terkunci + Lihat Paket | **D2** Fitur terkunci | 5 |
| 3 | Pilih Lihat Paket? = Ya → Buka halaman paket | Halaman paket (US-38) | 5 |
| 4 | Tampilkan form (penyelenggara tujuan, kebutuhan pendampingan, catatan) | **D3** Form pendampingan | 6 |
| 5 | Pengguna mengisi form dan menekan Kirim | **D3** (isi dan kirim) | 6 |
| 6 | Kolom wajib terisi? = Tidak → Pesan error pada kolom | **D4** Kolom belum lengkap | 7 |
| 7 | Permintaan berhasil disimpan? = Tidak → Pesan error + Coba lagi | **D5** Gagal disimpan | 8 |
| 8 | Permintaan tersimpan dengan status Diterima → Tampil konfirmasi | **D6** Konfirmasi | 9 |

---

## 3. Diagram Alur Ringkas

```
Mulai
  ▼
Pengguna login
  ▼
Buka halaman pendampingan
  ▼
Akun CONSULTING atau FULL-SERVICE?
  │Tidak                              │Ya
  ▼                                   ▼
Fitur terkunci + penjelasan     Tampilkan form: penyelenggara tujuan,
+ tombol Lihat Paket            kebutuhan pendampingan, catatan
  ▼                                   ▼
Pilih Lihat Paket?             ┌─► Pengguna mengisi form dan menekan Kirim
 │Tidak       │Ya               │          ▼
 ▼            ▼                 │   Kolom wajib terisi?
Selesai   Buka halaman          │    │Tidak            │Ya
          paket                 │    ▼                 ▼
             ▼                  │  Pesan error    Permintaan berhasil disimpan?
          Selesai               │  pada kolom      │Tidak            │Ya
                                │    │             ▼                 ▼
                                │    │       Pesan error +     Permintaan tersimpan
                                │    │       Coba lagi         dengan status Diterima
                                │    │             │                 ▼
                                └────┴─────────────┘          Tampil konfirmasi
                                                                      ▼
                                                                   Selesai
```

---

## 4. D1: Memuat Halaman

```
┌──────────────────────────────┐
│  ←  Pendampingan Onboarding  │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒         │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒        │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒           │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒       │  │
│  │ ▒▒▒▒▒▒▒▒▒▒             │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Skeleton loader saat sistem memeriksa tingkat akun dan menyiapkan form.
- Hasil: akun CONSULTING atau FULL-SERVICE → D3; akun lain → D2.
- Flowchart tidak menggambar jalur gagal memuat halaman. Usulan penanganannya ada di bagian 12.

---

## 5. D2: Fitur Terkunci

```
┌──────────────────────────────┐
│  ←  Pendampingan Onboarding  │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ▣ Fitur terkunci       │  │
│  ├────────────────────────┤  │
│  │ Konsultan membantu     │  │
│  │ Anda mendaftar ke      │  │
│  │ penyelenggara.         │  │
│  │                        │  │
│  │ Tersedia untuk paket   │  │
│  │ CONSULTING dan         │  │
│  │ FULL-SERVICE.          │  │
│  └────────────────────────┘  │
│                              │
│  [      Lihat Paket      ]   │
└──────────────────────────────┘
```

**Perilaku**
- Muncul jika akun **bukan CONSULTING atau FULL-SERVICE** (termasuk FREE dan PREMIUM). Tampil **penjelasan** dan tombol **Lihat Paket** (sesuai flowchart).
- Penjelasan menyebut manfaat (konsultan membantu mendaftar ke penyelenggara) dan paket yang dibutuhkan, tanpa nada menekan.
- **Lihat Paket** membuka halaman paket (US-38) → Selesai. Jika tidak ditekan, selesai tanpa perubahan data.
- Form **tidak ditampilkan** sama sekali di layar ini, sehingga tidak ada isian yang bisa terkirim oleh akun yang tidak berhak.
- Di wireframe, ikon gembok digambarkan dengan simbol ▣.
- **Keamanan:** kunci harus berlaku di sisi sistem. Permintaan dari akun yang tidak berhak harus ditolak walaupun dikirim lewat cara teknis.

---

## 6. D3: Form Permintaan Pendampingan

```
┌──────────────────────────────┐
│  ←  Pendampingan Onboarding  │
├──────────────────────────────┤
│  Penyelenggara tujuan *      │
│  ┌────────────────────────┐  │
│  │ Pilih penyelenggara  ▾ │  │
│  └────────────────────────┘  │
│  Kebutuhan pendampingan *    │
│  ┌────────────────────────┐  │
│  │ ☐ Persiapan dokumen    │  │
│  │ ☐ Pengisian formulir   │  │
│  │ ☐ Strategi pengajuan   │  │
│  │ ☐ Lainnya              │  │
│  └────────────────────────┘  │
│  Catatan (opsional)          │
│  ┌────────────────────────┐  │
│  │ Tulis hal yang perlu   │  │
│  │ kami ketahui...        │  │
│  │                        │  │
│  │                        │  │
│  └────────────────────────┘  │
│                              │
│  [          Kirim          ] │
└──────────────────────────────┘
```

**Perilaku**
- Form memuat tiga isian dari flowchart: **penyelenggara tujuan**, **kebutuhan pendampingan**, dan **catatan**.
- Jenis isian di wireframe adalah usulan:
  - **Penyelenggara tujuan:** pilihan dari daftar penyelenggara (dropdown).
  - **Kebutuhan pendampingan:** kotak centang dengan pilihan contoh (persiapan dokumen, pengisian formulir, strategi pengajuan, lainnya). Pilihan sebenarnya belum diketahui; bisa juga berupa teks bebas.
  - **Catatan:** teks bebas, **opsional** (usulan).
- Tanda **\*** menandai kolom wajib. Flowchart hanya menyebut ada "kolom wajib" tanpa merinci. Wireframe menganggap penyelenggara tujuan dan kebutuhan pendampingan wajib (Pertanyaan Terbuka no. 2).
- Tombol **Kirim** menempel di bawah layar dan tetap terlihat saat papan ketik terbuka (usulan).
- Isian yang sudah diketik **tidak hilang** saat terjadi error (lihat D4 dan D5).
- Nama penyelenggara di wireframe ("Penyelenggara A") hanya contoh.

---

## 7. D4: Kolom Wajib Belum Terisi

```
┌──────────────────────────────┐
│  ←  Pendampingan Onboarding  │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ⚠ Permintaan belum     │  │
│  │ terkirim. Periksa      │  │
│  │ kolom bertanda ⚠.      │  │
│  └────────────────────────┘  │
│  Penyelenggara tujuan *      │
│  ┌────────────────────────┐  │
│  │ Pilih penyelenggara  ▾ │  │
│  └────────────────────────┘  │
│    ⚠ Wajib dipilih           │
│  Kebutuhan pendampingan *    │
│  ┌────────────────────────┐  │
│  │ ☐ Persiapan dokumen    │  │
│  │ ☐ Pengisian formulir   │  │
│  │ ☐ Strategi pengajuan   │  │
│  │ ☐ Lainnya              │  │
│  └────────────────────────┘  │
│    ⚠ Pilih minimal satu      │
│    ▼ (gulir)                 │
└──────────────────────────────┘
```

**Perilaku**
- Muncul jika pengguna menekan **Kirim** tetapi ada **kolom wajib yang belum terisi** (sesuai flowchart).
- **Pesan error tampil pada kolom yang bersangkutan** dan **permintaan tidak terkirim**. Pengguna kembali ke langkah mengisi form.
- Ringkasan kecil di atas ("Permintaan belum terkirim") membantu pengguna yang tidak melihat kolom di bawah layar (usulan).
- Pesan error singkat dan jelas (contoh "Wajib dipilih"), tidak hanya mengandalkan warna merah. Ikon ⚠ menyertai teks.
- Fokus pindah ke kolom pertama yang bermasalah, dan layar bergulir ke sana (usulan).
- Kolom yang sudah terisi tidak dihapus.

---

## 8. D5: Permintaan Gagal Disimpan

```
┌──────────────────────────────┐
│  ←  Pendampingan Onboarding  │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ⚠ Permintaan gagal     │  │
│  │ disimpan. Isian Anda   │  │
│  │ masih ada.             │  │
│  │                        │  │
│  │ [     Coba lagi      ] │  │
│  └────────────────────────┘  │
│  Penyelenggara tujuan *      │
│  ┌────────────────────────┐  │
│  │ Penyelenggara A    ▾   │  │
│  └────────────────────────┘  │
│  Kebutuhan pendampingan *    │
│  ┌────────────────────────┐  │
│  │ ☑ Persiapan dokumen    │  │
│  │ ☐ Pengisian formulir   │  │
│  │ ☐ Strategi pengajuan   │  │
│  │ ☐ Lainnya              │  │
│  └────────────────────────┘  │
│    ▼ (gulir)                 │
└──────────────────────────────┘
```

**Perilaku**
- Muncul jika kolom wajib sudah lengkap tetapi **permintaan gagal disimpan** (sesuai flowchart: pesan error dan tombol **Coba lagi**).
- Sesuai flowchart, **Coba lagi mengembalikan pengguna ke langkah mengisi form dan menekan Kirim**: pesan error ditutup, form tetap berisi isian terakhir, lalu pengguna menekan **Kirim** lagi. Pilihan lain: Coba lagi langsung mengirim ulang (Pertanyaan Terbuka no. 3).
- **Isian pengguna tidak boleh hilang**, terutama catatan yang bisa panjang.
- Tombol **Kirim** nonaktif selama proses agar permintaan tidak tersimpan dua kali.
- Pesan error tidak menyalahkan pengguna dan tidak menampilkan kode teknis.

---

## 9. D6: Konfirmasi Permintaan Terkirim

```
┌──────────────────────────────┐
│  ←  Pendampingan Onboarding  │
├──────────────────────────────┤
│                              │
│              ✓               │
│                              │
│     Permintaan terkirim      │
│                              │
│  ┌────────────────────────┐  │
│  │ Status: DITERIMA       │  │
│  ├────────────────────────┤  │
│  │ Penyelenggara:         │  │
│  │ Penyelenggara A        │  │
│  │ Kebutuhan:             │  │
│  │ • Persiapan dokumen    │  │
│  └────────────────────────┘  │
│                              │
│   Konsultan akan membantu    │
│   proses pendaftaran Anda.   │
│                              │
│  [          Tutup          ] │
└──────────────────────────────┘
```

**Perilaku**
- Muncul setelah permintaan **tersimpan dengan status Diterima**. Tampil **konfirmasi** (sesuai flowchart), lalu selesai.
- Konfirmasi menampilkan **status Diterima** dan ringkasan isian (penyelenggara dan kebutuhan) agar pengguna tahu apa yang tercatat.
- Teks "Konsultan akan membantu proses pendaftaran Anda" memakai bahasa dari user story. **Jangan menjanjikan waktu atau hasil** yang belum pasti (Pertanyaan Terbuka no. 4).
- Tombol **Tutup** adalah usulan. Setelah ditutup, pengguna kembali ke halaman sebelumnya. Flowchart berakhir di sini.
- Flowchart tidak menjelaskan di mana pengguna bisa **melihat status setelahnya**, atau status apa yang menyusul setelah "Diterima" (Pertanyaan Terbuka no. 5).

---

## 10. Aturan Tampilan Status & Kolom

- Status permintaan memakai **teks** (contoh "DITERIMA") dan tidak hanya warna.
- Kolom wajib ditandai **\*** dan dibacakan sebagai "wajib diisi" oleh *screen reader*.
- Pesan error dikaitkan dengan kolomnya dan diumumkan saat muncul.
- Tombol **Lihat Paket** dan **Kirim** tidak ditampilkan bersamaan di satu layar, karena yang satu untuk akun terkunci dan yang lain untuk akun berhak.

---

## 11. Kriteria Penerimaan

- [ ] Akun yang **bukan CONSULTING atau FULL-SERVICE** (termasuk PREMIUM) melihat **fitur terkunci**, penjelasan, dan tombol **Lihat Paket**; form tidak tampil.
- [ ] **Lihat Paket** membuka halaman paket; jika tidak ditekan, tidak ada perubahan data.
- [ ] Akun **CONSULTING atau FULL-SERVICE** melihat form dengan isian **penyelenggara tujuan**, **kebutuhan pendampingan**, dan **catatan**.
- [ ] Jika ada kolom wajib yang belum terisi, tampil **pesan error pada kolom tersebut** dan **permintaan tidak terkirim**.
- [ ] Jika permintaan gagal disimpan, tampil **pesan error dan tombol Coba lagi**, dan isian pengguna tetap ada.
- [ ] **Coba lagi** mengembalikan pengguna ke langkah mengisi dan mengirim form.
- [ ] Jika berhasil, permintaan **tersimpan dengan status Diterima** dan tampil **konfirmasi**.
- [ ] Permintaan tidak tersimpan dua kali walaupun tombol Kirim ditekan berulang.
- [ ] Permintaan dari akun yang tidak berhak ditolak di sisi sistem.

---

## 12. State Tambahan & Edge Case

| Situasi | Penanganan |
|---------|------------|
| Halaman gagal dimuat | Pesan error + **Coba lagi** yang memuat ulang halaman (usulan; flowchart US-11 tidak menggambarnya) |
| Sesi habis saat mengisi form | Simpan isian sementara, arahkan ke login, lalu kembali ke form dengan isian terisi (usulan) |
| Klik ganda **Kirim** atau **Coba lagi** | Nonaktifkan tombol selama proses; satu permintaan saja |
| Pengguna sudah pernah mengirim permintaan yang masih berjalan | Flowchart tidak menyebutnya. Usulan: tampilkan keterangan atau cegah duplikat (Pertanyaan Terbuka no. 6) |
| Daftar penyelenggara kosong atau gagal dimuat | Tampilkan pesan dan tombol coba lagi pada kolom itu; Kirim tetap tidak aktif sampai terisi (usulan) |
| Catatan sangat panjang | Batasi jumlah karakter dan tampilkan penghitung (usulan; batasnya perlu diputuskan) |
| Pengguna meninggalkan halaman saat form sudah terisi | Tampilkan konfirmasi "Keluar tanpa mengirim?" (usulan) |
| Akun naik tingkat melalui upgrade simulasi (US-38) | Form terbuka saat halaman dimuat ulang |
| Akun turun dari CONSULTING atau FULL-SERVICE | Fitur kembali terkunci; permintaan yang sudah terkirim tetap tersimpan (usulan; perlu keputusan) |
| Papan ketik menutupi tombol **Kirim** (ponsel) | Tombol menempel di atas papan ketik dan form dapat digulir |
| Pengguna *screen reader* | Kolom wajib, pesan error, dan status DITERIMA diumumkan |

---

## 13. Catatan Responsif (Tablet / Layar Lebar)

```
┌──────────────────────────────────────────────────────────────────┐
│ Pendampingan Onboarding                                          │
│                                                                  │
│ Penyelenggara tujuan *           Kebutuhan pendampingan *        │
│ [ Pilih penyelenggara      ▾ ]   ☐ Persiapan dokumen             │
│                                  ☐ Pengisian formulir            │
│                                  ☐ Strategi pengajuan            │
│                                  ☐ Lainnya                       │
│                                                                  │
│ Catatan (opsional)                                               │
│ [ Tulis hal yang perlu kami ketahui...                    ]      │
│ [                                                         ]      │
│                                                                  │
│                                               [    Kirim    ]    │
└──────────────────────────────────────────────────────────────────┘
```

Di layar lebar, form berada di tengah halaman dengan lebar terbatas. **Penyelenggara tujuan** dan **kebutuhan pendampingan** berdampingan, sedangkan **catatan** memakai lebar penuh. Konfirmasi tampil di dalam halaman yang sama dan tidak berupa kotak dialog.

---

## 14. Pertanyaan Terbuka

1. **Tingkat akun:** apakah benar hanya CONSULTING dan FULL-SERVICE, tidak termasuk PREMIUM? Ini berbeda dari fitur lain yang berlaku mulai PREMIUM.
2. **Kolom wajib:** kolom mana saja yang wajib, dan apa jenis isiannya (dropdown, kotak centang, atau teks bebas)? Apa saja pilihan kebutuhan pendampingan?
3. **Perilaku Coba lagi:** mengikuti flowchart, Coba lagi mengembalikan pengguna ke pengisian form. Apakah sebaiknya langsung mengirim ulang?
4. **Janji layanan:** apa yang boleh dikatakan di konfirmasi tentang waktu atau tindak lanjut konsultan? Apakah ada estimasi waktu?
5. **Status setelah Diterima:** status apa lagi yang ada (misalnya diproses atau selesai), dan di mana pengguna bisa melihat riwayat permintaannya?
6. **Permintaan ganda:** bolehkah pengguna mengirim lebih dari satu permintaan? Bagaimana jika ada permintaan sebelumnya yang masih berjalan?
7. **Daftar penyelenggara:** dari mana daftarnya, dan bolehkah memilih lebih dari satu penyelenggara?
8. **Gagal memuat:** apakah perlu jalur error untuk halaman yang gagal dimuat? Flowchart ini tidak menggambarnya.
9. **Pengguna belum login:** flowchart mulai dari sudah login. Apakah perlu jalur untuk sesi yang habis?
10. **Turun paket:** apa yang terjadi pada permintaan yang sudah terkirim jika akun turun dari CONSULTING atau FULL-SERVICE?
