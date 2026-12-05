/**
 * WeReadQuran Akademi — Penerima borang dari website.
 *   1) "Daftar Kelas Percubaan"  → tab Pendaftaran
 *   2) "Jadi Guru" (permohonan)  → tab PermohonanGuru
 *
 * Pasang dalam Google Sheet KHAS untuk pendaftaran (bukan Sheet dashboard):
 *   Extensions → Apps Script → tampal fail ini → Deploy → Web app
 *   Execute as: Me   |   Who has access: Anyone
 * Kemas kini kod: Deploy → Manage deployments → Edit → Version: New version (URL kekal).
 *
 * Keselamatan (checklist 7 Teknik):
 *  - Endpoint ini HANYA menambah baris. Tiada fungsi untuk membaca data (Teknik 1).
 *  - Semua input disemak di sini, bukan dipercayai dari browser (Teknik 4).
 *  - Nilai bermula = + - @ dineutralkan sebelum ditulis ke Sheet (Teknik 6).
 *  - Had hantaran (anti-spam) melalui CacheService + medan perangkap bot.
 *  - Ralat dalaman tidak dihantar ke pelawat, hanya dilog (Lampiran B).
 *  - JANGAN "Publish to web" Sheet ini. Kongsi Sheet hanya dengan admin.
 *
 * Pilihan: Project Settings → Script properties → NOTIFY_EMAIL = email admin
 * untuk terima emel setiap kali ada pendaftaran / permohonan baharu.
 */

const FORMS = {
  pelajar: {
    sheet: 'Pendaftaran',
    headers: ['Tarikh', 'Status', 'Nama', 'Telefon', 'Email', 'BilanganAnak', 'UmurAnak',
      'BahasaKelas', 'JantinaGuru', 'Waktu', 'AnggaranBintang', 'BahasaLaman', 'Persetujuan',
      'ButiranAnak'],  // ButiranAnak: satu anak setiap baris "NAMA | TAHUN | Lelaki/Perempuan | Tahap" (21/11/2026)
  },
  guru: {
    sheet: 'PermohonanGuru',
    headers: ['Tarikh', 'Status', 'Nama', 'Telefon', 'Email', 'Jantina', 'Umur', 'Negeri',
      'BahasaMengajar', 'BolehMengajar', 'Kelayakan', 'Pengalaman', 'JamSeminggu', 'Waktu',
      'PautanBacaan', 'PeralatanSedia', 'BahasaLaman', 'Persetujuan'],
  },
};

// Nilai yang dibenarkan (BM + English, sama seperti pilihan di website)
const ALLOWED = {
  anak: ['1', '2', '3', '4', '5', '6', 'Saya sendiri (dewasa)', 'Myself (adult)'],
  bahasa: ['Bahasa Melayu', 'English'],
  jantinaGuru: ['', 'Lelaki', 'Perempuan', 'Tiada pilihan', 'Male', 'Female', 'No preference'],
  jantina: ['Lelaki', 'Perempuan', 'Male', 'Female'],
  waktu: ['Pagi', 'Petang', 'Malam', 'Hujung minggu', 'Morning', 'Afternoon', 'Evening', 'Weekends'],
  sasaran: ['Kanak-kanak', 'Dewasa', 'Children', 'Adults'],
  pengalaman: ['Tiada', 'Kurang 1 tahun', '1–3 tahun', 'Lebih 3 tahun', 'None', 'Under 1 year', '1–3 years', 'Over 3 years'],
  jam: ['Kurang 5 jam', '5–10 jam', '10–20 jam', 'Lebih 20 jam', 'Under 5 hours', '5–10 hours', '10–20 hours', 'Over 20 hours'],
  lang: ['bm', 'en'],
};

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Perangkap bot: medan tersembunyi mesti kosong. Balas "ok" supaya bot tak tahu.
    if (body.website) return json_({ ok: true });

    const type = body.type === 'guru' ? 'guru' : 'pelajar';
    const data = type === 'guru' ? validateGuru_(body) : validate_(body);
    if (data.error) return json_({ ok: false, error: data.error });

    rateLimit_(type + '_' + data.telefon);

    // Paksa telefon sebagai teks supaya angka 0 di depan tidak hilang
    const tel = /^\+/.test(data.telefon) ? data.telefon : "'" + data.telefon;
    const row = type === 'guru'
      ? [new Date(), 'Baru', data.nama, tel, data.email, data.jantina, data.umur, data.negeri,
        data.bahasa, data.sasaran, data.kelayakan, data.pengalaman, data.jam, data.waktu,
        data.pautan, 'Ya', data.lang, 'Ya']
      : [new Date(), 'Baru', data.nama, tel, data.email, data.anak, data.umur,
        data.bahasa, data.jantina, data.waktu, '', data.lang, 'Ya', data.butiran];

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getSheet_(type).appendRow(row.map(sanitizeForSheet_));
    } finally {
      lock.releaseLock();
    }

    notify_(type, data);
    return json_({ ok: true });
  } catch (err) {
    Logger.log('doPost error: ' + (err && err.stack || err));
    const msg = String(err && err.message || '');
    return json_({ ok: false, error: msg.indexOf('RATE:') === 0 ? 'rate' : 'server' });
  }
}

// Tiada doGet yang memulangkan data. Pelawat yang buka URL hanya nampak mesej ringkas.
function doGet() {
  return ContentService.createTextOutput('WeReadQuran: borang pendaftaran aktif.');
}

const str_ = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const list_ = (v, allowed) => (Array.isArray(v) ? v : []).map(x => str_(x, 30))
  .filter(x => allowed.indexOf(x) > -1).join(', ');

function common_(b) {
  return {
    nama: str_(b.nama, 100),
    telefon: str_(b.telefon, 20).replace(/[^\d+]/g, ''),
    email: str_(b.email, 120),
    lang: ALLOWED.lang.indexOf(b.lang) > -1 ? b.lang : 'bm',
  };
}

function checkCommon_(d, b) {
  if (d.nama.length < 2) return 'nama';
  if (!/^\+?\d{9,13}$/.test(d.telefon)) return 'telefon';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return 'email';
  if (b.setuju !== true) return 'setuju';
  return '';
}

function validate_(b) {
  const d = common_(b);
  d.anak = str_(b.anak, 30);
  d.umur = str_(b.umur, 60);
  d.bahasa = str_(b.bahasa, 30);
  d.jantina = str_(b.jantina, 30);
  d.waktu = list_(b.waktu, ALLOWED.waktu);
  const c = checkCommon_(d, b);
  if (c) return { error: c };
  if (ALLOWED.anak.indexOf(d.anak) < 0) return { error: 'anak' };
  // Butiran setiap anak (dewasa = 1 baris untuk pelajar sendiri)
  const jangka = /^\d$/.test(d.anak) ? Number(d.anak) : 1;
  const senarai = Array.isArray(b.butiran) ? b.butiran : [];
  if (senarai.length !== jangka) return { error: 'butiran' };
  const baris = [];
  for (let i = 0; i < senarai.length; i++) {
    const a = butiranAnak_(senarai[i]);
    if (!a) return { error: 'butiran' };
    baris.push([a.nama, a.tahun, a.jantina, a.tahap].join(' | '));
  }
  d.butiran = baris.join('\n');
  if (ALLOWED.bahasa.indexOf(d.bahasa) < 0) return { error: 'bahasa' };
  if (ALLOWED.jantinaGuru.indexOf(d.jantina) < 0) return { error: 'jantina' };
  return d;
}

// Bersihkan satu medan butiran anak: tiada "|" atau baris baharu, tiada aksara formula di depan.
function medan_(v, max) {
  return str_(v, max).replace(/[|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').replace(/^[=+\-@\s]+/, '').trim();
}

function butiranAnak_(a) {
  if (!a || typeof a !== 'object') return null;
  const nama = medan_(a.nama, 100).toUpperCase();
  const tahun = str_(a.tahun, 4);
  const thn = Number(tahun);
  const jmap = { 'Lelaki': 'Lelaki', 'Perempuan': 'Perempuan', 'Male': 'Lelaki', 'Female': 'Perempuan' };
  const jantina = jmap[str_(a.jantina, 20)] || '';
  let tahap = medan_(a.tahap, 60);
  if (tahap === 'Beginner') tahap = 'Baru mula';
  tahap = tahap.replace(/\(Surah\s*\)$/, '').trim();
  if (nama.length < 3) return null;
  if (!/^\d{4}$/.test(tahun) || thn < 1930 || thn > new Date().getFullYear()) return null;
  if (!jantina) return null;
  return { nama: nama, tahun: tahun, jantina: jantina, tahap: tahap };
}

function validateGuru_(b) {
  const d = common_(b);
  d.jantina = str_(b.jantina, 20);
  d.umur = str_(b.umur, 3).replace(/\D/g, '');
  d.negeri = str_(b.negeri, 40);
  d.bahasa = list_(b.bahasa, ALLOWED.bahasa);
  d.sasaran = list_(b.sasaran, ALLOWED.sasaran);
  d.kelayakan = str_(b.kelayakan, 600);
  d.pengalaman = str_(b.pengalaman, 30);
  d.jam = str_(b.jam, 30);
  d.waktu = list_(b.waktu, ALLOWED.waktu);
  d.pautan = str_(b.pautan, 300);
  const c = checkCommon_(d, b);
  if (c) return { error: c };
  if (ALLOWED.jantina.indexOf(d.jantina) < 0) return { error: 'jantina' };
  if (d.umur && (Number(d.umur) < 16 || Number(d.umur) > 90)) return { error: 'umur' };
  if (!d.bahasa) return { error: 'bahasa' };
  if (!d.sasaran) return { error: 'sasaran' };
  if (d.kelayakan.length < 5) return { error: 'kelayakan' };
  if (ALLOWED.pengalaman.indexOf(d.pengalaman) < 0) return { error: 'pengalaman' };
  if (ALLOWED.jam.indexOf(d.jam) < 0) return { error: 'jam' };
  if (d.pautan && !/^https:\/\/\S+$/.test(d.pautan)) return { error: 'pautan' };
  if (b.peralatan !== true) return { error: 'peralatan' };
  return d;
}

// Had: 1 hantaran setiap nombor telefon / 10 minit (setiap borang), dan 30 hantaran keseluruhan / 10 minit.
function rateLimit_(key) {
  const cache = CacheService.getScriptCache();
  if (cache.get('tel_' + key)) throw new Error('RATE: telefon');
  const total = Number(cache.get('total') || 0);
  if (total >= 30) throw new Error('RATE: total');
  cache.put('tel_' + key, '1', 600);
  cache.put('total', String(total + 1), 600);
}

function sanitizeForSheet_(value) {
  if (value instanceof Date) return value;
  const s = String(value == null ? '' : value);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function getSheet_(type) {
  const f = FORMS[type];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(f.sheet);
  if (!sheet) {
    sheet = ss.insertSheet(f.sheet);
    sheet.appendRow(f.headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, f.headers.length).setFontWeight('bold');
  } else if (sheet.getLastColumn() < f.headers.length) {
    // Tab lama: tambah tajuk lajur baharu di hujung tanpa menyusun semula lajur sedia ada
    const mula = sheet.getLastColumn() + 1;
    const baru = f.headers.slice(mula - 1);
    sheet.getRange(1, mula, 1, baru.length).setValues([baru]).setFontWeight('bold');
  }
  return sheet;
}

function notify_(type, d) {
  const to = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
  if (!to) return;
  try {
    if (type === 'guru') {
      MailApp.sendEmail(to, 'Permohonan guru baharu: ' + d.nama,
        'Nama: ' + d.nama + '\nTelefon: ' + d.telefon + '\nJantina: ' + d.jantina +
        '\nBahasa: ' + d.bahasa + '\nMengajar: ' + d.sasaran + '\nPengalaman: ' + d.pengalaman +
        '\nJam seminggu: ' + d.jam + '\n\nButiran penuh dalam Google Sheet (tab ' + FORMS.guru.sheet + ').');
    } else {
      MailApp.sendEmail(to, 'Pendaftaran percubaan baharu: ' + d.nama,
        'Nama: ' + d.nama + '\nTelefon: ' + d.telefon + '\nAnak: ' + d.anak +
        '\nBahasa: ' + d.bahasa + '\nWaktu: ' + d.waktu +
        '\n\nAnak:\n' + d.butiran +
        '\n\nButiran penuh dalam Google Sheet (tab ' + FORMS.pelajar.sheet + ').');
    }
  } catch (err) {
    Logger.log('notify error: ' + err);
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Jalankan sekali dari editor untuk cipta tab + kebenaran (Run → setup).
function setup() {
  getSheet_('pelajar');
  getSheet_('guru');
}
