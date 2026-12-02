# Deployment Cloudflare — SIP-BPD Desa Pegandekan

## Domain utama

Domain utama SIP-BPD: **https://pegandekan.my.id**

Konfigurasi Wrangler menghubungkan domain apex `pegandekan.my.id` sebagai **Custom Domain** ke Worker `sip-bpd-pegandekan`. Saat deployment, Cloudflare akan membuat DNS record dan sertifikat yang diperlukan, selama zone `pegandekan.my.id` berstatus Active dan tidak ada record CNAME yang bertentangan pada hostname tersebut.

## Arsitektur

Repositori SIP-BPD saat ini berisi aplikasi Google Apps Script. Frontend menggunakan `google.script.run`, sehingga aplikasi tidak dapat dijalankan sebagai static site Cloudflare tanpa migrasi backend.

Cloudflare Worker menjadi pintu masuk di `https://pegandekan.my.id` dan mengarahkan pengguna ke Google Apps Script Web App. Google Sheets tetap menjadi database. Karena mekanismenya redirect, setelah diarahkan alamat browser akan berubah ke URL Google Apps Script.

## Perbaikan error Wrangler

Konfigurasi `wrangler.jsonc` mendefinisikan:
- Worker entry point: `src/worker.js`
- Custom Domain: `pegandekan.my.id`
- Static assets directory: `public`
- Asset binding: `ASSETS`

Perintah deployment:

```bash
npx wrangler deploy
```

## Konfigurasi wajib setelah deployment

1. Pastikan domain `pegandekan.my.id` sudah ditambahkan ke akun Cloudflare dan status zone **Active**.
2. Pastikan nameserver di registrar domain sama persis dengan nameserver yang ditampilkan Cloudflare.
3. Periksa DNS Records. Jika ada CNAME pada hostname akar `pegandekan.my.id`, selesaikan konflik tersebut sebelum membuat Custom Domain. Jangan menghapus record email (MX/TXT) yang masih digunakan.
4. Deploy Worker dari root repositori dengan `npx wrangler deploy`. Konfigurasi Wrangler akan mendaftarkan Custom Domain `pegandekan.my.id`.
5. Buka **Workers & Pages** > Worker `sip-bpd-pegandekan` > **Settings > Variables and Secrets**.
6. Tambahkan variable teks bernama `SIP_BPD_GAS_URL`.
7. Isi dengan URL Web App Google Apps Script yang sudah di-deploy, contoh format:

   `https://script.google.com/macros/s/DEPLOYMENT_ID/exec`

8. Simpan perubahan dan lakukan redeploy bila diminta.
9. Uji `https://pegandekan.my.id`. Pastikan pengalihan menuju halaman login SIP-BPD.

## Jika ingin alamat www

Custom Domain hanya berlaku untuk hostname yang didaftarkan. Jika ingin `www.pegandekan.my.id` juga aktif, tambahkan Custom Domain kedua dengan pola `www.pegandekan.my.id` melalui Wrangler atau dashboard. Saat ini konfigurasi hanya menetapkan domain utama tanpa www.

## Catatan

- Custom Domain memerlukan zone Cloudflare berstatus Active. Cloudflare mengelola DNS record dan sertifikat untuk Custom Domain.
- Jangan masukkan password, token sesi, atau kredensial Google ke variabel publik.
- URL Web App harus menggunakan HTTPS dan berakhiran `/exec`.
- Atur akses Web App sesuai kebijakan keamanan BPD. Jangan membuka akses data internal kepada publik tanpa peninjauan hak akses.
- Cloudflare pada tahap ini bukan pengganti Google Apps Script. Migrasi penuh ke Cloudflare Workers + D1 memerlukan implementasi ulang API, autentikasi, dan akses database.
