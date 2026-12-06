# Wireframe US-13: Keluar dari Akun (Logout)

## User Story

> **Sebagai** pengguna,
> **saya ingin** keluar dari akun saya,
> **agar** data saya aman ketika memakai perangkat bersama.

**Aktor:** Pengguna (semua jenis akun, bukan hanya calon penerbit)
**Sistem:** SCOUT
**Platform utama:** Ponsel (mobile-first)
**Sumber alur:** Flowchart US-13 (`flowchart-us-13`)
**Berkaitan dengan:** semua halaman yang butuh login (US-06, US-09, US-11, US-32, US-38), dan halaman login yang sama seperti di US-17

> Yang berasal dari flowchart: pemeriksaan **sudah login**, tombol **Logout**, **sesi berakhir**, **halaman login tampil**, pemeriksaan **tombol kembali di browser**, **browser membuka halaman yang butuh login**, pemeriksaan **sesi aktif**, **arahkan ke halaman login** (sesi tidak aktif), dan **halaman terbuka** (sesi aktif).
> Yang merupakan **usulan** saya: letak tombol Logout, tata letak, teks pesan ("Anda telah keluar"), keadaan sedang keluar, dan penanganan edge case. **Flowchart tidak menyebut konfirmasi sebelum keluar**, jadi wireframe ini tidak menambahkannya.

---

## 1. Ringkasan Aturan dari Flowchart

| Urutan | Pemeriksaan | Hasil |
|--------|-------------|-------|
| 1 | **Sudah login?** | Ya: pengguna menekan **Logout**. Belum: tidak ada tombol Logout; alur langsung ke pemeriksaan saat browser membuka halaman yang butuh login |
| 2 | Setelah **Logout** | **Sesi berakhir** → tampil halaman login |
| 3 | **Tekan tombol kembali di browser?** | Tidak: Selesai. Ya: browser mencoba membuka halaman yang butuh login |
| 4 | **Sesi aktif?** | Tidak: **arahkan ke halaman login** → Selesai. Ya: **halaman terbuka** → Selesai |

> Inti dari user story "data aman di perangkat bersama" ada di langkah 3 dan 4. Setelah logout, **tombol kembali di browser tidak boleh menampilkan halaman yang berisi data pengguna sebelumnya**. Sesi sudah berakhir, jadi pengguna diarahkan ke halaman login.

**Jalur keluar dari akun**
1. Pengguna yang sudah login menekan **Logout**
2. **Sesi berakhir**
3. Tampil **halaman login**
4. **Menekan tombol kembali di browser?**
   - **Tidak** → Selesai
   - **Ya** → browser mencoba membuka halaman yang butuh login → **Sesi aktif?**
     - **Tidak** (sesi sudah berakhir) → **arahkan ke halaman login** → Selesai
     - **Ya** → halaman terbuka → Selesai

**Jalur pengguna belum login**
1. Pengguna yang belum login membuka halaman yang butuh login
2. **Sesi aktif?** Tidak → **arahkan ke halaman login** → Selesai

---

## 2. Pemetaan Flowchart ke Layar

| # | Node Flowchart | Layar / State | Bagian |
|---|----------------|---------------|--------|
| 1 | Sudah login? = Ya → Tekan tombol Logout | **L1** Menu akun dengan tombol Logout | 4 |
| 2 | Sesi berakhir | **L2** Sedang keluar (peralihan singkat) | 5 |
| 3 | Tampil halaman login | **L3** Halaman login setelah keluar | 6 |
| 4 | Tekan tombol kembali di browser? = Ya → Browser membuka halaman yang butuh login | Tidak ada layar sendiri (aksi di peramban) | 7 |
| 5 | Sesi aktif? = Tidak → Arahkan ke halaman login | **L4** Halaman login karena sesi tidak aktif | 7 |
| 6 | Sesi aktif? = Ya → Halaman terbuka | Halaman yang dituju terbuka seperti biasa | 7 |
| 7 | Sudah login? = Belum → Browser membuka halaman yang butuh login | **L4** (sesi tidak aktif) | 7 |

---

## 3. Diagram Alur Ringkas

```
Mulai
  ▼
Sudah login?
  │Ya                                  │Belum
  ▼                                    │
Tekan tombol Logout                    │
  ▼                                    │
Sesi berakhir                          │
  ▼                                    │
Tampil halaman login                   │
  ▼                                    │
Tekan tombol kembali di browser?       │
  │Tidak              │Ya              │
  ▼                   ▼                ▼
Selesai       Browser membuka halaman yang butuh login
                              ▼
                         Sesi aktif?
                    │Tidak          │Ya
                    ▼               ▼
            Arahkan ke         Halaman terbuka
            halaman login           ▼
                  ▼              Selesai
               Selesai
```

---

## 4. L1: Menu Akun dengan Tombol Logout

```
┌──────────────────────────────┐
│  ←  Akun                     │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ Nama Pengguna          │  │
│  │ nama@contoh.id         │  │
│  ├────────────────────────┤  │
│  │ (menu akun lain yang   │  │
│  │ sudah ada)             │  │
│  └────────────────────────┘  │
│                              │
│  [         Logout          ] │
└──────────────────────────────┘
```

**Perilaku**
- Tombol **Logout** hanya tampil untuk pengguna yang **sudah login** (sesuai flowchart: pemeriksaan sudah login lebih dulu).
- Tombol berada di menu akun yang mudah dijangkau dari halaman mana pun (usulan; letak sebenarnya belum diketahui, lihat Pertanyaan Terbuka no. 1).
- Tombol memakai teks **Logout** seperti pada flowchart. Teks akhir bisa berbeda, misalnya "Keluar".
- Menekan **Logout** **langsung mengakhiri sesi**. Flowchart tidak menggambarkan konfirmasi (misalnya "Keluar dari akun?"), jadi wireframe tidak menambahkannya.
- Isi menu akun lain dalam wireframe hanya penanda ("menu akun lain yang sudah ada").
- Tombol dinonaktifkan sesaat setelah ditekan agar tidak terkirim dua kali.

---

## 5. L2: Sedang Keluar

```
┌──────────────────────────────┐
│  ←  Akun                     │
├──────────────────────────────┤
│                              │
│              ◌               │
│                              │
│      Sedang keluar...        │
│    Mengakhiri sesi Anda.     │
│                              │
└──────────────────────────────┘
```

**Perilaku**
- Peralihan singkat saat sistem **mengakhiri sesi** (sesuai flowchart: sesi berakhir).
- Layar ini usulan. Jika proses sangat cepat, layar bisa dilewati dan pengguna langsung melihat halaman login.
- **Data pengguna tidak lagi ditampilkan** di layar ini. Nama dan email pada menu akun disembunyikan begitu proses keluar dimulai.
- Hasil: sesi berakhir → L3.

---

## 6. L3: Halaman Login Setelah Keluar

```
┌──────────────────────────────┐
│  Masuk                       │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ✓ Anda telah keluar    │  │
│  │ dari akun.             │  │
│  └────────────────────────┘  │
│                              │
│  Email                       │
│  ┌────────────────────────┐  │
│  │                        │  │
│  └────────────────────────┘  │
│  Kata sandi                  │
│  ┌────────────────────────┐  │
│  │                        │  │
│  └────────────────────────┘  │
│                              │
│  [          Masuk          ] │
└──────────────────────────────┘
```

**Perilaku**
- Setelah **sesi berakhir**, tampil **halaman login** (sesuai flowchart). Halaman ini kemungkinan sama dengan halaman login yang dipakai di wireframe lain.
- Pesan "Anda telah keluar dari akun" membantu pengguna yakin bahwa logout berhasil (usulan).
- **Kolom email dan kata sandi kosong.** Tidak ada data pengguna sebelumnya yang tersisa di layar, karena perangkat dipakai bersama.
- Aplikasi tidak menyimpan kata sandi di perangkat. Fitur simpan kata sandi milik peramban di luar kendali aplikasi.
- Tidak ada tombol kembali dalam keadaan "sudah login" dari halaman ini. Halaman ini tidak menampilkan data akun apa pun.

---

## 7. L4: Tombol Kembali di Browser dan Halaman yang Butuh Login

```
┌──────────────────────────────┐
│  Masuk                       │
├──────────────────────────────┤
│  ┌────────────────────────┐  │
│  │ ⓘ Silakan masuk untuk  │  │
│  │ melanjutkan.           │  │
│  └────────────────────────┘  │
│                              │
│  Email                       │
│  ┌────────────────────────┐  │
│  │                        │  │
│  └────────────────────────┘  │
│  Kata sandi                  │
│  ┌────────────────────────┐  │
│  │                        │  │
│  └────────────────────────┘  │
│                              │
│  [          Masuk          ] │
└──────────────────────────────┘
```

**Perilaku**
- Pengguna menekan **tombol kembali di browser** setelah logout. Peramban mencoba membuka **halaman yang butuh login** (sesuai flowchart).
- Sistem memeriksa **apakah sesi aktif**:
  - **Tidak aktif** (kasus setelah logout) → pengguna **diarahkan ke halaman login** (layar ini). Selesai.
  - **Aktif** → **halaman terbuka** seperti biasa. Selesai.
- Pesan "Silakan masuk untuk melanjutkan" menjelaskan kenapa pengguna ada di halaman login (usulan).
- **Halaman yang berisi data pengguna tidak boleh sempat tampil**, bahkan sekejap. Peramban tidak boleh menampilkan salinan halaman lama dari penyimpanan sementara (cache) tanpa memeriksa sesi dulu. Ini inti dari tujuan "data aman di perangkat bersama".
- Aturan yang sama berlaku bagi **pengguna yang belum login** dan membuka halaman yang butuh login lewat alamat langsung (jalur "Belum" pada flowchart).
- Tombol maju di browser diperlakukan sama seperti tombol kembali (usulan).
- Jika pengguna **tidak menekan tombol kembali**, alur selesai di L3.

---

## 8. Aturan Keamanan & Tampilan

- Setelah logout, **tidak ada data pengguna** yang tampil di layar mana pun: nama, email, skor, daftar dokumen, status paket, atau isi form.
- Pemeriksaan sesi dilakukan **di sisi sistem** sebelum data dikirim, bukan hanya di tampilan.
- Pesan tentang status keluar memakai teks dan ikon, tidak hanya warna, dan diumumkan oleh *screen reader*.
- Layar login setelah logout tidak boleh berisi kolom yang sudah terisi.
- Pesan di L3 dan L4 netral dan singkat. Tidak ada kata yang menyalahkan pengguna.

---

## 9. Kriteria Penerimaan

- [ ] Pengguna yang **sudah login** melihat tombol **Logout**; pengguna yang belum login tidak melihatnya.
- [ ] Menekan **Logout** mengakhiri sesi dan menampilkan **halaman login**.
- [ ] Setelah logout, menekan **tombol kembali di browser** tidak menampilkan halaman yang berisi data pengguna; pengguna **diarahkan ke halaman login**.
- [ ] Pengguna yang belum login dan membuka halaman yang butuh login **diarahkan ke halaman login**.
- [ ] Jika sesi masih **aktif**, halaman yang dituju terbuka seperti biasa.
- [ ] Kolom email dan kata sandi di halaman login kosong setelah logout.
- [ ] Tidak ada data pengguna yang sempat tampil sebelum pengalihan ke halaman login.
- [ ] Menekan Logout dua kali tidak menimbulkan error.

---

## 10. State Tambahan & Edge Case

| Situasi | Penanganan |
|---------|------------|
| Tombol kembali atau maju setelah logout | Periksa sesi sebelum menampilkan halaman; sesi tidak aktif → halaman login (sesuai flowchart) |
| Logout di satu tab, tab lain masih terbuka | Saat pengguna berinteraksi di tab lain, sesi diperiksa dan pengguna diarahkan ke halaman login (usulan) |
| Logout gagal karena jaringan | Flowchart tidak menggambarkannya. Usulan: sesi di perangkat ini tetap diakhiri dan halaman login ditampilkan, lalu pemutusan sesi di sisi sistem diulang (Pertanyaan Terbuka no. 4) |
| Sesi berakhir sendiri (kedaluwarsa) | Perlakukan sama seperti tidak aktif: arahkan ke halaman login dengan pesan "Sesi Anda telah berakhir" (usulan) |
| Klik ganda **Logout** | Nonaktifkan tombol setelah ditekan; sesi diakhiri sekali |
| Ada isian form yang belum dikirim saat logout | Isian dibuang dan tidak disimpan di perangkat (usulan; perlu keputusan) |
| Setelah login ulang di perangkat yang sama | Data pengguna sebelumnya tidak boleh muncul; halaman tujuan setelah login perlu diputuskan (Pertanyaan Terbuka no. 5) |
| Peramban menyimpan kata sandi | Di luar kendali aplikasi; usulan: tampilkan saran memakai jendela pribadi di perangkat bersama |
| Layar kecil | Tombol Logout dapat dijangkau dari menu akun; tidak tersembunyi di menu yang dalam |
| Pengguna *screen reader* | "Anda telah keluar dari akun" diumumkan saat halaman login tampil |

---

## 11. Catatan Responsif (Tablet / Layar Lebar)

```
┌──────────────────────────────────────────────────────────────┐
│ SCOUT                                      [Avatar ▾]        │
├──────────────────────────────────────────────────────────────┤
│                                        ┌──────────────────┐  │
│                                        │ Nama Pengguna    │  │
│                                        │ nama@contoh.id   │  │
│                                        ├──────────────────┤  │
│                                        │ Logout           │  │
│                                        └──────────────────┘  │
│                                                              │
│ (isi halaman yang sedang dibuka)                             │
└──────────────────────────────────────────────────────────────┘
```

Di layar lebar, tombol **Logout** berada di menu akun pada bilah atas (klik avatar). Halaman login setelah keluar tampil di tengah halaman dengan lebar terbatas.

---

## 12. Pertanyaan Terbuka

1. **Letak dan teks tombol:** di mana tombol Logout berada (menu akun, bilah atas, atau pengaturan), apakah tersedia di semua halaman, dan apakah teksnya "Logout" atau "Keluar"?
2. **Konfirmasi:** apakah perlu konfirmasi "Keluar dari akun?" Flowchart langsung mengakhiri sesi tanpa konfirmasi.
3. **Cakupan logout:** apakah logout hanya mengakhiri sesi di perangkat ini, atau di semua perangkat tempat akun masuk?
4. **Logout gagal:** apa yang terjadi jika permintaan logout gagal (jaringan terputus)? Flowchart tidak menggambarkannya, padahal ini penting di perangkat bersama.
5. **Setelah login ulang:** ke halaman mana pengguna diarahkan, ke halaman yang tadi dituju atau ke beranda? Wireframe lain (misalnya US-06) mengasumsikan kembali ke halaman semula.
6. **Pesan di halaman login:** apakah perlu pesan "Anda telah keluar" dan "Silakan masuk untuk melanjutkan"? Flowchart hanya menyebut halaman login.
7. **Sesi kedaluwarsa:** apakah ada batas waktu tidak aktif yang mengakhiri sesi otomatis? Flowchart tidak menyebutnya, padahal relevan untuk perangkat bersama.
8. **Data di perangkat:** apakah data yang tersimpan di perangkat (cache atau draf isian) dihapus saat logout?
9. **Banyak tab:** bagaimana perilaku tab lain yang masih terbuka setelah logout?
10. **Semua jenis akun:** apakah logout sama untuk semua tingkat paket dan peran (calon penerbit, konsultan, dan lainnya)?
