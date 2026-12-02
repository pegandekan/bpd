# Deployment Cloudflare — SIP-BPD Desa Pegandekan

## Pembagian domain

- Portal utama Desa Pegandekan: **https://pegandekan.my.id**
- Aplikasi SIP-BPD: **https://bpd.pegandekan.my.id**

Subdomain `bpd.pegandekan.my.id` diarahkan ke Cloudflare Worker `sip-bpd-pegandekan`. Domain utama `pegandekan.my.id` tetap disediakan untuk portal utama desa dan tidak diambil alih oleh Worker SIP-BPD.

## Arsitektur

Repositori SIP-BPD saat ini berisi aplikasi Google Apps Script. Frontend menggunakan `google.script.run`, sehingga aplikasi tidak dapat dijalankan sebagai static site Cloudflare tanpa migrasi backend.

Cloudflare Worker menjadi pintu masuk di `https://bpd.pegandekan.my.id` dan mengarahkan pengguna ke Google Apps Script Web App. Google Sheets tetap menjadi database. Karena mekanismenya redirect, setelah diarahkan alamat browser akan berubah ke URL Google Apps Script.

## Konfigurasi Wrangler

File `wrangler.jsonc` mendefinisikan:
- Worker entry point: `src/worker.js`
- Custom Domain: `bpd.pegandekan.my.id`
- Static assets directory: `public`
- Asset binding: `ASSETS`

Perintah deployment dari root repositori:

```bash
npx wrangler deploy
```

## Langkah konfigurasi

1. Pastikan zone induk `pegandekan.my.id` sudah ditambahkan ke akun Cloudflare dan berstatus **Active**.
2. Pastikan nameserver di registrar domain sama persis dengan nameserver yang ditampilkan Cloudflare.
3. Buka **DNS > Records** dan periksa hostname `bpd`. Hapus atau ubah hanya record `bpd` yang bertentangan setelah dipastikan tidak digunakan layanan lain. Jangan mengubah record untuk domain akar `pegandekan.my.id` atau record email (MX/TXT) yang masih digunakan portal/desa.
4. Deploy Worker dari root repositori dengan `npx wrangler deploy`. Konfigurasi Wrangler akan mendaftarkan Custom Domain `bpd.pegandekan.my.id`.
5. Buka **Workers & Pages** > Worker `sip-bpd-pegandekan` > **Settings > Variables and Secrets**.
6. Tambahkan variable teks bernama `SIP_BPD_GAS_URL`.
7. Isi dengan URL Web App Google Apps Script yang sudah di-deploy, contoh format:

   `https://script.google.com/macros/s/DEPLOYMENT_ID/exec`

8. Simpan perubahan dan lakukan redeploy bila diminta.
9. Uji `https://bpd.pegandekan.my.id`. Pastikan pengalihan menuju halaman login SIP-BPD.

## Catatan

- Custom Domain memerlukan zone induk Cloudflare berstatus Active. Cloudflare mengelola DNS record dan sertifikat untuk Custom Domain.
- Jangan masukkan password, token sesi, atau kredensial Google ke variabel publik.
- URL Web App harus menggunakan HTTPS dan berakhiran `/exec`.
- Atur akses Web App sesuai kebijakan keamanan BPD. Jangan membuka akses data internal kepada publik tanpa peninjauan hak akses.
- Cloudflare pada tahap ini bukan pengganti Google Apps Script. Migrasi penuh ke Cloudflare Workers + D1 memerlukan implementasi ulang API, autentikasi, dan akses database.
