/**
 * Peperiksaan.gs — Fasa 6B: peperiksaan naik Bintang (peranan Guru).
 *
 * Bank soalan: Sheet "WRQ - Bank Soalan Peperiksaan" (subprojek 3), BACA SAHAJA.
 *   Tab B1..B10, lajur: ID | Set | No | Bahagian | Jenis | Aras | Soalan (paparan pelajar) |
 *   Huruf / item (paparan besar) | Pilihan 1..4 | Jawapan (guru sahaja) |
 *   Penerangan / syarat markah (guru sahaja) | Markah | Status
 * 20 soalan setiap set (No 1–10 Kuiz, 11–20 Lisan). Lulus ≥ 16 → auto naik Bintang.
 * Gagal → set seterusnya A → B → C → A. Had: sekali seminggu setiap pelajar.
 * Markah objektif & padanan dikira semula DI PELAYAN (tidak percaya markah dari pelayar).
 */

const ID_BANK_ASAL = '12ytnVzOn5dUSExcow7Km23ksAon_3bg9SG-L_KHBliI';

function idBankSoalan_() {
  return PropertiesService.getScriptProperties().getProperty('ID_SHEET_BANK_SOALAN') || ID_BANK_ASAL;
}

/** Baca soalan satu Bintang & set daripada bank. */
function bacaSoalan_(bintang, set) {
  const sh = SpreadsheetApp.openById(idBankSoalan_()).getSheetByName('B' + bintang);
  if (!sh) throw new RalatPengguna('Bank soalan Bintang ' + bintang + ' belum disediakan.');
  const nilai = sh.getDataRange().getValues();
  const guna = tetapanTeks_('PEPERIKSAAN_GUNA_DRAF').toUpperCase() === 'YA' ? ['Disahkan', 'Draf'] : ['Disahkan'];
  const soalan = [];
  for (let i = 1; i < nilai.length; i++) {
    const r = nilai[i];
    if (String(r[1]).trim() !== set || guna.indexOf(String(r[15]).trim()) < 0) continue;
    soalan.push({
      id: String(r[0]).trim(), no: Number(r[2]), bahagian: String(r[3]).trim(), jenis: String(r[4]).trim(),
      soalan: String(r[6]), item: String(r[7]),
      pilihan: [r[8], r[9], r[10], r[11]].map(function (p) { return String(p).trim(); }).filter(String),
      jawapan: String(r[12]).trim(), syarat: String(r[13]), markah: Number(r[14]) || 1
    });
  }
  soalan.sort(function (a, b) { return a.no - b.no; });
  const kuiz = soalan.filter(function (s) { return s.bahagian === 'Kuiz'; }).length;
  if (soalan.length !== 20 || kuiz !== 10) {
    throw new RalatPengguna('Bank soalan B' + bintang + ' set ' + set + ' belum lengkap (' + soalan.length + '/20 soalan sedia). Hubungi admin.');
  }
  return soalan;
}

/** Padanan: "ب=Bibir; ق=Lidah" → { 'ب': 'Bibir', 'ق': 'Lidah' } */
function petaPadanan_(teks) {
  const peta = {};
  String(teks).split(';').forEach(function (p) {
    const i = p.indexOf('=');
    if (i > 0) peta[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  });
  return peta;
}

/** Kira markah satu soalan daripada jawapan guru (dikira di pelayan). */
function markahSoalan_(s, j) {
  if (!j) return 0;
  if (s.jenis === 'objektif') return String(j.pilih || '').trim() === s.jawapan ? 1 : 0;
  if (s.jenis === 'padanan') {
    const betul = petaPadanan_(s.jawapan);
    const dipilih = j.padanan || {};
    const kunci = Object.keys(betul);
    return kunci.length && kunci.every(function (h) { return String(dipilih[h] || '').trim() === betul[h]; }) ? 1 : 0;
  }
  return j.betul === true ? 1 : 0; // lisan_guru
}

function urutanSet_() { return ['A', 'B', 'C']; }

/** Status peperiksaan seorang pelajar: set seterusnya, had seminggu, sejarah. */
function statusPeperiksaan_(p, keputusan) {
  const bintang = p.Bintang === '' || p.Bintang === null ? null : Number(p.Bintang);
  const sejarah = keputusan.filter(function (k) { return k.PelajarID === p.PelajarID; })
    .sort(function (a, b) { return String(b.Tarikh).localeCompare(String(a.Tarikh)); });
  const diBintangIni = sejarah.filter(function (k) { return Number(k.Bintang) === bintang; });
  let set = 'A';
  if (diBintangIni.length) {
    const i = urutanSet_().indexOf(String(diBintangIni[0].Set));
    set = urutanSet_()[(i + 1) % 3];
  }
  const selang = tetapanNombor_('SELANG_PEPERIKSAAN_HARI', 7);
  let bolehSelepas = '';
  if (sejarah.length) {
    const terakhir = msTarikh_(str_(sejarah[0].Tarikh).slice(0, 10));
    const boleh = terakhir + selang * 86400000;
    if (boleh > msTarikh_(hariIni_())) bolehSelepas = tarikhDariMs_(boleh);
  }
  const graduasi = bintang === 10 && diBintangIni.some(function (k) { return k.Keputusan === 'Lulus'; });
  let sebab = '';
  if (bintang === null) sebab = 'Bintang belum ditetapkan';
  else if (p.Status !== 'Aktif') sebab = 'Pelajar tidak Aktif';
  else if (graduasi) sebab = 'Sudah graduasi B10';
  else if (bolehSelepas) sebab = 'Had seminggu sekali: boleh semula ' + tarikhPapar_(bolehSelepas);
  return {
    bintang: bintang, set: set, bolehAmbil: !sebab, sebab: sebab, bolehSelepas: bolehSelepas, graduasi: graduasi,
    sejarah: sejarah.slice(0, 6).map(function (k) {
      return { tarikh: str_(k.Tarikh).slice(0, 10), bintang: Number(k.Bintang), set: String(k.Set), jumlah: Number(k.Jumlah), keputusan: String(k.Keputusan) };
    })
  };
}

function pelajarMilikGuru_(g, pelajarId) {
  const p = cari_('Pelajar', 'PelajarID', pelajarId);
  const k = p ? cari_('Keluarga', 'KeluargaID', p.KeluargaID) : null;
  if (!p || !k || k.GuruID !== g.GuruID) throw new RalatPengguna('Pelajar tidak dijumpai.');
  return p;
}

// ---------------------------------------------------------------- API guru

/** Mula peperiksaan: semak kelayakan, pilih set, muat soalan (dengan jawapan untuk panel guru). */
function mulaPeperiksaan_(ctx, data) {
  const g = guruSaya_(ctx);
  const p = pelajarMilikGuru_(g, data.pelajarId);
  const st = statusPeperiksaan_(p, bacaSemua_('KeputusanPeperiksaan'));
  if (!st.bolehAmbil) throw new RalatPengguna(st.sebab + '.');
  const soalan = bacaSoalan_(st.bintang, st.set);
  const sesiId = rawakHex_(32);
  CacheService.getScriptCache().put('exam_' + sesiId, JSON.stringify({
    guruId: g.GuruID, pelajarId: p.PelajarID, bintang: st.bintang, set: st.set, soalan: soalan, mula: masaKini_()
  }), 3 * 3600);
  catatLog_(ctx.akaun.AkaunID, 'MULA_PEPERIKSAAN', p.PelajarID + ' B' + st.bintang + ' set ' + st.set);
  return {
    sesiPeperiksaan: sesiId, pelajar: String(p.Nama), bintang: st.bintang, set: st.set,
    lulus: tetapanNombor_('LULUS_PEPERIKSAAN', 16), soalan: soalan
  };
}

/** Hantar jawapan: markah dikira semula di pelayan, keputusan disimpan, Bintang dinaikkan jika lulus. */
function hantarPeperiksaan_(ctx, data) {
  const g = guruSaya_(ctx);
  if (typeof data.sesiPeperiksaan !== 'string' || !/^[0-9a-f]{32}$/.test(data.sesiPeperiksaan)) throw new RalatPengguna('Sesi peperiksaan tidak sah.');
  const cache = CacheService.getScriptCache();
  const mentah = cache.get('exam_' + data.sesiPeperiksaan);
  if (!mentah) throw new RalatPengguna('Sesi peperiksaan tamat. Sila mula semula.');
  const e = JSON.parse(mentah);
  if (e.guruId !== g.GuruID) throw new RalatPengguna('Sesi peperiksaan tidak sah.');
  const jawapan = (data.jawapan && typeof data.jawapan === 'object') ? data.jawapan : {};

  return denganKunci_(function () {
    const p = pelajarMilikGuru_(g, e.pelajarId);
    if (Number(p.Bintang) !== e.bintang) throw new RalatPengguna('Bintang pelajar telah berubah. Sila mula semula.');
    let kuiz = 0, lisan = 0;
    const butiran = {};
    e.soalan.forEach(function (s) {
      const m = markahSoalan_(s, jawapan[s.id]);
      butiran[s.id] = m;
      if (s.bahagian === 'Kuiz') kuiz += m; else lisan += m;
    });
    const jumlah = kuiz + lisan;
    const lulus = jumlah >= tetapanNombor_('LULUS_PEPERIKSAAN', 16);
    const percubaan = bacaSemua_('KeputusanPeperiksaan').filter(function (k) {
      return k.PelajarID === p.PelajarID && Number(k.Bintang) === e.bintang;
    }).length + 1;
    const graduasi = lulus && e.bintang === 10;
    tambah_('KeputusanPeperiksaan', {
      Tarikh: masaKini_(), PelajarID: p.PelajarID, NamaPelajar: p.Nama, GuruID: g.GuruID, Bintang: e.bintang, Set: e.set,
      MarkahKuiz: kuiz, MarkahLisan: lisan, Jumlah: jumlah, Keputusan: lulus ? 'Lulus' : 'Gagal', Percubaan: percubaan,
      ButiranJawapan: JSON.stringify(butiran), Catatan: graduasi ? 'Graduasi B10' : ''
    });
    let bintangBaru = e.bintang;
    if (lulus && e.bintang < 10) {
      bintangBaru = e.bintang + 1;
      kemaskini_('Pelajar', p._baris, { Bintang: bintangBaru }); // auto naik Bintang, tanpa pengesahan admin
    }
    cache.remove('exam_' + data.sesiPeperiksaan);
    catatLog_(ctx.akaun.AkaunID, 'KEPUTUSAN_PEPERIKSAAN', p.PelajarID + ' B' + e.bintang + ' ' + e.set + ': ' + jumlah + '/20');
    const setSeterusnya = urutanSet_()[(urutanSet_().indexOf(e.set) + 1) % 3];
    return {
      kuiz: kuiz, lisan: lisan, jumlah: jumlah, lulus: lulus, bintangLama: e.bintang, bintangBaru: bintangBaru,
      graduasi: graduasi, setSeterusnya: lulus ? 'A' : setSeterusnya,
      bolehSemula: tarikhPapar_(tarikhDariMs_(msTarikh_(hariIni_()) + tetapanNombor_('SELANG_PEPERIKSAAN_HARI', 7) * 86400000))
    };
  });
}

// ---------------------------------------------------------------- API admin

/** Sejarah peperiksaan anak-anak dalam satu keluarga (untuk butiran keluarga). */
function peperiksaanKeluarga_(ctx, data) {
  const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
  if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
  const keputusan = bacaSemua_('KeputusanPeperiksaan');
  return bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === k.KeluargaID; }).map(function (p) {
    const st = statusPeperiksaan_(p, keputusan);
    return { pelajarId: String(p.PelajarID), nama: String(p.Nama), status: st };
  });
}
