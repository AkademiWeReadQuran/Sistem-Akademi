/**
 * Config.gs — skema tab, tetapan asal dan pembolehubah rahsia.
 *
 * PENTING: fungsi yang namanya berakhir dengan "_" (contoh skema_) ialah
 * fungsi PERIBADI. Pelayar tidak boleh memanggilnya. Hanya fungsi tanpa "_"
 * (doGet, api, setupSheets, bootstrapAdmin, ujiFasa0) boleh dipanggil dari luar,
 * dan setiap satu dikawal.
 *
 * Nota: semua nilai disimpan dalam fungsi (bukan pemalar di luar fungsi)
 * supaya susunan fail dalam editor tidak penting.
 */

function role_() {
  return { ADMIN: 'Admin', GURU: 'Guru', IBUBAPA: 'IbuBapa' };
}

/** Senarai tab Sheet induk dan lajurnya (baris 1). */
function skema_() {
  return {
    Akaun: ['AkaunID', 'Role', 'Nama', 'Telefon', 'Hash', 'Salt', 'RujukanID', 'Status',
      'PerluTukarKataLaluan', 'CubaanGagal', 'KunciSehingga', 'LoginTerakhir', 'DibuatPada', 'DibuatOleh'],
    Sesi: ['TokenHash', 'AkaunID', 'Role', 'DibuatPada', 'TamatPada'],
    Keluarga: ['KeluargaID', 'NamaPenjaga', 'Telefon', 'Emel', 'BahasaKelas', 'JantinaGuru', 'WaktuPilihan', 'GuruID',
      'Status', 'TarikhMula', 'TarikhBerhenti', 'RujukanPendaftaran', 'TarikhPersetujuanPDPA', 'Catatan', 'DibuatPada',
      'YuranKhas'],
    Pelajar: ['PelajarID', 'KeluargaID', 'Nama', 'TahunLahir', 'Jantina', 'TahapAwal', 'Bintang', 'Status',
      'TarikhPercubaan', 'TarikhAktif', 'TarikhBerhenti', 'Catatan'],
    Guru: ['GuruID', 'Nama', 'Telefon', 'Emel', 'Jantina', 'BahasaMengajar', 'StatusPekerjaan', 'Status',
      'NamaBank', 'NoAkaunBank', 'NamaPemegangAkaun', 'RujukanPermohonan', 'TarikhMula', 'TarikhBerhenti', 'Catatan',
      'PautanMeet'],
    Slot: ['SlotID', 'KeluargaID', 'GuruID', 'Hari', 'Masa', 'Minit', 'BerkuatKuasa', 'TarikhTamat', 'Status', 'Catatan'],
    SesiKelas: ['SesiID', 'SlotID', 'KeluargaID', 'PelajarID', 'GuruID', 'Tarikh', 'Masa', 'Minit', 'Jenis', 'Status',
      'MasaNotis', 'Pilihan', 'GantiUntuk', 'Catatan', 'DibuatPada', 'CatatanGuru', 'DirekodPada', 'DirekodOleh'],
    CutiAkademi: ['CutiID', 'TarikhMula', 'TarikhTamat', 'Nama'],
    Invois: ['InvoisID', 'NoInvois', 'KeluargaID', 'Bulan', 'Jenis', 'BilAnakAktif', 'KadarBahasa', 'YuranBulanan',
      'BilKelas', 'HargaSekelas', 'BilCuti', 'PotonganCuti', 'BilKelasDicaj', 'Kredit', 'Jumlah', 'TarikhAkhir', 'Status',
      'Ditangguh', 'RujukanBayaran', 'TarikhSah', 'DisahkanOleh', 'PautanResit', 'Catatan', 'DibuatPada', 'ResitDimuatNaik'],
    Kredit: ['KreditID', 'KeluargaID', 'SesiID', 'Amaun', 'Sebab', 'BulanGuna', 'Status', 'InvoisID'],
    Tuntutan: ['TuntutanID', 'GuruID', 'Bulan', 'SesiID', 'KeluargaID', 'Tarikh', 'Jenis', 'Keterangan', 'Amaun', 'Status',
      'TarikhBayar', 'RujukanBayar', 'DibuatPada'],
    KeputusanPeperiksaan: ['Tarikh', 'PelajarID', 'NamaPelajar', 'GuruID', 'Bintang', 'Set', 'MarkahKuiz',
      'MarkahLisan', 'Jumlah', 'Keputusan', 'Percubaan', 'ButiranJawapan', 'Catatan'],
    Tetapan: ['Kunci', 'Nilai', 'Keterangan'],
    Susulan: ['Masa', 'Jenis', 'Kunci', 'StatusLama', 'StatusBaru', 'TarikhJanji', 'Catatan', 'AkaunID'],
    TemplatMesej: ['Kunci', 'Bahasa', 'Label', 'Teks'],
    Log: ['Masa', 'AkaunID', 'Tindakan', 'Butiran']
  };
}

/** Lajur yang menyimpan nombor. Lajur lain disimpan sebagai teks biasa. */
function kolumNombor_() {
  return ['CubaanGagal', 'Bintang', 'TahunLahir', 'YuranKhas', 'YuranBulanan', 'HargaSekelas', 'PotonganCuti', 'BilCuti', 'BilKelasDicaj', 'Minit', 'BilAnakAktif', 'YuranBulanan', 'BilKelas',
    'Pelarasan', 'Kredit', 'Jumlah', 'Amaun', 'Nilai', 'MarkahKuiz', 'MarkahLisan', 'Percubaan'];
}

/** Tetapan asal. setupSheets hanya menambah kunci yang belum ada (tidak menimpa). */
function tetapanAsal_() {
  return [
    ['TTL_SESI_JAM', 8, 'Tempoh sesi log masuk (jam)'],
    ['HAD_CUBAAN_LOGIN', 5, 'Bilangan kata laluan salah sebelum akaun dikunci'],
    ['TEMPOH_KUNCI_MINIT', 15, 'Tempoh akaun dikunci (minit)'],
    ['YURAN_BM_1', 70, 'Yuran BM sebulan, 1 anak (30 minit/minggu)'],
    ['YURAN_BM_2', 85, 'Yuran BM sebulan, 2 anak (30 minit/minggu)'],
    ['YURAN_BM_3', 120, 'Yuran BM sebulan, 3 anak (60 minit/minggu)'],
    ['YURAN_BM_4', 140, 'Yuran BM sebulan, 4 anak (60 minit/minggu)'],
    ['YURAN_BM_5', 190, 'Yuran BM sebulan, 5 anak (90 minit/minggu)'],
    ['YURAN_BM_6', 210, 'Yuran BM sebulan, 6 anak (90 minit/minggu)'],
    ['YURAN_EN_1', 90, 'Yuran EN sebulan, 1 anak'],
    ['YURAN_EN_2', 105, 'Yuran EN sebulan, 2 anak'],
    ['YURAN_EN_3', 160, 'Yuran EN sebulan, 3 anak'],
    ['YURAN_EN_4', 180, 'Yuran EN sebulan, 4 anak'],
    ['YURAN_EN_5', 250, 'Yuran EN sebulan, 5 anak'],
    ['YURAN_EN_6', 270, 'Yuran EN sebulan, 6 anak'],
    ['PERCUBAAN_BM', 10, 'Elaun guru kelas percubaan BM (30 minit)'],
    ['PERCUBAAN_EN', 15, 'Elaun guru kelas percubaan EN (30 minit)'],
    ['PERATUS_ELAUN', 70, 'Peratus yuran untuk elaun guru'],
    ['BONUS_TETAP', 20, 'Bonus bulanan guru Tetap (admin sahaja)'],
    ['BONUS_MINIT_MIN', 600, 'Minit seminggu minimum untuk bonus'],
    ['HARI_JANA_SESI', 25, 'Hari sesi kelas bulan depan dijana automatik'],
    ['HAD_BATAL_GURU', 3, 'Admin dimaklumkan jika guru batal lebih daripada ini dalam sebulan'],
    ['HARI_INVOIS', 1, 'Hari invois dijana setiap bulan'],
    ['HARI_AKHIR_BAYAR', 7, 'Tarikh akhir bayaran setiap bulan'],
    ['HARI_HOLD', 14, 'Lewat bayar melebihi hari ini selepas tarikh akhir → kelas diminta hold'],
    ['BANK_NAMA', '', 'Nama bank akademi (untuk mesej invois)'],
    ['BANK_NO_AKAUN', '', 'No. akaun bank akademi'],
    ['BANK_PEMEGANG', '', 'Nama pemegang akaun bank akademi'],
    ['MAKS_MINIT_SESI', 90, 'Minit maksimum satu sesi kelas'],
    ['LULUS_PEPERIKSAAN', 16, 'Markah lulus peperiksaan naik Bintang (daripada 20)'],
    ['PEPERIKSAAN_GUNA_DRAF', 'YA', 'YA = soalan Draf boleh diguna (ujian sebelum launch). Tukar kepada TIDAK selepas launch'],
    ['SELANG_PEPERIKSAAN_HARI', 7, 'Had: satu percubaan peperiksaan setiap pelajar dalam tempoh ini'],
    ['JAM_HUBUNGI_BARU', 24, 'Pendaftaran/permohonan Baru mesti dihubungi dalam tempoh ini (jam)'],
    ['HARI_TERSANGKUT', 3, 'Status dianggap tersangkut jika tiada perubahan selama ini (hari)'],
    ['SIMPAN_BULAN', 6, 'Tempoh simpan data tidak aktif (bulan) sebelum dipadam']
  ];
}

/** Baca Script Property. Hentikan dengan mesej jelas jika tiada. */
function prop_(kunci) {
  const nilai = PropertiesService.getScriptProperties().getProperty(kunci);
  if (!nilai) throw new Error('Script Property "' + kunci + '" belum diisi. Jalankan setupSheets dahulu.');
  return nilai;
}

/** Baca satu nilai Tetapan sebagai teks. */
function tetapanTeks_(kunci) {
  const baris = cari_('Tetapan', 'Kunci', kunci);
  return baris ? String(baris.Nilai === null || baris.Nilai === undefined ? '' : baris.Nilai).trim() : '';
}

/** Baca satu nilai Tetapan sebagai nombor (dengan nilai lalai). */
function tetapanNombor_(kunci, lalai) {
  const baris = cari_('Tetapan', 'Kunci', kunci);
  const n = baris ? Number(baris.Nilai) : NaN;
  return isFinite(n) ? n : lalai;
}

/** Status peti masuk (Fasa 1). */
function statusPeti_() {
  return {
    Pendaftaran: ['Baru', 'Dihubungi', 'Percubaan', 'Aktif', 'Tiada respons', 'Tolak'],
    PermohonanGuru: ['Baru', 'Dihubungi', 'Temu duga', 'Aktif', 'Tiada respons', 'Tolak']
  };
}

/**
 * Templat WhatsApp asal. setupSheets hanya menambah yang belum ada; Cikgu boleh ubah teks terus
 * dalam tab TemplatMesej. Ruang isian: {nama} {admin} {tarikh}
 * Kunci bermula "daftar_" untuk Pendaftaran, "guru_" untuk PermohonanGuru.
 */
function templatAsal_() {
  return [
    ['daftar_sapa', 'BM', 'Sapaan pertama',
      'Assalamualaikum {nama}. Saya {admin} dari Akademi WeReadQuran. Terima kasih kerana mendaftar kelas percubaan. Bila waktu yang sesuai untuk kelas percubaan percuma 30 minit anak anda?'],
    ['daftar_sapa', 'EN', 'First contact',
      'Assalamualaikum {nama}. This is {admin} from WeReadQuran Academy. Thank you for registering for a trial class. When would be a good time for your child\'s free 30-minute trial class?'],
    ['daftar_percubaan', 'BM', 'Sahkan kelas percubaan',
      'Assalamualaikum {nama}. Kelas percubaan anak anda disahkan pada {tarikh}. Pautan Google Meet akan dihantar sebelum kelas bermula. Jumpa nanti, insya-Allah.'],
    ['daftar_percubaan', 'EN', 'Confirm trial class',
      'Assalamualaikum {nama}. Your child\'s trial class is confirmed for {tarikh}. We will send the Google Meet link before the class starts. See you then, insya-Allah.'],
    ['daftar_susulan', 'BM', 'Susulan selepas percubaan',
      'Assalamualaikum {nama}. Terima kasih kerana menyertai kelas percubaan. Jika anda ingin teruskan, saya boleh terangkan yuran dan pilihan jadual kelas. Ada apa-apa soalan?'],
    ['daftar_susulan', 'EN', 'Follow-up after trial',
      'Assalamualaikum {nama}. Thank you for joining the trial class. If you would like to continue, I can explain the fees and class schedule options. Any questions?'],
    ['daftar_tiadarespons', 'BM', 'Cubaan terakhir',
      'Assalamualaikum {nama}. Saya ada cuba menghubungi anda tentang kelas percubaan WeReadQuran. Jika masih berminat, balas mesej ini bila-bila masa. Terima kasih.'],
    ['daftar_tiadarespons', 'EN', 'Last attempt',
      'Assalamualaikum {nama}. I tried to reach you about the WeReadQuran trial class. If you are still interested, just reply to this message anytime. Thank you.'],
    ['guru_sapa', 'BM', 'Sapaan pertama',
      'Assalamualaikum {nama}. Saya {admin} dari Akademi WeReadQuran. Terima kasih atas permohonan menjadi guru. Boleh kita aturkan sesi temu duga dan semakan bacaan melalui Google Meet? Bila waktu yang sesuai?'],
    ['guru_sapa', 'EN', 'First contact',
      'Assalamualaikum {nama}. This is {admin} from WeReadQuran Academy. Thank you for applying to teach with us. Could we arrange an interview and recitation check on Google Meet? When are you available?'],
    ['guru_temuduga', 'BM', 'Sahkan temu duga',
      'Assalamualaikum {nama}. Temu duga anda dijadualkan pada {tarikh} melalui Google Meet. Kami akan mendengar bacaan anda, jadi sila sediakan mushaf. Pautan akan dihantar sebelum sesi.'],
    ['guru_temuduga', 'EN', 'Confirm interview',
      'Assalamualaikum {nama}. Your interview is scheduled for {tarikh} on Google Meet. We will listen to your recitation, so please have a mushaf ready. The link will be sent before the session.'],
    ['guru_terima', 'BM', 'Permohonan diterima',
      'Assalamualaikum {nama}. Tahniah, permohonan anda sebagai guru WeReadQuran diterima. Saya akan hubungi anda tentang langkah seterusnya.'],
    ['guru_terima', 'EN', 'Application accepted',
      'Assalamualaikum {nama}. Congratulations, your application to teach with WeReadQuran has been accepted. I will contact you about the next steps.'],
    ['guru_tolak', 'BM', 'Permohonan tidak berjaya',
      'Assalamualaikum {nama}. Terima kasih atas minat anda untuk mengajar bersama WeReadQuran. Buat masa ini kami belum dapat meneruskan permohonan anda. Semoga Allah permudahkan urusan anda.'],
    ['guru_tolak', 'EN', 'Application unsuccessful',
      'Assalamualaikum {nama}. Thank you for your interest in teaching with WeReadQuran. At this time we are unable to proceed with your application. May Allah make things easy for you.'],
    ['invois_hantar', 'BM', 'Hantar invois',
      'Assalamualaikum {nama}. Invois kelas WeReadQuran bulan {bulan} ({noInvois}):\n{butiran}\nJumlah: RM{jumlah}\nSila bayar sebelum {tarikhAkhir} ke:\n{bank}\nSila hantar resit selepas membuat bayaran. Terima kasih.'],
    ['invois_hantar', 'EN', 'Send invoice',
      'Assalamualaikum {nama}. WeReadQuran class invoice for {bulan} ({noInvois}):\n{butiran}\nTotal: RM{jumlah}\nPlease pay by {tarikhAkhir} to:\n{bank}\nKindly send the receipt after payment. Thank you.'],
    ['invois_peringatan', 'BM', 'Peringatan bayaran',
      'Assalamualaikum {nama}. Peringatan mesra: invois {noInvois} (bulan {bulan}) sebanyak RM{jumlah} belum diterima. Tarikh akhir ialah {tarikhAkhir}. Jika sudah membayar, mohon hantar resit. Terima kasih.'],
    ['invois_peringatan', 'EN', 'Payment reminder',
      'Assalamualaikum {nama}. A gentle reminder: invoice {noInvois} ({bulan}) of RM{jumlah} has not been received. The due date was {tarikhAkhir}. If you have already paid, please send the receipt. Thank you.'],
    ['invois_hold', 'BM', 'Makluman hold kelas',
      'Assalamualaikum {nama}. Invois {noInvois} (bulan {bulan}) sebanyak RM{jumlah} masih belum diterima selepas 14 hari dari tarikh akhir. Mengikut polisi akademi, kelas berbaki bulan ini ditangguhkan (hold) sehingga bayaran disahkan. Kelas akan disambung sebaik sahaja bayaran diterima. Terima kasih.'],
    ['invois_hold', 'EN', 'Class hold notice',
      'Assalamualaikum {nama}. Invoice {noInvois} ({bulan}) of RM{jumlah} is still outstanding 14 days after the due date. As per academy policy, the remaining classes this month are on hold until payment is confirmed. Classes will resume as soon as payment is received. Thank you.'],
    ['invois_terima', 'BM', 'Bayaran diterima',
      'Assalamualaikum {nama}. Bayaran RM{jumlah} untuk invois {noInvois} (bulan {bulan}) telah diterima dan disahkan. Terima kasih, semoga dipermudahkan.'],
    ['invois_terima', 'EN', 'Payment received',
      'Assalamualaikum {nama}. Payment of RM{jumlah} for invoice {noInvois} ({bulan}) has been received and confirmed. Thank you.'],
    // Fasa 7: ibu bapa batal kelas melalui portal → maklumkan guru. Ruang isian: {guru} {nama} {anak} {tarikh} {masa} {sebab} {pilihan}
    ['ibubapa_batal', 'BM', 'Ibu bapa batal kelas (kepada guru)',
      'Assalamualaikum Cikgu {guru}. Saya {nama}, penjaga {anak}. Saya telah membatalkan kelas {tarikh} jam {masa} melalui portal. Sebab: {sebab}. {pilihan} Terima kasih.'],
    ['ibubapa_batal', 'EN', 'Parent cancelled class (to teacher)',
      'Assalamualaikum Teacher {guru}. I am {nama}, guardian of {anak}. I have cancelled the class on {tarikh} at {masa} through the portal. Reason: {sebab}. {pilihan} Thank you.']
  ];
}
