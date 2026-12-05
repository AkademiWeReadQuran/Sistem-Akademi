/**
 * Util.gs — alat kecil: ralat mesra pengguna, sanitize, telefon, masa, ID.
 */

/** Ralat yang mesejnya selamat dipaparkan kepada pengguna. Ralat lain disembunyikan. */
class RalatPengguna extends Error {
  constructor(mesej, kod) {
    super(mesej);
    this.name = 'RalatPengguna';
    this.kod = kod || '';
  }
}

/**
 * Teknik #6: halang formula injection. Teks bermula = + - @ dijadikan teks biasa.
 * Teks yang "nampak seperti" nombor/tarikh/masa (contoh 2026-11, 15:00, 60123456789)
 * juga diawali ' supaya Google Sheet tidak menukarnya menjadi tarikh atau nombor.
 */
function bersih_(nilai) {
  if (nilai === null || nilai === undefined) return '';
  if (typeof nilai === 'number' || typeof nilai === 'boolean') return nilai;
  const s = String(nilai);
  if (/^[=+\-@\t\r]/.test(s)) return "'" + s;
  if (/^[0-9][0-9\s.:\/-]*$/.test(s)) return "'" + s;
  return s;
}

/** Baca nilai bulan "yyyy-MM" walaupun Sheet sudah menukarnya menjadi tarikh. */
function bulanStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'yyyy-MM');
  return String(v === null || v === undefined ? '' : v).slice(0, 7);
}

/** Pastikan input ialah teks dengan panjang munasabah. */
function teks_(nilai, label, min, maks) {
  const s = (nilai === null || nilai === undefined) ? '' : String(nilai).trim();
  if (s.length < (min || 0)) throw new RalatPengguna(label + ' wajib diisi.');
  if (s.length > (maks || 200)) throw new RalatPengguna(label + ' terlalu panjang.');
  return s;
}

/**
 * Seragamkan nombor telefon kepada digit sahaja dengan kod negara.
 * 012-345 6789 → 60123456789 · +65 9123 4567 → 6591234567
 * Pulangkan null jika tidak sah.
 */
function normalTelefon_(input) {
  const s = String(input === null || input === undefined ? '' : input).trim();
  if (!s) return null;
  let d = s.replace(/\D/g, '');
  if (s.charAt(0) === '+') {
    // sudah ada kod negara
  } else if (d.indexOf('00') === 0) {
    d = d.slice(2);
  } else if (d.charAt(0) === '0') {
    d = '6' + d;              // nombor tempatan Malaysia
  } else if (d.charAt(0) === '1') {
    d = '60' + d;             // 12-345 6789 tanpa 0
  }
  return (d.length >= 10 && d.length <= 15) ? d : null;
}

/** Teknik PDPA: paparkan telefon bertopeng, contoh 6012****789. */
function topengTelefon_(telefon) {
  const d = String(telefon || '');
  if (d.length < 8) return '****';
  return d.slice(0, 4) + '****' + d.slice(-3);
}

/** Masa sekarang dalam format ISO waktu Malaysia, contoh 2026-11-19T12:30:00+08:00 */
function masaKini_(tambahMinit) {
  const d = new Date(Date.now() + (tambahMinit || 0) * 60000);
  return Utilities.formatDate(d, 'Asia/Kuala_Lumpur', "yyyy-MM-dd'T'HH:mm:ssXXX");
}

/** Tukar teks masa ISO kepada milisaat (0 jika kosong/tidak sah). */
function ms_(masa) {
  if (!masa) return 0;
  const t = (masa instanceof Date) ? masa.getTime() : new Date(String(masa)).getTime();
  return isFinite(t) ? t : 0;
}

/** Byte[] → teks hex. */
function hex_(bytes) {
  return bytes.map(function (b) { return ((b + 256) % 256).toString(16).padStart(2, '0'); }).join('');
}

/** Teks rawak (hex) daripada UUID rawak. */
function rawakHex_(panjang) {
  let s = '';
  while (s.length < panjang) s += Utilities.getUuid().replace(/-/g, '');
  return s.slice(0, panjang);
}

/** Jana ID unik berawalan, contoh AKN-7F3A9C21. */
function janaId_(awalan) {
  return awalan + '-' + rawakHex_(8).toUpperCase();
}

/** Kata laluan sementara: 10 aksara tanpa huruf yang mengelirukan (0/O, 1/l/I). */
function janaKataLaluanSementara_() {
  const abjad = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const hex = rawakHex_(40);
  let s = '';
  for (let i = 0; i < 10; i++) s += abjad.charAt(parseInt(hex.substr(i * 4, 4), 16) % abjad.length);
  // pastikan ada sekurang-kurangnya satu nombor dan satu huruf
  return s.slice(0, 8) + 'a' + (parseInt(hex.substr(0, 2), 16) % 8 + 2);
}

/** Jalankan fungsi dengan kunci supaya dua permintaan serentak tidak bertembung. */
function denganKunci_(fn) {
  const kunci = LockService.getScriptLock();
  kunci.waitLock(20000);
  try {
    return fn();
  } finally {
    kunci.releaseLock();
  }
}
