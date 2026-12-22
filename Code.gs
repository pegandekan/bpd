/**
 * SIP-BPD Desa Pegandekan
 * Backend Google Apps Script + Google Sheets
 * Revisi perbaikan: 8 Desember 2026
 *
 * PENTING:
 * - Jalankan setupSystem() satu kali dari Apps Script yang terikat ke Google Sheets.
 * - Jalankan setupAdminAwal() satu kali untuk membuat akun admin otomatis.
 * - Password sementara ditampilkan pada Execution log; salin dan simpan dengan aman.
 */

const APP = Object.freeze({
  TITLE: 'SIP-BPD Desa Pegandekan',
  TZ: 'Asia/Jakarta',
  SESSION_TTL: 21600,
  SPREADSHEET_KEY: 'SIP_BPD_SPREADSHEET_ID'
});

const ROLES = ['Admin BPD', 'Ketua BPD', 'Anggota BPD'];

const CORE = {
  Pengaturan: ['Key', 'Value'],
  Pengguna: ['ID', 'Nama', 'Username', 'PasswordHash', 'Salt', 'Role', 'Aktif', 'DibuatPada'],
  Aspirasi: ['ID', 'Tanggal', 'Nama', 'Kontak', 'Kategori', 'IsiAspirasi', 'Status', 'TindakLanjut', 'DibuatOleh', 'DibuatPada'],
  Rapat: ['ID', 'Tanggal', 'Jenis', 'Agenda', 'Tempat', 'Pimpinan', 'Peserta', 'Hasil', 'Status', 'DibuatOleh', 'DibuatPada'],
  TindakLanjut: ['ID', 'Tanggal', 'Sumber', 'Uraian', 'PenanggungJawab', 'TargetSelesai', 'Status', 'Catatan', 'DibuatOleh', 'DibuatPada'],
  Pengawasan: ['ID', 'Tanggal', 'Bidang', 'ObjekPengawasan', 'Temuan', 'Rekomendasi', 'TanggapanPemdes', 'Status', 'DibuatOleh', 'DibuatPada'],
  Dokumen: ['ID', 'Tanggal', 'Kategori', 'NomorDokumen', 'Judul', 'URL', 'Keterangan', 'DibuatOleh', 'DibuatPada'],
  DokumenArsip: ['ID','Modul','RecordID','NamaFile','MimeType','URL','DriveFileID','DiunggahOleh','DiunggahPada','Catatan'],
  Publikasi: ['ID', 'Tanggal', 'Kategori', 'Judul', 'Ringkasan', 'Isi', 'GambarURL', 'LinkURL', 'StatusPublikasi', 'DibuatOleh', 'DibuatPada', 'VideoURL', 'FileURL', 'FileNama'],
  AuditLog: ['Waktu', 'UserID', 'Nama', 'Aksi', 'Modul', 'RecordID', 'Detail']
};

const BOOKS = {
  Buku1: { title: 'Buku Agenda Surat Keluar', fields: [['Tanggal Catat','date'],['Nomor Surat','text'],['Tanggal Surat','date'],['Hal / Isi Singkat','textarea'],['Tujuan','text'],['Keterangan','text']] },
  Buku2: { title: 'Buku Agenda Surat Masuk', fields: [['Tanggal Catat','date'],['Nomor Surat','text'],['Tanggal Surat','date'],['Asal / Pengirim','text'],['Hal / Isi Singkat','textarea'],['Keterangan','text']] },
  Buku3: { title: 'Buku Ekspedisi', fields: [['Tanggal Pengiriman','date'],['Tanggal & Nomor Surat','text'],['Hal / Isi Singkat Surat','textarea'],['Tujuan Surat','text'],['Keterangan','text']] },
  Buku4: { title: 'Buku Data Inventaris BPD', fields: [['Jenis Barang/Bangunan','text'],['Asal: APBDesa','text'],['Bantuan Pemerintah','text'],['Bantuan Provinsi','text'],['Bantuan Kab/Kota','text'],['Awal Tahun: Baik','number'],['Awal Tahun: Rusak','number'],['Penghapusan: Rusak','text'],['Penghapusan: Dijual','text'],['Penghapusan: Disumbangkan','text'],['Tanggal Penghapusan','date'],['Akhir Tahun: Baik','number'],['Akhir Tahun: Rusak','number'],['Keterangan','text']] },
  Buku5: { title: 'Buku Laporan Keuangan', fields: [['Tanggal','date'],['Uraian','text'],['Penerimaan (Rp)','number'],['Pengeluaran (Rp)','number']] },
  Buku6: { title: 'Buku Tamu BPD', fields: [['Tanggal','date'],['Nama','text'],['Jabatan','text'],['Alamat','text'],['Keperluan','text']] },
  Buku7: { title: 'Buku Data Anggota BPD', fields: [['Nama Lengkap','text'],['NIP','text'],['Jenis Kelamin','select',['Laki-laki','Perempuan']],['Tempat, Tanggal Lahir','text'],['Agama','text'],['Jabatan','text'],['Pendidikan Terakhir','text'],['No. & Tgl. SK Pengangkatan','text'],['No. & Tgl. SK Pemberhentian','text'],['Keterangan','text'],['Nomor HP/WhatsApp','text'],['Email','text'],['Alamat Domisili','textarea'],['Foto Profil URL','url'],['Bidang/Komisi','text'],['Periode Jabatan','text'],['Status Keanggotaan','select',['Aktif','Berakhir']],['Wilayah/Dusun','text']] },
  Buku8: { title: 'Buku Data Kegiatan BPD', fields: [['Hari/Tanggal','date'],['Jenis Kegiatan','text'],['Pelaksana','text'],['Agenda dan Hasil Kegiatan','textarea'],['Keterangan','text']] },
  Buku9: { title: 'Buku Data Aspirasi Masyarakat', fields: [['Hari/Tanggal','date'],['Nama/Lembaga Penyampai','text'],['Aspirasi yang Disampaikan','textarea'],['Tindak Lanjut','textarea']] },
  Buku10: { title: 'Buku Daftar Hadir Rapat BPD', fields: [['Nama','text'],['Jabatan','text'],['Status Tanda Tangan','select',['Hadir','Tidak Hadir']],['Keterangan','text']] },
  Buku11: { title: 'Buku Notulen Rapat BPD', fields: [['Hari/Tanggal','date'],['Materi Rapat','text'],['Peserta','text'],['Ringkasan Pembahasan','textarea']] },
  Buku12: { title: 'Buku Data Peraturan/Keputusan BPD', fields: [['Nomor, Tanggal Peraturan/Keputusan','text'],['Tentang','text'],['Uraian Singkat','textarea'],['Keterangan','text']] },
  Buku13: { title: 'Buku Data Peraturan Desa', fields: [['Nomor & Tgl. Peraturan Desa','text'],['Tentang','text'],['Uraian Singkat','textarea'],['Nomor & Tgl. Kesepakatan','text'],['Keterangan','text']] },
  Buku14: { title: 'Buku Keputusan Musyawarah Desa', fields: [['Hari/Tanggal','date'],['Tentang/Hal Strategis','text'],['Pokok-Pokok Keputusan','textarea'],['Keterangan','text']] },
  Buku15: { title: 'Buku Keputusan Perencanaan Pembangunan Desa', fields: [['Hari/Tanggal','date'],['Pokok-Pokok Usulan/Kegiatan','textarea'],['Keterangan','text']] }
};

const MODULE_FIELDS = {
  Aspirasi: [['Tanggal','date'],['Nama','text'],['Kontak','text'],['Kategori','text'],['IsiAspirasi','textarea'],['Status','select',['Diterima','Diverifikasi','Diproses','Selesai']],['TindakLanjut','textarea']],
  Rapat: [['Tanggal','date'],['Jenis','text'],['Agenda','textarea'],['Tempat','text'],['Pimpinan','text'],['Peserta','textarea'],['Hasil','textarea'],['Status','text']],
  TindakLanjut: [['Tanggal','date'],['Sumber','text'],['Uraian','textarea'],['PenanggungJawab','text'],['TargetSelesai','date'],['Status','select',['Belum Diproses','Dalam Proses','Selesai','Tertunda']],['Catatan','textarea']],
  Pengawasan: [['Tanggal','date'],['Bidang','text'],['ObjekPengawasan','text'],['Temuan','textarea'],['Rekomendasi','textarea'],['TanggapanPemdes','textarea'],['Status','text']],
  Dokumen: [['Tanggal','date'],['Kategori','text'],['NomorDokumen','text'],['Judul','text'],['URL','url'],['Keterangan','textarea']],
  Publikasi: [['Tanggal','date'],['Kategori','select',['Berita','Kegiatan BPD','Kegiatan Desa','Pengumuman','Peraturan/Keputusan','Informasi Lainnya']],['Judul','text'],['Ringkasan','textarea'],['Isi','textarea'],['GambarURL','url'],['LinkURL','url'],['StatusPublikasi','select',['Draft','Terbit']],['VideoURL','url'],['FileURL','url'],['FileNama','text']]
};

/* ========================= WEB APP ========================= */

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(APP.TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * API HTTP untuk website Cloudflare.
 * Semua operasi tetap melewati fungsi autentikasi dan hak akses di bawah.
 * Worker hanya meneruskan POST JSON ke Web App ini.
 */
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    if (raw.length > 30000000) throw new Error('Permintaan terlalu besar. Ukuran unggahan maksimum 20 MB.');
    const request = JSON.parse(raw);
    if (!request || typeof request !== 'object' || Array.isArray(request)) {
      throw new Error('Format permintaan tidak valid.');
    }

    const action = String(request.action || '');
    const p = request.payload || {};
    let data;

    switch (action) {
      case 'getPublications':
        data = apiPublicationsPublic();
        break;
      case 'getPublicConfig':
        data = apiPublicConfig();
        break;
      case 'getPublicMembers':
        data = apiPublicMembersPublic();
        break;
      case 'saveSettings':
        data = apiSaveSettings(p.token, p.settings || {});
        break;
      case 'adminUsers':
        data = apiAdminUsers(p.token);
        break;
      case 'updateUser':
        data = apiUpdateUser(p.token, p.data || {});
        break;
      case 'resetUserPassword':
        data = apiResetUserPassword(p.token, p.userId, p.password);
        break;
      case 'submitPublicAspirasi':
        data = apiSubmitPublicAspirasi(p || {});
        break;
      case 'login':
        data = login(p.username, p.password);
        break;
      case 'bootstrap':
        data = apiBootstrap(p.token);
        break;
      case 'dashboard':
        data = apiDashboard(p.token);
        break;
      case 'list':
        data = apiList(p.token, p.module, p.search || '');
        break;
      case 'save':
        data = apiSave(p.token, p.module, p.data || {});
        break;
      case 'nextLetterNumber':
        data = apiNextLetterNumber(p.token, p.year, p.prefix);
        break;
      case 'uploadDocument':
        data = apiUploadDocument(p.token, p.file || {});
        break;
      case 'uploadBookArchive':
        data = apiUploadBookArchive(p.token, p.module, p.recordId, p.file || {}, p.note || '');
        break;
      case 'listBookArchives':
        data = apiListBookArchives(p.token, p.module, p.recordId);
        break;
      case 'uploadPublicationMedia':
        data = apiUploadPublicationMedia(p.token, p.file || {});
        break;
      case 'uploadMemberPhoto':
        data = apiUploadMemberPhoto(p.token, p.file || {});
        break;
      case 'delete':
        data = apiDelete(p.token, p.module, p.id);
        break;
      case 'createUser':
        data = apiCreateUser(p.token, p.data || {});
        break;
      case 'changePassword':
        data = changePassword(p.token, p.currentPassword, p.newPassword);
        break;
      case 'logout':
        data = logout(p.token);
        break;
      default:
        throw new Error('Aksi API tidak dikenal.');
    }

    return jsonResponse_({ ok: true, data: data });
  } catch (error) {
    return jsonResponse_({
      ok: false,
      error: error && error.message ? error.message : 'Terjadi kesalahan pada server.'
    });
  }
}

function jsonResponse_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Mengambil isi file HTML sebagai teks mentah.
 * Ini mencegah parser HTML memproses tag HTML yang berada di dalam
 * template string JavaScript pada Client.html.
 */
function include(file) {
  return HtmlService.createTemplateFromFile(file).getRawContent();
}

/* ========================= SETUP DATABASE ========================= */

function setupSystem() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Buka Apps Script dari Google Sheets melalui Extensions > Apps Script.');
  }

  const defs = Object.assign({}, CORE);
  Object.keys(BOOKS).forEach(function (key) {
    defs[key] = ['ID'].concat(BOOKS[key].fields.map(function (field) { return field[0]; }));
  });

  Object.keys(defs).forEach(function (name) {
    ensureSheet_(ss, name, defs[name]);
  });

  const settings = ss.getSheetByName('Pengaturan');
  const existingKeys = settings.getLastRow() > 1
    ? settings.getRange(2, 1, settings.getLastRow() - 1, 1).getDisplayValues().flat()
    : [];

  [
    ['desa', 'Desa Pegandekan'],
    ['kecamatan', ''],
    ['kabupaten', 'Purbalingga'],
    ['provinsi', 'Jawa Tengah'],
    ['nama_aplikasi', APP.TITLE],
    ['kode_surat', 'BPD']
  ].forEach(function (item) {
    if (existingKeys.indexOf(item[0]) === -1) settings.appendRow(item);
  });

  PropertiesService.getScriptProperties().setProperty(APP.SPREADSHEET_KEY, ss.getId());
  return 'Setup selesai. ' + Object.keys(defs).length + ' sheet tersedia. Data yang sudah ada tidak dihapus.';
}

/**
 * Jalankan SATU KALI untuk menambahkan kolom profil anggota pada Buku7.
 * Hanya menambahkan kolom yang belum ada; seluruh data dan kolom lama dipertahankan.
 */
function upgradeBuku7ProfileColumns() {
  const sh = sheet_('Buku7');
  const expected = ['ID'].concat(BOOKS.Buku7.fields.map(function(field){ return field[0]; }));
  const oldPrefix = expected.slice(0, 11);
  const current = sh.getRange(1,1,1,Math.max(1,sh.getLastColumn())).getDisplayValues()[0];
  if (oldPrefix.some(function(header,index){ return current[index] !== header; })) {
    throw new Error('Struktur kolom lama Buku7 tidak sesuai. Tidak ada perubahan yang dilakukan.');
  }
  const missing = expected.slice(current.length);
  if (missing.length) sh.getRange(1,current.length+1,1,missing.length).setValues([missing]);
  sh.setFrozenRows(1);
  return missing.length ? 'Kolom profil anggota berhasil ditambahkan: '+missing.join(', ') : 'Kolom profil anggota sudah tersedia. Tidak ada perubahan.';
}

function ensureSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);

  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    const actual = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0];
    if (actual.slice(0, headers.length).join('\u001f') !== headers.join('\u001f')) {
      throw new Error('Header sheet "' + name + '" tidak sesuai. Setup dihentikan agar data lama tidak rusak.');
    }
  }
  sh.setFrozenRows(1);
  return sh;
}

/* ========================= ADMIN AWAL ========================= */

/**
 * Jalankan setupAdminAwal() satu kali dari editor Apps Script.
 * Username admin: admin. Password sementara dibuat otomatis.
 * Salin password dari Execution log dan ganti setelah login pertama.
 */
function setupAdminAwal() {
  setupSystem();
  const sh = sheet_('Pengguna');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let temporaryPassword = '';
  let adminId = '';

  try {
    if (sh.getLastRow() > 1) {
      throw new Error('Sheet Pengguna sudah berisi akun. Admin awal tidak dibuat ulang.');
    }
    temporaryPassword = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 24);
    const salt = Utilities.getUuid() + Utilities.getUuid();
    adminId = Utilities.getUuid();
    const adminName = 'Administrator SIP-BPD';
    sh.appendRow([adminId, adminName, 'admin', passwordHash_(temporaryPassword, salt), salt, 'Admin BPD', true, new Date()]);
    PropertiesService.getScriptProperties().setProperty('SIP_BPD_FORCE_PASSWORD_CHANGE_' + adminId, 'true');
    audit_({ id: adminId, nama: adminName }, 'CREATE', 'Pengguna', adminId,
      'Admin awal dibuat otomatis; wajib mengganti password saat login pertama');
  } finally {
    lock.releaseLock();
  }

  const result = 'ADMIN SIP-BPD BERHASIL DIBUAT\n' +
    'Username: admin\n' +
    'Password sementara: ' + temporaryPassword + '\n' +
    'PENTING: Salin password ini sekarang. Setelah login pertama, Anda wajib menggantinya.';
  console.log(result);
  Logger.log(result);
  return result;
}

// Fungsi lama dipertahankan agar kompatibel; tidak perlu digunakan untuk setup baru.
function createInitialAdmin(nama, password) {
  return createInitialAdmin_(nama, password);
}

function createInitialAdmin_(name, password) {
  name = clean_(name, 120);
  password = String(password || '');
  if (!name || password.length < 12) {
    throw new Error('Nama admin wajib diisi dan password minimal 12 karakter.');
  }
  const sh = sheet_('Pengguna');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (sh.getLastRow() > 1) throw new Error('Akun pengguna sudah ada. Admin awal tidak dibuat ulang.');
    const salt = Utilities.getUuid() + Utilities.getUuid();
    const id = Utilities.getUuid();
    sh.appendRow([id, name, 'admin', passwordHash_(password, salt), salt, 'Admin BPD', true, new Date()]);
    audit_({ id: id, nama: name }, 'CREATE', 'Pengguna', id, 'Admin awal dibuat');
  } finally {
    lock.releaseLock();
  }
  return 'Admin awal berhasil dibuat. Username: admin.';
}

/* ========================= AUTENTIKASI ========================= */

function login(username, password) {
  username = clean_(username, 80).toLowerCase();
  password = String(password || '');

  if (!username || !password) throw new Error('Username dan password wajib diisi.');

  const attemptCache = CacheService.getScriptCache();
  const attemptKey = loginAttemptKey_(username);
  const failedAttempts = Number(attemptCache.get(attemptKey) || 0);
  if (failedAttempts >= 8) {
    throw new Error('Terlalu banyak percobaan login. Coba kembali sekitar 15 menit lagi.');
  }

  const rows = sheet_('Pengguna').getDataRange().getValues();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (String(row[2]).toLowerCase() !== username) continue;

    const active = row[6] === true || String(row[6]).toUpperCase() === 'TRUE';
    if (!active) break;

    if (!constantEqual_(passwordHash_(password, String(row[4])), String(row[3]))) break;

    const user = {
      id: String(row[0]),
      nama: String(row[1]),
      username: String(row[2]),
      role: String(row[5])
    };
    if (!ROLES.includes(user.role)) break;

    attemptCache.remove(attemptKey);
    const token = Utilities.getUuid() + Utilities.getUuid();
    CacheService.getScriptCache().put('sipbpd_' + token, JSON.stringify(user), APP.SESSION_TTL);
    audit_(user, 'LOGIN', 'Sistem', '', 'Login berhasil');

    const mustChangePassword = PropertiesService.getScriptProperties()
      .getProperty('SIP_BPD_FORCE_PASSWORD_CHANGE_' + user.id) === 'true';
    return { token: token, user: user, mustChangePassword: mustChangePassword };
  }

  attemptCache.put(attemptKey, String(failedAttempts + 1), 900);
  throw new Error('Username/password salah atau akun tidak aktif.');
}

function loginAttemptKey_(username) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, username, Utilities.Charset.UTF_8);
  return 'sipbpd_login_fail_' + Utilities.base64EncodeWebSafe(digest);
}

function logout(token) {
  const user = session_(token);
  CacheService.getScriptCache().remove('sipbpd_' + token);
  audit_(user, 'LOGOUT', 'Sistem', '', 'Logout');
  return true;
}

function session_(token) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 200) {
    throw new Error('Sesi tidak valid. Silakan login kembali.');
  }

  const raw = CacheService.getScriptCache().get('sipbpd_' + token);
  if (!raw) throw new Error('Sesi berakhir. Silakan login kembali.');

  return JSON.parse(raw);
}

function changePassword(token, currentPassword, newPassword) {
  const user = session_(token);
  currentPassword = String(currentPassword || '');
  newPassword = String(newPassword || '');

  if (newPassword.length < 12) throw new Error('Password baru minimal 12 karakter.');
  if (newPassword === currentPassword) throw new Error('Password baru harus berbeda dari password lama.');

  const sh = sheet_('Pengguna');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const rows = sh.getDataRange().getValues();

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (String(row[0]) !== user.id) continue;

      const active = row[6] === true || String(row[6]).toUpperCase() === 'TRUE';
      if (!active) throw new Error('Akun tidak aktif.');

      if (!constantEqual_(passwordHash_(currentPassword, String(row[4])), String(row[3]))) {
        throw new Error('Password lama tidak sesuai.');
      }

      const salt = Utilities.getUuid() + Utilities.getUuid();
      sh.getRange(i + 1, 4, 1, 2).setValues([[passwordHash_(newPassword, salt), salt]]);
      PropertiesService.getScriptProperties().deleteProperty('SIP_BPD_FORCE_PASSWORD_CHANGE_' + user.id);
      audit_(user, 'CHANGE_PASSWORD', 'Pengguna', user.id, 'Password akun diperbarui');
      return { ok: true };
    }

    throw new Error('Akun pengguna tidak ditemukan.');
  } finally {
    lock.releaseLock();
  }
}

/* ========================= KEAMANAN & UTILITAS ========================= */

function passwordHash_(password, salt) {
  let bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + '|' + password,
    Utilities.Charset.UTF_8
  );

  for (let i = 0; i < 3000; i++) {
    bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes);
  }
  return Utilities.base64Encode(bytes);
}

function constantEqual_(a, b) {
  a = String(a);
  b = String(b);
  if (a.length !== b.length) return false;

  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function clean_(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max || 10000);
}

function sheet_(name) {
  const id = PropertiesService.getScriptProperties().getProperty(APP.SPREADSHEET_KEY);
  if (!id) throw new Error('Spreadsheet belum terhubung. Jalankan setupSystem() terlebih dahulu.');

  const sh = SpreadsheetApp.openById(id).getSheetByName(name);
  if (!sh) throw new Error('Sheet "' + name + '" belum tersedia. Jalankan setupSystem().');
  return sh;
}

function moduleInfo_(name) {
  if (BOOKS[name]) {
    return {
      name: name,
      title: BOOKS[name].title,
      fields: BOOKS[name].fields,
      sheet: name,
      headers: ['ID'].concat(BOOKS[name].fields.map(function (f) { return f[0]; }))
    };
  }

  if (MODULE_FIELDS[name]) {
    return {
      name: name,
      title: name,
      fields: MODULE_FIELDS[name],
      sheet: name,
      headers: CORE[name]
    };
  }

  throw new Error('Modul tidak dikenal: ' + name);
}

/* ========================= HAK AKSES ========================= */

function canRead_(user, moduleName) {
  if (moduleName === 'Publikasi') return ['Admin BPD', 'Ketua BPD', 'Anggota BPD'].includes(user.role);
  if (moduleName === 'Pengguna' || moduleName === 'Buku5') {
    return ['Admin BPD', 'Ketua BPD'].includes(user.role);
  }
  if (moduleName === 'Buku7') return ['Admin BPD', 'Ketua BPD', 'Anggota BPD'].includes(user.role);

  if (BOOKS[moduleName] || MODULE_FIELDS[moduleName]) {
    return ['Admin BPD', 'Ketua BPD', 'Anggota BPD'].includes(user.role);
  }

  return false;
}

function canWrite_(user, moduleName) {
  if (moduleName === 'Publikasi') return ['Admin BPD', 'Ketua BPD'].includes(user.role);
  if (moduleName === 'Pengguna' || moduleName === 'Buku5' || moduleName === 'Buku7') {
    return ['Admin BPD', 'Ketua BPD'].includes(user.role);
  }

  if (BOOKS[moduleName] || MODULE_FIELDS[moduleName]) {
    return ['Admin BPD', 'Ketua BPD', 'Anggota BPD'].includes(user.role);
  }

  return false;
}

function canDelete_(user) {
  return ['Admin BPD', 'Ketua BPD'].includes(user.role);
}

/* ========================= API FRONTEND ========================= */

function fieldObjects_(fields) {
  return fields.map(function (field) {
    return { label: field[0], type: field[1], options: field[2] || [] };
  });
}

function apiBootstrap(token) {
  const user = session_(token);

  return {
    user: user,
    config: getConfig_(),
    books: Object.keys(BOOKS)
      .filter(function (key) { return canRead_(user, key); })
      .map(function (key) {
        return { id: key, title: BOOKS[key].title, fields: fieldObjects_(BOOKS[key].fields) };
      }),
    modules: Object.keys(MODULE_FIELDS)
      .filter(function (key) { return canRead_(user, key); })
      .map(function (key) {
        return { id: key, title: key, fields: fieldObjects_(MODULE_FIELDS[key]) };
      })
  };
}


/**
 * Data publik untuk halaman depan. Hanya artikel berstatus Terbit yang dapat dibaca umum.
 */

/**
 * Form aspirasi publik. Data masuk ke sheet Aspirasi dan tidak menampilkan
 * identitas/kontak pengirim pada halaman publik.
 */
function apiSubmitPublicAspirasi(payload) {
  payload = payload || {};
  if (String(payload.website || '').trim()) throw new Error('Permintaan tidak dapat diproses.');
  const name = clean_(payload.nama, 120);
  const contact = clean_(payload.kontak, 80);
  const category = clean_(payload.kategori, 80);
  const message = clean_(payload.isi, 5000);
  if (!name || !category || !message) throw new Error('Nama, kategori, dan isi aspirasi wajib diisi.');
  if (message.length < 10) throw new Error('Isi aspirasi minimal 10 karakter.');
  const cache = CacheService.getScriptCache();
  const fingerprint = [name.toLowerCase(), contact.toLowerCase()].join('|');
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, fingerprint);
  const key = 'asp_pub_' + Utilities.base64EncodeWebSafe(digest).slice(0, 32);
  if (cache.get(key)) throw new Error('Anda baru saja mengirim aspirasi. Silakan tunggu sebentar sebelum mengirim lagi.');
  const sh = sheet_('Aspirasi');
  const id = Utilities.getUuid();
  const now = new Date();
  const date = Utilities.formatDate(now, APP.TZ, 'yyyy-MM-dd');
  const headers = CORE.Aspirasi;
  const row = headers.map(function(h) {
    const values = {
      ID: id, Tanggal: date, Nama: name, Kontak: contact,
      Kategori: category, IsiAspirasi: message, Status: 'Diterima',
      TindakLanjut: '', DibuatOleh: 'Masyarakat', DibuatPada: now
    };
    return values[h] == null ? '' : values[h];
  });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sh.appendRow(row);
    cache.put(key, '1', 45);
  } finally {
    lock.releaseLock();
  }
  return { received: true, message: 'Aspirasi berhasil dikirim dan tercatat pada Buku Data Aspirasi Masyarakat.' };
}

function apiPublicConfig() {
  const all = getConfig_();
  const keys = ['nama_aplikasi','nama_bpd','desa','kecamatan','kabupaten','provinsi','alamat','telepon','email','website','logo_url','deskripsi_wilayah'];
  const result = {};
  keys.forEach(function(key){ if(all[key] != null) result[key] = all[key]; });
  return result;
}


function apiPublicMembersPublic() {
  const sh = sheet_('Buku7');
  const last = sh.getLastRow();
  if (last < 2) return { items: [] };
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const required = ['Nama Lengkap','Jabatan','Foto Profil URL','Nomor HP/WhatsApp','Email','Bidang/Komisi','Periode Jabatan','Status Keanggotaan','Wilayah/Dusun'];
  if (required.some(function(h){ return headers.indexOf(h) < 0; })) return { items: [], setupRequired: true };
  const rows = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getDisplayValues();
  const ix = {}; headers.forEach(function(h,i){ ix[h]=i; });
  const items = rows.filter(function(r){
    return String(r[ix['Status Keanggotaan']] || 'Aktif').trim().toLowerCase() === 'aktif' && r[ix['Nama Lengkap']];
  }).map(function(r){
    function val(key,max){ return clean_(r[ix[key]],max||200); }
    const email = val('Email',160);
    const phone = val('Nomor HP/WhatsApp',40).replace(/[^0-9+]/g,'');
    const photoUrl = val('Foto Profil URL',500);
    return {
      name:val('Nama Lengkap',120), role:val('Jabatan',100),
      photo:normalizeMemberPhotoUrl_(photoUrl),
      phone:phone, email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : '',
      division:val('Bidang/Komisi',120), period:val('Periode Jabatan',80),
      dusun:val('Wilayah/Dusun',100)
    };
  });
  return { items:items };
}

function apiPublicationsPublic() {
  const sh = sheet_('Publikasi');
  const last = sh.getLastRow();
  if (last < 2) return { items: [] };
  const values = sh.getRange(2, 1, last - 1, 14).getDisplayValues();
  const items = values.filter(function (r) {
    return String(r[8] || '').trim().toLowerCase() === 'terbit' && r[3];
  }).map(function (r) {
    return {
      date: r[1], category: r[2], title: r[3], summary: r[4],
      body: r[5], image: /^https:\/\//i.test(r[6]) ? r[6] : '',
      link: /^https:\/\//i.test(r[7]) ? r[7] : '',
      video: /^https:\/\//i.test(r[11]) ? r[11] : '',
      file: /^https:\/\//i.test(r[12]) ? r[12] : '',
      fileName: clean_(r[13], 180)
    };
  }).reverse().slice(0, 30);
  return { items: items };
}

/**
 * Jalankan satu kali untuk membuat sheet Publikasi tanpa mengubah sheet/data lama.
 * Tidak menjalankan setupSystem() dan tidak menyentuh akun maupun data yang sudah ada.
 */
function setupPublicationSheet() {
  const id = PropertiesService.getScriptProperties().getProperty(APP.SPREADSHEET_KEY);
  if (!id) throw new Error('Spreadsheet belum terhubung. Pastikan SIP-BPD sudah terpasang.');
  const ss = SpreadsheetApp.openById(id);
  let sh = ss.getSheetByName('Publikasi');
  if (!sh) sh = ss.insertSheet('Publikasi');
  if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, CORE.Publikasi.length).setValues([CORE.Publikasi]);
  else {
    const existing = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    if (existing.slice(0, 11).join('\\u001f') !== CORE.Publikasi.slice(0, 11).join('\\u001f')) throw new Error('Header Publikasi lama tidak sesuai; data tidak diubah.');
    CORE.Publikasi.slice(11).forEach(function(header) { if (existing.indexOf(header) === -1) sh.getRange(1, sh.getLastColumn() + 1).setValue(header); });
  }
  sh.setFrozenRows(1);
  return 'Sheet Publikasi siap. Kolom media ditambahkan tanpa menghapus data lama.';
}

function apiDashboard(token) {
  const user = session_(token);

  function count(name) {
    if (!canRead_(user, name)) return null;
    return Math.max(0, sheet_(name).getLastRow() - 1);
  }

  const bookCounts = {};
  Object.keys(BOOKS).forEach(function (name) { bookCounts[name] = count(name); });

  return {
    anggota: count('Buku7'),
    suratMasuk: count('Buku2'),
    suratKeluar: count('Buku1'),
    aspirasi: count('Aspirasi'),
    rapat: count('Rapat'),
    pengawasan: count('Pengawasan'),
    books: bookCounts
  };
}

function apiList(token, moduleName, searchText) {
  const user = session_(token);
  const info = moduleInfo_(String(moduleName));

  if (!canRead_(user, info.name)) throw new Error('Anda tidak memiliki akses membaca modul ini.');

  const sh = sheet_(info.sheet);
  const lastRow = sh.getLastRow();
  const rows = [];
  const query = clean_(searchText, 120).toLocaleLowerCase('id');

  if (lastRow > 1) {
    const data = sh.getRange(2, 1, lastRow - 1, info.headers.length).getDisplayValues();

    data.forEach(function (values, index) {
      if (!values.some(function (value) { return value !== ''; })) return;
      if (query && !values.join(' ').toLocaleLowerCase('id').includes(query)) return;

      // Nomor baris asli disimpan agar tindakan ubah/hapus tidak salah sasaran.
      rows.push({
        id: values[0],
        row: index + 2,
        values: values
      });
    });
  }

  return {
    module: info.name,
    title: info.title,
    headers: info.headers,
    fields: fieldObjects_(info.fields),
    rows: rows,
    query: query,
    canWrite: canWrite_(user, info.name),
    canDelete: canDelete_(user)
  };
}

/**
 * Mengalokasikan nomor surat otomatis secara berurutan per tahun.
 * Lock + ScriptProperties mencegah dua pengguna memperoleh nomor yang sama.
 * Nomor yang sudah dialokasikan tidak dipakai ulang (meskipun surat dibatalkan).
 */
/**
 * Unggah scan dokumen ke folder arsip Drive BPD dan catat metadata pada sheet Dokumen.
 * Akses file mengikuti izin folder Drive; aplikasi tidak membuat file menjadi publik.
 */
/**
 * Jalankan sekali dari editor Apps Script untuk memberi izin Drive
 * dan memastikan akun eksekusi dapat membuka folder arsip tujuan.
 */
function authorizeDriveArchive() {
  const folder = DriveApp.getFolderById('1Bq7tW8aHRBS5kJtXfpXNKg7U3q8U4O4G');
  const result = 'Akses folder arsip SIP-BPD siap: ' + folder.getName();
  Logger.log(result);
  return result;
}

function apiUploadDocument(token, fileData) {
  const user = session_(token);
  if (!canWrite_(user, 'Dokumen')) throw new Error('Anda tidak memiliki izin mengunggah dokumen.');
  fileData = fileData || {};
  const name = clean_(fileData.name, 180);
  const mime = String(fileData.mimeType || '').toLowerCase();
  const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
  if (!name || !allowed.includes(mime)) throw new Error('Format file harus PDF, JPG, atau PNG.');
  const encoded = String(fileData.base64 || '');
  if (!encoded || encoded.length > 8400000) throw new Error('File kosong atau melebihi batas 6 MB.');
  const bytes = Utilities.base64Decode(encoded);
  if (!bytes.length || bytes.length > 6 * 1024 * 1024) throw new Error('Ukuran file maksimum 6 MB.');
  const folderId = '1Bq7tW8aHRBS5kJtXfpXNKg7U3q8U4O4G';
  const category = clean_(fileData.category || 'Dokumen BPD', 100);
  const letterNo = clean_(fileData.letterNumber || '', 100);
  const title = clean_(fileData.title || name, 180);
  const note = clean_(fileData.note || '', 1000);
  const safeName = name.replace(/[\\/:*?"<>|]/g, '_');
  const stamp = Utilities.formatDate(new Date(), APP.TZ, 'yyyyMMdd_HHmmss');
  const blob = Utilities.newBlob(bytes, mime, stamp + '_' + safeName);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const folder = DriveApp.getFolderById(folderId);
    const driveFile = folder.createFile(blob);
    driveFile.setDescription('Arsip SIP-BPD | ' + category + ' | ' + title + ' | Diunggah oleh ' + user.nama);
    const url = driveFile.getUrl();
    const id = Utilities.getUuid();
    sheet_('Dokumen').appendRow([
      id, new Date(), category, letterNo, title, url,
      'File: ' + driveFile.getName() + (note ? ' | ' + note : ''),
      user.nama, new Date()
    ]);
    audit_(user, 'UPLOAD', 'Dokumen', id, 'Unggah dokumen ke Google Drive: ' + driveFile.getName());
    return { id: id, name: driveFile.getName(), url: url, category: category, title: title };
  } finally {
    lock.releaseLock();
  }
}


function apiUploadBookArchive(token, moduleName, recordId, fileData, note) {
  const user = session_(token);
  const info = moduleInfo_(String(moduleName || ''));
  if (!/^Buku(?:[1-9]|1[0-5])$/.test(info.name) || !canWrite_(user, info.name)) {
    throw new Error('Anda tidak memiliki izin mengarsipkan dokumen pada buku ini.');
  }
  recordId = clean_(recordId, 100);
  if (!recordId) throw new Error('ID data buku tidak valid.');
  const shBook = sheet_(info.sheet);
  const match = shBook.getLastRow() > 1 ? shBook.getRange(2,1,shBook.getLastRow()-1,1).createTextFinder(recordId).matchEntireCell(true).findNext() : null;
  if (!match) throw new Error('Data buku tidak ditemukan.');
  fileData = fileData || {};
  const name = clean_(fileData.name,180), mime = String(fileData.mimeType || '').toLowerCase();
  if (!name || !['application/pdf','image/jpeg','image/png'].includes(mime)) throw new Error('Format arsip harus PDF, JPG, atau PNG.');
  const encoded = String(fileData.base64 || '');
  if (!encoded || encoded.length > 8400000) throw new Error('File kosong atau melebihi batas 6 MB.');
  const bytes = Utilities.base64Decode(encoded);
  if (!bytes.length || bytes.length > 6*1024*1024) throw new Error('Ukuran file maksimum 6 MB.');
  const safeName = name.replace(/[\\\\/:*?"<>|]/g,'_');
  const stamp = Utilities.formatDate(new Date(),APP.TZ,'yyyyMMdd_HHmmss');
  const folder = DriveApp.getFolderById('1Bq7tW8aHRBS5kJtXfpXNKg7U3q8U4O4G');
  const file = folder.createFile(Utilities.newBlob(bytes,mime,stamp+'_'+safeName));
  file.setDescription('Arsip '+info.name+' | Record '+recordId+' | Diunggah oleh '+user.nama);
  const id = Utilities.getUuid();
  sheet_('DokumenArsip').appendRow([id,info.name,recordId,file.getName(),mime,file.getUrl(),file.getId(),user.nama,new Date(),clean_(note,500)]);
  audit_(user,'UPLOAD',info.name,recordId,'Arsip dokumen: '+file.getName());
  return {id:id,name:file.getName(),url:file.getUrl(),mimeType:mime};
}

function apiListBookArchives(token,moduleName,recordId) {
  const user = session_(token);
  const info = moduleInfo_(String(moduleName || ''));
  if (!/^Buku(?:[1-9]|1[0-5])$/.test(info.name) || !canRead_(user,info.name)) throw new Error('Anda tidak memiliki akses ke arsip buku ini.');
  recordId = clean_(recordId,100);
  const sh = sheet_('DokumenArsip');
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2,1,sh.getLastRow()-1,10).getValues().filter(r=>String(r[1])===info.name && String(r[2])===recordId).map(r=>({
    id:String(r[0]),name:String(r[3]),mimeType:String(r[4]),url:String(r[5]),
    uploadedBy:String(r[7]),uploadedAt:r[8] instanceof Date?Utilities.formatDate(r[8],APP.TZ,'dd-MM-yyyy HH:mm'):String(r[8]||''),note:String(r[9]||'')
  }));
}


// Jalankan satu kali untuk menyiapkan tabel arsip per data buku.
// Fungsi ini hanya membuat sheet baru jika belum ada; tidak mengubah sheet/data lama.
function setupDokumenArsipSheet() {
  const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty(APP.SPREADSHEET_KEY));
  if (!ss) throw new Error('Spreadsheet SIP-BPD belum terhubung.');
  let sh = ss.getSheetByName('DokumenArsip');
  if (!sh) sh = ss.insertSheet('DokumenArsip');
  const headers = ['ID','Modul','RecordID','NamaFile','MimeType','URL','DriveFileID','DiunggahOleh','DiunggahPada','Catatan'];
  if (sh.getLastRow() === 0) sh.getRange(1,1,1,headers.length).setValues([headers]);
  else {
    const actual = sh.getRange(1,1,1,Math.max(1,sh.getLastColumn())).getDisplayValues()[0];
    if (actual.slice(0,headers.length).join('\\u001f') !== headers.join('\\u001f')) throw new Error('Header DokumenArsip tidak sesuai; tidak ada perubahan dilakukan.');
  }
  sh.setFrozenRows(1);
  return 'Sheet DokumenArsip siap. Data buku lama tidak diubah.';
}

function normalizeMemberPhotoUrl_(value) {
  const url = String(value || '').trim();
  if (!/^https:\/\//i.test(url)) return '';
  const driveId = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^#]*id=|thumbnail\?[^#]*id=)([A-Za-z0-9_-]+)/i);
  if (driveId) return 'https://drive.google.com/thumbnail?id=' + driveId[1] + '&sz=w800';
  return url;
}

function apiUploadMemberPhoto(token, fileData) {
  const user = session_(token);
  if (!canWrite_(user, 'Buku7')) throw new Error('Anda tidak memiliki izin mengubah profil anggota BPD.');
  fileData = fileData || {};
  const name = clean_(fileData.name || 'foto-anggota', 150);
  const mime = String(fileData.mimeType || '').toLowerCase();
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(mime)) throw new Error('Format foto harus JPG, PNG, atau WebP.');
  const encoded = String(fileData.base64 || '');
  if (!encoded || encoded.length > 7000000) throw new Error('Foto kosong atau melebihi batas 5 MB.');
  const bytes = Utilities.base64Decode(encoded);
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimum 5 MB.');
  const safeName = name.replace(/[\\/:*?"<>|]/g, '_');
  const stamp = Utilities.formatDate(new Date(), APP.TZ, 'yyyyMMdd_HHmmss');
  const folder = DriveApp.getFolderById('1Bq7tW8aHRBS5kJtXfpXNKg7U3q8U4O4G');
  const driveFile = folder.createFile(Utilities.newBlob(bytes, mime, 'Foto_Anggota_BPD_' + stamp + '_' + safeName));
  driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  driveFile.setDescription('Foto profil anggota BPD SIP-BPD | Diunggah oleh ' + user.nama);
  const url = 'https://drive.google.com/thumbnail?id=' + driveFile.getId() + '&sz=w800';
  audit_(user, 'UPLOAD', 'Buku7', driveFile.getId(), 'Unggah foto profil anggota: ' + driveFile.getName());
  return { id: driveFile.getId(), name: driveFile.getName(), url: url };
}

function apiUploadPublicationMedia(token, fileData) {
  const user = session_(token);
  if (!canWrite_(user, 'Publikasi')) throw new Error('Hanya Admin/Ketua BPD yang dapat mengunggah media publikasi.');
  fileData = fileData || {};
  const name = clean_(fileData.name, 180), mime = String(fileData.mimeType || '').toLowerCase(), kind = String(fileData.kind || '').toLowerCase();
  const types = {
    image: ['image/jpeg','image/png','image/webp','image/gif'],
    video: ['video/mp4','video/webm','video/quicktime'],
    file: ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','text/plain']
  };
  if (!name || !types[kind] || !types[kind].includes(mime)) throw new Error('Jenis atau format media tidak sesuai pilihan.');
  const encoded = String(fileData.base64 || '');
  if (!encoded || encoded.length > 28000000) throw new Error('File kosong atau melebihi batas 20 MB.');
  const bytes = Utilities.base64Decode(encoded);
  if (!bytes.length || bytes.length > 20 * 1024 * 1024) throw new Error('Ukuran maksimum media publikasi 20 MB.');
  const safeName = name.replace(/[\\/:*?"<>|]/g, '_');
  const stamp = Utilities.formatDate(new Date(), APP.TZ, 'yyyyMMdd_HHmmss');
  const folder = DriveApp.getFolderById('1Bq7tW8aHRBS5kJtXfpXNKg7U3q8U4O4G');
  const driveFile = folder.createFile(Utilities.newBlob(bytes, mime, stamp + '_' + safeName));
  driveFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  driveFile.setDescription('Media publikasi SIP-BPD | ' + kind + ' | Diunggah oleh ' + user.nama);
  audit_(user, 'UPLOAD', 'Publikasi', driveFile.getId(), 'Unggah ' + kind + ': ' + driveFile.getName());
  const mediaUrl = kind === 'image' ? 'https://drive.google.com/uc?export=view&id=' + driveFile.getId() : kind === 'video' ? 'https://drive.google.com/uc?export=download&id=' + driveFile.getId() : driveFile.getUrl();
  return {url: mediaUrl, name: driveFile.getName(), mimeType: mime, kind: kind};
}

function apiNextLetterNumber(token, year, prefix) {
  const user = session_(token);
  if (!canWrite_(user, 'Buku1')) throw new Error('Anda tidak memiliki izin membuat nomor surat.');
  year = Number(year);
  if (!Number.isInteger(year) || year < 2020 || year > 2100) throw new Error('Tahun surat tidak valid.');
  prefix = clean_(prefix || 'BPD-PGDK', 40).replace(/[^A-Za-z0-9.-]/g, '');
  if (!prefix) prefix = 'BPD-PGDK';

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_('Buku1');
    const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    const numberCol = headers.indexOf('Nomor Surat') + 1;
    if (!numberCol) throw new Error('Kolom Nomor Surat pada Buku Agenda Surat Keluar tidak ditemukan.');
    let maxNo = 0;
    if (sh.getLastRow() > 1) {
      sh.getRange(2, numberCol, sh.getLastRow() - 1, 1).getDisplayValues().flat().forEach(function(value) {
        const match = String(value).match(/^(\d+)\s*\/\s*[^/]+\s*\/\s*(\d{4})$/);
        if (match && Number(match[2]) === year) maxNo = Math.max(maxNo, Number(match[1]));
      });
    }
    const key = 'SIP_BPD_LETTER_SEQUENCE_' + year + '_' + prefix;
    const props = PropertiesService.getScriptProperties();
    const stored = Number(props.getProperty(key) || 0);
    const next = Math.max(maxNo, stored) + 1;
    props.setProperty(key, String(next));
    return { number: String(next).padStart(3, '0') + '/' + prefix + '/' + year, sequence: next, year: year };
  } finally {
    lock.releaseLock();
  }
}

function apiSave(token, moduleName, payload) {
  const user = session_(token);
  const info = moduleInfo_(String(moduleName));

  if (!canWrite_(user, info.name)) {
    throw new Error('Anda tidak memiliki izin menambah atau mengubah data.');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Data formulir tidak valid.');
  }

  const inputValues = {};

  info.fields.forEach(function (field) {
    const label = field[0];
    const type = field[1];
    let value = payload[label];

    if (type === 'number' && value !== '' && value != null) {
      value = Number(value);
      if (!Number.isFinite(value)) throw new Error('Nilai angka tidak valid pada ' + label);
    } else {
      value = clean_(value, 10000);
      // Cegah formula spreadsheet dari input pengguna.
      if (typeof value === 'string' && /^[=+@]/.test(value)) value = "'" + value;
    }

    if (type === 'select' && value && !field[2].includes(value)) {
      throw new Error('Pilihan tidak valid pada ' + label);
    }
    if (type === 'url' && value && !/^https:\/\//i.test(value)) {
      throw new Error('URL harus diawali https://');
    }

    inputValues[label] = value == null ? '' : value;
  });

  const sh = sheet_(info.sheet);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  let recordId = '';
  try {
    const lastRow = sh.getLastRow();
    const requestedId = clean_(payload.ID, 100);
    let found = null;

    if (requestedId && lastRow > 1) {
      found = sh.getRange(2, 1, lastRow - 1, 1)
        .createTextFinder(requestedId)
        .matchEntireCell(true)
        .findNext();
    }

    if (requestedId && !found) {
      throw new Error('Data yang akan diubah tidak ditemukan. Muat ulang daftar data.');
    }

    const existing = found
      ? sh.getRange(found.getRow(), 1, 1, info.headers.length).getValues()[0]
      : [];

    // Saat edit, pertahankan ID lama. ID baru hanya dibuat untuk data baru.
    recordId = found ? String(existing[0]) : Utilities.getUuid();

    const values = info.headers.map(function (header, index) {
      if (index === 0) return recordId;
      if (Object.prototype.hasOwnProperty.call(inputValues, header)) return inputValues[header];
      if (header === 'DibuatOleh') return found ? (existing[index] || user.nama) : user.nama;
      if (header === 'DibuatPada') return found ? (existing[index] || new Date()) : new Date();
      return found ? existing[index] : '';
    });

    if (found) {
      sh.getRange(found.getRow(), 1, 1, values.length).setValues([values]);
      audit_(user, 'UPDATE', info.name, recordId, 'Data diperbarui');
    } else {
      sh.appendRow(values);
      audit_(user, 'CREATE', info.name, recordId, 'Data ditambahkan');
    }
  } finally {
    lock.releaseLock();
  }

  return { ok: true, id: recordId };
}

function apiDelete(token, moduleName, id) {
  const user = session_(token);
  const info = moduleInfo_(String(moduleName));

  if (!canRead_(user, info.name)) throw new Error('Anda tidak memiliki akses ke modul ini.');
  if (!canDelete_(user)) throw new Error('Hanya Admin/Ketua BPD yang dapat menghapus data.');

  id = clean_(id, 100);
  if (!id) throw new Error('ID data tidak valid.');

  const sh = sheet_(info.sheet);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const lastRow = sh.getLastRow();
    if (lastRow < 2) throw new Error('Data tidak ditemukan.');

    const cell = sh.getRange(2, 1, lastRow - 1, 1)
      .createTextFinder(id)
      .matchEntireCell(true)
      .findNext();

    if (!cell) throw new Error('Data tidak ditemukan atau sudah dihapus.');

    sh.deleteRow(cell.getRow());
    audit_(user, 'DELETE', info.name, id, 'Data dihapus');
  } finally {
    lock.releaseLock();
  }

  return { ok: true };
}

function apiCreateUser(token, data) {
  const user = session_(token);
  if (!['Admin BPD', 'Ketua BPD'].includes(user.role)) {
    throw new Error('Tidak memiliki izin mengelola pengguna.');
  }

  const name = clean_(data && data.nama, 120);
  const username = clean_(data && data.username, 40);
  const password = String(data && data.password || '');
  const role = clean_(data && data.role, 50);

  if (!name || !/^[a-zA-Z0-9._-]{3,40}$/.test(username) || password.length < 12) {
    throw new Error('Nama, username (3–40 karakter), dan password minimal 12 karakter wajib diisi.');
  }
  if (!ROLES.includes(role)) throw new Error('Peran tidak valid.');

  const sh = sheet_('Pengguna');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const rows = sh.getDataRange().getValues();
    const duplicate = rows.slice(1).some(function (row) {
      return String(row[2]).toLowerCase() === username.toLowerCase();
    });
    if (duplicate) throw new Error('Username sudah digunakan.');

    const salt = Utilities.getUuid() + Utilities.getUuid();
    const id = Utilities.getUuid();

    sh.appendRow([id, name, username, passwordHash_(password, salt), salt, role, true, new Date()]);
    PropertiesService.getScriptProperties().setProperty('SIP_BPD_FORCE_PASSWORD_CHANGE_' + id, 'true');
    audit_(user, 'CREATE', 'Pengguna', id, 'Pengguna baru ' + username + '; wajib mengganti password saat login pertama');
  } finally {
    lock.releaseLock();
  }

  return { ok: true };
}

/* ========================= PENGATURAN & AUDIT ========================= */

function getConfig_() {
  const rows = sheet_('Pengaturan').getDataRange().getValues();
  const result = {};

  rows.slice(1).forEach(function (row) {
    if (row[0]) result[String(row[0])] = row[1];
  });

  return result;
}

const ADMIN_SETTING_KEYS = [
  'nama_aplikasi','nama_bpd','desa','dusun','kecamatan','kabupaten','provinsi',
  'alamat','telepon','email','website','logo_url','kode_surat',
  'ketua_bpd','sekretaris_bpd','periode_bpd','deskripsi_wilayah','luas_wilayah',
  'jumlah_dusun','jumlah_rw','jumlah_rt','batas_utara','batas_selatan',
  'batas_timur','batas_barat'
];

function requireAdmin_(token) {
  const user = session_(token);
  if (user.role !== 'Admin BPD') throw new Error('Hanya Admin BPD yang dapat mengakses pengaturan sistem.');
  return user;
}

function apiSaveSettings(token, settings) {
  const user = requireAdmin_(token);
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new Error('Data pengaturan tidak valid.');
  const sh = sheet_('Pengaturan');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let changed = 0;
  try {
    const rows = sh.getLastRow() > 1 ? sh.getRange(2,1,sh.getLastRow()-1,2).getValues() : [];
    const rowByKey = {};
    rows.forEach(function(row,i){ if(row[0]) rowByKey[String(row[0])] = i + 2; });
    ADMIN_SETTING_KEYS.forEach(function(key) {
      if (!Object.prototype.hasOwnProperty.call(settings,key)) return;
      let value = clean_(settings[key], key === 'deskripsi_wilayah' ? 3000 : 500);
      if (key === 'logo_url' && value && !/^https:\/\//i.test(value)) throw new Error('URL logo harus menggunakan HTTPS.');
      if (key === 'website' && value && !/^https:\/\//i.test(value)) throw new Error('Website harus menggunakan HTTPS.');
      if (key === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Error('Format email tidak valid.');
      if (rowByKey[key]) sh.getRange(rowByKey[key],2).setValue(value);
      else sh.appendRow([key,value]);
      changed++;
    });
  } finally { lock.releaseLock(); }
  audit_(user,'UPDATE','Pengaturan','',changed+' pengaturan website diperbarui');
  return {ok:true,changed:changed,config:getConfig_()};
}

function apiAdminUsers(token) {
  requireAdmin_(token);
  const sh = sheet_('Pengguna');
  const rows = sh.getLastRow() > 1 ? sh.getRange(2,1,sh.getLastRow()-1,8).getValues() : [];
  return rows.map(function(r){ return {
    id:String(r[0]), nama:String(r[1]), username:String(r[2]),
    role:String(r[5]), aktif:r[6]===true || String(r[6]).toUpperCase()==='TRUE',
    dibuatPada:r[7] instanceof Date ? Utilities.formatDate(r[7],APP.TZ,'yyyy-MM-dd') : String(r[7]||'')
  };});
}

function apiUpdateUser(token, data) {
  const actor = requireAdmin_(token);
  const id = clean_(data && data.id,100);
  const name = clean_(data && data.nama,120);
  const role = clean_(data && data.role,50);
  const active = data && data.aktif === true;
  if (!id || !name || !ROLES.includes(role)) throw new Error('Data pengguna tidak valid.');
  if (id === actor.id && (!active || role !== 'Admin BPD')) throw new Error('Peran dan status akun Admin yang sedang digunakan tidak boleh diubah dari sesi ini.');
  const sh = sheet_('Pengguna'), rows = sh.getDataRange().getValues();
  for (let i=1;i<rows.length;i++) {
    if(String(rows[i][0])!==id) continue;
    sh.getRange(i+1,2).setValue(name);
    sh.getRange(i+1,6,1,2).setValues([[role,active]]);
    audit_(actor,'UPDATE','Pengguna',id,'Profil/role/status pengguna diperbarui');
    return {ok:true};
  }
  throw new Error('Pengguna tidak ditemukan.');
}

function apiResetUserPassword(token, userId, password) {
  const actor = requireAdmin_(token);
  userId = clean_(userId,100);
  password = String(password || '');
  if (!userId || password.length < 12) throw new Error('Password sementara minimal 12 karakter.');
  if (userId === actor.id) throw new Error('Gunakan menu Ganti Password untuk akun sendiri.');
  const sh = sheet_('Pengguna'), rows = sh.getDataRange().getValues();
  for (let i=1;i<rows.length;i++) {
    if(String(rows[i][0])!==userId) continue;
    const salt = Utilities.getUuid()+Utilities.getUuid();
    sh.getRange(i+1,4,1,2).setValues([[passwordHash_(password,salt),salt]]);
    PropertiesService.getScriptProperties().setProperty('SIP_BPD_FORCE_PASSWORD_CHANGE_'+userId,'true');
    audit_(actor,'RESET_PASSWORD','Pengguna',userId,'Password direset oleh administrator; wajib diganti saat login');
    return {ok:true};
  }
  throw new Error('Pengguna tidak ditemukan.');
}

function audit_(user, action, moduleName, recordId, detail) {
  try {
    sheet_('AuditLog').appendRow([
      new Date(),
      user && user.id || '',
      user && user.nama || '',
      action,
      moduleName,
      recordId,
      clean_(detail, 500)
    ]);
  } catch (error) {
    console.error(error);
  }
}

/* ========================= PEMERIKSAAN SISTEM ========================= */

function systemHealthCheck() {
  const id = PropertiesService.getScriptProperties().getProperty(APP.SPREADSHEET_KEY);
  if (!id) throw new Error('Spreadsheet belum terhubung. Jalankan setupSystem().');

  const ss = SpreadsheetApp.openById(id);
  const missing = [];
  const mismatched = [];
  const defs = Object.assign({}, CORE);

  Object.keys(BOOKS).forEach(function (key) {
    defs[key] = ['ID'].concat(BOOKS[key].fields.map(function (field) { return field[0]; }));
  });

  Object.keys(defs).forEach(function (name) {
    const sh = ss.getSheetByName(name);
    if (!sh) {
      missing.push(name);
      return;
    }

    const actual = sh.getRange(1, 1, 1, defs[name].length).getDisplayValues()[0];
    if (actual.join('\u001f') !== defs[name].join('\u001f')) mismatched.push(name);
  });

  return {
    ok: missing.length === 0 && mismatched.length === 0,
    spreadsheetName: ss.getName(),
    sheetCount: ss.getSheets().length,
    expectedSheetCount: Object.keys(defs).length,
    missing: missing,
    mismatched: mismatched
  };
}
