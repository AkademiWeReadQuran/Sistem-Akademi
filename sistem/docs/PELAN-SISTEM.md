# Pelan Sistem Akademi WeReadQuran

Reka bentuk dashboard Admin, Portal Guru dan Portal Ibu Bapa.
Peraturan perniagaan (yuran, polisi, elaun, PDPA) ada dalam [`KEPUTUSAN-EKOSISTEM.md`](../../docs/KEPUTUSAN-EKOSISTEM.md).
Dikemas kini: 19/11/2026.

## Seni bina

```
Website (Cloudflare) --tambah baris--> Sheet "WRQ - Pendaftaran Website"  (peti masuk, tidak diubah)
                                              ^ baca + tukar Status sahaja
                                              |
Pengguna --> Web App "WRQ Sistem" (Apps Script) --> Sheet "WRQ - Sistem Akademi" (data induk)
             Admin / Guru / Ibu bapa                + folder Drive peribadi (resit)
```

- Satu projek Apps Script, dibina dengan HtmlService + `google.script.run`. Berjalan sebagai akaun akademi; pengguna tidak perlu akaun Google.
- Login sendiri: nombor telefon + kata laluan (SHA-256 + salt + pepper). Token sesi disimpan di pelayan dengan tempoh tamat (TTL).
- Setiap fungsi pelayan mula dengan semakan sesi dan role. Pelayar tidak dipercayai.
- Rahsia (`PEPPER`, ID Sheet, ID folder) disimpan dalam Script Properties, bukan dalam kod.

## Model data (Sheet induk)

| Tab | Lajur utama |
|---|---|
| Akaun | AkaunID, Role (Admin/Guru/IbuBapa), Nama, Telefon, Hash, Salt, RujukanID, Status, PerluTukarKataLaluan, CubaanGagal, KunciSehingga, LoginTerakhir, DibuatPada, DibuatOleh |
| Sesi | TokenHash, AkaunID, Role, DibuatPada, TamatPada |
| Keluarga | KeluargaID, NamaPenjaga (wakil), Telefon, Emel, BahasaKelas (BM/EN/Campur), JantinaGuru, WaktuPilihan, GuruID, Status (auto daripada anak: Percubaan/Aktif/Berhenti), TarikhMula, TarikhBerhenti, RujukanPendaftaran, TarikhPersetujuanPDPA, Catatan, DibuatPada, YuranKhas |
| Pelajar | PelajarID, KeluargaID, Nama (HURUF BESAR), TahunLahir, Jantina, TahapAwal, Bintang (ditetapkan guru semasa percubaan), Status, TarikhPercubaan, TarikhAktif, TarikhBerhenti, Catatan |
| Guru | GuruID, Nama, Telefon, Emel, Jantina, BahasaMengajar, StatusPekerjaan (Sambilan/Tetap), Status, NamaBank, NoAkaunBank, NamaPemegangAkaun, RujukanPermohonan, TarikhMula, TarikhBerhenti, Catatan, PautanMeet |
| Slot | SlotID, KeluargaID, GuruID, Hari, Masa, Minit (≤ 90), BerkuatKuasa, TarikhTamat, Status (Aktif/Tamat), Catatan |
| SesiKelas | SesiID, SlotID, KeluargaID, PelajarID (percubaan), GuruID, Tarikh, Masa, Minit, Jenis (Biasa/Percubaan/Ganti), Status (Dijadual/Selesai/TidakHadir/BatalPelajar/BatalGuru/Cuti/Ditangguh), MasaNotis, Pilihan (Ganti/Kredit), GantiUntuk, Catatan, DibuatPada, CatatanGuru, DirekodPada, DirekodOleh |
| CutiAkademi | CutiID, TarikhMula, TarikhTamat, Nama |
| Invois | InvoisID, NoInvois, KeluargaID, Bulan, Jenis (Bulanan/Permulaan), BilAnakAktif, KadarBahasa, YuranBulanan, BilKelas, HargaSekelas, BilCuti, PotonganCuti, BilKelasDicaj, Kredit, Jumlah, TarikhAkhir, Status (Belum bayar/Disahkan/Batal), Ditangguh, RujukanBayaran, TarikhSah, DisahkanOleh, PautanResit (Fasa 7), Catatan, DibuatPada |
| Kredit | KreditID, KeluargaID, SesiID, Amaun, Sebab, BulanGuna, Status (Belum guna/Digunakan/Batal), InvoisID |
| Tuntutan | TuntutanID, GuruID, Bulan, SesiID, KeluargaID, Tarikh, Jenis (Kelas/Percubaan/Bonus), Keterangan, Amaun, Status (Draf/Lulus/Dibayar), TarikhBayar, RujukanBayar, DibuatPada |
| Susulan | Masa, Jenis, Kunci, StatusLama, StatusBaru, TarikhJanji, Catatan, AkaunID (sejarah peti masuk) |
| TemplatMesej | Kunci, Bahasa (BM/EN), Label, Teks (templat WhatsApp, boleh diubah admin) |
| Tetapan | Kunci, Nilai (jadual yuran, kadar percubaan, 70%, TTL sesi, had login) |
| Log | Masa, AkaunID, Tindakan, Butiran |
| KeputusanPeperiksaan | Tarikh, PelajarID, NamaPelajar, GuruID, Bintang, Set, MarkahKuiz, MarkahLisan, Jumlah, Keputusan (Lulus/Gagal), Percubaan, ButiranJawapan (JSON ID soalan → 1/0), Catatan |
| *(kemudian)* KadLaporan, TipsTajwid | |

Formula utama:
- Harga sekelas = yuran bulanan ÷ bilangan kelas dijadual bulan itu (ikut kekerapan hari slot).
- Invois = yuran bulanan − (harga sekelas × kelas pada cuti akademi) − kredit. Mula pertengahan bulan: harga sekelas × kelas berbaki.
- Tuntutan guru per kelas = 70% × harga sekelas.

## Fasa

| Fasa | Skop |
|---|---|
| 0 | ✅ SIAP 20/11/2026 (diuji dalam akaun sebenar, [panduan](PANDUAN-FASA0.md)). Asas: Sheet induk, projek Apps Script, login Admin, sesi, Tetapan, Log, cara tambah admin |
| 1 | ✅ Dibina 20/11/2026 ([panduan](PANDUAN-FASA1.md)). Peti masuk Admin: Pendaftaran (Baru → Dihubungi → Percubaan → Aktif / Tiada respons / Tolak), PermohonanGuru (Baru → Dihubungi → Temu duga → Aktif / Tiada respons / Tolak), butang WhatsApp BM/EN, panel "Perlu tindakan hari ini" (Baru > 24 jam, janji hari ini, tersangkut > 3 hari). Temu duga: catatan sahaja. Butang "Jadikan Keluarga/Guru" → Fasa 2 |
| 2 | ✅ Dibina 21/11/2026 ([panduan](PANDUAN-FASA2.md)). Jadikan Keluarga/Guru dari peti masuk, Keluarga & Pelajar (yuran auto), Guru (bank), akaun portal ibu bapa/guru (pilihan), PDPA |
| 3 | ✅ Dibina 21/11/2026 ([panduan](PANDUAN-FASA3.md)). Slot mingguan (semak bertindih, minit pakej), jana sesi bulanan (auto 25hb), cuti akademi, batal/ganti/kredit ikut polisi, kelas percubaan, Meet per guru, beban mingguan guru |
| 4 | ✅ Dibina 22/11/2026 ([panduan](PANDUAN-FASA4.md)). Invois auto 1hb (tolak cuti & kredit), invois permulaan, sahkan bayaran, WhatsApp hantar/peringatan/hold/terima, hold kelas selepas lewat 14 hari, yuran khas 7+. Muat naik resit → Fasa 7 |
| 5 | ✅ Dibina 23/11/2026 ([panduan](PANDUAN-FASA5-6.md)). Tuntutan elaun auto 1hb daripada rekod kelas (70%, percubaan jika selesai, bonus admin sahaja), lulus & bayar, amaran guru batal > 3 kali |
| 6 | **6A ✅ 23/11/2026**: Portal Guru (hari ini, rekod Selesai/Tidak hadir, batal & ganti sendiri, pelajar + telefon ibu bapa, Bintang awal, elaun). **6B ✅ 24/11/2026**: skrin peperiksaan naik Bintang (tab skrin pelajar untuk Meet tanpa jawapan, panel guru, objektif/padanan/lisan, markah dikira di pelayan, auto naik Bintang, had 7 hari, set A→B→C, guna Draf sebelum launch). [Panduan gabungan](PANDUAN-FASA5-6.md) |
| 7 | ✅ Dibina 05/12/2026 ([panduan](PANDUAN-FASA7.md)). Portal Ibu Bapa: utama, jadual + batal sendiri (polisi 24 jam) + WhatsApp guru, kad laporan bulanan & lencana, invois + muat naik resit (Drive peribadi), paparan BM/EN. Admin: resit menunggu pengesahan, lihat resit. ⚠️ Selepas diuji: `portal_ibubapa: True` dalam `web/src/content.py` dan kembalikan teks muat naik resit di website |
| 8 | Tips Tajwid (teks, gambar, video) untuk website |
| 9 | Laporan (percubaan → aktif, pelajar berisiko), peringatan padam data 6 bulan |

Setiap fasa: konsep → backend → frontend.

Butang **"Log Masuk Guru"** di website (header, menu telefon, footer) dibuka 24/11/2026 dan menghala ke portal (tab baharu):
`https://script.google.com/macros/s/AKfycbzVC4LDgBnVtgBmmpaPcmUCZWvvU6gaNMASpMIql5VrfnIhrVo4JEqUyikDxtGTZfw9Mw/exec`
URL ini kekal untuk semua versi (sentiasa guna Manage deployments → New version, jangan New deployment).
⚠️ Bila Fasa 7 siap: maklumkan sesi "1. Website" supaya label ditukar ke "Log Masuk" dan teks muat naik resit dikembalikan.
