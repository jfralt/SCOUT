# User Stories

## US-13 Logout (F-13)
- Prioritas: Must | Ukuran: S | Sprint: minggu ini
- Sebagai pengguna, saya ingin keluar dari akun saya, agar data saya aman
  ketika memakai perangkat bersama.

### Acceptance Criteria
1. Given saya sudah login, When saya menekan Logout, Then sesi berakhir dan
   saya kembali ke halaman login.
2. Given saya sudah logout, When saya menekan tombol kembali di browser,
   Then halaman yang butuh login tidak bisa dibuka.
3. Given saya belum login, When saya membuka halaman yang butuh login,
   Then saya diarahkan ke halaman login.

### Referensi: Non-Fungsional (keamanan)
