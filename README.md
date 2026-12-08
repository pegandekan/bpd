# SIP-BPD Desa Pegandekan — Versi 1.3

Paket aplikasi SIP-BPD berbasis Google Sheets + Google Apps Script, dengan Cloudflare Worker sebagai alamat masuk/pengarah opsional.

**Portal utama desa:** https://pegandekan.my.id  
**Aplikasi SIP-BPD:** https://bpd.pegandekan.my.id

## Isi aplikasi
- `Code.gs`: backend, autentikasi, hak akses, CRUD, audit log, dan pemeriksaan kesehatan.
- `Index.html`: halaman login dan aplikasi.
- `Styles.html`: desain responsif dan cetak.
- `Client.html`: navigasi, dashboard, formulir, pencarian, cetak, ekspor CSV, dan ganti password.
- `appsscript.json`: manifest Google Apps Script.
- `wrangler.jsonc`, `src/worker.js`, `public/index.html`: konfigurasi Cloudflare Worker.
- `releases/v1.2/`: paket versi sebelumnya.
- `releases/v1.3/`: paket dengan pembuatan password admin awal otomatis dan fitur ganti password.

## Instalasi Google Apps Script

1. Buat Google Sheets baru bernama **Database SIP-BPD Desa Pegandekan**.
2. Dari spreadsheet, buka **Extensions > Apps Script**.
3. Salin isi `Code.gs` ke file Code.gs di editor.
4. Buat file HTML bernama persis `Index`, `Styles`, dan `Client`, lalu salin isi file HTML dari repositori. Jangan menambahkan ekstensi .html pada nama file di editor Apps Script.
5. Pastikan manifest `appsscript.json` menggunakan zona waktu Asia/Jakarta dan runtime V8.
6. Simpan proyek. Pilih fungsi `setupSystem`, jalankan, dan berikan izin. Fungsi ini membuat sheet inti dan 15 buku administrasi.
7. Jalankan `setupAdminAwal` satu kali untuk membuat admin awal otomatis. Buka **Executions / Log eksekusi** dan salin password sementara yang ditampilkan. Username admin adalah `admin`. Password tidak disimpan sebagai teks biasa.
8. Pada login pertama, aplikasi mewajibkan admin mengganti password sementara sebelum dapat memakai dashboard. Password baru minimal 12 karakter. Password baru minimal 12 karakter dan harus dikonfirmasi.
9. Jalankan `systemHealthCheck` dan pastikan hasil `ok: true`.
10. Pilih **Deploy > New deployment > Web app**. Untuk pengujian internal, gunakan **Execute as: Me** dan batasi **Who has access** sesuai kebijakan organisasi.
11. Salin URL Web App yang berakhiran `/exec`.

## Hubungkan Cloudflare dan subdomain SIP-BPD

1. Pastikan zone induk `pegandekan.my.id` sudah ditambahkan ke Cloudflare dan berstatus **Active**.
2. Pastikan nameserver di registrar sama persis dengan nameserver yang diberikan Cloudflare.
3. Periksa DNS record untuk hostname `bpd`. Selesaikan hanya konflik pada `bpd.pegandekan.my.id`; jangan mengubah record domain akar `pegandekan.my.id` yang digunakan portal utama atau record email (MX/TXT).
4. Deploy Worker dari root repositori dengan `npx wrangler deploy`. File `wrangler.jsonc` mengatur Custom Domain `bpd.pegandekan.my.id`.
5. Pada Cloudflare, buka Worker **sip-bpd-pegandekan** > **Settings > Variables and Secrets**.
6. Worker sudah memiliki URL Web App yang dikirim pemilik sebagai alamat bawaan. Variable `SIP_BPD_GAS_URL` hanya diperlukan jika URL Apps Script ingin diganti.
7. Pastikan deployment Worker terbaru selesai, lalu uji `https://bpd.pegandekan.my.id`.

Cloudflare saat ini hanya menjadi pintu masuk/pengarah. Aplikasi berjalan di Google Apps Script karena frontend menggunakan `google.script.run`. Ini bukan reverse proxy penuh dan URL akhir browser akan menuju domain Google Apps Script. Domain akar `pegandekan.my.id` tetap untuk portal utama desa.

## Opsi sinkronisasi menggunakan clasp

Untuk menggunakan clasp, salin `.clasp.example.json` menjadi `.clasp.json`, ganti `scriptId` dengan ID proyek Apps Script milik Anda, lalu jalankan:

```bash
npm install
npx clasp login
npx clasp push
```

Jangan commit `.clasp.json` yang berisi ID proyek pribadi ke repositori publik. Pastikan file HTML Apps Script bernama `Index`, `Styles`, dan `Client`.

## Catatan keamanan dan kesiapan

- Jangan menaruh password atau token sesi di konfigurasi Cloudflare.
- Batasi akses Web App untuk data administrasi internal. Jangan pilih akses publik tanpa audit keamanan.
- Jalankan pengujian login, hak akses setiap role, tambah, ubah, hapus, pencarian, cetak, dan ekspor sebelum memasukkan data resmi.
- Kode belum dapat diuji pada akun Google pemilik karena spreadsheet dan proyek Apps Script pengguna belum disediakan/ditautkan.
- Versi 1.2 merupakan paket konfigurasi dan deployment; bukan klaim bahwa aplikasi telah live atau bahwa migrasi backend ke Cloudflare telah selesai.

## Versi
- 1.3 — password admin awal dibuat acak dan hanya ditampilkan satu kali; fitur ganti password ditambahkan ke antarmuka.
