/**
 * Jadual.gs — Fasa 3: slot mingguan, sesi kelas bulanan, cuti akademi, batal & ganti, kelas percubaan.
 *
 * Semua tarikh disimpan sebagai teks "yyyy-MM-dd" dan masa "HH:mm", waktu Malaysia.
 * Kiraan tarikh guna UTC supaya tidak terjejas zon masa pelayan.
 *
 * Polisi (docs/KEPUTUSAN-EKOSISTEM.md di akar repo):
 *  Pelajar batal ≥ 24 jam → pilih Ganti atau Kredit
 *  Pelajar batal < 24 jam → Ganti sahaja (tiada kredit)
 *  Guru batal ≥ 1 jam     → Ganti (wajib)
 *  Guru batal < 1 jam     → Kredit, kecuali kelas ganti diadakan dalam bulan sama (kredit dibatalkan)
 *  Kelas ganti mesti dalam bulan yang sama.
 */

function hariMinggu_() { return ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']; }

// ---------------------------------------------------------------- alat tarikh

function sahTarikh_(t, label) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(t || ''));
  if (!m) throw new RalatPengguna((label || 'Tarikh') + ' tidak sah.');
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if (new Date(ms).toISOString().slice(0, 10) !== m[0]) throw new RalatPengguna((label || 'Tarikh') + ' tidak sah.');
  return m[0];
}
function sahMasa_(t) {
  const s = String(t || '');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) throw new RalatPengguna('Masa tidak sah (contoh 15:30).');
  return s;
}
function msTarikh_(t) { const p = t.split('-'); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
function tarikhDariMs_(ms) { return new Date(ms).toISOString().slice(0, 10); }
function hariDari_(t) { return new Date(msTarikh_(t)).getUTCDay(); }
function minitDari_(masa) { const p = String(masa).split(':'); return +p[0] * 60 + +p[1]; }
/** Waktu mula kelas (milisaat sebenar) — tarikh & masa Malaysia (UTC+8). */
function mulaMs_(tarikh, masa) { return msTarikh_(tarikh) + minitDari_(masa) * 60000 - 8 * 3600000; }
function bulanKini_() { return Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM'); }
function bulanSeterusnya_(b) {
  const p = b.split('-').map(Number);
  return p[1] === 12 ? (p[0] + 1) + '-01' : p[0] + '-' + String(p[1] + 1).padStart(2, '0');
}
function sahBulan_(b) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(b || ''))) throw new RalatPengguna('Bulan tidak sah.');
  return String(b);
}
function tarikhBulan_(b) {
  const p = b.split('-').map(Number);
  const hasil = [];
  for (let d = 1; d <= 31; d++) {
    const ms = Date.UTC(p[0], p[1] - 1, d);
    if (new Date(ms).getUTCMonth() !== p[1] - 1) break;
    hasil.push(tarikhDariMs_(ms));
  }
  return hasil;
}
function tamatMasa_(masa, minit) {
  const t = minitDari_(masa) + Number(minit);
  return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
function bertindih_(m1, n1, m2, n2) {
  const a = minitDari_(m1), b = minitDari_(m2);
  return a < b + Number(n2) && b < a + Number(n1);
}
function str_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd');
  return String(v === null || v === undefined ? '' : v);
}
function masaStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'HH:mm');
  return String(v || '');
}

// ---------------------------------------------------------------- cuti akademi

function senaraiCutiMentah_() {
  return bacaSemua_('CutiAkademi').map(function (c) {
    return { cutiId: String(c.CutiID), mula: str_(c.TarikhMula), tamat: str_(c.TarikhTamat), nama: String(c.Nama), _baris: c._baris };
  });
}
function namaCuti_(tarikh, cuti) {
  const c = cuti.find(function (x) { return tarikh >= x.mula && tarikh <= x.tamat; });
  return c ? c.nama : '';
}

// ---------------------------------------------------------------- slot

function slotAktif_() {
  return bacaSemua_('Slot').filter(function (s) { return s.Status === 'Aktif'; });
}

/** Slot aktif pada tarikh tertentu (ikut BerkuatKuasa / TarikhTamat). */
function slotBerlakuPada_(s, tarikh) {
  return hariMinggu_()[hariDari_(tarikh)] === s.Hari && tarikh >= str_(s.BerkuatKuasa) &&
    (!s.TarikhTamat || tarikh <= str_(s.TarikhTamat));
}

/** Pastikan guru tidak bertindih dengan slot mingguan lain. */
function semakSlotBertindih_(guruId, hari, masa, minit, kecualiSlotId) {
  const nama = {};
  bacaSemua_('Keluarga').forEach(function (k) { nama[k.KeluargaID] = String(k.NamaPenjaga); });
  slotAktif_().forEach(function (s) {
    if (s.GuruID !== guruId || s.Hari !== hari || s.SlotID === kecualiSlotId) return;
    if (bertindih_(masa, minit, masaStr_(s.Masa), s.Minit)) {
      throw new RalatPengguna('Guru sudah ada kelas ' + hari + ' ' + masaStr_(s.Masa) + '–' + tamatMasa_(masaStr_(s.Masa), s.Minit) +
        ' (keluarga ' + (nama[s.KeluargaID] || s.KeluargaID) + ').');
    }
  });
}

/** Pastikan guru lapang pada tarikh & masa tertentu (sesi ganti / percubaan). */
function semakSesiBertindih_(guruId, tarikh, masa, minit, kecualiSesiId) {
  const aktif = ['Dijadual', 'Selesai', 'TidakHadir'];
  const semua = bacaSemua_('SesiKelas');
  semua.forEach(function (s) {
    if (s.GuruID !== guruId || str_(s.Tarikh) !== tarikh || s.SesiID === kecualiSesiId || aktif.indexOf(String(s.Status)) < 0) return;
    if (bertindih_(masa, minit, masaStr_(s.Masa), s.Minit)) {
      throw new RalatPengguna('Guru sudah ada kelas pada ' + tarikh + ' ' + masaStr_(s.Masa) + '–' + tamatMasa_(masaStr_(s.Masa), s.Minit) + '.');
    }
  });
  // slot mingguan yang belum dijana menjadi sesi
  slotAktif_().forEach(function (s) {
    if (s.GuruID !== guruId || !slotBerlakuPada_(s, tarikh)) return;
    const sudah = semua.some(function (x) { return x.SlotID === s.SlotID && str_(x.Tarikh) === tarikh; });
    if (!sudah && bertindih_(masa, minit, masaStr_(s.Masa), s.Minit)) {
      throw new RalatPengguna('Bertindih dengan slot mingguan guru pada ' + s.Hari + ' ' + masaStr_(s.Masa) + '.');
    }
  });
}

function minitSlotKeluarga_(keluargaId) {
  return slotAktif_().filter(function (s) { return s.KeluargaID === keluargaId; })
    .reduce(function (j, s) { return j + Number(s.Minit); }, 0);
}

/** Minit pakej ikut bilangan anak yang belum berhenti (Aktif + Percubaan). */
function minitPakej_(keluargaId, bahasa) {
  const bil = bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === keluargaId && p.Status !== 'Berhenti'; }).length;
  return { bil: bil, minit: kiraYuran_(bil, bahasa).minit };
}

function tambahSlot_(ctx, data) {
  const hari = String(data.hari || '');
  if (hariMinggu_().indexOf(hari) < 0) throw new RalatPengguna('Pilih hari.');
  const masa = sahMasa_(data.masa);
  const minit = Number(data.minit);
  const maks = tetapanNombor_('MAKS_MINIT_SESI', 90);
  if (!(minit >= 15 && minit <= maks && minit % 15 === 0)) throw new RalatPengguna('Minit mesti 15 hingga ' + maks + ' (gandaan 15). Lebih ' + maks + ' minit, pecahkan kepada 2–3 slot.');
  const mula = data.berkuatKuasa ? sahTarikh_(data.berkuatKuasa, 'Tarikh mula') : hariIni_();
  return denganKunci_(function () {
    const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
    if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
    if (!k.GuruID) throw new RalatPengguna('Tetapkan guru keluarga ini dahulu.');
    semakSlotBertindih_(String(k.GuruID), hari, masa, minit, '');
    const id = janaId_('SLT');
    tambah_('Slot', {
      SlotID: id, KeluargaID: k.KeluargaID, GuruID: k.GuruID, Hari: hari, Masa: masa, Minit: minit,
      BerkuatKuasa: mula, TarikhTamat: '', Status: 'Aktif', Catatan: teks_(data.catatan, 'Catatan', 0, 300)
    });
    // jana sesi untuk bulan yang sudah/patut dijana
    const bil = janaUntukBulanBerjalan_([id]);
    catatLog_(ctx.akaun.AkaunID, 'TAMBAH_SLOT', id + ' ' + hari + ' ' + masa + ' ' + minit + 'min → ' + k.KeluargaID);
    return { slotId: id, sesiDijana: bil };
  });
}

/** Tamatkan slot (contoh: tukar waktu). Sesi akan datang yang belum berlaku dipadam. */
function tamatSlot_(ctx, data) {
  const tamat = data.tarikhTamat ? sahTarikh_(data.tarikhTamat, 'Tarikh tamat') : hariIni_();
  return denganKunci_(function () {
    const s = cari_('Slot', 'SlotID', data.slotId);
    if (!s || s.Status !== 'Aktif') throw new RalatPengguna('Slot tidak dijumpai.');
    kemaskini_('Slot', s._baris, { TarikhTamat: tamat, Status: 'Tamat' });
    const dipadam = padamJika_('SesiKelas', function (x) {
      return x.SlotID === s.SlotID && str_(x.Tarikh) > tamat && (x.Status === 'Dijadual' || x.Status === 'Cuti') && x.Jenis === 'Biasa';
    });
    catatLog_(ctx.akaun.AkaunID, 'TAMAT_SLOT', s.SlotID + ' tamat ' + tamat + ', ' + dipadam + ' sesi dipadam');
    return { sesiDipadam: dipadam };
  });
}

/** Dipanggil bila guru keluarga ditukar: pindahkan slot & sesi akan datang kepada guru baharu. */
function tukarGuruKeluarga_(keluargaId, guruBaru) {
  const slot = slotAktif_().filter(function (s) { return s.KeluargaID === keluargaId; });
  if (guruBaru) slot.forEach(function (s) { semakSlotBertindih_(guruBaru, s.Hari, masaStr_(s.Masa), s.Minit, s.SlotID); });
  slot.forEach(function (s) { kemaskini_('Slot', s._baris, { GuruID: guruBaru }); });
  const kini = hariIni_();
  bacaSemua_('SesiKelas').forEach(function (x) {
    if (x.KeluargaID === keluargaId && x.Status === 'Dijadual' && str_(x.Tarikh) >= kini) kemaskini_('SesiKelas', x._baris, { GuruID: guruBaru });
  });
}

// ---------------------------------------------------------------- jana sesi

/** Jana sesi Biasa daripada slot untuk satu bulan. Selamat diulang (tiada sesi berganda). */
function janaSesiBulan_(bulan, hadSlotIds) {
  const tarikh = tarikhBulan_(bulan);
  const cuti = senaraiCutiMentah_();
  const keluargaBerhenti = {};
  bacaSemua_('Keluarga').forEach(function (k) { if (k.Status === 'Berhenti') keluargaBerhenti[k.KeluargaID] = true; });
  const ada = {};
  bacaSemua_('SesiKelas').forEach(function (x) { if (x.SlotID) ada[x.SlotID + '|' + str_(x.Tarikh)] = true; });
  const baru = [];
  slotAktif_().forEach(function (s) {
    if (hadSlotIds && hadSlotIds.indexOf(s.SlotID) < 0) return;
    if (keluargaBerhenti[s.KeluargaID]) return;
    tarikh.forEach(function (t) {
      if (!slotBerlakuPada_(s, t) || ada[s.SlotID + '|' + t]) return;
      const namaC = namaCuti_(t, cuti);
      baru.push({
        SesiID: janaId_('SES'), SlotID: s.SlotID, KeluargaID: s.KeluargaID, PelajarID: '', GuruID: s.GuruID,
        Tarikh: t, Masa: masaStr_(s.Masa), Minit: Number(s.Minit), Jenis: 'Biasa', Status: namaC ? 'Cuti' : 'Dijadual',
        Catatan: namaC, DibuatPada: masaKini_()
      });
    });
  });
  tambahBanyak_('SesiKelas', baru);
  return baru.length;
}

/** Bulan semasa + bulan depan jika sudah tiba hari jana (atau sudah dijana). */
function janaUntukBulanBerjalan_(hadSlotIds) {
  const kini = bulanKini_();
  const depan = bulanSeterusnya_(kini);
  let bil = janaSesiBulan_(kini, hadSlotIds);
  const hari = Number(Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'd'));
  const depanSudah = bacaSemua_('SesiKelas').some(function (x) { return str_(x.Tarikh).slice(0, 7) === depan; });
  if (depanSudah || hari >= tetapanNombor_('HARI_JANA_SESI', 25)) bil += janaSesiBulan_(depan, hadSlotIds);
  return bil;
}

/**
 * Dijalankan oleh pencetus masa (25hb setiap bulan). Menjana sesi bulan depan.
 * Selamat jika dipanggil berulang: sesi sedia ada tidak digandakan.
 */
function janaSesiAuto() {
  const depan = bulanSeterusnya_(bulanKini_());
  const bil = denganKunci_(function () { return janaSesiBulan_(depan); });
  catatLog_('sistem', 'JANA_SESI_AUTO', depan + ': ' + bil + ' sesi');
}

/** LANGKAH SEKALI: pasang pencetus automatik 25hb. Jalankan dari editor. */
function pasangPencetus() {
  pastikanEditor_();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (['janaSesiAuto', 'janaInvoisAuto', 'janaTuntutanAuto'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t);
  });
  const hari = tetapanNombor_('HARI_JANA_SESI', 25);
  ScriptApp.newTrigger('janaSesiAuto').timeBased().onMonthDay(hari).atHour(1).create();
  console.log('✅ Pencetus 1: sesi bulan depan dijana automatik setiap ' + hari + 'hb, sekitar 1–2 pagi.');
  const hariInvois = tetapanNombor_('HARI_INVOIS', 1);
  ScriptApp.newTrigger('janaInvoisAuto').timeBased().onMonthDay(hariInvois).atHour(6).create();
  console.log('✅ Pencetus 2: invois bulan semasa dijana automatik setiap ' + hariInvois + 'hb, sekitar 6–7 pagi.');
  ScriptApp.newTrigger('janaTuntutanAuto').timeBased().onMonthDay(1).atHour(5).create();
  console.log('✅ Pencetus 3: tuntutan elaun guru bulan lepas dijana automatik setiap 1hb, sekitar 5–6 pagi.');
}

// ---------------------------------------------------------------- harga sekelas & kredit

/**
 * Bilangan kelas dalam sebulan PENUH ikut slot mingguan keluarga (4 atau 5 setiap slot),
 * tanpa mengira tarikh slot bermula. Contoh: slot Isnin, bulan ada 5 Isnin → 5.
 */
function bilKelasPenuh_(keluargaId, bulan) {
  const tarikh = tarikhBulan_(bulan);
  const akhir = tarikh[tarikh.length - 1];
  return bacaSemua_('Slot').filter(function (s) {
    return s.KeluargaID === keluargaId && (s.Status === 'Aktif' || str_(s.TarikhTamat) >= bulan + '-01') &&
      str_(s.BerkuatKuasa) <= akhir;
  }).reduce(function (j, s) {
    return j + tarikh.filter(function (t) { return hariMinggu_()[hariDari_(t)] === s.Hari; }).length;
  }, 0);
}

/** Harga sekelas = yuran bulanan ÷ bilangan kelas sebulan penuh (termasuk hari cuti). */
function hargaSekelas_(keluargaId, bulan) {
  const k = cari_('Keluarga', 'KeluargaID', keluargaId);
  if (!k) return 0;
  const bilAktif = bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === keluargaId && p.Status === 'Aktif'; }).length;
  const yuran = kiraYuran_(bilAktif, String(k.BahasaKelas), k.YuranKhas).yuran || 0;
  const bil = bilKelasPenuh_(keluargaId, bulan) || bacaSemua_('SesiKelas').filter(function (x) {
    return x.KeluargaID === keluargaId && x.Jenis === 'Biasa' && str_(x.Tarikh).slice(0, 7) === bulan;
  }).length;
  return bil ? Math.round(yuran / bil * 100) / 100 : 0;
}

// ---------------------------------------------------------------- batal & ganti

function cariSesi_(sesiId) {
  const s = cari_('SesiKelas', 'SesiID', sesiId);
  if (!s) throw new RalatPengguna('Sesi tidak dijumpai.');
  return s;
}

/**
 * Rekod pembatalan. data: { sesiId, oleh: 'Pelajar'|'Guru', masaNotis: 'yyyy-MM-ddTHH:mm', pilihan: 'Ganti'|'Kredit', catatan }
 * Pulangkan keputusan polisi untuk dipaparkan.
 */
function batalSesi_(ctx, data) {
  const oleh = data.oleh;
  if (oleh !== 'Pelajar' && oleh !== 'Guru') throw new RalatPengguna('Pilih siapa yang membatalkan.');
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(String(data.masaNotis || ''));
  if (!m) throw new RalatPengguna('Masa notis tidak sah.');
  const notisMs = mulaMs_(sahTarikh_(m[1], 'Tarikh notis'), sahMasa_(m[2]));
  const catatan = teks_(data.catatan, 'Catatan', 0, 500);

  return denganKunci_(function () {
    const s = cariSesi_(data.sesiId);
    if (s.Status !== 'Dijadual') throw new RalatPengguna('Hanya sesi berstatus Dijadual boleh dibatalkan.');
    const tarikh = str_(s.Tarikh);
    const jam = (mulaMs_(tarikh, masaStr_(s.Masa)) - notisMs) / 3600000;
    if (jam <= 0) throw new RalatPengguna('Notis selepas kelas bermula. Jika pelajar tidak hadir 15 minit, ia direkod guru sebagai Tidak hadir (Portal Guru).');

    let pilihan = 'Ganti';
    let kredit = 0;
    let keterangan;
    if (s.Jenis === 'Percubaan') {
      pilihan = '';
      keterangan = 'Kelas percubaan dibatalkan. Jadualkan semula jika perlu.';
    } else if (oleh === 'Pelajar' && jam >= 24) {
      pilihan = data.pilihan === 'Kredit' ? 'Kredit' : 'Ganti';
      keterangan = pilihan === 'Kredit' ? 'Notis ≥ 24 jam: kredit ke bulan depan.' : 'Notis ≥ 24 jam: kelas ganti dalam bulan yang sama.';
    } else if (oleh === 'Pelajar') {
      keterangan = 'Notis < 24 jam: tiada kredit. Kelas ganti diadakan; guru tuntut elaun pada kelas ganti sahaja.';
    } else if (jam >= 1) {
      keterangan = 'Guru batal ≥ 1 jam: kelas ganti wajib dalam bulan yang sama.';
    } else {
      pilihan = 'Kredit';
      keterangan = 'Guru batal < 1 jam: pelajar dapat kredit, kecuali kelas ganti diadakan dalam bulan yang sama.';
    }

    if (pilihan === 'Kredit') {
      kredit = hargaSekelas_(s.KeluargaID, tarikh.slice(0, 7));
      tambah_('Kredit', {
        KreditID: janaId_('KRD'), KeluargaID: s.KeluargaID, SesiID: s.SesiID, Amaun: kredit,
        Sebab: (oleh === 'Pelajar' ? 'Pelajar batal ≥ 24 jam' : 'Guru batal < 1 jam') + ' (' + tarikh + ')',
        BulanGuna: bulanSeterusnya_(tarikh.slice(0, 7)), Status: 'Belum guna'
      });
    }
    kemaskini_('SesiKelas', s._baris, {
      Status: oleh === 'Pelajar' ? 'BatalPelajar' : 'BatalGuru',
      MasaNotis: String(data.masaNotis), Pilihan: pilihan,
      Catatan: [String(s.Catatan || ''), catatan].filter(String).join(' · ')
    });
    catatLog_(ctx.akaun.AkaunID, 'BATAL_SESI', s.SesiID + ' oleh ' + oleh + ' ' + jam.toFixed(1) + 'j → ' + (pilihan || '-'));
    return { pilihan: pilihan, kredit: kredit, keterangan: keterangan };
  });
}

/** Jadualkan kelas ganti untuk sesi yang dibatalkan (bulan yang sama). */
function gantiSesi_(ctx, data) {
  const tarikh = sahTarikh_(data.tarikh, 'Tarikh ganti');
  const masa = sahMasa_(data.masa);
  return denganKunci_(function () {
    const s = cariSesi_(data.sesiId);
    if (s.Status !== 'BatalPelajar' && s.Status !== 'BatalGuru') throw new RalatPengguna('Hanya sesi yang dibatalkan boleh diganti.');
    if (s.Jenis === 'Percubaan') throw new RalatPengguna('Untuk kelas percubaan, jadualkan percubaan baharu.');
    const pelajarPilihKredit = s.Status === 'BatalPelajar' && s.Pilihan === 'Kredit';
    if (pelajarPilihKredit) throw new RalatPengguna('Pelajar memilih kredit untuk sesi ini, jadi tiada kelas ganti.');
    if (tarikh.slice(0, 7) !== str_(s.Tarikh).slice(0, 7)) throw new RalatPengguna('Kelas ganti mesti dalam bulan yang sama (' + str_(s.Tarikh).slice(0, 7) + ').');
    if (bacaSemua_('SesiKelas').some(function (x) { return x.GantiUntuk === s.SesiID && x.Status !== 'BatalGuru' && x.Status !== 'BatalPelajar'; })) {
      throw new RalatPengguna('Kelas ganti untuk sesi ini sudah dijadualkan.');
    }
    const namaC = namaCuti_(tarikh, senaraiCutiMentah_());
    if (namaC) throw new RalatPengguna('Tarikh itu cuti akademi (' + namaC + ').');
    semakSesiBertindih_(String(s.GuruID), tarikh, masa, Number(s.Minit), '');

    const id = janaId_('SES');
    tambah_('SesiKelas', {
      SesiID: id, SlotID: '', KeluargaID: s.KeluargaID, PelajarID: '', GuruID: s.GuruID, Tarikh: tarikh, Masa: masa,
      Minit: Number(s.Minit), Jenis: 'Ganti', Status: 'Dijadual', GantiUntuk: s.SesiID, DibuatPada: masaKini_()
    });
    // Guru batal < 1 jam: kelas ganti dalam bulan sama → kredit dibatalkan
    let kreditDibatal = false;
    if (s.Pilihan === 'Kredit') {
      bacaSemua_('Kredit').forEach(function (k) {
        if (k.SesiID === s.SesiID && k.Status === 'Belum guna') { kemaskini_('Kredit', k._baris, { Status: 'Batal' }); kreditDibatal = true; }
      });
      kemaskini_('SesiKelas', s._baris, { Pilihan: 'Ganti' });
    }
    catatLog_(ctx.akaun.AkaunID, 'GANTI_SESI', id + ' untuk ' + s.SesiID);
    return { sesiId: id, kreditDibatal: kreditDibatal };
  });
}

/** Kelas percubaan: 30 minit, sekali untuk setiap anak. */
function percubaanSesi_(ctx, data) {
  const tarikh = sahTarikh_(data.tarikh, 'Tarikh');
  const masa = sahMasa_(data.masa);
  return denganKunci_(function () {
    const p = cari_('Pelajar', 'PelajarID', data.pelajarId);
    if (!p) throw new RalatPengguna('Pelajar tidak dijumpai.');
    const k = cari_('Keluarga', 'KeluargaID', p.KeluargaID);
    const guruId = String(data.guruId || (k && k.GuruID) || '');
    if (!guruId || !cari_('Guru', 'GuruID', guruId)) throw new RalatPengguna('Pilih guru untuk kelas percubaan.');
    const ada = bacaSemua_('SesiKelas').find(function (x) {
      return x.PelajarID === p.PelajarID && x.Jenis === 'Percubaan' && x.Status !== 'BatalPelajar' && x.Status !== 'BatalGuru';
    });
    if (ada) throw new RalatPengguna(p.Nama + ' sudah ada kelas percubaan (' + str_(ada.Tarikh) + '). Percubaan hanya sekali setiap anak.');
    const namaC = namaCuti_(tarikh, senaraiCutiMentah_());
    if (namaC) throw new RalatPengguna('Tarikh itu cuti akademi (' + namaC + ').');
    semakSesiBertindih_(guruId, tarikh, masa, 30, '');
    const id = janaId_('SES');
    tambah_('SesiKelas', {
      SesiID: id, SlotID: '', KeluargaID: p.KeluargaID, PelajarID: p.PelajarID, GuruID: guruId, Tarikh: tarikh, Masa: masa,
      Minit: 30, Jenis: 'Percubaan', Status: 'Dijadual', DibuatPada: masaKini_()
    });
    kemaskini_('Pelajar', p._baris, { TarikhPercubaan: tarikh });
    catatLog_(ctx.akaun.AkaunID, 'PERCUBAAN', id + ' ' + p.PelajarID);
    return { sesiId: id };
  });
}

// ---------------------------------------------------------------- cuti (API)

function tambahCuti_(ctx, data) {
  const mula = sahTarikh_(data.tarikhMula, 'Tarikh mula');
  const tamat = sahTarikh_(data.tarikhTamat || data.tarikhMula, 'Tarikh tamat');
  if (tamat < mula) throw new RalatPengguna('Tarikh tamat sebelum tarikh mula.');
  const nama = teks_(data.nama, 'Nama cuti', 2, 80);
  return denganKunci_(function () {
    tambah_('CutiAkademi', { CutiID: janaId_('CTI'), TarikhMula: mula, TarikhTamat: tamat, Nama: nama });
    let bil = 0;
    bacaSemua_('SesiKelas').forEach(function (x) {
      const t = str_(x.Tarikh);
      if (x.Jenis === 'Biasa' && x.Status === 'Dijadual' && t >= mula && t <= tamat) {
        kemaskini_('SesiKelas', x._baris, { Status: 'Cuti', Catatan: nama });
        bil++;
      }
    });
    const lain = bacaSemua_('SesiKelas').filter(function (x) {
      const t = str_(x.Tarikh);
      return x.Jenis !== 'Biasa' && x.Status === 'Dijadual' && t >= mula && t <= tamat;
    }).length;
    catatLog_(ctx.akaun.AkaunID, 'TAMBAH_CUTI', nama + ' ' + mula + '→' + tamat + ', ' + bil + ' sesi');
    return { sesiTerjejas: bil, amaran: lain ? lain + ' kelas ganti/percubaan jatuh pada cuti ini. Sila jadualkan semula.' : '' };
  });
}

function padamCuti_(ctx, data) {
  return denganKunci_(function () {
    const c = senaraiCutiMentah_().find(function (x) { return x.cutiId === data.cutiId; });
    if (!c) throw new RalatPengguna('Cuti tidak dijumpai.');
    tab_('CutiAkademi').deleteRow(c._baris);
    const baki = senaraiCutiMentah_();
    let bil = 0;
    bacaSemua_('SesiKelas').forEach(function (x) {
      const t = str_(x.Tarikh);
      if (x.Status === 'Cuti' && t >= c.mula && t <= c.tamat && !namaCuti_(t, baki)) {
        kemaskini_('SesiKelas', x._baris, { Status: 'Dijadual', Catatan: '' });
        bil++;
      }
    });
    catatLog_(ctx.akaun.AkaunID, 'PADAM_CUTI', c.nama + ', ' + bil + ' sesi dipulihkan');
    return { sesiDipulihkan: bil };
  });
}

// ---------------------------------------------------------------- paparan (API)

function namaPeta_() {
  const p = { keluarga: {}, guru: {}, pelajar: {}, meet: {} };
  bacaSemua_('Keluarga').forEach(function (k) { p.keluarga[k.KeluargaID] = String(k.NamaPenjaga); });
  bacaSemua_('Guru').forEach(function (g) { p.guru[g.GuruID] = String(g.Nama); p.meet[g.GuruID] = String(g.PautanMeet || ''); });
  bacaSemua_('Pelajar').forEach(function (x) { p.pelajar[x.PelajarID] = String(x.Nama); });
  return p;
}

function paparSesi_(x, n) {
  const t = str_(x.Tarikh);
  return {
    sesiId: String(x.SesiID), tarikh: t, hari: hariMinggu_()[hariDari_(t)], masa: masaStr_(x.Masa),
    tamat: tamatMasa_(masaStr_(x.Masa), x.Minit), minit: Number(x.Minit), jenis: String(x.Jenis), status: String(x.Status),
    pilihan: String(x.Pilihan || ''), gantiUntuk: String(x.GantiUntuk || ''), catatan: String(x.Catatan || ''),
    keluargaId: String(x.KeluargaID), keluarga: n.keluarga[x.KeluargaID] || '',
    guruId: String(x.GuruID), guru: n.guru[x.GuruID] || '', pelajar: x.PelajarID ? (n.pelajar[x.PelajarID] || '') : ''
  };
}

/** Jadual satu bulan (semua keluarga), cuti, dan beban mingguan setiap guru. */
function jadualBulan_(ctx, data) {
  const bulan = data.bulan ? sahBulan_(data.bulan) : bulanKini_();
  const n = namaPeta_();
  const sesi = bacaSemua_('SesiKelas').filter(function (x) { return str_(x.Tarikh).slice(0, 7) === bulan; })
    .map(function (x) { return paparSesi_(x, n); })
    .sort(function (a, b) { return (a.tarikh + a.masa).localeCompare(b.tarikh + b.masa); });

  const beban = {};
  slotAktif_().forEach(function (s) { beban[s.GuruID] = (beban[s.GuruID] || 0) + Number(s.Minit); });
  const minBonus = tetapanNombor_('BONUS_MINIT_MIN', 600);
  const guru = bacaSemua_('Guru').filter(function (g) { return g.Status === 'Aktif'; }).map(function (g) {
    const minit = beban[g.GuruID] || 0;
    return { guruId: String(g.GuruID), nama: String(g.Nama), minitSeminggu: minit, statusPekerjaan: String(g.StatusPekerjaan),
      layakBonus: g.StatusPekerjaan === 'Tetap' && minit >= minBonus, adaMeet: !!g.PautanMeet };
  });
  return {
    bulan: bulan, bulanKini: bulanKini_(),
    sudahDijana: sesi.some(function (x) { return x.jenis === 'Biasa'; }),
    sesi: sesi,
    cuti: senaraiCutiMentah_().map(function (c) { return { cutiId: c.cutiId, mula: c.mula, tamat: c.tamat, nama: c.nama }; })
      .sort(function (a, b) { return a.mula.localeCompare(b.mula); }),
    guru: guru, minBonus: minBonus
  };
}

/** Jadual satu keluarga: slot, sesi bulan ini & depan, kredit, semakan minit pakej. */
function jadualKeluarga_(ctx, data) {
  const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
  if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
  const n = namaPeta_();
  const kini = bulanKini_();
  const depan = bulanSeterusnya_(kini);
  const slot = slotAktif_().filter(function (s) { return s.KeluargaID === k.KeluargaID; }).map(function (s) {
    return { slotId: String(s.SlotID), hari: String(s.Hari), masa: masaStr_(s.Masa), tamat: tamatMasa_(masaStr_(s.Masa), s.Minit),
      minit: Number(s.Minit), mula: str_(s.BerkuatKuasa), guru: n.guru[s.GuruID] || '' };
  });
  const pakej = minitPakej_(k.KeluargaID, String(k.BahasaKelas));
  const jumlah = slot.reduce(function (j, s) { return j + s.minit; }, 0);
  let amaran = '';
  if (pakej.minit && jumlah && jumlah !== pakej.minit) amaran = 'Jumlah slot ' + jumlah + ' minit seminggu, pakej ' + pakej.bil + ' anak ialah ' + pakej.minit + ' minit.';
  return {
    slot: slot, minitSlot: jumlah, minitPakej: pakej.minit, amaran: amaran,
    adaGuru: !!k.GuruID, meet: n.meet[k.GuruID] || '',
    sesi: bacaSemua_('SesiKelas').filter(function (x) {
      const b = str_(x.Tarikh).slice(0, 7);
      return x.KeluargaID === k.KeluargaID && (b === kini || b === depan);
    }).map(function (x) { return paparSesi_(x, n); })
      .sort(function (a, b) { return (a.tarikh + a.masa).localeCompare(b.tarikh + b.masa); }),
    kredit: bacaSemua_('Kredit').filter(function (c) { return c.KeluargaID === k.KeluargaID; }).map(function (c) {
      return { amaun: Number(c.Amaun), sebab: String(c.Sebab), bulanGuna: bulanStr_(c.BulanGuna), status: String(c.Status) };
    }),
    anak: bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === k.KeluargaID && p.Status !== 'Berhenti'; })
      .map(function (p) { return { pelajarId: String(p.PelajarID), nama: String(p.Nama), tarikhPercubaan: str_(p.TarikhPercubaan) }; }),
    pilihanGuru: bacaSemua_('Guru').filter(function (g) { return g.Status === 'Aktif'; })
      .map(function (g) { return { guruId: String(g.GuruID), nama: String(g.Nama) }; }),
    guruId: String(k.GuruID || '')
  };
}

function janaManual_(ctx, data) {
  const bulan = sahBulan_(data.bulan);
  const bil = denganKunci_(function () { return janaSesiBulan_(bulan); });
  catatLog_(ctx.akaun.AkaunID, 'JANA_SESI', bulan + ': ' + bil + ' sesi');
  return { sesiDijana: bil };
}
