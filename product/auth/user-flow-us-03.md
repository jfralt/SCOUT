# User Flow: Melihat Checklist Dokumen per Penyelenggara (US-03)

Tujuan: pemilik UKM calon penerbit melihat daftar dokumen yang dibutuhkan penyelenggara SCF pilihannya, agar tahu dokumen apa yang harus disiapkan.
Titik awal: pengguna login dan membuka halaman checklist dokumen.
Titik akhir: daftar dokumen beserta statusnya tampil, atau pengguna diarahkan melengkapi profil dulu.

```mermaid
flowchart TD
  A([Mulai]) --> B[Login]
  B --> C[Buka halaman checklist dokumen]
  C --> D{Berhasil dimuat?}
  D -- Tidak --> E[Tampil halaman error dan tombol Coba Lagi]
  E --> C
  D -- Ya --> F{Profil sudah terisi?}
  F -- Tidak --> G[Arahkan ke halaman profil]
  G --> H[Lengkapi profil]
  H --> F
  F -- Ya --> I{Penyelenggara tujuan sudah dipilih?}
  I -- Tidak --> J[Pilih penyelenggara tujuan]
  J --> K[Tampilkan daftar dokumen yang dibutuhkan penyelenggara dengan status tiap dokumen, status awal belum ada]
  I -- Ya --> K
  K --> L{Ganti penyelenggara?}
  L -- Ya --> J
  L -- Tidak --> Z([Selesai])
```
