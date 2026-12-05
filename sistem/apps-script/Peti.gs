/**
 * Peti.gs — Fasa 1: Peti Masuk Admin.
 *
 * Membaca tab Pendaftaran & PermohonanGuru dalam Sheet "WRQ - Pendaftaran Website".
 * Sistem HANYA menukar lajur Status di sana. Sejarah, catatan dan tarikh janji
 * disimpan dalam tab Susulan (Sheet induk).
 *
 * Baris peti masuk tiada ID, jadi setiap baris dikenali dengan "kunci":
 * P-/G- + cap jari (hash) Tarikh + Telefon. Kunci kekal walaupun baris lain dipadam.
 */

function jenisPeti_() {
  return { P: 'Pendaftaran', G: 'PermohonanGuru' };
}

function sheetPeti_(jenis) {
  const sh = SpreadsheetApp.openById(prop_('ID_SHEET_PENDAFTARAN')).getSheetByName(jenis);
  if (!sh) throw new Error('Tab ' + jenis + ' tiada dalam Sheet pendaftaran');
  return sh;
}

/** Tukar nilai Tarikh (Date atau teks) kepada ISO waktu Malaysia. */
function isoDari_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', "yyyy-MM-dd'T'HH:mm:ssXXX");
  const t = ms_(v);
  return t ? Utilities.formatDate(new Date(t), 'Asia/Kuala_Lumpur', "yyyy-MM-dd'T'HH:mm:ssXXX") : String(v || '');
}

function kunciPeti_(huruf, tarikh, telefon) {
  const asas = isoDari_(tarikh) + '|' + String(telefon || '');
  const h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, asas, Utilities.Charset.UTF_8));
  return huruf + '-' + h.slice(0, 16);
}

/** Baca satu tab peti masuk → senarai objek + kunci + nombor baris. */
function bacaPeti_(huruf) {
  const jenis = jenisPeti_()[huruf];
  const nilai = sheetPeti_(jenis).getDataRange().getValues();
  if (nilai.length < 2) return [];
  const head = nilai[0].map(String);
  const hasil = [];
  for (let i = 1; i < nilai.length; i++) {
    const r = nilai[i];
    if (r.every(function (v) { return v === '' || v === null; })) continue;
    const o = { _baris: i + 1, _jenis: jenis, _head: head };
    head.forEach(function (h, j) { o[h] = r[j]; });
    o._kunci = kunciPeti_(huruf, o.Tarikh, o.Telefon);
    hasil.push(o);
  }
  return hasil;
}

/** BM atau EN untuk templat mesej. */
function bahasaPeti_(o) {
  // Ibu bapa: ikut bahasa kelas. Pemohon guru: ikut bahasa laman yang mereka guna semasa memohon.
  const s = String((o._jenis === 'Pendaftaran' ? o.BahasaKelas : o.BahasaLaman) || o.BahasaLaman || '');
  if (/campur|mix|both|dua/i.test(s)) return 'BM';
  return /\ben\b|english|inggeris/i.test(s) ? 'EN' : 'BM';
}

function tarikhSahaja_(iso) {
  return String(iso || '').slice(0, 10);
}

/** Tarikh janji (datetime-local "2026-11-21T15:00") → "21/11/2026 3:00 petang" */
function paparJanji_(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(s || ''));
  if (!m) return '';
  let j = Number(m[4]);
  const waktu = j < 12 ? 'pagi' : (j < 14 ? 'tengah hari' : (j < 19 ? 'petang' : 'malam'));
  j = j % 12 || 12;
  return m[3] + '/' + m[2] + '/' + m[1] + ' ' + j + ':' + m[5] + ' ' + waktu;
}

/** Ringkasan susulan setiap kunci: status terakhir berubah bila, tarikh janji terkini. */
function indeksSusulan_() {
  const idx = {};
  bacaSemua_('Susulan').forEach(function (s) {
    const k = String(s.Kunci);
    const x = idx[k] || (idx[k] = { terakhir: '', janji: '', sejarah: [] });
    x.sejarah.push(s);
    if (String(s.StatusLama) !== String(s.StatusBaru) && String(s.Masa) > x.terakhir) x.terakhir = String(s.Masa);
    if (s.TarikhJanji) x.janji = String(s.TarikhJanji);
  });
  return idx;
}

/** Sebab perlu tindakan (atau '' jika tiada). */
function sebabTindakan_(o, sus, hariIni) {
  const status = String(o.Status || 'Baru');
  const sejak = ms_(sus.terakhir || isoDari_(o.Tarikh));
  const jam = (Date.now() - sejak) / 3600000;
  if (sus.janji && tarikhSahaja_(sus.janji) === hariIni && (status === 'Percubaan' || status === 'Temu duga')) {
    return { tahap: 1, teks: (status === 'Percubaan' ? 'Kelas percubaan' : 'Temu duga') + ' hari ini, ' + paparJanji_(sus.janji).split(' ').slice(1).join(' ') };
  }
  if (status === 'Baru') {
    const had = tetapanNombor_('JAM_HUBUNGI_BARU', 24);
    return jam >= had
      ? { tahap: 1, teks: 'Belum dihubungi lebih ' + had + ' jam' }
      : { tahap: 2, teks: 'Baru masuk, belum dihubungi' };
  }
  if (['Dihubungi', 'Percubaan', 'Temu duga'].indexOf(status) >= 0) {
    if (sus.janji && tarikhSahaja_(sus.janji) > hariIni) return null; // ada janji akan datang
    const hari = tetapanNombor_('HARI_TERSANGKUT', 3);
    if (jam >= hari * 24) return { tahap: 2, teks: 'Status "' + status + '" tiada perubahan ' + Math.floor(jam / 24) + ' hari' };
  }
  return null;
}

function ringkasanItem_(o) {
  if (o._jenis === 'Pendaftaran') {
    return [o.BilanganAnak ? o.BilanganAnak + ' anak' : '', o.UmurAnak ? 'umur ' + o.UmurAnak : '', o.BahasaKelas]
      .filter(String).join(' · ');
  }
  return [o.Negeri, o.BahasaMengajar, o.Pengalaman ? 'pengalaman: ' + o.Pengalaman : '']
    .filter(String).join(' · ');
}

// ---------------------------------------------------------------- API

/** Senarai penuh kedua-dua peti + panel perlu tindakan. Telefon bertopeng. */
function senaraiPeti_() {
  const sus = indeksSusulan_();
  const hariIni = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
  const item = [];
  ['P', 'G'].forEach(function (huruf) {
    bacaPeti_(huruf).forEach(function (o) {
      const s = sus[o._kunci] || { terakhir: '', janji: '' };
      const sebab = sebabTindakan_(o, s, hariIni);
      item.push({
        kunci: o._kunci,
        jenis: o._jenis,
        tarikh: isoDari_(o.Tarikh),
        status: String(o.Status || 'Baru'),
        nama: String(o.Nama || '(tiada nama)'),
        telefon: topengTelefon_(normalTelefon_(o.Telefon) || o.Telefon),
        ringkasan: ringkasanItem_(o),
        janji: s.janji ? paparJanji_(s.janji) : '',
        tindakan: sebab
      });
    });
  });
  item.sort(function (a, b) { return a.tarikh < b.tarikh ? 1 : -1; }); // terbaru dahulu
  return { item: item, status: statusPeti_() };
}

function cariPeti_(kunci) {
  if (typeof kunci !== 'string' || !/^[PG]-[0-9a-f]{16}$/.test(kunci)) throw new RalatPengguna('Rekod tidak dijumpai.');
  const o = bacaPeti_(kunci.charAt(0)).find(function (x) { return x._kunci === kunci; });
  if (!o) throw new RalatPengguna('Rekod tidak dijumpai. Mungkin telah dipadam.');
  return o;
}

/** Butiran satu rekod: semua lajur, telefon penuh, sejarah, pautan WhatsApp. */
function butiranPeti_(ctx, data) {
  const o = cariPeti_(data.kunci);
  const sus = indeksSusulan_()[o._kunci] || { sejarah: [], janji: '', terakhir: '' };
  const telefon = normalTelefon_(o.Telefon);
  const bahasa = bahasaPeti_(o);
  const awalan = o._jenis === 'Pendaftaran' ? 'daftar_' : 'guru_';

  const medan = o._head
    .filter(function (h) { return h && h !== 'Status'; })
    .map(function (h) { return [h, h === 'Tarikh' ? isoDari_(o[h]) : (o[h] instanceof Date ? isoDari_(o[h]) : String(o[h]))]; });

  const ganti = { nama: String(o.Nama || ''), admin: String(ctx.akaun.Nama), tarikh: sus.janji ? paparJanji_(sus.janji) : '[tarikh]' };
  const whatsapp = telefon ? bacaSemua_('TemplatMesej')
    .filter(function (t) { return String(t.Kunci).indexOf(awalan) === 0 && t.Bahasa === bahasa; })
    .map(function (t) {
      const teks = String(t.Teks).replace(/\{(nama|admin|tarikh)\}/g, function (m, k) { return ganti[k]; });
      return { label: String(t.Label), url: 'https://wa.me/' + telefon + '?text=' + encodeURIComponent(teks) };
    }) : [];

  const status = String(o.Status || 'Baru');
  let padamSelepas = '';
  if (status === 'Tolak' || status === 'Tiada respons') {
    const asas = new Date(ms_(sus.terakhir || isoDari_(o.Tarikh)));
    asas.setMonth(asas.getMonth() + tetapanNombor_('SIMPAN_BULAN', 6));
    padamSelepas = Utilities.formatDate(asas, 'Asia/Kuala_Lumpur', 'dd/MM/yyyy');
  }

  const namaAkaun = {};
  bacaSemua_('Akaun').forEach(function (a) { namaAkaun[a.AkaunID] = String(a.Nama); });

  catatLog_(ctx.akaun.AkaunID, 'LIHAT_PETI', o._kunci);
  // Fasa 2: sudah dijadikan keluarga/guru?
  const sudah = o._jenis === 'Pendaftaran' ? cari_('Keluarga', 'RujukanPendaftaran', o._kunci) : cari_('Guru', 'RujukanPermohonan', o._kunci);
  const ditukar = sudah ? { id: String(o._jenis === 'Pendaftaran' ? sudah.KeluargaID : sudah.GuruID) } : null; // jejak siapa melihat data peribadi
  return {
    kunci: o._kunci,
    jenis: o._jenis,
    nama: String(o.Nama || ''),
    status: status,
    senaraiStatus: statusPeti_()[o._jenis],
    telefonPenuh: telefon || String(o.Telefon || ''),
    bahasa: bahasa,
    medan: medan,
    janji: sus.janji || '',
    padamSelepas: padamSelepas,
    ditukar: ditukar,
    whatsapp: whatsapp,
    sejarah: sus.sejarah.slice().reverse().map(function (s) {
      const akaun = namaAkaun[s.AkaunID];
      return {
        masa: String(s.Masa),
        dari: String(s.StatusLama),
        ke: String(s.StatusBaru),
        janji: s.TarikhJanji ? paparJanji_(s.TarikhJanji) : '',
        catatan: String(s.Catatan || ''),
        oleh: akaun || ''
      };
    })
  };
}

/** Tukar status (dalam Sheet pendaftaran) dan/atau tambah catatan (dalam Susulan). */
function kemaskiniPeti_(ctx, data) {
  const catatan = teks_(data.catatan, 'Catatan', 0, 1000);
  const janji = String(data.tarikhJanji || '').trim();
  if (janji && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(janji)) throw new RalatPengguna('Tarikh janji tidak sah.');

  return denganKunci_(function () {
    const o = cariPeti_(data.kunci);
    const lama = String(o.Status || 'Baru');
    const baru = String(data.status || lama);
    if (statusPeti_()[o._jenis].indexOf(baru) < 0) throw new RalatPengguna('Status tidak sah.');
    if (baru === lama && !catatan && !janji) throw new RalatPengguna('Tiada perubahan untuk disimpan.');

    if (baru !== lama) {
      const c = o._head.indexOf('Status');
      if (c < 0) throw new Error('Lajur Status tiada dalam tab ' + o._jenis);
      sheetPeti_(o._jenis).getRange(o._baris, c + 1).setValue(baru);
    }
    tambah_('Susulan', {
      Masa: masaKini_(), Jenis: o._jenis, Kunci: o._kunci, StatusLama: lama, StatusBaru: baru,
      TarikhJanji: janji, Catatan: catatan, AkaunID: ctx.akaun.AkaunID
    });
    catatLog_(ctx.akaun.AkaunID, 'KEMASKINI_PETI', o._kunci + ' ' + lama + ' → ' + baru);
    return true;
  });
}
