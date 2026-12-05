/**
 * Setup.gs — fungsi yang Cikgu jalankan SENDIRI dari editor Apps Script.
 * Fungsi ini menolak panggilan dari web app (orang luar).
 */

/** Hanya pemilik skrip yang menjalankan dari editor dibenarkan. */
function pastikanEditor_() {
  const aktif = Session.getActiveUser().getEmail();
  const pemilik = Session.getEffectiveUser().getEmail();
  if (!aktif || aktif !== pemilik) {
    throw new Error('Fungsi ini hanya boleh dijalankan oleh pemilik dari editor Apps Script.');
  }
}

/**
 * LANGKAH 1: Jalankan sekali (selamat dijalankan berulang kali).
 * - Cipta Sheet "WRQ - Sistem Akademi" jika belum ada
 * - Jana PEPPER rahsia jika belum ada
 * - Cipta tab & lajur yang belum ada (tidak memadam apa-apa)
 * - Isi Tetapan asal yang belum ada
 */
function setupSheets() {
  pastikanEditor_();
  const props = PropertiesService.getScriptProperties();

  if (!props.getProperty('PEPPER')) {
    props.setProperty('PEPPER', rawakHex_(64));
    console.log('✅ PEPPER dijana. Salin nilainya dari Project Settings → Script Properties dan simpan di tempat selamat.');
  }

  let ss;
  const id = props.getProperty('ID_SHEET_INDUK');
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('WRQ - Sistem Akademi');
    props.setProperty('ID_SHEET_INDUK', ss.getId());
    console.log('✅ Sheet baharu dicipta: ' + ss.getUrl());
  }
  ss.setSpreadsheetTimeZone('Asia/Kuala_Lumpur');

  const skema = skema_();
  const nombor = kolumNombor_();
  Object.keys(skema).forEach(function (nama) {
    let sh = ss.getSheetByName(nama);
    if (!sh) {
      sh = ss.insertSheet(nama);
      console.log('✅ Tab dicipta: ' + nama);
    }
    // Tab yang masih kosong (tiada data): tulis semula baris tajuk ikut skema terkini
    if (sh.getLastRow() <= 1 && sh.getLastColumn() > 0 && header_(sh).join('|') !== skema[nama].join('|')) {
      sh.getRange(1, 1, 1, sh.getLastColumn()).clearContent();
      console.log('🔄 ' + nama + ': lajur dikemas kini (tab masih kosong)');
    }
    // Tambah lajur yang belum ada di hujung (tidak menyusun semula lajur sedia ada)
    const sedia = sh.getLastColumn() > 0 ? header_(sh).filter(String) : [];
    const kurang = skema[nama].filter(function (h) { return sedia.indexOf(h) < 0; });
    if (kurang.length) {
      sh.getRange(1, sedia.length + 1, 1, kurang.length).setValues([kurang]);
      if (sedia.length) console.log('➕ ' + nama + ': lajur baharu ' + kurang.join(', '));
    }
    const head = header_(sh);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#1D3725').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    // Lajur teks diformat "teks biasa" supaya ID/telefon/hash tidak ditukar jadi nombor
    head.forEach(function (h, i) {
      const lajur = sh.getRange(2, i + 1, sh.getMaxRows() - 1, 1);
      lajur.setNumberFormat(nombor.indexOf(h) >= 0 ? '0.##' : '@');
    });
  });

  // Buang tab kosong lalai ("Sheet1" / "Helaian1")
  ss.getSheets().forEach(function (sh) {
    if (!skema[sh.getName()] && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });

  // Tetapan asal
  const tetapan = ss.getSheetByName('Tetapan');
  const adaKunci = tetapan.getLastRow() > 1
    ? tetapan.getRange(2, 1, tetapan.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]); })
    : [];
  const baru = tetapanAsal_().filter(function (t) { return adaKunci.indexOf(t[0]) < 0; });
  if (baru.length) {
    tetapan.getRange(tetapan.getLastRow() + 1, 1, baru.length, 3).setValues(baru);
    console.log('✅ Tetapan ditambah: ' + baru.length + ' kunci');
  }
  // Nilai teks (contoh no. akaun bank) mesti format teks supaya digit tidak hilang
  if (tetapan.getLastRow() > 1) {
    tetapan.getRange(2, 1, tetapan.getLastRow() - 1, 1).getValues().forEach(function (r, i) {
      if (/^BANK_/.test(String(r[0]))) tetapan.getRange(i + 2, 2).setNumberFormat('@');
    });
  }

  // Templat WhatsApp asal (tidak menimpa teks yang Cikgu sudah ubah)
  const templat = ss.getSheetByName('TemplatMesej');
  const adaTemplat = templat.getLastRow() > 1
    ? templat.getRange(2, 1, templat.getLastRow() - 1, 2).getValues().map(function (r) { return r[0] + '|' + r[1]; })
    : [];
  const templatBaru = templatAsal_().filter(function (t) { return adaTemplat.indexOf(t[0] + '|' + t[1]) < 0; });
  if (templatBaru.length) {
    templat.getRange(templat.getLastRow() + 1, 1, templatBaru.length, 4).setValues(templatBaru);
    console.log('✅ Templat WhatsApp ditambah: ' + templatBaru.length);
  }

  // Semak Sheet pendaftaran (peti masuk) — baca sahaja
  const idDaftar = props.getProperty('ID_SHEET_PENDAFTARAN');
  if (!idDaftar) {
    console.warn('⚠️ ID_SHEET_PENDAFTARAN belum diisi (diperlukan untuk Fasa 1).');
  } else {
    const daftar = SpreadsheetApp.openById(idDaftar);
    ['Pendaftaran', 'PermohonanGuru'].forEach(function (n) {
      console.log(daftar.getSheetByName(n) ? '✅ Peti masuk ada tab ' + n : '❌ Tab ' + n + ' tiada dalam Sheet pendaftaran');
    });
  }

  // Fasa 7: folder Drive PERIBADI untuk resit bayaran (tidak dikongsi dengan sesiapa)
  if (!props.getProperty('ID_FOLDER_RESIT')) {
    const folder = DriveApp.createFolder('WRQ - Resit Bayaran (PERIBADI)');
    folder.setDescription('Resit dimuat naik ibu bapa melalui Portal. Jangan kongsi folder ini (PDPA).');
    props.setProperty('ID_FOLDER_RESIT', folder.getId());
    console.log('✅ Folder resit dicipta: ' + folder.getUrl());
  } else {
    try {
      const folder = DriveApp.getFolderById(props.getProperty('ID_FOLDER_RESIT'));
      console.log('✅ Folder resit: ' + folder.getName());
    } catch (e) {
      console.warn('⚠️ Folder resit tidak dapat dibuka. Padam Script Property ID_FOLDER_RESIT dan jalankan setupSheets semula.');
    }
  }

  // Bank soalan peperiksaan (subprojek 3) — baca sahaja
  if (!props.getProperty('ID_SHEET_BANK_SOALAN')) props.setProperty('ID_SHEET_BANK_SOALAN', ID_BANK_ASAL);
  try {
    const bank = SpreadsheetApp.openById(props.getProperty('ID_SHEET_BANK_SOALAN'));
    const ada = bank.getSheets().map(function (x) { return x.getName(); }).filter(function (n) { return /^B\d+$/.test(n); });
    console.log('✅ Bank soalan boleh dibaca: ' + bank.getName() + ' (' + ada.length + ' tab Bintang)');
  } catch (e) {
    console.warn('⚠️ Bank soalan tidak dapat dibuka. Semak ID_SHEET_BANK_SOALAN dan pastikan Sheet itu milik akaun akademi.');
  }

  console.log('🎉 setupSheets selesai. Sheet induk: ' + ss.getUrl());
}

/**
 * LANGKAH 2: Cipta (atau pulihkan) akaun admin.
 * Sebelum jalankan, isi Script Properties:
 *   BOOTSTRAP_NAMA     contoh: Cikgu Aminah
 *   BOOTSTRAP_TELEFON  contoh: 0123456789
 * Kata laluan sementara dipaparkan dalam Execution log. Kedua-dua property dipadam selepas berjaya.
 *
 * Kecemasan (terlupa kata laluan / akaun dikunci): isi semula BOOTSTRAP_* dan jalankan sekali lagi.
 */
function bootstrapAdmin() {
  pastikanEditor_();
  const props = PropertiesService.getScriptProperties();
  const nama = (props.getProperty('BOOTSTRAP_NAMA') || '').trim();
  const telefon = normalTelefon_(props.getProperty('BOOTSTRAP_TELEFON'));
  if (!nama || !telefon) {
    throw new Error('Isi Script Properties BOOTSTRAP_NAMA dan BOOTSTRAP_TELEFON (nombor sah) dahulu.');
  }
  const sementara = janaKataLaluanSementara_();

  denganKunci_(function () {
    let a = cari_('Akaun', 'Telefon', telefon);
    if (a && a.Role !== role_().ADMIN) {
      throw new Error('Nombor ini sudah digunakan oleh akaun ' + a.Role + '. Guna nombor lain.');
    }
    if (!a) {
      tambah_('Akaun', {
        AkaunID: janaId_('AKN'), Role: role_().ADMIN, Nama: nama, Telefon: telefon, Status: 'Aktif',
        CubaanGagal: 0, DibuatPada: masaKini_(), DibuatOleh: 'bootstrap'
      });
      a = cari_('Akaun', 'Telefon', telefon);
    } else {
      kemaskini_('Akaun', a._baris, { Status: 'Aktif', Nama: nama });
      batalSemuaSesi_(a.AkaunID);
    }
    tetapKataLaluan_(a._baris, sementara, true);
    catatLog_(a.AkaunID, 'BOOTSTRAP_ADMIN', topengTelefon_(telefon));
  });

  props.deleteProperty('BOOTSTRAP_NAMA');
  props.deleteProperty('BOOTSTRAP_TELEFON');
  console.log('✅ Akaun admin sedia untuk ' + nama + ' (' + topengTelefon_(telefon) + ')');
  console.log('🔑 Kata laluan sementara: ' + sementara);
  console.log('   Anda akan diminta menukarnya pada log masuk pertama.');
}
