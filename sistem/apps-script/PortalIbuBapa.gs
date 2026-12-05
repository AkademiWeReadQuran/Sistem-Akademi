/**
 * PortalIbuBapa.gs — Fasa 7: Portal Ibu Bapa + muat naik resit.
 *
 * Setiap fungsi di sini dipanggil dengan role IbuBapa. KeluargaID diambil daripada akaun yang
 * log masuk (Akaun.RujukanID), BUKAN daripada pelayar. Ibu bapa hanya melihat keluarga sendiri.
 *
 * Ibu bapa boleh:
 *  - lihat anak (Bintang, lencana, kad laporan bulanan), jadual kelas, invois & kredit
 *  - batal kelas sendiri (polisi 24 jam dikira oleh batalSesi_), kemudian maklumkan guru melalui WhatsApp
 *  - muat naik resit (gambar/PDF) ke folder Drive akademi yang peribadi; admin sahkan bayaran
 */

function keluargaSaya_(ctx) {
  const k = cari_('Keluarga', 'KeluargaID', ctx.akaun.RujukanID);
  if (!k || k.Status === 'Berhenti') throw new RalatPengguna('Akaun keluarga tidak aktif. Hubungi admin.', 'TIADA_KEBENARAN');
  return k;
}

function bahasaKeluarga_(k) { return String(k.BahasaKelas) === 'EN' ? 'EN' : 'BM'; }

/** Bahasa paparan portal: EN hanya untuk ibu bapa yang kelasnya dalam English. */
function bahasaAkaun_(akaun) {
  if (String(akaun.Role) !== role_().IBUBAPA) return 'BM';
  const k = cari_('Keluarga', 'KeluargaID', akaun.RujukanID);
  return k ? bahasaKeluarga_(k) : 'BM';
}

/** Sesi milik keluarga ini sahaja. */
function sesiMilikKeluarga_(k, sesiId) {
  const s = cari_('SesiKelas', 'SesiID', sesiId);
  if (!s || s.KeluargaID !== k.KeluargaID) throw new RalatPengguna('Sesi tidak dijumpai.');
  return s;
}

function invoisMilikKeluarga_(k, invoisId) {
  const i = cari_('Invois', 'InvoisID', invoisId);
  if (!i || i.KeluargaID !== k.KeluargaID || i.Status === 'Batal') throw new RalatPengguna('Invois tidak dijumpai.');
  return i;
}

/** Bintang yang sudah dilepasi (lencana). Bintang semasa = sedang dipelajari. */
function lencana_(bintang, graduasi) {
  if (!bintang) return [];
  const hasil = [];
  for (let n = 1; n < bintang; n++) hasil.push(n);
  if (graduasi) hasil.push(10);
  return hasil;
}

// ---------------------------------------------------------------- API

/** Halaman utama ibu bapa: anak, guru, kelas seterusnya, invois belum bayar, kredit. */
function utamaIbuBapa_(ctx) {
  const k = keluargaSaya_(ctx);
  const g = k.GuruID ? cari_('Guru', 'GuruID', k.GuruID) : null;
  const keputusan = bacaSemua_('KeputusanPeperiksaan');
  const anak = bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === k.KeluargaID && p.Status !== 'Berhenti'; })
    .map(function (p) {
      const st = statusPeperiksaan_(p, keputusan);
      return { pelajarId: String(p.PelajarID), nama: String(p.Nama), status: String(p.Status), bintang: st.bintang,
        lencana: lencana_(st.bintang, st.graduasi), graduasi: st.graduasi };
    });
  const sekarang = Date.now();
  const seterusnya = bacaSemua_('SesiKelas').filter(function (x) {
    return x.KeluargaID === k.KeluargaID && x.Status === 'Dijadual' && mulaMs_(str_(x.Tarikh), masaStr_(x.Masa)) + Number(x.Minit) * 60000 > sekarang;
  }).sort(function (a, b) { return (str_(a.Tarikh) + masaStr_(a.Masa)).localeCompare(str_(b.Tarikh) + masaStr_(b.Masa)); })[0];
  const belumBayar = bacaSemua_('Invois').filter(function (i) { return i.KeluargaID === k.KeluargaID && i.Status === 'Belum bayar'; })
    .map(function (i) { return ringkasInvoisIbuBapa_(i, k); });
  const kredit = bacaSemua_('Kredit').filter(function (c) { return c.KeluargaID === k.KeluargaID && c.Status === 'Belum guna'; })
    .reduce(function (j, c) { return j + Number(c.Amaun); }, 0);
  return {
    nama: String(k.NamaPenjaga), bahasa: bahasaKeluarga_(k), status: String(k.Status),
    guru: g ? { nama: String(g.Nama), meet: String(g.PautanMeet || '') } : null,
    anak: anak,
    seterusnya: seterusnya ? paparSesiIbuBapa_(seterusnya) : null,
    belumBayar: belumBayar,
    kredit: bundar_(kredit)
  };
}

function paparSesiIbuBapa_(x) {
  const t = str_(x.Tarikh);
  const mula = mulaMs_(t, masaStr_(x.Masa));
  return {
    sesiId: String(x.SesiID), tarikh: t, hari: hariMinggu_()[hariDari_(t)], masa: masaStr_(x.Masa),
    tamat: tamatMasa_(masaStr_(x.Masa), x.Minit), minit: Number(x.Minit), jenis: String(x.Jenis), status: String(x.Status),
    pilihan: String(x.Pilihan || ''),
    jamSebelum: Math.floor((mula - Date.now()) / 3600000),
    bolehBatal: x.Status === 'Dijadual' && Date.now() < mula
  };
}

/** Jadual keluarga: 30 hari lepas hingga akhir bulan depan. */
function jadualIbuBapa_(ctx) {
  const k = keluargaSaya_(ctx);
  const g = k.GuruID ? cari_('Guru', 'GuruID', k.GuruID) : null;
  const kini = hariIni_();
  const dari = tarikhDariMs_(msTarikh_(kini) - 30 * 86400000);
  const hingga = bulanSeterusnya_(bulanKini_()) + '-31';
  const sesi = bacaSemua_('SesiKelas').filter(function (x) {
    const t = str_(x.Tarikh);
    return x.KeluargaID === k.KeluargaID && t >= dari && t <= hingga;
  }).map(paparSesiIbuBapa_)
    .sort(function (a, b) { return (a.tarikh + a.masa).localeCompare(b.tarikh + b.masa); });
  return {
    hariIni: kini, bahasa: bahasaKeluarga_(k), meet: g ? String(g.PautanMeet || '') : '', guru: g ? String(g.Nama) : '',
    sesi: sesi
  };
}

/**
 * Ibu bapa batal kelas. Masa notis = sekarang. Polisi 24 jam dikira oleh batalSesi_.
 * Pulangkan pautan WhatsApp untuk ibu bapa maklumkan guru.
 */
function batalOlehIbuBapa_(ctx, data) {
  const k = keluargaSaya_(ctx);
  sesiMilikKeluarga_(k, data.sesiId);
  const sebab = teks_(data.catatan, 'Sebab', 2, 300);
  const notis = Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', "yyyy-MM-dd'T'HH:mm");
  const r = batalSesi_(ctx, {
    sesiId: data.sesiId, oleh: 'Pelajar', masaNotis: notis,
    pilihan: data.pilihan === 'Kredit' ? 'Kredit' : 'Ganti', catatan: 'Dibatalkan ibu bapa (portal): ' + sebab
  });
  r.whatsapp = pautanBatalGuru_(k, cari_('SesiKelas', 'SesiID', data.sesiId), sebab, r.pilihan);
  return r;
}

function pautanBatalGuru_(k, s, sebab, pilihan) {
  const g = k.GuruID ? cari_('Guru', 'GuruID', k.GuruID) : null;
  const telefon = g ? normalTelefon_(g.Telefon) : null;
  if (!telefon) return '';
  const bahasa = bahasaKeluarga_(k);
  const en = bahasa === 'EN';
  const anak = bacaSemua_('Pelajar').filter(function (p) {
    return s.PelajarID ? p.PelajarID === s.PelajarID : (p.KeluargaID === k.KeluargaID && p.Status !== 'Berhenti');
  }).map(function (p) { return String(p.Nama); }).join(', ');
  const ketPilihan = pilihan === 'Kredit' ? (en ? 'I chose credit for next month.' : 'Saya pilih kredit ke bulan depan.')
    : (pilihan === 'Ganti' ? (en ? 'Please let me know a suitable replacement class time this month.' : 'Mohon maklumkan waktu kelas ganti yang sesuai dalam bulan ini.') : '');
  const ganti = {
    guru: String(g.Nama), nama: String(k.NamaPenjaga), anak: anak, tarikh: tarikhPapar_(str_(s.Tarikh)), masa: masaStr_(s.Masa),
    sebab: sebab, pilihan: ketPilihan
  };
  const t = bacaSemua_('TemplatMesej').find(function (x) { return x.Kunci === 'ibubapa_batal' && x.Bahasa === bahasa; });
  const asal = t ? String(t.Teks) : templatAsal_().find(function (x) { return x[0] === 'ibubapa_batal' && x[1] === bahasa; })[3];
  const teks = asal.replace(/\{(\w+)\}/g, function (m, n) { return ganti[n] !== undefined ? ganti[n] : m; });
  return 'https://wa.me/' + telefon + '?text=' + encodeURIComponent(teks);
}

/** Kad laporan bulanan: kehadiran keluarga, catatan guru, Bintang & peperiksaan setiap anak. */
function laporanIbuBapa_(ctx, data) {
  const k = keluargaSaya_(ctx);
  const bulan = data.bulan ? sahBulan_(data.bulan) : bulanKini_();
  const sesi = bacaSemua_('SesiKelas').filter(function (x) { return x.KeluargaID === k.KeluargaID && str_(x.Tarikh).slice(0, 7) === bulan; });
  const kira = function (st) { return sesi.filter(function (x) { return x.Status === st; }).length; };
  const catatan = sesi.filter(function (x) { return x.Status === 'Selesai' && String(x.CatatanGuru || '').trim(); })
    .sort(function (a, b) { return str_(a.Tarikh).localeCompare(str_(b.Tarikh)); })
    .map(function (x) { return { tarikh: str_(x.Tarikh), teks: String(x.CatatanGuru) }; });
  const keputusan = bacaSemua_('KeputusanPeperiksaan');
  const anak = bacaSemua_('Pelajar').filter(function (p) { return p.KeluargaID === k.KeluargaID && p.Status !== 'Berhenti'; })
    .map(function (p) {
      const st = statusPeperiksaan_(p, keputusan);
      return {
        nama: String(p.Nama), bintang: st.bintang, lencana: lencana_(st.bintang, st.graduasi), graduasi: st.graduasi,
        peperiksaan: keputusan.filter(function (r) { return r.PelajarID === p.PelajarID && str_(r.Tarikh).slice(0, 7) === bulan; })
          .map(function (r) { return { tarikh: str_(r.Tarikh).slice(0, 10), bintang: Number(r.Bintang), jumlah: Number(r.Jumlah), keputusan: String(r.Keputusan) }; })
      };
    });
  return {
    bulan: bulan, bulanKini: bulanKini_(),
    kehadiran: { selesai: kira('Selesai'), tidakHadir: kira('TidakHadir'), batalPelajar: kira('BatalPelajar'), batalGuru: kira('BatalGuru'),
      cuti: kira('Cuti'), akanDatang: kira('Dijadual'), ditangguh: kira('Ditangguh') },
    catatan: catatan, anak: anak
  };
}

function ringkasInvoisIbuBapa_(i, k) {
  const r = ringkasInvois_(i, k);
  return {
    invoisId: r.invoisId, noInvois: r.noInvois, bulan: r.bulan, jenis: r.jenis, jumlah: r.jumlah, status: r.status,
    tarikhAkhir: r.tarikhAkhir, hariLewat: r.hariLewat, ditangguh: r.ditangguh,
    butiran: butiranMesej_(i, bahasaKeluarga_(k)).split('\n'),
    resitPada: String(i.ResitDimuatNaik || ''), adaResit: !!i.PautanResit
  };
}

/** Invois keluarga (12 terkini), butiran bank dan kredit belum guna. */
function invoisIbuBapa_(ctx) {
  const k = keluargaSaya_(ctx);
  return {
    invois: bacaSemua_('Invois').filter(function (i) { return i.KeluargaID === k.KeluargaID && i.Status !== 'Batal'; })
      .map(function (i) { return ringkasInvoisIbuBapa_(i, k); })
      .sort(function (a, b) { return b.bulan.localeCompare(a.bulan); }).slice(0, 12),
    bank: { nama: tetapanTeks_('BANK_NAMA'), noAkaun: tetapanTeks_('BANK_NO_AKAUN'), pemegang: tetapanTeks_('BANK_PEMEGANG') },
    kredit: bacaSemua_('Kredit').filter(function (c) { return c.KeluargaID === k.KeluargaID && c.Status === 'Belum guna'; })
      .map(function (c) { return { amaun: Number(c.Amaun), sebab: String(c.Sebab), bulanGuna: bulanStr_(c.BulanGuna) }; })
  };
}

// ---------------------------------------------------------------- resit

function jenisResit_() {
  return { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
}

/** Semak bait pertama fail sepadan dengan jenisnya (jangan percaya label daripada pelayar). */
function semakJenisFail_(bait, mime) {
  const b = function (i) { return (bait[i] + 256) % 256; };
  if (bait.length < 12) return false;
  if (mime === 'image/jpeg') return b(0) === 0xFF && b(1) === 0xD8 && b(2) === 0xFF;
  if (mime === 'image/png') return b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4E && b(3) === 0x47;
  if (mime === 'application/pdf') return b(0) === 0x25 && b(1) === 0x50 && b(2) === 0x44 && b(3) === 0x46;
  if (mime === 'image/webp') return b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50;
  return false;
}

/** Ibu bapa muat naik resit untuk invois belum bayar. Fail disimpan dalam folder Drive peribadi akademi. */
function muatNaikResit_(ctx, data) {
  const k = keluargaSaya_(ctx);
  const mime = String(data.mime || '');
  const ext = jenisResit_()[mime];
  if (!ext) throw new RalatPengguna('Hanya gambar (JPG/PNG/WEBP) atau PDF dibenarkan.');
  const b64 = String(data.data || '');
  if (!b64 || b64.length > 7 * 1024 * 1024 || !/^[A-Za-z0-9+/]+=*$/.test(b64)) throw new RalatPengguna('Fail tidak sah atau melebihi 5MB.');
  let bait;
  try { bait = Utilities.base64Decode(b64); } catch (e) { throw new RalatPengguna('Fail tidak sah.'); }
  if (bait.length > 5 * 1024 * 1024) throw new RalatPengguna('Fail melebihi 5MB.');
  if (!semakJenisFail_(bait, mime)) throw new RalatPengguna('Jenis fail tidak sepadan. Cuba ambil gambar resit semula.');

  // Had: 10 muat naik sejam setiap akaun
  const cache = CacheService.getScriptCache();
  const kunciCache = 'resit_' + ctx.akaun.AkaunID;
  const bil = Number(cache.get(kunciCache) || 0);
  if (bil >= 10) throw new RalatPengguna('Terlalu banyak muat naik. Cuba lagi selepas sejam.');
  cache.put(kunciCache, String(bil + 1), 3600);

  const idFolder = PropertiesService.getScriptProperties().getProperty('ID_FOLDER_RESIT');
  if (!idFolder) throw new RalatPengguna('Muat naik resit belum dibuka. Sila hantar resit melalui WhatsApp admin.');

  return denganKunci_(function () {
    const i = invoisMilikKeluarga_(k, data.invoisId);
    if (i.Status !== 'Belum bayar') throw new RalatPengguna('Invois ini sudah disahkan.');
    const nama = String(i.NoInvois).replace(/[^A-Za-z0-9-]/g, '') + '_' +
      Utilities.formatDate(new Date(), 'Asia/Kuala_Lumpur', 'yyyyMMdd-HHmmss') + '.' + ext;
    const fail = DriveApp.getFolderById(idFolder).createFile(Utilities.newBlob(bait, mime, nama));
    fail.setDescription('Resit ' + i.NoInvois + ' · ' + k.KeluargaID);
    kemaskini_('Invois', i._baris, { PautanResit: fail.getId(), ResitDimuatNaik: masaKini_() });
    catatLog_(ctx.akaun.AkaunID, 'MUAT_NAIK_RESIT', i.InvoisID + ' ' + fail.getId());
    return { resitPada: masaKini_() };
  });
}

// ---------------------------------------------------------------- API admin (resit)

/** Admin lihat resit: kandungan fail dihantar terus (admin portal tidak perlu akses Drive). */
function lihatResit_(ctx, data) {
  const i = cari_('Invois', 'InvoisID', data.invoisId);
  if (!i || !i.PautanResit) throw new RalatPengguna('Tiada resit untuk invois ini.');
  let fail;
  try { fail = DriveApp.getFileById(String(i.PautanResit)); } catch (e) { throw new RalatPengguna('Fail resit tidak dijumpai dalam Drive.'); }
  const blob = fail.getBlob();
  catatLog_(ctx.akaun.AkaunID, 'LIHAT_RESIT', i.InvoisID);
  return { mime: blob.getContentType(), nama: fail.getName(), data: Utilities.base64Encode(blob.getBytes()), url: fail.getUrl() };
}

/** Untuk panel "Perlu tindakan": resit dimuat naik, menunggu pengesahan. */
function resitMenunggu_() {
  const kel = {};
  bacaSemua_('Keluarga').forEach(function (k) { kel[k.KeluargaID] = k; });
  return bacaSemua_('Invois').filter(function (i) { return i.Status === 'Belum bayar' && i.PautanResit; })
    .map(function (i) { return Object.assign(ringkasInvois_(i, kel[i.KeluargaID]), { resitPada: String(i.ResitDimuatNaik || '') }); })
    .sort(function (a, b) { return a.resitPada.localeCompare(b.resitPada); });
}
