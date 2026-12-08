# SIP-BPD Desa Pegandekan — Versi 1.5

Paket aplikasi SIP-BPD berbasis Google Sheets + Google Apps Script, dengan Cloudflare Worker menyajikan website publik dari folder `public`.

**Portal utama desa:** https://pegandekan.my.id  
**Aplikasi SIP-BPD:** https://bpd.pegandekan.my.id

## Isi aplikasi
- `Code.gs`: backend khusus pengguna internal BPD (Admin BPD, Ketua BPD, Anggota BPD), autentikasi, hak akses, CRUD, audit log, dan pemeriksaan kesehatan.
- `Index.html`: halaman login dan aplikasi.
- `Styles.html`: desain responsif dan cetak.
- `Client.html`: navigasi, dashboard, formulir, pencarian, cetak, ekspor CSV, dan ganti password.
- `appsscript.json`: manifest Google Apps Script.
- `wrangler.jsonc`, `src/worker.js`, `public/index.html`, `public/app.html`: website informasi dan dashboard internal BPD; Worker meneruskan API same-origin ke Apps Script.
- `releases/v1.2/`: paket versi sebelumnya.
- `releases/v1.3/`: paket dengan pembuatan password admin awal otomatis dan fitur ganti password.

## Pembaruan backend Apps Script yang sudah digunakan

1. Buka proyek Apps Script yang terhubung ke Google Sheets SIP-BPD yang sekarang. **Jangan membuat spreadsheet baru dan jangan menjalankan setup ulang** jika data lama sudah ada.
2. Ganti isi file `Code.gs` dengan versi terbaru dari repositori ini. Fungsi `doPost(e)` menambahkan API JSON untuk Worker; data tetap disimpan di Google Sheets.
3. Simpan proyek dan pastikan tidak ada kesalahan sintaks.
4. Pilih **Deploy > Manage deployments > Edit** pada deployment Web App yang URL-nya dipakai di `GAS_URL`.
5. Pada Version, pilih **New version**, lalu deploy. Pertahankan URL Web App yang sama bila deployment tersebut diedit.
6. Untuk dipanggil Worker, Web App perlu disetel **Execute as: Me** dan **Who has access: Anyone**. Artinya endpoint dapat dijangkau dari internet; operasi data tetap memerlukan login dan token sesi SIP-BPD. Jangan membagikan token, password, atau spreadsheet kepada pihak lain.
7. Jika URL `/exec` berubah, perbarui nilai `GAS_URL` di `wrangler.jsonc`.

Untuk pemasangan baru, buat Google Sheets baru, salin `Code.gs`, lalu jalankan `setupSystem()` satu kali dan `setupAdminAwal()` satu kali. Jangan jalankan `setupAdminAwal()` pada database yang sudah memiliki akun.

## Hubungkan Cloudflare dan subdomain SIP-BPD

1. Pastikan zone induk `pegandekan.my.id` aktif di Cloudflare.
2. Pastikan konfigurasi Custom Domain `bpd.pegandekan.my.id` tetap terpasang pada Worker `sip-bpd-pegandekan`.
3. Periksa DNS hanya untuk hostname `bpd`; jangan mengubah record domain akar atau record email.
4. Setelah perubahan GitHub, deploy ulang Worker dari root repositori dengan `npx wrangler deploy`.
5. Uji beranda `https://bpd.pegandekan.my.id`, lalu buka `https://bpd.pegandekan.my.id/app.html` untuk login dashboard.

Worker menyajikan website dari folder `public`, menyediakan endpoint `/api` pada domain yang sama, lalu meneruskan POST JSON ke Apps Script. Pengunjung tetap berada di domain SIP-BPD; tidak menggunakan iframe dan tidak diarahkan ke halaman Google Apps Script. Nilai `GAS_URL` harus menunjuk ke deployment Web App terbaru.

## Opsi sinkronisasi menggunakan clasp

Untuk menggunakan clasp, salin `.clasp.example.json` menjadi `.clasp.json`, ganti `scriptId` dengan ID proyek Apps Script milik Anda, lalu jalankan:

```bash
npm install
npx clasp login
npx clasp push
```

Jangan commit `.clasp.json` yang berisi ID proyek pribadi ke repositori publik. Pastikan file HTML Apps Script bernama `Index`, `Styles`, dan `Client`.

## Catatan keamanan dan kesiapan

- Jangan menyimpan password pengguna atau token sesi di konfigurasi Cloudflare maupun GitHub.
- Web App dengan akses **Anyone** dapat menerima permintaan dari internet. Gunakan hanya untuk endpoint API ini, jangan menaruh data rahasia pada respons publik, dan pastikan seluruh operasi selain login memerlukan token sesi.
- Google Sheets tetap harus privat; jangan mengubah izin berbagi spreadsheet menjadi publik.
- Sebelum penggunaan resmi, uji login, kewajiban ganti password pertama, hak akses Admin BPD/Ketua BPD/Anggota BPD, tambah, ubah, hapus, dan pencarian.
- Kode dan konfigurasi di GitHub belum membuktikan bahwa deployment Apps Script atau Cloudflare di akun pemilik sudah diperbarui. Lakukan langkah deployment di atas dan uji langsung pada domain.

## Versi
- 1.4 — halaman publik difokuskan pada informasi BPD dan informasi umum desa; peran aplikasi dibatasi untuk Admin BPD, Ketua BPD, dan Anggota BPD.\n- 1.3 — password admin awal dibuat acak dan hanya ditampilkan satu kali; fitur ganti password ditambahkan ke antarmuka.
