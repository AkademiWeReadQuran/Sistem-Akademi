/**
 * Api.gs — pintu masuk web app.
 *
 * Pelayar hanya memanggil SATU fungsi: api(tindakan, token, data).
 * Setiap tindakan didaftar di bawah bersama role yang dibenarkan.
 * Tindakan yang tiada dalam senarai ditolak.
 */

function doGet() {
  return HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('WeReadQuran — Portal')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT); // halang laman lain membenam portal (clickjacking)
}

/** Masukkan fail HTML lain (Gaya, Aplikasi) ke dalam Index. */
function include_(nama) {
  return HtmlService.createHtmlOutputFromFile(nama).getContent();
}

/** Senarai tindakan. awam = tidak perlu log masuk. */
function senaraiTindakan_() {
  const R = role_();
  const SEMUA = [R.ADMIN, R.GURU, R.IBUBAPA];
  return {
    'login': { awam: true, fn: function (d) { return login_(d.telefon, d.kataLaluan); } },
    'logout': { awam: true, fn: function (d, ctx, token) { return logout_(token); } },

    'sayaSiapa': {
      role: SEMUA, sebelumTukar: true,
      fn: function (d, ctx) {
        return {
          nama: String(ctx.akaun.Nama),
          role: String(ctx.akaun.Role),
          bahasa: bahasaAkaun_(ctx.akaun),
          perluTukarKataLaluan: ctx.akaun.PerluTukarKataLaluan === 'YA'
        };
      }
    },
    'tukarKataLaluan': { role: SEMUA, sebelumTukar: true, fn: function (d, ctx) { return tukarKataLaluan_(ctx, d); } },

    'admin.senarai': { role: [R.ADMIN], fn: function (d, ctx) { return senaraiAdmin_(ctx); } },
    'admin.tambah': { role: [R.ADMIN], fn: function (d, ctx) { return tambahAdmin_(ctx, d); } },
    'admin.status': { role: [R.ADMIN], fn: function (d, ctx) { return tukarStatusAdmin_(ctx, d); } },
    'akaun.resetKataLaluan': { role: [R.ADMIN], fn: function (d, ctx) { return resetKataLaluan_(ctx, d); } },

    // Fasa 1: Peti masuk
    'peti.senarai': { role: [R.ADMIN], fn: function () { return senaraiPeti_(); } },
    'peti.butiran': { role: [R.ADMIN], fn: function (d, ctx) { return butiranPeti_(ctx, d); } },
    'peti.kemaskini': { role: [R.ADMIN], fn: function (d, ctx) { return kemaskiniPeti_(ctx, d); } },

    // Fasa 2: Keluarga, pelajar, guru, akaun portal
    'keluarga.senarai': { role: [R.ADMIN], fn: function () { return senaraiKeluarga_(); } },
    'keluarga.butiran': { role: [R.ADMIN], fn: function (d, ctx) { return butiranKeluarga_(ctx, d); } },
    'keluarga.cadangan': { role: [R.ADMIN], fn: function (d) { return cadanganKeluarga_(cariPeti_(d.kunci)); } },
    'keluarga.cipta': { role: [R.ADMIN], fn: function (d, ctx) { return ciptaKeluarga_(ctx, d); } },
    'keluarga.kemaskini': { role: [R.ADMIN], fn: function (d, ctx) { return kemaskiniKeluarga_(ctx, d); } },
    'pelajar.tambah': { role: [R.ADMIN], fn: function (d, ctx) { return tambahPelajar_(ctx, d); } },
    'pelajar.kemaskini': { role: [R.ADMIN], fn: function (d, ctx) { return kemaskiniPelajar_(ctx, d); } },
    'guru.senarai': { role: [R.ADMIN], fn: function () { return senaraiGuru_(); } },
    'guru.butiran': { role: [R.ADMIN], fn: function (d, ctx) { return butiranGuru_(ctx, d); } },
    'guru.cadangan': { role: [R.ADMIN], fn: function (d) { return cadanganGuru_(cariPeti_(d.kunci)); } },
    'guru.cipta': { role: [R.ADMIN], fn: function (d, ctx) { return ciptaGuru_(ctx, d); } },
    'guru.kemaskini': { role: [R.ADMIN], fn: function (d, ctx) { return kemaskiniGuru_(ctx, d); } },
    'portal.cipta': { role: [R.ADMIN], fn: function (d, ctx) { return ciptaAkaunPortal_(ctx, d); } },
    'portal.reset': { role: [R.ADMIN], fn: function (d, ctx) { return resetAkaunPortal_(ctx, d); } },

    // Fasa 3: Jadual
    'jadual.bulan': { role: [R.ADMIN], fn: function (d, ctx) { return jadualBulan_(ctx, d); } },
    'jadual.keluarga': { role: [R.ADMIN], fn: function (d, ctx) { return jadualKeluarga_(ctx, d); } },
    'jadual.jana': { role: [R.ADMIN], fn: function (d, ctx) { return janaManual_(ctx, d); } },
    'slot.tambah': { role: [R.ADMIN], fn: function (d, ctx) { return tambahSlot_(ctx, d); } },
    'slot.tamat': { role: [R.ADMIN], fn: function (d, ctx) { return tamatSlot_(ctx, d); } },
    'sesi.batal': { role: [R.ADMIN], fn: function (d, ctx) { return batalSesi_(ctx, d); } },
    'sesi.ganti': { role: [R.ADMIN], fn: function (d, ctx) { return gantiSesi_(ctx, d); } },
    'sesi.percubaan': { role: [R.ADMIN], fn: function (d, ctx) { return percubaanSesi_(ctx, d); } },
    'cuti.tambah': { role: [R.ADMIN], fn: function (d, ctx) { return tambahCuti_(ctx, d); } },
    'cuti.padam': { role: [R.ADMIN], fn: function (d, ctx) { return padamCuti_(ctx, d); } },

    // Fasa 4: Invois & bayaran
    'invois.senarai': { role: [R.ADMIN], fn: function (d, ctx) { return senaraiInvois_(ctx, d); } },
    'invois.butiran': { role: [R.ADMIN], fn: function (d, ctx) { return butiranInvois_(ctx, d); } },
    'invois.jana': { role: [R.ADMIN], fn: function (d, ctx) { return janaInvoisManual_(ctx, d); } },
    'invois.permulaan': { role: [R.ADMIN], fn: function (d, ctx) { return invoisPermulaan_(ctx, d); } },
    'invois.sahkan': { role: [R.ADMIN], fn: function (d, ctx) { return sahkanBayaran_(ctx, d); } },
    'invois.hold': { role: [R.ADMIN], fn: function (d, ctx) { return holdKelas_(ctx, d); } },
    'invois.batal': { role: [R.ADMIN], fn: function (d, ctx) { return batalInvois_(ctx, d); } },
    'invois.keluarga': { role: [R.ADMIN], fn: function (d, ctx) { return invoisKeluarga_(ctx, d); } },
    'invois.lewat': { role: [R.ADMIN], fn: function () { return invoisLewat_(); } },

    // Fasa 5: Tuntutan elaun guru (admin)
    'tuntutan.senarai': { role: [R.ADMIN], fn: function (d, ctx) { return senaraiTuntutan_(ctx, d); } },
    'tuntutan.butiran': { role: [R.ADMIN], fn: function (d, ctx) { return butiranTuntutan_(ctx, d); } },
    'tuntutan.jana': { role: [R.ADMIN], fn: function (d, ctx) { return janaTuntutanManual_(ctx, d); } },
    'tuntutan.lulus': { role: [R.ADMIN], fn: function (d, ctx) { return lulusTuntutan_(ctx, d); } },
    'tuntutan.bayar': { role: [R.ADMIN], fn: function (d, ctx) { return bayarTuntutan_(ctx, d); } },
    'tindakan.admin': { role: [R.ADMIN], fn: function () { return tindakanAdmin_(); } },

    // Fasa 6: Portal Guru (guru hanya data sendiri)
    'saya.sesi': { role: [R.GURU], fn: function (d, ctx) { return sesiGuru_(ctx, d); } },
    'saya.rekod': { role: [R.GURU], fn: function (d, ctx) { return rekodSesi_(ctx, d); } },
    'saya.batal': { role: [R.GURU], fn: function (d, ctx) { return batalOlehGuru_(ctx, d); } },
    'saya.ganti': { role: [R.GURU], fn: function (d, ctx) { return gantiOlehGuru_(ctx, d); } },
    'saya.pelajar': { role: [R.GURU], fn: function (d, ctx) { return pelajarGuru_(ctx); } },
    'saya.bintang': { role: [R.GURU], fn: function (d, ctx) { return tetapBintangAwal_(ctx, d); } },
    'saya.elaun': { role: [R.GURU], fn: function (d, ctx) { return elaunSaya_(ctx, d); } },

    // Fasa 6B: Peperiksaan naik Bintang
    'saya.peperiksaan.mula': { role: [R.GURU], fn: function (d, ctx) { return mulaPeperiksaan_(ctx, d); } },
    'saya.peperiksaan.hantar': { role: [R.GURU], fn: function (d, ctx) { return hantarPeperiksaan_(ctx, d); } },
    'peperiksaan.keluarga': { role: [R.ADMIN], fn: function (d, ctx) { return peperiksaanKeluarga_(ctx, d); } },

    // Fasa 7: Portal Ibu Bapa (keluarga sendiri sahaja) + resit
    'ib.utama': { role: [R.IBUBAPA], fn: function (d, ctx) { return utamaIbuBapa_(ctx); } },
    'ib.jadual': { role: [R.IBUBAPA], fn: function (d, ctx) { return jadualIbuBapa_(ctx); } },
    'ib.batal': { role: [R.IBUBAPA], fn: function (d, ctx) { return batalOlehIbuBapa_(ctx, d); } },
    'ib.laporan': { role: [R.IBUBAPA], fn: function (d, ctx) { return laporanIbuBapa_(ctx, d); } },
    'ib.invois': { role: [R.IBUBAPA], fn: function (d, ctx) { return invoisIbuBapa_(ctx); } },
    'ib.resit': { role: [R.IBUBAPA], fn: function (d, ctx) { return muatNaikResit_(ctx, d); } },
    'invois.resit': { role: [R.ADMIN], fn: function (d, ctx) { return lihatResit_(ctx, d); } },
    'invois.resitMenunggu': { role: [R.ADMIN], fn: function () { return resitMenunggu_(); } }
  };
}

/**
 * Satu-satunya fungsi yang pelayar panggil: google.script.run.api(tindakan, token, data)
 * Pulangan: { ok: true, data } atau { ok: false, ralat, kod }
 */
function api(tindakan, token, data) {
  try {
    const senarai = senaraiTindakan_();
    if (typeof tindakan !== 'string' || !Object.prototype.hasOwnProperty.call(senarai, tindakan)) {
      throw new RalatPengguna('Tindakan tidak sah.');
    }
    const t = senarai[tindakan];
    const d = (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
    const ctx = t.awam ? null : perlukanSesi_(token, t.role, t.sebelumTukar);
    return { ok: true, data: t.fn(d, ctx, token) };
  } catch (e) {
    if (e instanceof RalatPengguna) return { ok: false, ralat: e.message, kod: e.kod };
    // Ralat sebenar hanya dalam log (Executions), tidak dihantar ke pelayar
    console.error('api(' + tindakan + ')', e && e.stack ? e.stack : e);
    return { ok: false, ralat: 'Ralat sistem. Cuba lagi atau hubungi admin.', kod: 'RALAT_SISTEM' };
  }
}
