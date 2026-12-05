/**
 * Data.gs — baca dan tulis tab Sheet induk ikut nama lajur (bukan nombor lajur).
 * Semua tulisan melalui bersih_() (Teknik #6).
 */

function sheetInduk_() {
  return SpreadsheetApp.openById(prop_('ID_SHEET_INDUK'));
}

function tab_(nama) {
  const sh = sheetInduk_().getSheetByName(nama);
  if (!sh) throw new Error('Tab "' + nama + '" tiada. Jalankan setupSheets.');
  return sh;
}

function header_(sh) {
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
}

/** Baca semua baris sebagai objek. Setiap objek ada _baris (nombor baris dalam Sheet). */
function bacaSemua_(nama) {
  const sh = tab_(nama);
  const nilai = sh.getDataRange().getValues();
  if (nilai.length < 2) return [];
  const head = nilai[0].map(String);
  const hasil = [];
  for (let i = 1; i < nilai.length; i++) {
    const r = nilai[i];
    if (r.every(function (v) { return v === '' || v === null; })) continue;
    const o = { _baris: i + 1 };
    head.forEach(function (h, j) {
      const v = r[j];
      // Buang tanda ' pelindung jika Sheet menyimpannya sebagai sebahagian teks
      o[h] = (typeof v === 'string' && v.charAt(0) === "'") ? v.slice(1) : v;
    });
    hasil.push(o);
  }
  return hasil;
}

/** Cari baris pertama yang lajurnya sama dengan nilai. */
function cari_(nama, lajur, nilai) {
  const s = String(nilai);
  return bacaSemua_(nama).find(function (o) { return String(o[lajur]) === s; }) || null;
}

/** Tambah satu baris baharu. */
function tambah_(nama, obj) {
  const sh = tab_(nama);
  const head = header_(sh);
  sh.appendRow(head.map(function (h) { return bersih_(obj[h]); }));
}

/** Tambah banyak baris sekali gus (lebih pantas daripada tambah_ berulang). */
function tambahBanyak_(nama, senarai) {
  if (!senarai.length) return;
  const sh = tab_(nama);
  const head = header_(sh);
  const baris = senarai.map(function (obj) { return head.map(function (h) { return bersih_(obj[h]); }); });
  sh.getRange(sh.getLastRow() + 1, 1, baris.length, head.length).setValues(baris);
}

/** Kemas kini beberapa lajur pada satu baris. */
function kemaskini_(nama, baris, perubahan) {
  const sh = tab_(nama);
  const head = header_(sh);
  Object.keys(perubahan).forEach(function (k) {
    const c = head.indexOf(k);
    if (c < 0) throw new Error('Lajur "' + k + '" tiada dalam tab ' + nama);
    sh.getRange(baris, c + 1).setValue(bersih_(perubahan[k]));
  });
}

/** Padam baris yang memenuhi syarat (dari bawah ke atas supaya nombor baris tidak lari). */
function padamJika_(nama, syarat) {
  const sh = tab_(nama);
  const senarai = bacaSemua_(nama).filter(syarat).map(function (o) { return o._baris; });
  senarai.sort(function (a, b) { return b - a; }).forEach(function (b) { sh.deleteRow(b); });
  return senarai.length;
}

/** Log audit. Jangan sesekali masukkan kata laluan atau token. */
function catatLog_(akaunId, tindakan, butiran) {
  try {
    tambah_('Log', { Masa: masaKini_(), AkaunID: akaunId || '', Tindakan: tindakan, Butiran: butiran || '' });
  } catch (e) {
    console.error('Gagal tulis log', e);
  }
}
