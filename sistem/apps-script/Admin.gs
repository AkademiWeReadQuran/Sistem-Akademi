/**
 * Admin.gs — urus akaun admin: senarai, tambah, nyahaktif/aktifkan, reset kata laluan.
 * Semua fungsi di sini dipanggil melalui api() yang sudah menyemak role Admin.
 */

function senaraiAdmin_(ctx) {
  return bacaSemua_('Akaun')
    .filter(function (a) { return a.Role === role_().ADMIN; })
    .map(function (a) {
      return {
        akaunId: String(a.AkaunID),
        nama: String(a.Nama),
        telefon: topengTelefon_(a.Telefon),
        status: String(a.Status),
        loginTerakhir: String(a.LoginTerakhir || ''),
        diriSendiri: a.AkaunID === ctx.akaun.AkaunID
      };
    });
}

/** Tambah admin baharu. Pulangkan kata laluan sementara (dipaparkan SEKALI sahaja). */
function tambahAdmin_(ctx, data) {
  const nama = teks_(data.nama, 'Nama', 2, 80);
  const telefon = normalTelefon_(data.telefon);
  if (!telefon) throw new RalatPengguna('Nombor telefon tidak sah.');
  const sementara = janaKataLaluanSementara_();
  const akaunId = janaId_('AKN');
  denganKunci_(function () {
    if (cari_('Akaun', 'Telefon', telefon)) throw new RalatPengguna('Nombor telefon ini sudah ada akaun.');
    tambah_('Akaun', {
      AkaunID: akaunId, Role: role_().ADMIN, Nama: nama, Telefon: telefon, Status: 'Aktif',
      CubaanGagal: 0, DibuatPada: masaKini_(), DibuatOleh: ctx.akaun.AkaunID
    });
    const baru = cari_('Akaun', 'AkaunID', akaunId);
    tetapKataLaluan_(baru._baris, sementara, true);
  });
  catatLog_(ctx.akaun.AkaunID, 'TAMBAH_ADMIN', akaunId + ' ' + topengTelefon_(telefon));
  return { akaunId: akaunId, kataLaluanSementara: sementara };
}

/** Tukar status admin lain kepada Aktif / TidakAktif. Tidak boleh ubah diri sendiri. */
function tukarStatusAdmin_(ctx, data) {
  const status = data.status;
  if (status !== 'Aktif' && status !== 'TidakAktif') throw new RalatPengguna('Status tidak sah.');
  if (data.akaunId === ctx.akaun.AkaunID) throw new RalatPengguna('Anda tidak boleh ubah status akaun sendiri.');
  denganKunci_(function () {
    const a = cari_('Akaun', 'AkaunID', data.akaunId);
    if (!a || a.Role !== role_().ADMIN) throw new RalatPengguna('Akaun admin tidak dijumpai.');
    kemaskini_('Akaun', a._baris, { Status: status });
    if (status === 'TidakAktif') batalSemuaSesi_(a.AkaunID);
  });
  catatLog_(ctx.akaun.AkaunID, 'STATUS_ADMIN', data.akaunId + ' → ' + status);
  return true;
}

/** Reset kata laluan mana-mana akaun (kecuali diri sendiri). Dipakai juga untuk guru & ibu bapa nanti. */
function resetKataLaluan_(ctx, data) {
  if (data.akaunId === ctx.akaun.AkaunID) {
    throw new RalatPengguna('Untuk akaun sendiri, guna "Tukar kata laluan".');
  }
  const sementara = janaKataLaluanSementara_();
  denganKunci_(function () {
    const a = cari_('Akaun', 'AkaunID', data.akaunId);
    if (!a) throw new RalatPengguna('Akaun tidak dijumpai.');
    tetapKataLaluan_(a._baris, sementara, true);
    batalSemuaSesi_(a.AkaunID);
  });
  catatLog_(ctx.akaun.AkaunID, 'RESET_KATA_LALUAN', data.akaunId);
  return { kataLaluanSementara: sementara };
}

/**
 * Fasa 2: cipta akaun portal untuk keluarga (IbuBapa) atau guru.
 * Telefon login = telefon keluarga / guru. Kata laluan sementara dipaparkan SEKALI.
 */
function ciptaAkaunPortal_(ctx, data) {
  const jenis = data.jenis;
  if (jenis !== 'Keluarga' && jenis !== 'Guru') throw new RalatPengguna('Jenis akaun tidak sah.');
  const role = jenis === 'Keluarga' ? role_().IBUBAPA : role_().GURU;
  const sementara = janaKataLaluanSementara_();
  return denganKunci_(function () {
    const r = jenis === 'Keluarga' ? cari_('Keluarga', 'KeluargaID', data.id) : cari_('Guru', 'GuruID', data.id);
    if (!r) throw new RalatPengguna(jenis + ' tidak dijumpai.');
    const id = String(jenis === 'Keluarga' ? r.KeluargaID : r.GuruID);
    const nama = String(jenis === 'Keluarga' ? r.NamaPenjaga : r.Nama);
    const telefon = String(r.Telefon);
    if (bacaSemua_('Akaun').some(function (a) { return a.Role === role && a.RujukanID === id; })) {
      throw new RalatPengguna('Akaun portal sudah wujud. Guna "Reset kata laluan" jika perlu.');
    }
    if (cari_('Akaun', 'Telefon', telefon)) throw new RalatPengguna('Nombor telefon ini sudah ada akaun portal lain.');
    const akaunId = janaId_('AKN');
    tambah_('Akaun', {
      AkaunID: akaunId, Role: role, Nama: nama, Telefon: telefon, RujukanID: id, Status: 'Aktif',
      CubaanGagal: 0, DibuatPada: masaKini_(), DibuatOleh: ctx.akaun.AkaunID
    });
    tetapKataLaluan_(cari_('Akaun', 'AkaunID', akaunId)._baris, sementara, true);
    catatLog_(ctx.akaun.AkaunID, 'CIPTA_AKAUN_' + role.toUpperCase(), id);
    return { akaunId: akaunId, kataLaluanSementara: sementara, telefon: telefon, nama: nama };
  });
}

/** Reset kata laluan akaun portal keluarga/guru (cari akaun ikut rujukan). */
function resetAkaunPortal_(ctx, data) {
  const role = data.jenis === 'Keluarga' ? role_().IBUBAPA : (data.jenis === 'Guru' ? role_().GURU : '');
  if (!role) throw new RalatPengguna('Jenis akaun tidak sah.');
  const a = bacaSemua_('Akaun').find(function (x) { return x.Role === role && x.RujukanID === data.id; });
  if (!a) throw new RalatPengguna('Akaun portal belum dicipta.');
  return resetKataLaluan_(ctx, { akaunId: a.AkaunID });
}
