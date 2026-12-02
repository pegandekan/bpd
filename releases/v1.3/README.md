# SIP-BPD Desa Pegandekan — Paket Versi 1.3

Paket rilis Google Apps Script untuk SIP-BPD Desa Pegandekan.

## Fitur admin versi 1.3
- Saat instalasi pertama, jalankan fungsi `createInitialAdminWizard` dari editor Apps Script.
- Masukkan nama administrator. Sistem membuat password acak unik untuk username `admin`.
- Password awal ditampilkan satu kali melalui dialog Apps Script. Catat dengan aman; password tidak disimpan sebagai teks biasa dan tidak dapat ditampilkan kembali.
- Setelah login, gunakan tombol **Ganti Password** di header aplikasi. Password lama harus diverifikasi; password baru minimal 12 karakter dan harus dikonfirmasi.
- Pembuatan akun admin awal menggunakan helper privat agar tidak dapat dipanggil langsung dari browser aplikasi.

## Instalasi singkat
1. Buat Google Sheets baru dan buka **Extensions > Apps Script**.
2. Salin `Code.gs`, `Index.html`, `Styles.html`, dan `Client.html` ke proyek Apps Script. Nama file HTML di editor Apps Script adalah `Index`, `Styles`, dan `Client` (tanpa ekstensi).
3. Pastikan manifest `appsscript.json` terpasang.
4. Jalankan `setupSystem`.
5. Jalankan `createInitialAdminWizard`, lalu simpan password yang ditampilkan.
6. Jalankan `systemHealthCheck` dan deploy sebagai Web App sesuai kebijakan akses organisasi.

Lihat [README utama](../../README.md) untuk panduan Cloudflare Worker, clasp, dan catatan deployment.

**Catatan:** paket ini sudah tersimpan di GitHub, tetapi belum dipasang atau diuji pada spreadsheet dan proyek Apps Script milik pengguna.
