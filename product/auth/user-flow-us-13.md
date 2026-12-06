# User Flow: Logout (US-13)

Tujuan: pengguna keluar dari akunnya, agar datanya aman ketika memakai perangkat bersama.
Titik awal: pengguna sudah login dan menekan Logout.
Titik akhir: sesi berakhir dan halaman yang butuh login tidak bisa dibuka tanpa login, atau pengguna yang belum login diarahkan ke halaman login.

```mermaid
flowchart TD
  A([Mulai]) --> B[Pengguna sudah login]
  B --> C[Tekan Logout]
  C --> D[Sesi berakhir]
  D --> E[Tampilkan halaman login]
  E --> F{Coba buka halaman yang butuh login?}
  F -- Tidak --> K([Selesai])
  F -- Ya --> G{Sudah login?}
  G -- Tidak --> H[Arahkan ke halaman login]
  H --> E
  G -- Ya --> I[Halaman terbuka normal]
  I --> K
```

## Terhubung ke

US-13 Logout (F-13). Referensi: Non-Fungsional (keamanan).
Tombol Logout ada di menu akun (US-15 dan US-20), dan halaman login mengikuti alur US-01. Pengalihan ke halaman login juga dipakai oleh menu (US-15) saat pengguna belum login.
Halaman terkait: beranda (US-14), halaman error dan loading (US-23).

## Jalur dan acuan acceptance criteria

| Jalur | Langkah | Acceptance criteria |
| --- | --- | --- |
| J1 | Sudah login, menekan Logout, sesi berakhir dan halaman login tampil | AC1 |
| J2 | Setelah logout, menekan tombol kembali di browser, halaman yang butuh login tidak bisa dibuka dan pengguna diarahkan ke halaman login | AC2 |
| J3 | Belum login, membuka halaman yang butuh login lewat alamat langsung, pengguna diarahkan ke halaman login | AC3 |
| J4 | Setelah logout, tidak membuka halaman lain, alur selesai di halaman login | AC1 |
| J5 | Sudah login membuka halaman yang butuh login, halaman terbuka normal | Tambahan (kebalikan dari J3) |

## Dipakai role lain

- UI/UX: tiap kotak langkah menjadi satu layar atau komponen, yaitu tombol Logout yang mudah ditemukan di menu akun, halaman login setelah keluar, dan arahan ke halaman login bila halaman terlindungi dibuka tanpa login.
- Vibe Coder: keputusan "Sudah login?" menjadi pengecekan sesi di server pada setiap halaman terlindungi, bukan hanya menyembunyikan halaman di tampilan, supaya tombol kembali di browser tidak menampilkan data lama. Logout menghapus sesi di server.
- QA: tiap jalur J1 sampai J5 menjadi minimal satu skenario di `test-cases.xlsx`. Jalur J2 diuji dengan logout lalu menekan tombol kembali, dan J3 diuji dengan membuka alamat halaman terlindungi tanpa login.
