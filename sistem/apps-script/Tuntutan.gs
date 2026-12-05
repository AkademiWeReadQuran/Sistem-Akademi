/**
 * Tuntutan.gs — Fasa 5: elaun guru dikira automatik daripada rekod kelas.
 *
 * Kelas Biasa/Ganti berstatus Selesai atau TidakHadir → 70% × harga sekelas keluarga bulan itu
 * Percubaan Selesai → RM10 (BM) / RM15 (EN); percubaan tidak hadir → tiada elaun
 * Bonus guru Tetap ≥ 600 minit seminggu → RM20 (ADMIN SAHAJA, tidak dipaparkan kepada guru)
 * Elaun bulan lepas dijana & dibayar pada 1hb. Status baris: Draf → Lulus → Dibayar.
 */

function statusBerelaun_() { return ['Selesai', 'TidakHadir']; }

/** Harga sekelas untuk tuntutan: ikut invois keluarga bulan itu jika ada, jika tidak kira semula. */
function hargaTuntutan_(keluargaId, bulan, invois) {
  const i = invois.find(function (x) { return x.KeluargaID === keluargaId && bulanStr_(x.Bulan) === bulan && x.Status !== 'Batal'; });
  if (i && Number(i.HargaSekelas)) return Number(i.HargaSekelas);
  return hargaSekelas_(keluargaId, bulan);
}

function minitSemingguGuru_(guruId) {
  return slotAktif_().filter(function (s) { return s.GuruID === guruId; }).reduce(function (j, s) { return j + Number(s.Minit); }, 0);
}

/** Kira baris tuntutan seorang guru (tidak menyimpan). denganBonus=false untuk paparan guru. */
function kiraTuntutanGuru_(g, bulan, denganBonus, data) {
  const peratus = tetapanNombor_('PERATUS_ELAUN', 70) / 100;
  const baris = [];
  data.sesi.filter(function (x) {
    return x.GuruID === g.GuruID && str_(x.Tarikh).slice(0, 7) === bulan && statusBerelaun_().indexOf(String(x.Status)) >= 0;
  }).sort(function (a, b) { return (str_(a.Tarikh) + masaStr_(a.Masa)).localeCompare(str_(b.Tarikh) + masaStr_(b.Masa)); })
    .forEach(function (x) {
      const k = data.keluarga[x.KeluargaID];
      const t = str_(x.Tarikh);
      const label = hariMinggu_()[hariDari_(t)] + ' ' + tarikhPapar_(t) + ' · ' + (k ? k.NamaPenjaga : '') +
        (x.Status === 'TidakHadir' ? ' (tidak hadir)' : '');
      if (x.Jenis === 'Percubaan') {
        if (x.Status !== 'Selesai') return; // percubaan tidak hadir: tiada elaun
        const bm = k && String(k.BahasaKelas) === 'BM';
        baris.push({ sesiId: x.SesiID, keluargaId: x.KeluargaID, tarikh: t, jenis: 'Percubaan', keterangan: 'Percubaan ' + label,
          amaun: tetapanNombor_(bm ? 'PERCUBAAN_BM' : 'PERCUBAAN_EN', bm ? 10 : 15) });
      } else {
        const harga = hargaTuntutan_(x.KeluargaID, bulan, data.invois);
        baris.push({ sesiId: x.SesiID, keluargaId: x.KeluargaID, tarikh: t, jenis: 'Kelas',
          keterangan: (x.Jenis === 'Ganti' ? 'Ganti ' : '') + label, amaun: bundar_(harga * peratus) });
      }
    });
  if (denganBonus && g.StatusPekerjaan === 'Tetap' && minitSemingguGuru_(g.GuruID) >= tetapanNombor_('BONUS_MINIT_MIN', 600)) {
    baris.push({ sesiId: '', keluargaId: '', tarikh: '', jenis: 'Bonus', keterangan: 'Bonus guru Tetap ≥ 10 jam seminggu',
      amaun: tetapanNombor_('BONUS_TETAP', 20) });
  }
  return baris;
}

function dataTuntutan_() {
  const keluarga = {};
  bacaSemua_('Keluarga').forEach(function (k) { keluarga[k.KeluargaID] = k; });
  return { sesi: bacaSemua_('SesiKelas'), invois: bacaSemua_('Invois'), keluarga: keluarga, tuntutan: bacaSemua_('Tuntutan') };
}

function belumDirekod_(guruId, bulan, sesi) {
  const kini = Date.now();
  return sesi.filter(function (x) {
    return x.GuruID === guruId && x.Status === 'Dijadual' && str_(x.Tarikh).slice(0, 7) === bulan &&
      mulaMs_(str_(x.Tarikh), masaStr_(x.Masa)) < kini;
  }).length;
}

/** Jana (atau jana semula) tuntutan Draf. Guru yang sudah Lulus/Dibayar tidak diubah. */
function janaTuntutanBulan_(bulan) {
  const data = dataTuntutan_();
  const hasil = { guru: 0, dikunci: [], belumDirekod: [] };
  bacaSemua_('Guru').forEach(function (g) {
    const baris = data.tuntutan.filter(function (t) { return t.GuruID === g.GuruID && bulanStr_(t.Bulan) === bulan; });
    if (baris.some(function (t) { return t.Status !== 'Draf'; })) { hasil.dikunci.push(String(g.Nama)); return; }
    const baru = kiraTuntutanGuru_(g, bulan, true, data);
    if (!baru.length && !baris.length) return;
    padamJika_('Tuntutan', function (t) { return t.GuruID === g.GuruID && bulanStr_(t.Bulan) === bulan && t.Status === 'Draf'; });
    tambahBanyak_('Tuntutan', baru.map(function (b) {
      return { TuntutanID: janaId_('TNT'), GuruID: g.GuruID, Bulan: bulan, SesiID: b.sesiId, KeluargaID: b.keluargaId, Tarikh: b.tarikh,
        Jenis: b.jenis, Keterangan: b.keterangan, Amaun: b.amaun, Status: 'Draf', DibuatPada: masaKini_() };
    }));
    const belum = belumDirekod_(g.GuruID, bulan, data.sesi);
    if (belum) hasil.belumDirekod.push(g.Nama + ' (' + belum + ' sesi)');
    hasil.guru++;
  });
  return hasil;
}

function bulanLepas_() {
  const p = bulanKini_().split('-').map(Number);
  return p[1] === 1 ? (p[0] - 1) + '-12' : p[0] + '-' + String(p[1] - 1).padStart(2, '0');
}

/** Pencetus 1hb: jana tuntutan bulan lepas. */
function janaTuntutanAuto() {
  const bulan = bulanLepas_();
  const h = denganKunci_(function () { return janaTuntutanBulan_(bulan); });
  catatLog_('sistem', 'JANA_TUNTUTAN_AUTO', bulan + ': ' + h.guru + ' guru');
}

// ---------------------------------------------------------------- API admin

function jumlahIkut_(baris, jenis) {
  return bundar_(baris.filter(function (b) { return !jenis || b.Jenis === jenis; }).reduce(function (j, b) { return j + Number(b.Amaun); }, 0));
}
function statusGabung_(baris) {
  if (!baris.length) return 'Belum dijana';
  if (baris.every(function (b) { return b.Status === 'Dibayar'; })) return 'Dibayar';
  if (baris.every(function (b) { return b.Status !== 'Draf'; })) return 'Lulus';
  return 'Draf';
}

function senaraiTuntutan_(ctx, data) {
  const bulan = data.bulan ? sahBulan_(data.bulan) : bulanLepas_();
  const d = dataTuntutan_();
  const guru = bacaSemua_('Guru').map(function (g) {
    const baris = d.tuntutan.filter(function (t) { return t.GuruID === g.GuruID && bulanStr_(t.Bulan) === bulan; });
    return {
      guruId: String(g.GuruID), nama: String(g.Nama), statusPekerjaan: String(g.StatusPekerjaan),
      bilKelas: baris.filter(function (b) { return b.Jenis !== 'Bonus'; }).length,
      kelas: jumlahIkut_(baris, 'Kelas'), percubaan: jumlahIkut_(baris, 'Percubaan'), bonus: jumlahIkut_(baris, 'Bonus'),
      jumlah: jumlahIkut_(baris), status: statusGabung_(baris), belumDirekod: belumDirekod_(g.GuruID, bulan, d.sesi),
      adaBank: !!g.NoAkaunBank
    };
  }).filter(function (x) { return x.bilKelas || x.bonus || x.belumDirekod; });
  return { bulan: bulan, bulanKini: bulanKini_(), guru: guru, jumlah: bundar_(guru.reduce(function (j, g) { return j + g.jumlah; }, 0)) };
}

function butiranTuntutan_(ctx, data) {
  const bulan = sahBulan_(data.bulan);
  const g = cari_('Guru', 'GuruID', data.guruId);
  if (!g) throw new RalatPengguna('Guru tidak dijumpai.');
  const baris = bacaSemua_('Tuntutan').filter(function (t) { return t.GuruID === g.GuruID && bulanStr_(t.Bulan) === bulan; })
    .sort(function (a, b) { return (a.Jenis === 'Bonus' ? 'z' : str_(a.Tarikh)).localeCompare(b.Jenis === 'Bonus' ? 'z' : str_(b.Tarikh)); });
  catatLog_(ctx.akaun.AkaunID, 'LIHAT_TUNTUTAN', g.GuruID + ' ' + bulan);
  return {
    guruId: String(g.GuruID), nama: String(g.Nama), bulan: bulan, status: statusGabung_(baris),
    baris: baris.map(function (b) { return { jenis: String(b.Jenis), keterangan: String(b.Keterangan), amaun: Number(b.Amaun) }; }),
    jumlah: jumlahIkut_(baris),
    bank: { nama: String(g.NamaBank || ''), noAkaun: String(g.NoAkaunBank || ''), pemegang: String(g.NamaPemegangAkaun || '') },
    tarikhBayar: baris.length ? String(baris[0].TarikhBayar || '') : '', rujukan: baris.length ? String(baris[0].RujukanBayar || '') : '',
    belumDirekod: belumDirekod_(g.GuruID, bulan, bacaSemua_('SesiKelas'))
  };
}

function janaTuntutanManual_(ctx, data) {
  const bulan = sahBulan_(data.bulan);
  if (bulan > bulanKini_()) throw new RalatPengguna('Tuntutan hanya untuk bulan semasa atau yang sudah berlalu.');
  const h = denganKunci_(function () { return janaTuntutanBulan_(bulan); });
  catatLog_(ctx.akaun.AkaunID, 'JANA_TUNTUTAN', bulan + ': ' + h.guru + ' guru');
  return h;
}

function tukarStatusTuntutan_(ctx, data, dari, ke) {
  const bulan = sahBulan_(data.bulan);
  return denganKunci_(function () {
    const baris = bacaSemua_('Tuntutan').filter(function (t) { return t.GuruID === data.guruId && bulanStr_(t.Bulan) === bulan && t.Status === dari; });
    if (!baris.length) throw new RalatPengguna(dari === 'Draf' ? 'Tiada tuntutan draf untuk diluluskan.' : 'Luluskan tuntutan dahulu.');
    const ubah = { Status: ke };
    if (ke === 'Dibayar') { ubah.TarikhBayar = hariIni_(); ubah.RujukanBayar = teks_(data.rujukan, 'Rujukan', 0, 120); }
    baris.forEach(function (b) { kemaskini_('Tuntutan', b._baris, ubah); });
    catatLog_(ctx.akaun.AkaunID, 'TUNTUTAN_' + ke.toUpperCase(), data.guruId + ' ' + bulan);
    return true;
  });
}
function lulusTuntutan_(ctx, data) { return tukarStatusTuntutan_(ctx, data, 'Draf', 'Lulus'); }
function bayarTuntutan_(ctx, data) { return tukarStatusTuntutan_(ctx, data, 'Lulus', 'Dibayar'); }

/** Perkara lain untuk panel "Perlu tindakan" admin. */
function tindakanAdmin_() {
  const item = [];
  const kini = bulanKini_();
  const sesi = bacaSemua_('SesiKelas');
  const guru = {};
  bacaSemua_('Guru').forEach(function (g) { guru[g.GuruID] = String(g.Nama); });
  const keluarga = {};
  bacaSemua_('Keluarga').forEach(function (k) { keluarga[k.KeluargaID] = String(k.NamaPenjaga); });

  // Guru batal kerap
  const had = tetapanNombor_('HAD_BATAL_GURU', 3);
  const batal = {};
  sesi.forEach(function (x) { if (x.Status === 'BatalGuru' && str_(x.Tarikh).slice(0, 7) === kini) batal[x.GuruID] = (batal[x.GuruID] || 0) + 1; });
  Object.keys(batal).forEach(function (id) {
    if (batal[id] > had) item.push({ tahap: 1, teks: (guru[id] || id) + ' membatalkan ' + batal[id] + ' kelas bulan ini', jenis: 'guru', id: id });
  });
  // Kelas ganti belum dijadualkan
  const adaGanti = {};
  sesi.forEach(function (x) { if (x.GantiUntuk && x.Status !== 'BatalGuru' && x.Status !== 'BatalPelajar') adaGanti[x.GantiUntuk] = true; });
  sesi.forEach(function (x) {
    if ((x.Status === 'BatalGuru' || x.Status === 'BatalPelajar') && x.Pilihan === 'Ganti' && x.Jenis !== 'Percubaan' &&
      !adaGanti[x.SesiID] && str_(x.Tarikh).slice(0, 7) === kini) {
      item.push({ tahap: 2, teks: 'Kelas ganti belum dijadualkan: ' + (keluarga[x.KeluargaID] || '') + ', ' + tarikhPapar_(str_(x.Tarikh)) +
        ' (' + (x.Status === 'BatalGuru' ? 'guru' : 'pelajar') + ' batal)', jenis: 'keluarga', id: String(x.KeluargaID) });
    }
  });
  // Rekod kelas tertunggak (lebih 1 hari)
  const semalam = Date.now() - 86400000;
  const tertunggak = {};
  sesi.forEach(function (x) {
    if (x.Status === 'Dijadual' && mulaMs_(str_(x.Tarikh), masaStr_(x.Masa)) < semalam) tertunggak[x.GuruID] = (tertunggak[x.GuruID] || 0) + 1;
  });
  Object.keys(tertunggak).forEach(function (id) {
    item.push({ tahap: 2, teks: (guru[id] || id) + ': ' + tertunggak[id] + ' kelas belum direkod', jenis: 'guru', id: id });
  });
  // Tuntutan bulan lepas belum dibayar
  const lepas = bulanLepas_();
  const draf = bacaSemua_('Tuntutan').filter(function (t) { return bulanStr_(t.Bulan) === lepas && t.Status !== 'Dibayar'; });
  const guruDraf = {};
  draf.forEach(function (t) { guruDraf[t.GuruID] = true; });
  if (Object.keys(guruDraf).length) {
    item.push({ tahap: 1, teks: 'Elaun ' + bulanPapar_(lepas) + ' belum dibayar: ' + Object.keys(guruDraf).length + ' guru', jenis: 'tuntutan', id: lepas });
  }
  return item;
}
