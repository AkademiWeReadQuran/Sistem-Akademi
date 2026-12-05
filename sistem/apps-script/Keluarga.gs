/**
 * Keluarga.gs — Fasa 2: Keluarga & Pelajar.
 *
 * Model: 1 keluarga = 1 wakil (ibu/ayah yang mendaftar) = 1 guru = 1 invois.
 * Status keluarga dikira automatik daripada status anak:
 *   ada anak Aktif → Aktif · ada anak Percubaan → Percubaan · semua Berhenti → Berhenti
 */

function statusPelajar_() { return ['Percubaan', 'Aktif', 'Berhenti']; }
function pilihanBahasaKelas_() { return ['BM', 'EN', 'Campur']; }
function pilihanJantina_() { return ['Lelaki', 'Perempuan']; }
function tahunIni_() { return Number(Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy')); }
function hariIni_() { return Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); }

/** Teka jantina daripada nama penuh: BIN → Lelaki, BINTI/BT → Perempuan. */
function tekaJantina_(nama) {
  const n = ' ' + String(nama || '').toUpperCase().replace(/[.,]/g, ' ') + ' ';
  if (/ (BINTI|BTE|BT) /.test(n)) return 'Perempuan';
  if (/ (BIN|B) /.test(n)) return 'Lelaki';
  return '';
}

/** Bahasa daripada pendaftaran → BM / EN / Campur. */
function tekaBahasaKelas_(s) {
  s = String(s || '');
  if (/campur|mix|both|dua/i.test(s)) return 'Campur';
  return /\ben\b|english|inggeris/i.test(s) ? 'EN' : 'BM';
}

/** Yuran bulanan ikut bilangan anak Aktif dan bahasa. 7+ → null (hubungi admin). */
function kiraYuran_(bilAktif, bahasaKelas, yuranKhas) {
  if (!bilAktif) return { yuran: 0, minit: 0, kadar: '' };
  const kadar = bahasaKelas === 'BM' ? 'BM' : 'EN'; // Campur → kadar EN
  if (bilAktif >= 7) return { yuran: Number(yuranKhas) > 0 ? Number(yuranKhas) : null, minit: null, kadar: kadar, khas: true };
  const minit = bilAktif <= 2 ? 30 : (bilAktif <= 4 ? 60 : 90);
  return { yuran: tetapanNombor_('YURAN_' + kadar + '_' + bilAktif, 0), minit: minit, kadar: kadar };
}

function sahkanPelajar_(a, label) {
  const nama = teks_(a.nama, 'Nama penuh ' + label, 3, 120).toUpperCase().replace(/\s+/g, ' ');
  const tahun = Number(a.tahunLahir);
  if (!(tahun >= 1940 && tahun <= tahunIni_())) throw new RalatPengguna('Tahun lahir ' + label + ' tidak sah.');
  let jantina = String(a.jantina || '') || tekaJantina_(nama);
  if (pilihanJantina_().indexOf(jantina) < 0) throw new RalatPengguna('Pilih jantina ' + label + '.');
  return { nama: nama, tahunLahir: tahun, jantina: jantina, tahap: teks_(a.tahap, 'Tahap semasa ' + label, 0, 100) };
}

function sahkanPenjaga_(p) {
  const telefon = normalTelefon_(p.telefon);
  if (!telefon) throw new RalatPengguna('Nombor telefon penjaga tidak sah.');
  const bahasa = String(p.bahasaKelas || '');
  if (pilihanBahasaKelas_().indexOf(bahasa) < 0) throw new RalatPengguna('Pilih bahasa kelas.');
  const emel = teks_(p.emel, 'E-mel', 0, 120);
  if (emel && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emel)) throw new RalatPengguna('E-mel tidak sah.');
  return {
    nama: teks_(p.nama, 'Nama penjaga', 2, 120),
    telefon: telefon,
    emel: emel,
    bahasaKelas: bahasa,
    jantinaGuru: teks_(p.jantinaGuru, 'Pilihan jantina guru', 0, 40),
    waktu: teks_(p.waktu, 'Waktu pilihan', 0, 200)
  };
}

/** Kira semula status keluarga daripada status anak-anaknya. */
function segerakStatusKeluarga_(keluargaId) {
  const k = cari_('Keluarga', 'KeluargaID', keluargaId);
  if (!k) return;
  const anak = bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === keluargaId; });
  const st = anak.some(function (p) { return p.Status === 'Aktif'; }) ? 'Aktif'
    : (anak.some(function (p) { return p.Status === 'Percubaan'; }) ? 'Percubaan' : 'Berhenti');
  const ubah = {};
  if (st !== k.Status) ubah.Status = st;
  if (st === 'Aktif' && !k.TarikhMula) ubah.TarikhMula = hariIni_();
  if (st === 'Berhenti' && !k.TarikhBerhenti) ubah.TarikhBerhenti = hariIni_();
  if (st !== 'Berhenti' && k.TarikhBerhenti) ubah.TarikhBerhenti = '';
  if (Object.keys(ubah).length) kemaskini_('Keluarga', k._baris, ubah);
}

function tambahPelajarBaris_(keluargaId, a) {
  const id = janaId_('PLJ');
  tambah_('Pelajar', {
    PelajarID: id, KeluargaID: keluargaId, Nama: a.nama, TahunLahir: a.tahunLahir, Jantina: a.jantina,
    TahapAwal: a.tahap, Bintang: '', Status: 'Percubaan'
  });
  return id;
}

function tarikhPadam_(tarikhIso) {
  if (!tarikhIso) return '';
  const d = new Date(ms_(String(tarikhIso).length === 10 ? tarikhIso + 'T00:00:00+08:00' : tarikhIso));
  d.setMonth(d.getMonth() + tetapanNombor_('SIMPAN_BULAN', 6));
  return Utilities.formatDate(d, 'Asia/Kuala_Lumpur', 'dd/MM/yyyy');
}

// ---------------------------------------------------------------- DARIPADA PETI MASUK

/**
 * Baca butiran anak daripada pendaftaran.
 * Format baharu (lajur ButiranAnak, satu anak setiap baris):
 *   AHMAD BIN ALI | 2018 | Lelaki | Iqra 3
 * Pendaftaran lama (tiada ButiranAnak): guna BilanganAnak + UmurAnak sebagai petunjuk.
 */
function anakDaripadaPendaftaran_(o) {
  const teks = String(o.ButiranAnak || '').trim();
  if (teks) {
    return teks.split(/\r?\n/).map(function (baris) {
      const b = baris.replace(/^\s*\d+[.)]\s*/, '').split('|').map(function (x) { return x.trim(); });
      const nama = (b[0] || '').toUpperCase();
      return { nama: nama, tahunLahir: b[1] || '', jantina: b[2] || tekaJantina_(nama), tahap: b[3] || '' };
    }).filter(function (a) { return a.nama; });
  }
  const umur = String(o.UmurAnak || '').split(/[,;\/&]|\bdan\b/).map(function (x) { return parseInt(x, 10); });
  const bil = Math.max(Number(o.BilanganAnak) || 0, umur.filter(isFinite).length, 1);
  const hasil = [];
  for (let i = 0; i < Math.min(bil, 10); i++) {
    hasil.push({ nama: '', tahunLahir: isFinite(umur[i]) ? tahunIni_() - umur[i] : '', jantina: '', tahap: '' });
  }
  return hasil;
}

/** Data awal untuk borang "Jadikan Keluarga". */
function cadanganKeluarga_(o) {
  return {
    kunci: o._kunci,
    penjaga: {
      nama: String(o.Nama || ''),
      telefon: normalTelefon_(o.Telefon) || String(o.Telefon || ''),
      emel: String(o.Email || ''),
      bahasaKelas: tekaBahasaKelas_(o.BahasaKelas),
      jantinaGuru: String(o.JantinaGuru || ''),
      waktu: String(o.Waktu || '')
    },
    anak: anakDaripadaPendaftaran_(o)
  };
}

// ---------------------------------------------------------------- API

function senaraiKeluarga_() {
  const guru = {};
  bacaSemua_('Guru').forEach(function (g) { guru[g.GuruID] = String(g.Nama); });
  const anak = {};
  bacaSemua_('Pelajar').forEach(function (p) {
    const x = anak[p.KeluargaID] || (anak[p.KeluargaID] = { semua: 0, aktif: 0 });
    x.semua++;
    if (p.Status === 'Aktif') x.aktif++;
  });
  return bacaSemua_('Keluarga').map(function (k) {
    const a = anak[k.KeluargaID] || { semua: 0, aktif: 0 };
    const y = kiraYuran_(a.aktif, String(k.BahasaKelas), k.YuranKhas);
    return {
      keluargaId: String(k.KeluargaID),
      nama: String(k.NamaPenjaga),
      telefon: topengTelefon_(k.Telefon),
      status: String(k.Status),
      bahasaKelas: String(k.BahasaKelas),
      guru: guru[k.GuruID] || '',
      bilAnak: a.semua,
      bilAktif: a.aktif,
      yuran: y.yuran
    };
  }).sort(function (a, b) { return a.nama.localeCompare(b.nama); });
}

function butiranKeluarga_(ctx, data) {
  const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
  if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
  const anak = bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === k.KeluargaID; });
  const bilAktif = anak.filter(function (p) { return p.Status === 'Aktif'; }).length;
  const akaun = bacaSemua_('Akaun').find(function (a) { return a.Role === role_().IBUBAPA && a.RujukanID === k.KeluargaID; });
  catatLog_(ctx.akaun.AkaunID, 'LIHAT_KELUARGA', k.KeluargaID);
  return {
    keluargaId: String(k.KeluargaID),
    nama: String(k.NamaPenjaga),
    telefon: String(k.Telefon),
    emel: String(k.Emel || ''),
    bahasaKelas: String(k.BahasaKelas),
    jantinaGuru: String(k.JantinaGuru || ''),
    waktu: String(k.WaktuPilihan || ''),
    guruId: String(k.GuruID || ''),
    status: String(k.Status),
    tarikhMula: String(k.TarikhMula || ''),
    tarikhPersetujuan: String(k.TarikhPersetujuanPDPA || ''),
    catatan: String(k.Catatan || ''),
    padamSelepas: k.Status === 'Berhenti' ? tarikhPadam_(k.TarikhBerhenti) : '',
    yuran: kiraYuran_(bilAktif, String(k.BahasaKelas), k.YuranKhas),
    yuranKhas: Number(k.YuranKhas) || '',
    bilAktif: bilAktif,
    akaunPortal: akaun ? { status: String(akaun.Status), loginTerakhir: String(akaun.LoginTerakhir || '') } : null,
    pilihanGuru: bacaSemua_('Guru').filter(function (g) { return g.Status === 'Aktif' || g.GuruID === k.GuruID; })
      .map(function (g) { return { guruId: String(g.GuruID), nama: String(g.Nama) }; }),
    anak: anak.map(function (p) {
      return {
        pelajarId: String(p.PelajarID), nama: String(p.Nama), tahunLahir: Number(p.TahunLahir) || '',
        umur: p.TahunLahir ? tahunIni_() - Number(p.TahunLahir) : '', jantina: String(p.Jantina),
        tahap: String(p.TahapAwal || ''), bintang: p.Bintang === '' ? '' : Number(p.Bintang),
        status: String(p.Status), tarikhAktif: String(p.TarikhAktif || ''), catatan: String(p.Catatan || '')
      };
    })
  };
}

/** Cipta keluarga baharu (daripada peti masuk atau secara manual). */
function ciptaKeluarga_(ctx, data) {
  const p = sahkanPenjaga_(data.penjaga || {});
  const senarai = Array.isArray(data.anak) ? data.anak : [];
  if (!senarai.length) throw new RalatPengguna('Masukkan sekurang-kurangnya seorang anak / pelajar.');
  if (senarai.length > 12) throw new RalatPengguna('Terlalu ramai pelajar dalam satu keluarga.');
  const anak = senarai.map(function (a, i) { return sahkanPelajar_(a || {}, 'anak ' + (i + 1)); });

  return denganKunci_(function () {
    let rujukan = '';
    let persetujuan = '';
    if (data.kunci) {
      const o = cariPeti_(data.kunci);
      if (o._jenis !== 'Pendaftaran') throw new RalatPengguna('Rekod ini bukan pendaftaran.');
      if (cari_('Keluarga', 'RujukanPendaftaran', o._kunci)) throw new RalatPengguna('Pendaftaran ini sudah dijadikan keluarga.');
      rujukan = o._kunci;
      if (/^(ya|yes|true|setuju)/i.test(String(o.Persetujuan))) persetujuan = isoDari_(o.Tarikh);
    }
    if (cari_('Keluarga', 'Telefon', p.telefon)) throw new RalatPengguna('Nombor telefon ini sudah didaftarkan sebagai keluarga lain.');

    const id = janaId_('KEL');
    tambah_('Keluarga', {
      KeluargaID: id, NamaPenjaga: p.nama, Telefon: p.telefon, Emel: p.emel, BahasaKelas: p.bahasaKelas,
      JantinaGuru: p.jantinaGuru, WaktuPilihan: p.waktu, GuruID: '', Status: 'Percubaan',
      RujukanPendaftaran: rujukan, TarikhPersetujuanPDPA: persetujuan, Catatan: '', DibuatPada: masaKini_()
    });
    anak.forEach(function (a) { tambahPelajarBaris_(id, a); });
    if (rujukan) {
      tambah_('Susulan', {
        Masa: masaKini_(), Jenis: 'Pendaftaran', Kunci: rujukan, StatusLama: 'Aktif', StatusBaru: 'Aktif',
        Catatan: 'Dijadikan keluarga ' + id, AkaunID: ctx.akaun.AkaunID
      });
    }
    catatLog_(ctx.akaun.AkaunID, 'CIPTA_KELUARGA', id + ' (' + anak.length + ' pelajar)');
    return { keluargaId: id };
  });
}

function kemaskiniKeluarga_(ctx, data) {
  const p = sahkanPenjaga_(data);
  let yuranKhas = '';
  if (data.yuranKhas !== '' && data.yuranKhas !== null && data.yuranKhas !== undefined) {
    yuranKhas = Number(data.yuranKhas);
    if (!(yuranKhas > 0 && yuranKhas < 10000)) throw new RalatPengguna('Yuran khas tidak sah.');
  }
  return denganKunci_(function () {
    const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
    if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
    const lain = cari_('Keluarga', 'Telefon', p.telefon);
    if (lain && lain.KeluargaID !== k.KeluargaID) throw new RalatPengguna('Nombor telefon ini sudah digunakan keluarga lain.');
    const guruId = String(data.guruId || '');
    if (guruId && !cari_('Guru', 'GuruID', guruId)) throw new RalatPengguna('Guru tidak dijumpai.');
    if (guruId !== String(k.GuruID || '')) tukarGuruKeluarga_(k.KeluargaID, guruId); // Fasa 3: slot & sesi ikut guru baharu
    kemaskini_('Keluarga', k._baris, {
      NamaPenjaga: p.nama, Telefon: p.telefon, Emel: p.emel, BahasaKelas: p.bahasaKelas,
      JantinaGuru: p.jantinaGuru, WaktuPilihan: p.waktu, GuruID: guruId,
      Catatan: teks_(data.catatan, 'Catatan', 0, 1000), YuranKhas: yuranKhas
    });
    // Telefon login ibu bapa ikut telefon keluarga
    const akaun = bacaSemua_('Akaun').find(function (a) { return a.Role === role_().IBUBAPA && a.RujukanID === k.KeluargaID; });
    if (akaun && String(akaun.Telefon) !== p.telefon) {
      const guna = cari_('Akaun', 'Telefon', p.telefon);
      if (guna && guna.AkaunID !== akaun.AkaunID) throw new RalatPengguna('Nombor telefon ini sudah ada akaun portal lain.');
      kemaskini_('Akaun', akaun._baris, { Telefon: p.telefon, Nama: p.nama });
    }
    catatLog_(ctx.akaun.AkaunID, 'KEMASKINI_KELUARGA', k.KeluargaID);
    return true;
  });
}

function tambahPelajar_(ctx, data) {
  const a = sahkanPelajar_(data, 'pelajar');
  return denganKunci_(function () {
    const k = cari_('Keluarga', 'KeluargaID', data.keluargaId);
    if (!k) throw new RalatPengguna('Keluarga tidak dijumpai.');
    const id = tambahPelajarBaris_(k.KeluargaID, a);
    segerakStatusKeluarga_(k.KeluargaID);
    catatLog_(ctx.akaun.AkaunID, 'TAMBAH_PELAJAR', id + ' → ' + k.KeluargaID);
    return { pelajarId: id };
  });
}

function kemaskiniPelajar_(ctx, data) {
  const a = sahkanPelajar_(data, 'pelajar');
  const status = String(data.status || '');
  if (statusPelajar_().indexOf(status) < 0) throw new RalatPengguna('Status pelajar tidak sah.');
  let bintang = '';
  if (data.bintang !== '' && data.bintang !== null && data.bintang !== undefined) {
    bintang = Number(data.bintang);
    if (!(bintang >= 1 && bintang <= 10 && Math.floor(bintang) === bintang)) throw new RalatPengguna('Bintang mesti 1 hingga 10.');
  }
  return denganKunci_(function () {
    const p = cari_('Pelajar', 'PelajarID', data.pelajarId);
    if (!p) throw new RalatPengguna('Pelajar tidak dijumpai.');
    const ubah = {
      Nama: a.nama, TahunLahir: a.tahunLahir, Jantina: a.jantina, TahapAwal: a.tahap, Bintang: bintang,
      Status: status, Catatan: teks_(data.catatan, 'Catatan', 0, 1000)
    };
    if (status === 'Aktif' && !p.TarikhAktif) ubah.TarikhAktif = hariIni_();
    if (status === 'Berhenti' && p.Status !== 'Berhenti') ubah.TarikhBerhenti = hariIni_();
    if (status !== 'Berhenti') ubah.TarikhBerhenti = '';
    kemaskini_('Pelajar', p._baris, ubah);
    segerakStatusKeluarga_(p.KeluargaID);
    catatLog_(ctx.akaun.AkaunID, 'KEMASKINI_PELAJAR', p.PelajarID + (p.Status !== status ? ' ' + p.Status + ' → ' + status : ''));
    return true;
  });
}
