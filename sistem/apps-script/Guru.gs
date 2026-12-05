/**
 * Guru.gs — Fasa 2: rekod guru (admin sahaja).
 * Guru baharu = Sambilan (anggaran 10–20 jam seminggu). Admin boleh tukar kepada Tetap.
 * Maklumat bank untuk bayaran elaun: admin sahaja; nombor akaun bertopeng dalam senarai.
 */

function statusPekerjaan_() { return ['Sambilan', 'Tetap']; }
function statusGuru_() { return ['Aktif', 'Berhenti']; }

function topengAkaunBank_(no) {
  const d = String(no || '').replace(/\s/g, '');
  return d ? '****' + d.slice(-4) : '';
}

function sahkanGuru_(g) {
  const telefon = normalTelefon_(g.telefon);
  if (!telefon) throw new RalatPengguna('Nombor telefon guru tidak sah.');
  const emel = teks_(g.emel, 'E-mel', 0, 120);
  if (emel && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) throw new RalatPengguna('E-mel tidak sah.');
  const noAkaun = teks_(g.noAkaunBank, 'No. akaun bank', 0, 30).replace(/[\s-]/g, '');
  if (noAkaun && !/^\d{6,20}$/.test(noAkaun)) throw new RalatPengguna('No. akaun bank mesti nombor sahaja.');
  const meet = teks_(g.pautanMeet, 'Pautan Google Meet', 0, 200);
  if (meet && !/^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i.test(meet)) throw new RalatPengguna('Pautan Meet mesti bermula https://meet.google.com/');
  const jantina = String(g.jantina || '');
  if (jantina && pilihanJantina_().indexOf(jantina) < 0) throw new RalatPengguna('Jantina tidak sah.');
  return {
    nama: teks_(g.nama, 'Nama guru', 2, 120),
    telefon: telefon, emel: emel, jantina: jantina,
    bahasaMengajar: teks_(g.bahasaMengajar, 'Bahasa mengajar', 0, 100),
    namaBank: teks_(g.namaBank, 'Nama bank', 0, 60),
    noAkaunBank: noAkaun,
    namaPemegangAkaun: teks_(g.namaPemegangAkaun, 'Nama pemegang akaun', 0, 120),
    pautanMeet: meet,
    catatan: teks_(g.catatan, 'Catatan', 0, 1000)
  };
}

/** Data awal untuk borang "Jadikan Guru". */
function cadanganGuru_(o) {
  return {
    kunci: o._kunci,
    nama: String(o.Nama || ''),
    telefon: normalTelefon_(o.Telefon) || String(o.Telefon || ''),
    emel: String(o.Email || ''),
    jantina: pilihanJantina_().indexOf(String(o.Jantina)) >= 0 ? String(o.Jantina) : '',
    bahasaMengajar: String(o.BahasaMengajar || '')
  };
}

function senaraiGuru_() {
  const minit = {};
  bacaSemua_('Slot').forEach(function (s) { if (s.Status === 'Aktif') minit[s.GuruID] = (minit[s.GuruID] || 0) + Number(s.Minit); });
  const bil = {};
  bacaSemua_('Keluarga').forEach(function (k) {
    if (k.GuruID && k.Status !== 'Berhenti') bil[k.GuruID] = (bil[k.GuruID] || 0) + 1;
  });
  return bacaSemua_('Guru').map(function (g) {
    return {
      guruId: String(g.GuruID), nama: String(g.Nama), telefon: topengTelefon_(g.Telefon),
      statusPekerjaan: String(g.StatusPekerjaan), status: String(g.Status),
      bahasaMengajar: String(g.BahasaMengajar || ''), bilKeluarga: bil[g.GuruID] || 0,
      adaBank: !!g.NoAkaunBank, adaMeet: !!g.PautanMeet, minitSeminggu: minit[g.GuruID] || 0
    };
  }).sort(function (a, b) { return a.nama.localeCompare(b.nama); });
}

function butiranGuru_(ctx, data) {
  const g = cari_('Guru', 'GuruID', data.guruId);
  if (!g) throw new RalatPengguna('Guru tidak dijumpai.');
  const keluarga = bacaSemua_('Keluarga').filter(function (k) { return k.GuruID === g.GuruID && k.Status !== 'Berhenti'; })
    .map(function (k) { return { keluargaId: String(k.KeluargaID), nama: String(k.NamaPenjaga), status: String(k.Status) }; });
  const akaun = bacaSemua_('Akaun').find(function (a) { return a.Role === role_().GURU && a.RujukanID === g.GuruID; });
  catatLog_(ctx.akaun.AkaunID, 'LIHAT_GURU', g.GuruID);
  return {
    guruId: String(g.GuruID), nama: String(g.Nama), telefon: String(g.Telefon), emel: String(g.Emel || ''),
    jantina: String(g.Jantina || ''), bahasaMengajar: String(g.BahasaMengajar || ''),
    statusPekerjaan: String(g.StatusPekerjaan), status: String(g.Status),
    namaBank: String(g.NamaBank || ''), noAkaunBank: String(g.NoAkaunBank || ''),
    namaPemegangAkaun: String(g.NamaPemegangAkaun || ''),
    pautanMeet: String(g.PautanMeet || ''),
    minitSeminggu: bacaSemua_('Slot').filter(function (s) { return s.Status === 'Aktif' && s.GuruID === g.GuruID; })
      .reduce(function (j, s) { return j + Number(s.Minit); }, 0),
    tarikhMula: String(g.TarikhMula || ''), catatan: String(g.Catatan || ''),
    padamSelepas: g.Status === 'Berhenti' ? tarikhPadam_(g.TarikhBerhenti) : '',
    keluarga: keluarga,
    akaunPortal: akaun ? { status: String(akaun.Status), loginTerakhir: String(akaun.LoginTerakhir || '') } : null
  };
}

function ciptaGuru_(ctx, data) {
  const g = sahkanGuru_(data);
  return denganKunci_(function () {
    let rujukan = '';
    if (data.kunci) {
      const o = cariPeti_(data.kunci);
      if (o._jenis !== 'PermohonanGuru') throw new RalatPengguna('Rekod ini bukan permohonan guru.');
      if (cari_('Guru', 'RujukanPermohonan', o._kunci)) throw new RalatPengguna('Permohonan ini sudah dijadikan guru.');
      rujukan = o._kunci;
    }
    if (cari_('Guru', 'Telefon', g.telefon)) throw new RalatPengguna('Nombor telefon ini sudah didaftarkan sebagai guru.');
    const id = janaId_('GRU');
    tambah_('Guru', {
      GuruID: id, Nama: g.nama, Telefon: g.telefon, Emel: g.emel, Jantina: g.jantina,
      BahasaMengajar: g.bahasaMengajar, StatusPekerjaan: 'Sambilan', Status: 'Aktif',
      NamaBank: g.namaBank, NoAkaunBank: g.noAkaunBank, NamaPemegangAkaun: g.namaPemegangAkaun,
      RujukanPermohonan: rujukan, TarikhMula: hariIni_(), Catatan: g.catatan, PautanMeet: g.pautanMeet
    });
    if (rujukan) {
      tambah_('Susulan', {
        Masa: masaKini_(), Jenis: 'PermohonanGuru', Kunci: rujukan, StatusLama: 'Aktif', StatusBaru: 'Aktif',
        Catatan: 'Dijadikan guru ' + id, AkaunID: ctx.akaun.AkaunID
      });
    }
    catatLog_(ctx.akaun.AkaunID, 'CIPTA_GURU', id);
    return { guruId: id };
  });
}

function kemaskiniGuru_(ctx, data) {
  const g = sahkanGuru_(data);
  const pekerjaan = String(data.statusPekerjaan || '');
  const status = String(data.status || '');
  if (statusPekerjaan_().indexOf(pekerjaan) < 0) throw new RalatPengguna('Status pekerjaan tidak sah.');
  if (statusGuru_().indexOf(status) < 0) throw new RalatPengguna('Status guru tidak sah.');
  return denganKunci_(function () {
    const r = cari_('Guru', 'GuruID', data.guruId);
    if (!r) throw new RalatPengguna('Guru tidak dijumpai.');
    const lain = cari_('Guru', 'Telefon', g.telefon);
    if (lain && lain.GuruID !== r.GuruID) throw new RalatPengguna('Nombor telefon ini sudah digunakan guru lain.');
    const ubah = {
      Nama: g.nama, Telefon: g.telefon, Emel: g.emel, Jantina: g.jantina, BahasaMengajar: g.bahasaMengajar,
      StatusPekerjaan: pekerjaan, Status: status, NamaBank: g.namaBank, NoAkaunBank: g.noAkaunBank,
      NamaPemegangAkaun: g.namaPemegangAkaun, Catatan: g.catatan, PautanMeet: g.pautanMeet
    };
    if (status === 'Berhenti' && r.Status !== 'Berhenti') ubah.TarikhBerhenti = hariIni_();
    if (status === 'Aktif') ubah.TarikhBerhenti = '';
    kemaskini_('Guru', r._baris, ubah);

    const akaun = bacaSemua_('Akaun').find(function (a) { return a.Role === role_().GURU && a.RujukanID === r.GuruID; });
    if (akaun) {
      const u = { Nama: g.nama };
      if (String(akaun.Telefon) !== g.telefon) {
        const guna = cari_('Akaun', 'Telefon', g.telefon);
        if (guna && guna.AkaunID !== akaun.AkaunID) throw new RalatPengguna('Nombor telefon ini sudah ada akaun portal lain.');
        u.Telefon = g.telefon;
      }
      if (status === 'Berhenti') { u.Status = 'TidakAktif'; batalSemuaSesi_(akaun.AkaunID); }
      kemaskini_('Akaun', akaun._baris, u);
    }
    catatLog_(ctx.akaun.AkaunID, 'KEMASKINI_GURU', r.GuruID + (r.Status !== status ? ' ' + r.Status + ' → ' + status : ''));
    return true;
  });
}
