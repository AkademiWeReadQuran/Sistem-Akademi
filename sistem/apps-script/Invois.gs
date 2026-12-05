/**
 * Invois.gs — Fasa 4: invois bulanan, invois permulaan, pengesahan bayaran, hold kelas, mesej WhatsApp.
 *
 * Invois bulanan (1hb) = yuran − (harga sekelas × sesi Cuti) − kredit belum guna.
 *   Anak Aktif dikira jika TarikhAktif sebelum 1hb bulan invois (anak baharu bermula bulan berikutnya).
 * Invois permulaan (keluarga mula pertengahan bulan) = harga sekelas × kelas berbaki.
 * Lewat > HARI_HOLD hari selepas tarikh akhir → admin boleh hold kelas berbaki bulan itu.
 */

function bulanPapar_(b, bahasa) {
  const bm = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
  const en = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const p = b.split('-');
  return (bahasa === 'EN' ? en : bm)[+p[1] - 1] + ' ' + p[0];
}
function rm_(n) { return (Math.round(Number(n) * 100) / 100).toFixed(2); }
function bundar_(n) { return Math.round(Number(n) * 100) / 100; }
function tarikhAkhirBulan_(bulan) { return bulan + '-' + String(tetapanNombor_('HARI_AKHIR_BAYAR', 7)).padStart(2, '0'); }

/** Hari lewat selepas tarikh akhir (0 jika belum lewat). */
function hariLewat_(tarikhAkhir) {
  const kini = msTarikh_(hariIni_());
  const akhir = msTarikh_(str_(tarikhAkhir));
  return Math.max(0, Math.round((kini - akhir) / 86400000));
}

/** No. invois berjujukan setiap bulan: WRQ-2027-04-001 */
function noInvoisBaru_(bulan, sedia) {
  const awalan = 'WRQ-' + bulan + '-';
  let maks = 0;
  sedia.forEach(function (i) {
    const s = String(i.NoInvois || '');
    if (s.indexOf(awalan) === 0) maks = Math.max(maks, Number(s.slice(awalan.length)) || 0);
  });
  return function () { maks++; return awalan + String(maks).padStart(3, '0'); };
}

/** Kira butiran invois satu keluarga untuk satu bulan. jenis: 'Bulanan' | 'Permulaan'. */
function kiraInvois_(k, bulan, jenis, tarikhMula, data) {
  const mulaBulan = bulan + '-01';
  const anak = data.pelajar.filter(function (p) { return p.KeluargaID === k.KeluargaID && p.Status === 'Aktif'; });
  const dikira = jenis === 'Bulanan'
    ? anak.filter(function (p) { return !p.TarikhAktif || str_(p.TarikhAktif) < mulaBulan; })
    : anak;
  const y = kiraYuran_(dikira.length, String(k.BahasaKelas), k.YuranKhas);
  const sesi = data.sesi.filter(function (x) { return x.KeluargaID === k.KeluargaID && x.Jenis === 'Biasa' && str_(x.Tarikh).slice(0, 7) === bulan; });
  // Harga sekelas = yuran ÷ bilangan hari slot dalam SEBULAN PENUH (4 atau 5), walaupun slot bermula pertengahan bulan
  const bilKelas = bilKelasPenuh_(k.KeluargaID, bulan) || sesi.length;
  const harga = bilKelas && y.yuran ? bundar_(y.yuran / bilKelas) : 0;
  const bilCuti = sesi.filter(function (x) { return x.Status === 'Cuti'; }).length;
  let bilDicaj = bilKelas - bilCuti;
  let asas = y.yuran || 0;
  let potongan = bundar_(harga * bilCuti);
  if (jenis === 'Permulaan') {
    bilDicaj = sesi.filter(function (x) { return x.Status === 'Dijadual' && str_(x.Tarikh) >= tarikhMula; }).length;
    asas = bundar_(harga * bilDicaj);
    potongan = 0;
  }
  const kredit = data.kredit.filter(function (c) { return c.KeluargaID === k.KeluargaID && c.Status === 'Belum guna' && bulanStr_(c.BulanGuna) <= bulan; });
  const jumKredit = bundar_(kredit.reduce(function (j, c) { return j + Number(c.Amaun); }, 0));
  const jumlah = bundar_(Math.max(0, asas - potongan - jumKredit));
  return {
    bilAnak: dikira.length, kadar: y.kadar, yuran: y.yuran, khas: !!y.khas, bilKelas: bilKelas, harga: harga, bilCuti: bilCuti,
    potongan: potongan, bilDicaj: bilDicaj, asas: asas, kredit: jumKredit, kreditIds: kredit.map(function (c) { return c.KreditID; }),
    jumlah: jumlah
  };
}

function dataInvois_() {
  return { pelajar: bacaSemua_('Pelajar'), sesi: bacaSemua_('SesiKelas'), kredit: bacaSemua_('Kredit'), invois: bacaSemua_('Invois') };
}

function simpanInvois_(ctx, k, bulan, jenis, c, noBaru, catatan) {
  const id = janaId_('INV');
  tambah_('Invois', {
    InvoisID: id, NoInvois: noBaru(), KeluargaID: k.KeluargaID, Bulan: bulan, Jenis: jenis, BilAnakAktif: c.bilAnak,
    KadarBahasa: c.kadar, YuranBulanan: c.yuran || 0, BilKelas: c.bilKelas, HargaSekelas: c.harga, BilCuti: c.bilCuti,
    PotonganCuti: c.potongan, BilKelasDicaj: c.bilDicaj, Kredit: c.kredit, Jumlah: c.jumlah,
    TarikhAkhir: jenis === 'Bulanan' ? tarikhAkhirBulan_(bulan) : hariIni_(), Status: 'Belum bayar', Ditangguh: '',
    Catatan: catatan || '', DibuatPada: masaKini_()
  });
  if (c.kreditIds.length) {
    bacaSemua_('Kredit').forEach(function (r) {
      if (c.kreditIds.indexOf(r.KreditID) >= 0) kemaskini_('Kredit', r._baris, { Status: 'Digunakan', InvoisID: id });
    });
  }
  return id;
}

/** Jana invois bulanan untuk semua keluarga Aktif yang belum ada invois bulan itu. */
function janaInvoisBulan_(ctx, bulan) {
  const data = dataInvois_();
  const ada = {};
  data.invois.forEach(function (i) { if (i.Status !== 'Batal' && bulanStr_(i.Bulan) === bulan) ada[i.KeluargaID] = true; });
  const noBaru = noInvoisBaru_(bulan, data.invois);
  const hasil = { dijana: 0, dilangkau: [] };
  bacaSemua_('Keluarga').forEach(function (k) {
    if (k.Status !== 'Aktif' || ada[k.KeluargaID]) return;
    const c = kiraInvois_(k, bulan, 'Bulanan', '', data);
    if (!c.bilAnak) return; // semua anak baru aktif bulan ini → guna invois permulaan
    if (c.yuran === null) { hasil.dilangkau.push(k.NamaPenjaga + ': 7+ anak, tetapkan yuran khas dahulu'); return; }
    let catatan = '';
    if (!c.bilKelas) catatan = 'Tiada sesi kelas dijana untuk bulan ini (semak slot).';
    simpanInvois_(ctx, k, bulan, 'Bulanan', c, noBaru, catatan);
    if (!c.bilKelas) hasil.dilangkau.push(k.NamaPenjaga + ': tiada sesi bulan ini, potongan cuti tidak dikira');
    hasil.dijana++;
  });
  return hasil;
}

/** Pencetus 1hb: jana invois bulan semasa. */
function janaInvoisAuto() {
  const bulan = bulanKini_();
  const h = denganKunci_(function () { return janaInvoisBulan_(null, bulan); });
  catatLog_('sistem', 'JANA_INVOIS_AUTO', bulan + ': ' + h.dijana + ' invois' + (h.dilangkau.length ? ', ' + h.dilangkau.length + ' perlu semakan' : ''));
}

// ---------------------------------------------------------------- mesej WhatsApp

function butiranMesej_(i, bahasa) {
  const en = bahasa === 'EN';
  const baris = [];
  if (i.Jenis === 'Permulaan') {
    baris.push((en ? 'First month: ' : 'Bulan pertama: ') + i.BilKelasDicaj + (en ? ' classes × RM' : ' kelas × RM') + rm_(i.HargaSekelas));
  } else {
    baris.push((en ? 'Monthly fee (' : 'Yuran bulanan (') + i.BilAnakAktif + (en ? ' student' + (i.BilAnakAktif > 1 ? 's' : '') : ' anak') + '): RM' + rm_(i.YuranBulanan));
    if (Number(i.PotonganCuti)) baris.push((en ? 'Academy holiday (' : 'Cuti akademi (') + i.BilCuti + (en ? ' class' : ' kelas') + '): -RM' + rm_(i.PotonganCuti));
  }
  if (Number(i.Kredit)) baris.push((en ? 'Credit: -RM' : 'Kredit: -RM') + rm_(i.Kredit));
  return baris.join('\n');
}

function pautanWhatsapp_(i, k, ctx) {
  const telefon = normalTelefon_(k.Telefon);
  if (!telefon) return [];
  const bahasa = String(k.BahasaKelas) === 'EN' ? 'EN' : 'BM';
  const bank = [tetapanTeks_('BANK_NAMA'), tetapanTeks_('BANK_NO_AKAUN'), tetapanTeks_('BANK_PEMEGANG')].filter(String).join('\n') ||
    '[butiran bank belum diisi dalam Tetapan]';
  const ganti = {
    nama: String(k.NamaPenjaga), admin: String(ctx.akaun.Nama), bulan: bulanPapar_(bulanStr_(i.Bulan), bahasa), jumlah: rm_(i.Jumlah),
    noInvois: String(i.NoInvois), tarikhAkhir: tarikhPapar_(str_(i.TarikhAkhir)), butiran: butiranMesej_(i, bahasa), bank: bank
  };
  let kunci = ['invois_hantar', 'invois_peringatan'];
  if (i.Status === 'Disahkan') kunci = ['invois_terima'];
  else if (hariLewat_(i.TarikhAkhir) > tetapanNombor_('HARI_HOLD', 14) || i.Ditangguh === 'YA') kunci = ['invois_peringatan', 'invois_hold'];
  else if (hariLewat_(i.TarikhAkhir) === 0) kunci = ['invois_hantar'];
  const templat = bacaSemua_('TemplatMesej');
  return kunci.map(function (kk) {
    const t = templat.find(function (x) { return x.Kunci === kk && x.Bahasa === bahasa; });
    if (!t) return null;
    const teks = String(t.Teks).replace(/\{(\w+)\}/g, function (m, n) { return ganti[n] !== undefined ? ganti[n] : m; });
    return { label: String(t.Label), url: 'https://wa.me/' + telefon + '?text=' + encodeURIComponent(teks) };
  }).filter(Boolean);
}

function tarikhPapar_(t) { const p = String(t).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(t); }

// ---------------------------------------------------------------- API

function ringkasInvois_(i, k) {
  const lewat = i.Status === 'Belum bayar' ? hariLewat_(i.TarikhAkhir) : 0;
  return {
    invoisId: String(i.InvoisID), noInvois: String(i.NoInvois), keluargaId: String(i.KeluargaID), keluarga: k ? String(k.NamaPenjaga) : '',
    bulan: bulanStr_(i.Bulan), jenis: String(i.Jenis), jumlah: Number(i.Jumlah), status: String(i.Status), tarikhAkhir: str_(i.TarikhAkhir),
    hariLewat: lewat, bolehHold: lewat > tetapanNombor_('HARI_HOLD', 14) && i.Ditangguh !== 'YA', ditangguh: i.Ditangguh === 'YA'
  };
}

function senaraiInvois_(ctx, data) {
  const bulan = data.bulan ? sahBulan_(data.bulan) : bulanKini_();
  const kel = {};
  bacaSemua_('Keluarga').forEach(function (k) { kel[k.KeluargaID] = k; });
  const invois = bacaSemua_('Invois').filter(function (i) { return bulanStr_(i.Bulan) === bulan && i.Status !== 'Batal'; })
    .map(function (i) { return ringkasInvois_(i, kel[i.KeluargaID]); })
    .sort(function (a, b) { return a.noInvois.localeCompare(b.noInvois); });
  const ada = {};
  invois.forEach(function (i) { ada[i.keluargaId] = true; });
  const belum = Object.keys(kel).filter(function (id) { return kel[id].Status === 'Aktif' && !ada[id]; }).length;
  const jum = function (f) { return bundar_(invois.filter(f).reduce(function (j, i) { return j + i.jumlah; }, 0)); };
  return {
    bulan: bulan, bulanKini: bulanKini_(), invois: invois, keluargaTanpaInvois: belum,
    ringkasan: {
      dijangka: jum(function () { return true; }),
      diterima: jum(function (i) { return i.status === 'Disahkan'; }),
      tertunggak: jum(function (i) { return i.status === 'Belum bayar'; }),
      bilLewat: invois.filter(function (i) { return i.hariLewat > 0; }).length
    },
    bankDiisi: !!tetapanTeks_('BANK_NO_AKAUN')
  };
}

function butiranInvois_(ctx, data) {
  const i = cari_('Invois', 'InvoisID', data.invoisId);
  if (!i) throw new RalatPengguna('Invois tidak dijumpai.');
  const k = cari_('Keluarga', 'KeluargaID', i.KeluargaID);
  const r = ringkasInvois_(i, k);
  const disahOleh = i.DisahkanOleh ? cari_('Akaun', 'AkaunID', i.DisahkanOleh) : null;
  return Object.assign(r, {
    bilAnak: Number(i.BilAnakAktif), kadar: String(i.KadarBahasa), yuran: Number(i.YuranBulanan), bilKelas: Number(i.BilKelas),
    harga: Number(i.HargaSekelas), bilCuti: Number(i.BilCuti), potongan: Number(i.PotonganCuti), bilDicaj: Number(i.BilKelasDicaj),
    kredit: Number(i.Kredit), rujukan: String(i.RujukanBayaran || ''), tarikhSah: String(i.TarikhSah || ''),
    disahkanOleh: disahOleh ? String(disahOleh.Nama) : '', catatan: String(i.Catatan || ''),
    adaResit: !!i.PautanResit, resitPada: String(i.ResitDimuatNaik || ''),
    whatsapp: k ? pautanWhatsapp_(i, k, ctx) : []
  });
}

function janaInvoisManual_(ctx, data) {
  const bulan = sahBulan_(data.bulan);
  const h = denganKunci_(function () { return janaInvoisBulan_(ctx, bulan); });
  catatLog_(ctx.akaun.AkaunID, 'JANA_INVOIS', bulan + ': ' + h.dijana);
  return h;
}

/** Invois permulaan untuk keluarga yang mula pertengahan bulan. */
function invoisPermulaan_(ctx, data) {
  const mula = data.tarikhMula ? sahTarikh_(data.tarikhMula, 'Tarikh mula') : hariIni_();
  const bulan = mula.slice(0, 7);
  return denganKunci_(function () {
    const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
    if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
    const d = dataInvois_();
    if (d.invois.some(function (i) { return i.KeluargaID === k.KeluargaID && bulanStr_(i.Bulan) === bulan && i.Status !== 'Batal'; })) {
      throw new RalatPengguna('Keluarga ini sudah ada invois untuk ' + bulanPapar_(bulan) + '.');
    }
    const c = kiraInvois_(k, bulan, 'Permulaan', mula, d);
    if (!c.bilAnak) throw new RalatPengguna('Tiada anak berstatus Aktif.');
    if (c.yuran === null) throw new RalatPengguna('7 anak ke atas: tetapkan yuran khas dahulu.');
    if (!c.bilKelas) throw new RalatPengguna('Tiada sesi kelas bulan ini. Tambah slot mingguan dahulu.');
    if (!c.bilDicaj) throw new RalatPengguna('Tiada kelas berbaki dari ' + tarikhPapar_(mula) + ' dalam bulan ini.');
    const id = simpanInvois_(ctx, k, bulan, 'Permulaan', c, noInvoisBaru_(bulan, d.invois), 'Mula ' + tarikhPapar_(mula));
    catatLog_(ctx.akaun.AkaunID, 'INVOIS_PERMULAAN', id + ' ' + k.KeluargaID);
    return { invoisId: id, jumlah: c.jumlah };
  });
}

/** Admin sahkan bayaran selepas semak akaun bank. Kelas yang di-hold disambung semula. */
function sahkanBayaran_(ctx, data) {
  const rujukan = teks_(data.rujukan, 'Rujukan bayaran', 0, 120);
  return denganKunci_(function () {
    const i = cari_('Invois', 'InvoisID', data.invoisId);
    if (!i || i.Status === 'Batal') throw new RalatPengguna('Invois tidak dijumpai.');
    if (i.Status === 'Disahkan') throw new RalatPengguna('Invois ini sudah disahkan.');
    kemaskini_('Invois', i._baris, { Status: 'Disahkan', RujukanBayaran: rujukan, TarikhSah: masaKini_(), DisahkanOleh: ctx.akaun.AkaunID });
    const disambung = i.Ditangguh === 'YA' ? sambungKelas_(i) : 0;
    if (disambung) kemaskini_('Invois', i._baris, { Ditangguh: '' });
    catatLog_(ctx.akaun.AkaunID, 'SAHKAN_BAYARAN', i.InvoisID + ' RM' + rm_(i.Jumlah));
    return { kelasDisambung: disambung };
  });
}

/** Hold kelas berbaki bulan invois (lewat > 14 hari). */
function holdKelas_(ctx, data) {
  return denganKunci_(function () {
    const i = cari_('Invois', 'InvoisID', data.invoisId);
    if (!i || i.Status !== 'Belum bayar') throw new RalatPengguna('Hanya invois belum bayar boleh di-hold.');
    const had = tetapanNombor_('HARI_HOLD', 14);
    if (hariLewat_(i.TarikhAkhir) <= had) throw new RalatPengguna('Hold hanya selepas lewat ' + had + ' hari dari tarikh akhir.');
    const kini = hariIni_();
    let bil = 0;
    bacaSemua_('SesiKelas').forEach(function (x) {
      if (x.KeluargaID === i.KeluargaID && x.Status === 'Dijadual' && x.Jenis === 'Biasa' &&
        str_(x.Tarikh).slice(0, 7) === bulanStr_(i.Bulan) && str_(x.Tarikh) >= kini) {
        kemaskini_('SesiKelas', x._baris, { Status: 'Ditangguh' });
        bil++;
      }
    });
    kemaskini_('Invois', i._baris, { Ditangguh: 'YA' });
    catatLog_(ctx.akaun.AkaunID, 'HOLD_KELAS', i.InvoisID + ', ' + bil + ' sesi');
    return { sesiDitangguh: bil };
  });
}

/** Pulihkan sesi Ditangguh yang belum berlalu. */
function sambungKelas_(i) {
  const kini = hariIni_();
  let bil = 0;
  bacaSemua_('SesiKelas').forEach(function (x) {
    if (x.KeluargaID === i.KeluargaID && x.Status === 'Ditangguh' && str_(x.Tarikh).slice(0, 7) === bulanStr_(i.Bulan) && str_(x.Tarikh) >= kini) {
      kemaskini_('SesiKelas', x._baris, { Status: 'Dijadual' });
      bil++;
    }
  });
  return bil;
}

/** Batalkan invois (contoh: silap kira). Kredit dipulangkan; boleh jana semula. */
function batalInvois_(ctx, data) {
  const sebab = teks_(data.sebab, 'Sebab', 3, 300);
  return denganKunci_(function () {
    const i = cari_('Invois', 'InvoisID', data.invoisId);
    if (!i || i.Status === 'Batal') throw new RalatPengguna('Invois tidak dijumpai.');
    if (i.Status === 'Disahkan') throw new RalatPengguna('Invois yang sudah dibayar tidak boleh dibatalkan.');
    if (i.Ditangguh === 'YA') sambungKelas_(i);
    kemaskini_('Invois', i._baris, { Status: 'Batal', Catatan: [String(i.Catatan || ''), 'Batal: ' + sebab].filter(String).join(' · ') });
    bacaSemua_('Kredit').forEach(function (c) {
      if (c.InvoisID === i.InvoisID && c.Status === 'Digunakan') kemaskini_('Kredit', c._baris, { Status: 'Belum guna', InvoisID: '' });
    });
    catatLog_(ctx.akaun.AkaunID, 'BATAL_INVOIS', i.InvoisID + ': ' + sebab);
    return true;
  });
}

/** Invois satu keluarga (untuk butiran keluarga). */
function invoisKeluarga_(ctx, data) {
  const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
  if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
  return bacaSemua_('Invois').filter(function (i) { return i.KeluargaID === k.KeluargaID && i.Status !== 'Batal'; })
    .map(function (i) { return ringkasInvois_(i, k); })
    .sort(function (a, b) { return b.bulan.localeCompare(a.bulan); }).slice(0, 12);
}

/** Untuk panel "Perlu tindakan": invois lewat. */
function invoisLewat_() {
  const kel = {};
  bacaSemua_('Keluarga').forEach(function (k) { kel[k.KeluargaID] = k; });
  return bacaSemua_('Invois').filter(function (i) { return i.Status === 'Belum bayar' && hariLewat_(i.TarikhAkhir) > 0; })
    .map(function (i) { return ringkasInvois_(i, kel[i.KeluargaID]); })
    .sort(function (a, b) { return b.hariLewat - a.hariLewat; });
}
