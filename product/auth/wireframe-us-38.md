# Wireframe US-38: Perbandingan Paket Layanan & Upgrade Simulasi

## User Story

> **Sebagai** pemilik UKM calon penerbit,
> **saya ingin** membandingkan paket layanan dan mencoba upgrade,
> **agar** saya tahu paket yang sesuai kebutuhan saya.

**Aktor:** Pemilik UKM (calon penerbit)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** Flowchart US-38 (`flowchart-us-38`)
**Berkaitan dengan:** US-32 (rincian dokumen terkunci untuk akun di bawah PREMIUM; ajakan upgrade di sana kemungkinan mengarah ke halaman ini)

> Yang berasal dari flowchart: pengguna sudah login, buka halaman paket, pemeriksaan **halaman berhasil dimuat**, pesan error + **Coba lagi**, **tabel paket FREE, PREMIUM, CONSULTING, dan FULL-SERVICE beserta fitur tiap paket**, **penanda paket yang sedang dipakai**, **keterangan pembayaran nyata belum tersedia**, pilihan aksi (**hanya membandingkan** atau **tekan Pilih pada paket yang lebih tinggi**), **ringkasan paket + tombol Konfirmasi Upgrade simulasi**, **Batal** kembali ke pilihan aksi, **tingkat akun berubah tanpa pembayaran nyata**, dan **pesan bahwa ini simulasi dan fitur sesuai tingkat baru terbuka**.
> Yang merupakan **usulan** saya: tata letak, ikon, nama fitur contoh, teks pesan, tampilan kartu di ponsel, tombol Tutup, dan penanganan edge case. **Isi fitur tiap paket belum diketahui**, jadi daftar fitur di wireframe hanya contoh.

---

## 1. Ringkasan Aturan dari Flowchart

| Urutan | Pemeriksaan | Hasil |
|--------|-------------|-------|
| 0 | **Pengguna login** | Flowchart langsung memulai dari kondisi sudah login (tidak ada cabang belum login) |
| 1 | **Halaman berhasil dimuat?** | Tidak: pesan error + **Coba lagi**, halaman paket dibuka ulang. Ya: tampil tabel paket |
| 2 | **Pilih aksi?** | **Hanya membandingkan**: Selesai. **Tekan Pilih pada paket yang lebih tinggi**: tampil ringkasan paket |
| 3 | **Konfirmasi upgrade?** | **Batal**: kembali ke pilihan aksi. **Ya**: tingkat akun berubah tanpa pembayaran nyata |

**Urutan tingkat paket** (dari urutan di flowchart; perlu konfirmasi): FREE → PREMIUM → CONSULTING → FULL-SERVICE.

**Jalur membandingkan**
1. Tampil **tabel FREE, PREMIUM, CONSULTING, dan FULL-SERVICE beserta fitur tiap paket**
2. **Paket yang sedang dipakai ditandai**, dan tampil **keterangan bahwa pembayaran nyata belum tersedia**
3. **Pilih aksi?** → **Hanya membandingkan** → Selesai

**Jalur upgrade simulasi**
1. **Tekan Pilih** pada paket yang lebih tinggi dari paket sekarang
2. Tampil **ringkasan paket dan tombol Konfirmasi Upgrade simulasi**
3. **Konfirmasi upgrade?**
   - **Batal** → kembali ke langkah **Pilih aksi**
   - **Ya** → **tingkat akun berubah tanpa pembayaran nyata**
4. Tampil pesan bahwa **ini simulasi** dan **fitur sesuai tingkat baru terbuka**
5. Selesai

---

## 2. Pemetaan Flowchart ke Layar

| # | Node Flowchart | Layar / State | Bagian |
|---|----------------|---------------|--------|
| 1 | Buka halaman paket | **P1** Memuat | 4 |
| 2 | Halaman berhasil dimuat? = Tidak → Pesan error + Coba lagi | **P2** Gagal dimuat | 5 |
| 3 | Tampilkan tabel FREE, PREMIUM, CONSULTING, FULL-SERVICE | **P3a / P3b** Halaman paket | 6 |
| 4 | Tandai paket yang sedang dipakai + keterangan pembayaran nyata belum tersedia | **P3a** (banner dan penanda) | 6 |
| 5 | Pilih aksi? = Hanya membandingkan | Selesai | 6 |
| 6 | Pilih aksi? = Tekan Pilih pada paket yang lebih tinggi → Ringkasan paket + Konfirmasi Upgrade simulasi | **P4** Konfirmasi upgrade | 7 |
| 7 | Konfirmasi upgrade? = Batal | Kembali ke **P3** | 7 |
| 8 | Konfirmasi upgrade? = Ya → Tingkat akun berubah tanpa pembayaran nyata | Proses (tanpa layar sendiri) | 7 |
| 9 | Tampil pesan: ini simulasi dan fitur tingkat baru terbuka | **P5** Upgrade simulasi berhasil | 8 |

---

## 3. Diagram Alur Ringkas

```
Mulai
  ▼
Pengguna login
  ▼
Buka halaman paket ◄─────────────────────────────────────┐
  ▼                                                       │
Halaman berhasil dimuat?                                  │
  │Ya                        │Tidak                       │
  ▼                          ▼                            │
Tampilkan tabel FREE,     Pesan error + Coba lagi ────────┘
PREMIUM, CONSULTING,
FULL-SERVICE + fitur
  ▼
Tandai paket yang sedang dipakai +
keterangan pembayaran nyata belum tersedia
  ▼
Pilih aksi? ◄──────────────────────────────────────┐
  │Hanya membandingkan    │Tekan Pilih pada         │
  ▼                       ▼ paket lebih tinggi      │
Selesai          Ringkasan paket + tombol           │
                 Konfirmasi Upgrade simulasi        │
                          ▼                         │
                 Konfirmasi upgrade?                │
                   │Batal ──────────────────────────┘
                   │Ya
                   ▼
        Tingkat akun berubah tanpa pembayaran nyata
                   ▼
        Pesan: ini simulasi + fitur tingkat baru terbuka
                   ▼
                Selesai
```

---

## 4. P1: Memuat Halaman

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒         │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ▒▒▒▒▒▒▒▒               │  │
│  ├────────────────────────┤  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒        │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒           │  │
│  │ ▒▒▒▒▒▒▒▒▒▒▒▒▒▒         │  │
│  └────────────────────────┘  │
└──────────────────────────────┘
```

**Perilaku**
- Skeleton loader saat sistem memuat daftar paket, fitur tiap paket, dan paket yang sedang dipakai pengguna.
- Hasil: berhasil → P3; gagal → P2.
- Flowchart memulai dari kondisi **pengguna sudah login**. Jika sesi ternyata habis, lihat bagian 11 (usulan).

---

## 5. P2: Halaman Gagal Dimuat

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│                              │
│            ⚠                 │
│                              │
│   Halaman paket gagal        │
│   dimuat                     │
│                              │
│   Periksa koneksi internet   │
│   Anda lalu coba lagi.       │
│                              │
│      [    Coba lagi    ]     │
│                              │
└──────────────────────────────┘
```

**Perilaku**
- Pesan error dan tombol **Coba lagi** (sesuai flowchart).
- **Coba lagi** membuka ulang halaman paket (kembali ke P1), sesuai panah pada flowchart.
- Klik ganda pada Coba lagi tidak memicu dua permintaan (tombol nonaktif selama memuat).

---

## 6. P3: Halaman Paket (Perbandingan)

Muncul jika halaman **berhasil dimuat**. Satu halaman yang digulir. Di ponsel, tiap paket tampil sebagai kartu (usulan); di layar lebar, paket tampil sebagai **tabel** (lihat bagian 12).

### P3a: Keterangan, paket Anda, dan paket berikutnya

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ⓘ Pembayaran nyata     │  │
│  │ belum tersedia.        │  │
│  │ Upgrade di sini hanya  │  │
│  │ simulasi.              │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ FREE      ✓ Paket Anda │  │
│  ├────────────────────────┤  │
│  │ ✓ Readiness score      │  │
│  │ ✗ Rincian temuan       │  │
│  │ ✗ Sesi konsultasi      │  │
│  │ ✗ Pendampingan daftar  │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ PREMIUM                │  │
│  ├────────────────────────┤  │
│  │ ✓ Readiness score      │  │
│  │ ✓ Rincian temuan       │  │
│  │ ✗ Sesi konsultasi      │  │
│  │ ✗ Pendampingan daftar  │  │
│  │ [       Pilih       ]  │  │
│  └────────────────────────┘  │
│    ▼ (gulir)                 │
└──────────────────────────────┘
```

### P3b: Paket tertinggi (gulir ke bawah)

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ CONSULTING             │  │
│  ├────────────────────────┤  │
│  │ ✓ Readiness score      │  │
│  │ ✓ Rincian temuan       │  │
│  │ ✓ Sesi konsultasi      │  │
│  │ ✗ Pendampingan daftar  │  │
│  │ [       Pilih       ]  │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ FULL-SERVICE           │  │
│  ├────────────────────────┤  │
│  │ ✓ Readiness score      │  │
│  │ ✓ Rincian temuan       │  │
│  │ ✓ Sesi konsultasi      │  │
│  │ ✓ Pendampingan daftar  │  │
│  │ [       Pilih       ]  │  │
│  └────────────────────────┘  │
│                              │
│    — Selesai —               │
└──────────────────────────────┘
```

**Perilaku**
- Tampil **keempat paket**: FREE, PREMIUM, CONSULTING, dan FULL-SERVICE, masing-masing **beserta fitur**. Fitur disusun dengan urutan yang sama di semua paket supaya mudah dibandingkan.
- Paket yang **sedang dipakai ditandai** jelas (contoh: "✓ Paket Anda"), tidak hanya dengan warna.
- **Keterangan "pembayaran nyata belum tersedia"** tampil di bagian atas halaman, sebelum pengguna menekan Pilih (usulan penempatan; flowchart hanya menyebut tampil bersama penanda paket). Teks akhirnya perlu redaksi dari tim produk.
- Tombol **Pilih hanya muncul pada paket yang lebih tinggi** dari paket pengguna. Paket yang sedang dipakai dan paket yang lebih rendah **tidak** punya tombol Pilih. Contoh pada wireframe: pengguna di FREE, sehingga PREMIUM, CONSULTING, dan FULL-SERVICE punya tombol Pilih.
- **Hanya membandingkan** berarti pengguna cukup membaca dan keluar. Tidak ada tombol khusus dan tidak ada data yang berubah.
- Nama fitur di wireframe hanya **contoh**. Dua baris pertama dapat dipertanggungjawabkan dari US-32 (skor tampil di semua paket, rincian temuan dan saran hanya untuk PREMIUM atau lebih tinggi). Dua baris lainnya (sesi konsultasi, pendampingan daftar) adalah tebakan dari nama paket dan harus diganti dengan fitur sebenarnya.
- Harga tidak ditampilkan karena pembayaran nyata belum tersedia (lihat Pertanyaan Terbuka no. 3).

**Aturan tombol Pilih menurut paket yang sedang dipakai**

| Paket sekarang | Paket yang menampilkan tombol Pilih |
|----------------|-------------------------------------|
| FREE | PREMIUM, CONSULTING, FULL-SERVICE |
| PREMIUM | CONSULTING, FULL-SERVICE |
| CONSULTING | FULL-SERVICE |
| FULL-SERVICE | Tidak ada. Tampilkan "Anda sudah berada di paket tertinggi" (usulan) |

---

## 7. P4: Ringkasan Paket & Konfirmasi Upgrade Simulasi

```
┌──────────────────────────────┐
│  ←  Konfirmasi Upgrade       │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ RINGKASAN (SIMULASI)   │  │
│  ├────────────────────────┤  │
│  │ Paket saat ini: FREE   │  │
│  │ Paket baru: PREMIUM    │  │
│  ├────────────────────────┤  │
│  │ Fitur yang terbuka     │  │
│  │ • Rincian temuan dan   │  │
│  │   saran perbaikan      │  │
│  └────────────────────────┘  │
│                              │
│  ┌────────────────────────┐  │
│  │ ⓘ Tidak ada pembayaran │  │
│  │ Tingkat akun Anda akan │  │
│  │ berubah (simulasi).    │  │
│  └────────────────────────┘  │
│                              │
│ [Konfirmasi Upgrade simulasi]│
│ [           Batal           ]│
│                              │
└──────────────────────────────┘
```

**Perilaku**
- Muncul setelah pengguna menekan **Pilih** pada paket yang lebih tinggi. Isinya **ringkasan paket** dan tombol **Konfirmasi Upgrade simulasi** (sesuai flowchart).
- Ringkasan memuat paket saat ini, paket baru, dan fitur yang terbuka (usulan: hanya fitur yang bertambah, agar singkat).
- Teks **"Tidak ada pembayaran"** dan label **simulasi** harus terlihat jelas di layar ini, supaya pengguna tidak mengira ada transaksi sungguhan.
- **Batal** → kembali ke halaman paket (langkah **Pilih aksi**). Tidak ada perubahan data.
- **Konfirmasi Upgrade simulasi** → **tingkat akun berubah tanpa pembayaran nyata**, lalu P5.
- Tombol konfirmasi nonaktif setelah ditekan agar tidak terkirim dua kali.
- Bentuknya bisa halaman penuh atau *bottom sheet* di ponsel (usulan). Wireframe menggambarkannya sebagai halaman penuh.

---

## 8. P5: Upgrade Simulasi Berhasil

```
┌──────────────────────────────┐
│  ←  Paket Layanan            │
├──────────────────────────────┤
│                              │
│              ✓               │
│                              │
│    Upgrade simulasi berhasil │
│                              │
│   Ini hanya simulasi. Tidak  │
│   ada pembayaran yang        │
│   diproses.                  │
│                              │
│   Fitur sesuai paket PREMIUM │
│   kini terbuka.              │
│                              │
│         [   Tutup   ]        │
│                              │
└──────────────────────────────┘
```

**Perilaku**
- Pesan bahwa **ini simulasi** dan **fitur sesuai tingkat baru terbuka** (sesuai flowchart). Nama paket dalam pesan mengikuti paket yang dipilih.
- Tombol **Tutup** adalah usulan. Setelah ditutup, pengguna kembali ke halaman paket dengan **penanda "Paket Anda" sudah pindah** ke paket baru.
- Setelah tingkat akun berubah, fitur yang bergantung pada tingkat akun ikut berubah, misalnya rincian temuan dan saran di US-32 yang tadinya terkunci menjadi terbuka untuk PREMIUM atau lebih tinggi.
- Flowchart berakhir di sini (Selesai) dan tidak punya jalur untuk kembali ke paket sebelumnya (lihat Pertanyaan Terbuka no. 4).

---

## 9. Aturan Tampilan Paket & Kata "Simulasi"

- Kata **simulasi** muncul di tiga tempat: banner halaman paket, tombol dan ringkasan konfirmasi, serta pesan keberhasilan. Tujuannya satu: pengguna tidak boleh mengira ada pembayaran nyata.
- Kategori paket dan penanda **"Paket Anda"** memakai teks dan ikon, bukan hanya warna.
- Tombol **Pilih** tidak ditampilkan di paket yang tidak lebih tinggi dari paket sekarang, sehingga pengguna tidak bisa "memilih turun" atau memilih paket yang sama (sesuai flowchart: Pilih pada paket yang lebih tinggi).
- Untuk *screen reader*: "PREMIUM, paket yang lebih tinggi, tombol Pilih" dan "FREE, paket Anda saat ini".

---

## 10. Kriteria Penerimaan

- [ ] Jika halaman gagal dimuat, tampil pesan error dengan **Coba lagi** yang membuka ulang halaman paket.
- [ ] Halaman paket menampilkan **FREE, PREMIUM, CONSULTING, dan FULL-SERVICE** beserta fitur tiap paket.
- [ ] **Paket yang sedang dipakai ditandai** dengan jelas.
- [ ] Tampil **keterangan bahwa pembayaran nyata belum tersedia**.
- [ ] Tombol **Pilih** hanya muncul pada paket yang lebih tinggi dari paket pengguna.
- [ ] Pengguna yang hanya membandingkan dapat keluar tanpa perubahan data apa pun.
- [ ] Menekan **Pilih** menampilkan **ringkasan paket** dan tombol **Konfirmasi Upgrade simulasi**.
- [ ] **Batal** mengembalikan pengguna ke halaman paket tanpa mengubah tingkat akun.
- [ ] **Konfirmasi** mengubah tingkat akun **tanpa pembayaran nyata**.
- [ ] Setelah konfirmasi, tampil pesan bahwa **ini simulasi** dan **fitur sesuai tingkat baru terbuka**.
- [ ] Fitur yang bergantung tingkat akun (contoh: rincian di US-32) ikut sesuai tingkat baru.
- [ ] Kata **simulasi** terlihat di halaman paket, layar konfirmasi, dan pesan keberhasilan.

---

## 11. State Tambahan & Edge Case

| Situasi | Penanganan |
|---------|------------|
| Sesi habis saat membuka halaman paket | Arahkan ke login, lalu kembali ke halaman paket (usulan; flowchart mulai dari sudah login) |
| Gagal saat konfirmasi upgrade | Tampilkan pesan error, tingkat akun tidak berubah, pengguna tetap di layar konfirmasi dengan tombol coba lagi (usulan; tidak ada di flowchart) |
| Klik ganda **Konfirmasi Upgrade simulasi** | Nonaktifkan tombol setelah ditekan; ubah tingkat akun satu kali saja |
| Pengguna sudah di paket tertinggi (FULL-SERVICE) | Tidak ada tombol Pilih; tampilkan keterangan "Anda sudah berada di paket tertinggi" (usulan) |
| Tingkat akun berubah di perangkat lain saat halaman terbuka | Saat konfirmasi, periksa tingkat terbaru; jika berbeda, muat ulang halaman paket dengan penanda yang benar (usulan) |
| Pengguna memilih paket yang sudah tidak lebih tinggi (data berubah) | Tolak dengan pesan dan muat ulang halaman paket |
| Data paket sebagian kosong | Tampilkan paket yang ada; fitur yang kosong diberi "-"; jangan tampilkan tanda ✓ tanpa data |
| Pengguna menutup halaman sebelum konfirmasi | Tidak ada perubahan; tingkat akun tetap |
| Layar kecil | Kartu paket bertumpuk; tombol konfirmasi menempel di bawah; teks tidak terpotong |
| Pengguna *screen reader* | Penanda paket sekarang dan status simulasi dibaca lengkap |

---

## 12. Catatan Responsif (Tablet / Layar Lebar)

Di layar lebar, paket tampil sebagai **tabel perbandingan** (sesuai istilah "tabel" pada flowchart). Kolom fitur di kiri dibuat menempel saat menggulir.

```
┌────────────────────┬─────────────┬─────────────┬─────────────┬─────────────┐
│ Fitur              │     FREE    │   PREMIUM   │  CONSULTING │ FULL-SERVICE│
│                    │ ✓ Paket Anda│  [ Pilih ]  │  [ Pilih ]  │  [ Pilih ]  │
├────────────────────┼─────────────┼─────────────┼─────────────┼─────────────┤
│ Readiness score    │      ✓      │      ✓      │      ✓      │      ✓      │
│ Rincian temuan     │      ✗      │      ✓      │      ✓      │      ✓      │
│ Sesi konsultasi    │      ✗      │      ✗      │      ✓      │      ✓      │
│ Pendampingan daftar│      ✗      │      ✗      │      ✗      │      ✓      │
└────────────────────┴─────────────┴─────────────┴─────────────┴─────────────┘

ⓘ Pembayaran nyata belum tersedia. Upgrade di halaman ini hanya simulasi.
```

Pada layar lebar, tombol **Pilih** berada di bawah nama paket. Layar konfirmasi tampil sebagai kotak dialog di tengah halaman.

---

## 13. Pertanyaan Terbuka

1. **Isi fitur tiap paket:** fitur apa saja yang ada di FREE, PREMIUM, CONSULTING, dan FULL-SERVICE? Fitur di wireframe ini hanya contoh (kecuali rincian temuan, yang mengikuti US-32).
2. **Urutan tingkat paket:** apakah benar FREE < PREMIUM < CONSULTING < FULL-SERVICE? Urutan ini menentukan paket mana yang dianggap "lebih tinggi".
3. **Harga:** apakah harga atau gambaran biaya ditampilkan, atau sengaja tidak ada karena pembayaran nyata belum tersedia?
4. **Sifat simulasi:** apakah perubahan tingkat akun tersimpan permanen atau sementara? Bisakah pengguna kembali ke paket sebelumnya? Flowchart tidak punya jalur turun paket.
5. **Dampak simulasi:** apakah akun yang naik tingkat benar-benar membuka fitur di seluruh sistem (misalnya US-32), dan apakah ini hanya untuk lingkungan percobaan?
6. **CONSULTING dan FULL-SERVICE:** apakah kedua paket berbasis layanan ini juga bisa dipilih langsung lewat simulasi, atau perlu menghubungi tim? Flowchart memperlakukan semua paket sama.
7. **Setelah berhasil:** ke mana pengguna diarahkan setelah menutup pesan (tetap di halaman paket, atau halaman lain)?
8. **Gagal saat konfirmasi:** apakah perlu jalur error? Flowchart tidak menggambarnya.
9. **Pengguna belum login:** apakah halaman paket dapat dilihat tanpa login? Flowchart mulai dari sudah login.
10. **Redaksi keterangan simulasi:** teks "pembayaran nyata belum tersedia" dan "ini simulasi" perlu disetujui tim produk agar tidak menyesatkan.
