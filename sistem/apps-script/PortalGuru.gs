/**
 * PortalGuru.gs — Fasa 6: Portal Guru.
 *
 * Setiap fungsi di sini dipanggil dengan role Guru. GuruID diambil daripada akaun yang
 * log masuk (Akaun.RujukanID), BUKAN daripada pelayar. Guru hanya boleh melihat dan
 * mengubah sesi serta pelajar miliknya sendiri (PDPA, Teknik #4).
 */

function guruSaya_(ctx) {
  const g = cari_('Guru', 'GuruID', ctx.akaun.RujukanID);
  if (!g || g.Status !== 'Aktif') throw new RalatPengguna('Akaun guru tidak aktif. Hubungi admin.', 'TIADA_KEBENARAN');
  return g;
}

/** Sesi milik guru ini sahaja. */
function sesiMilikGuru_(g, sesiId) {
  const s = cari_('SesiKelas', 'SesiID', sesiId);
  if (!s || s.GuruID !== g.GuruID) throw new RalatPengguna('Sesi tidak dijumpai.');
  return s;
}

function bulanDikunci_(guruId, bulan) {
  return bacaSemua_('Tuntutan').some(function (t) { return t.GuruID === guruId && bulanStr_(t.Bulan) === bulan && t.Status !== 'Draf'; });
}

/** Kelas guru dalam julat tarikh, dengan maklumat yang guru perlukan. */
function sesiGuru_(ctx, data) {
  const g = guruSaya_(ctx);
  const kini = hariIni_();
  const dari = data.dari ? sahTarikh_(data.dari) : tarikhDariMs_(msTarikh_(kini) - 7 * 86400000);
  const hingga = data.hingga ? sahTarikh_(data.hingga) : tarikhDariMs_(msTarikh_(kini) + 14 * 86400000);
  const keluarga = {};
  bacaSemua_('Keluarga').forEach(function (k) { keluarga[k.KeluargaID] = k; });
  const pelajar = bacaSemua_('Pelajar');
  const semua = bacaSemua_('SesiKelas');
  const adaGanti = {};
  semua.forEach(function (x) { if (x.GantiUntuk && x.Status !== 'BatalGuru' && x.Status !== 'BatalPelajar') adaGanti[x.GantiUntuk] = true; });
  const sekarang = Date.now();
  const sesi = semua.filter(function (x) {
    const t = str_(x.Tarikh);
    return x.GuruID === g.GuruID && ((t >= dari && t <= hingga) || (x.Status === 'Dijadual' && t < dari)); // termasuk rekod tertunggak
  }).map(function (x) {
    const t = str_(x.Tarikh);
    const k = keluarga[x.KeluargaID] || {};
    const mula = mulaMs_(t, masaStr_(x.Masa));
    const anak = x.PelajarID
      ? pelajar.filter(function (p) { return p.PelajarID === x.PelajarID; })
      : pelajar.filter(function (p) { return p.KeluargaID === x.KeluargaID && p.Status !== 'Berhenti'; });
    const dikunci = bulanDikunci_(g.GuruID, t.slice(0, 7));
    return {
      sesiId: String(x.SesiID), tarikh: t, hari: hariMinggu_()[hariDari_(t)], masa: masaStr_(x.Masa),
      tamat: tamatMasa_(masaStr_(x.Masa), x.Minit), minit: Number(x.Minit), jenis: String(x.Jenis), status: String(x.Status),
      pilihan: String(x.Pilihan || ''), catatanGuru: String(x.CatatanGuru || ''),
      keluarga: String(k.NamaPenjaga || ''), telefon: String(k.Telefon || ''), bahasa: String(k.BahasaKelas || ''),
      anak: anak.map(function (p) { return { nama: String(p.Nama), tahap: String(p.TahapAwal || ''), bintang: p.Bintang === '' ? '' : Number(p.Bintang) }; }),
      boleh: {
        rekod: x.Status === 'Dijadual' && sekarang >= mula,
        tidakHadir: x.Status === 'Dijadual' && sekarang >= mula + 15 * 60000,
        ubah: (x.Status === 'Selesai' || x.Status === 'TidakHadir') && !dikunci,
        batal: x.Status === 'Dijadual' && sekarang < mula,
        ganti: (x.Status === 'BatalGuru' || x.Status === 'BatalPelajar') && x.Pilihan === 'Ganti' && x.Jenis !== 'Percubaan' && !adaGanti[x.SesiID]
      }
    };
  }).sort(function (a, b) { return (a.tarikh + a.masa).localeCompare(b.tarikh + b.masa); });
  return { nama: String(g.Nama), meet: String(g.PautanMeet || ''), hariIni: kini, dari: dari, hingga: hingga, sesi: sesi };
}

/** Guru rekod kelas: Selesai atau TidakHadir (selepas 15 minit). */
function rekodSesi_(ctx, data) {
  const g = guruSaya_(ctx);
  const status = data.status;
  if (status !== 'Selesai' && status !== 'TidakHadir') throw new RalatPengguna('Status tidak sah.');
  const catatan = teks_(data.catatan, 'Catatan', 0, 500);
  return denganKunci_(function () {
    const s = sesiMilikGuru_(g, data.sesiId);
    const t = str_(s.Tarikh);
    const mula = mulaMs_(t, masaStr_(s.Masa));
    const ubah = s.Status === 'Selesai' || s.Status === 'TidakHadir';
    if (s.Status !== 'Dijadual' && !ubah) throw new RalatPengguna('Sesi ini tidak boleh direkod (' + s.Status + ').');
    if (ubah && bulanDikunci_(g.GuruID, t.slice(0, 7))) throw new RalatPengguna('Elaun bulan ini sudah diluluskan. Hubungi admin untuk pembetulan.');
    if (Date.now() < mula) throw new RalatPengguna('Kelas belum bermula.');
    if (status === 'TidakHadir' && Date.now() < mula + 15 * 60000) throw new RalatPengguna('Tidak hadir hanya boleh ditanda 15 minit selepas kelas bermula.');
    kemaskini_('SesiKelas', s._baris, { Status: status, CatatanGuru: catatan, DirekodPada: masaKini_(), DirekodOleh: ctx.akaun.AkaunID });
    catatLog_(ctx.akaun.AkaunID, 'REKOD_SESI', s.SesiID + ' → ' + status);
    return true;
  });
}

/** Guru batal kelas sendiri. Masa notis = sekarang; polisi 1 jam dikira oleh batalSesi_. */
function batalOlehGuru_(ctx, data) {
  const g = guruSaya_(ctx);
  sesiMilikGuru_(g, data.sesiId);
  const notis = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', "yyyy-MM-dd'T'HH:mm");
  const r = batalSesi_(ctx, { sesiId: data.sesiId, oleh: 'Guru', masaNotis: notis, catatan: data.catatan });
  const bulan = bulanKini_();
  r.batalBulanIni = bacaSemua_('SesiKelas').filter(function (x) {
    return x.GuruID === g.GuruID && x.Status === 'BatalGuru' && str_(x.Tarikh).slice(0, 7) === bulan;
  }).length;
  return r;
}

function gantiOlehGuru_(ctx, data) {
  const g = guruSaya_(ctx);
  sesiMilikGuru_(g, data.sesiId);
  return gantiSesi_(ctx, data);
}

/** Pelajar yang diajar guru ini sahaja, termasuk telefon ibu bapa. */
function pelajarGuru_(ctx) {
  const g = guruSaya_(ctx);
  const anak = bacaSemua_('Pelajar');
  const keputusan = bacaSemua_('KeputusanPeperiksaan');
  catatLog_(ctx.akaun.AkaunID, 'LIHAT_PELAJAR_GURU', g.GuruID);
  return bacaSemua_('Keluarga').filter(function (k) { return k.GuruID === g.GuruID && k.Status !== 'Berhenti'; }).map(function (k) {
    return {
      keluargaId: String(k.KeluargaID), nama: String(k.NamaPenjaga), telefon: String(k.Telefon), bahasa: String(k.BahasaKelas),
      anak: anak.filter(function (p) { return p.KeluargaID === k.KeluargaID && p.Status !== 'Berhenti'; }).map(function (p) {
        return {
          pelajarId: String(p.PelajarID), nama: String(p.Nama), umur: p.TahunLahir ? tahunIni_() - Number(p.TahunLahir) : '',
          jantina: String(p.Jantina), tahap: String(p.TahapAwal || ''), bintang: p.Bintang === '' ? '' : Number(p.Bintang),
          status: String(p.Status), tarikhPercubaan: str_(p.TarikhPercubaan),
          peperiksaan: statusPeperiksaan_(p, keputusan)
        };
      })
    };
  }).sort(function (a, b) { return a.nama.localeCompare(b.nama); });
}

/** Guru tetapkan Bintang AWAL (sekali, selepas kelas percubaan). Selepas itu melalui peperiksaan. */
function tetapBintangAwal_(ctx, data) {
  const g = guruSaya_(ctx);
  const bintang = Number(data.bintang);
  if (!(bintang >= 1 && bintang <= 10 && Math.floor(bintang) === bintang)) throw new RalatPengguna('Bintang mesti 1 hingga 10.');
  return denganKunci_(function () {
    const p = cari_('Pelajar', 'PelajarID', data.pelajarId);
    const k = p ? cari_('Keluarga', 'KeluargaID', p.KeluargaID) : null;
    if (!p || !k || k.GuruID !== g.GuruID) throw new RalatPengguna('Pelajar tidak dijumpai.');
    if (p.Bintang !== '' && p.Bintang !== null) throw new RalatPengguna('Bintang sudah ditetapkan. Bintang seterusnya melalui peperiksaan; hubungi admin untuk pembetulan.');
    kemaskini_('Pelajar', p._baris, { Bintang: bintang });
    catatLog_(ctx.akaun.AkaunID, 'BINTANG_AWAL', p.PelajarID + ' → ' + bintang);
    return true;
  });
}

/** Elaun guru sendiri (tanpa bonus). Bulan tanpa tuntutan → anggaran langsung. */
function elaunSaya_(ctx, data) {
  const g = guruSaya_(ctx);
  const bulan = data.bulan ? sahBulan_(data.bulan) : bulanKini_();
  const simpanan = bacaSemua_('Tuntutan').filter(function (t) { return t.GuruID === g.GuruID && bulanStr_(t.Bulan) === bulan && t.Jenis !== 'Bonus'; });
  let baris;
  let anggaran = false;
  if (simpanan.length) {
    baris = simpanan.map(function (t) { return { jenis: String(t.Jenis), keterangan: String(t.Keterangan), amaun: Number(t.Amaun) }; });
  } else {
    anggaran = true;
    baris = kiraTuntutanGuru_(g, bulan, false, dataTuntutan_()).map(function (b) { return { jenis: b.jenis, keterangan: b.keterangan, amaun: b.amaun }; });
  }
  return {
    bulan: bulan, bulanKini: bulanKini_(), anggaran: anggaran, baris: baris,
    jumlah: bundar_(baris.reduce(function (j, b) { return j + b.amaun; }, 0)),
    status: anggaran ? 'Anggaran' : statusGabung_(simpanan),
    tarikhBayar: simpanan.length ? str_(simpanan[0].TarikhBayar) : '',
    belumDirekod: belumDirekod_(g.GuruID, bulan, bacaSemua_('SesiKelas'))
  };
}
