/**
 * Ujian.gs — LANGKAH 3: jalankan ujiFasa0 dari editor untuk sahkan backend berfungsi.
 * Ujian ini tidak mengubah kata laluan admin. Ia cipta satu sesi ujian dan memadamnya semula.
 */
function ujiFasa0() {
  pastikanEditor_();
  let lulus = 0;
  let gagal = 0;
  function uji(nama, syarat) {
    if (syarat) { lulus++; console.log('✅ ' + nama); } else { gagal++; console.error('❌ ' + nama); }
  }

  // Telefon
  uji('Telefon 012-345 6789 → 60123456789', normalTelefon_('012-345 6789') === '60123456789');
  uji('Telefon +65 9123 4567 → 6591234567', normalTelefon_('+65 9123 4567') === '6591234567');
  uji('Telefon "abc" ditolak', normalTelefon_('abc') === null);
  uji('Telefon bertopeng', topengTelefon_('60123456789') === '6012****789');

  // Formula injection
  uji('"=IMPORTXML(...)" dineutralkan', bersih_('=IMPORTXML("x")') === '\'=IMPORTXML("x")');
  uji('Teks biasa tidak berubah', bersih_('Ali') === 'Ali');

  // Hash
  const t0 = Date.now();
  const h1 = hashKataLaluan_('Rahsia123', 'garamA');
  const masaHash = Date.now() - t0;
  uji('Hash sama untuk input sama', h1 === hashKataLaluan_('Rahsia123', 'garamA'));
  uji('Hash berbeza bila salt berbeza', h1 !== hashKataLaluan_('Rahsia123', 'garamB'));
  uji('Semak kata laluan betul', semakKataLaluan_('Rahsia123', 'garamA', h1));
  uji('Semak kata laluan salah ditolak', !semakKataLaluan_('rahsia123', 'garamA', h1));
  console.log('⏱️ Satu hash mengambil ' + masaHash + ' ms (sasaran: bawah 1500 ms)');

  // Kata laluan sementara
  const s = janaKataLaluanSementara_();
  let okSementara = true;
  try { sahkanKataLaluanBaru_(s); } catch (e) { okSementara = false; }
  uji('Kata laluan sementara ikut peraturan', okSementara);

  // API: tindakan & token palsu ditolak
  uji('Tindakan tidak wujud ditolak', api('padamSemua', '', {}).ok === false);
  uji('Token palsu ditolak', api('admin.senarai', 'palsu', {}).kod === 'SESI_TAMAT');

  // Sesi sebenar dengan akaun admin pertama
  const admin = bacaSemua_('Akaun').find(function (a) { return a.Role === role_().ADMIN && a.Status === 'Aktif'; });
  if (!admin) {
    console.warn('⚠️ Tiada admin aktif. Jalankan bootstrapAdmin dahulu, kemudian uji semula.');
  } else {
    const token = buatSesi_(admin);
    const r = api('sayaSiapa', token, {});
    uji('Sesi sah dikenali (sayaSiapa)', r.ok && r.data.role === role_().ADMIN);
    if (admin.PerluTukarKataLaluan === 'YA') {
      uji('Admin belum tukar kata laluan disekat', api('admin.senarai', token, {}).kod === 'PERLU_TUKAR');
    } else {
      uji('Admin boleh lihat senarai admin', api('admin.senarai', token, {}).ok === true);
    }
    api('logout', token, {});
    uji('Selepas logout, token tidak sah', api('sayaSiapa', token, {}).kod === 'SESI_TAMAT');
  }

  console.log('—— Keputusan: ' + lulus + ' lulus, ' + gagal + ' gagal ——');
}
