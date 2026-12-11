# Handover Silibus — Akademi WeReadQuran

Dikemas kini: 11/12/2026. Untuk partner yang mengambil alih kerja silibus, modul dan peperiksaan.
Fail induk projek: [`docs/PROJEK-AKADEMI.md`](../../docs/PROJEK-AKADEMI.md). Butiran sejarah dan percanggahan sumber: [`STATUS-SILIBUS-MODUL.md`](STATUS-SILIBUS-MODUL.md).

## Ringkasan
Silibus dah lengkap di atas kertas dan peperiksaan didraf hampir separuh. Yang paling ketinggalan ialah modul Canva: baru Bintang 1 yang ada.

| Bintang | Topik | Silibus | Modul Canva | Game harian | Peperiksaan (3 set) |
|---|---|---|---|---|---|
| B1 | Huruf & makhraj | ✅ | 🟡 #01–#08 siap, #09–#13 belum | ✅ 10/10 | ✅ Draf |
| B2 | Huruf berbaris, tanwin, sukun | ✅ | ❌ | ✅ 10/10 | ✅ Draf |
| B3 | Berbaris + mad | ✅ | ❌ | ✅ 10/10 | ✅ Draf |
| B4 | Satu perkataan | ✅ | ❌ | 🟡 6/10 | ✅ Draf |
| B5 | 2–3 perkataan | ✅ | ❌ | ❌ | ❌ |
| B6 | Fatihah, Juz 30 + teori | ✅ (adab: draf) | ❌ | ❌ | ❌ |
| B7 | Nun/mim sakinah & syaddah, qalqalah | ✅ | ❌ | ❌ | ❌ |
| B8 | Mad far'i, idgham | ✅ | ❌ | ❌ | ❌ |
| B9 | Sifat huruf, hukum ra', gharib | ✅ | ❌ | ❌ | ❌ |
| B10 | Graduasi | 🟡 | ❌ | ❌ | ❌ |

## 1. Dah siap
- **Peta silibus B1–B10**: 54 topik pengajaran, dibandingkan dengan 52 sub-topik buku Al-Tajwid Al-Musawwar. Excel `Silibus_Tajwid_Peta_Bintang_Kemas.xlsx` dan Doc `Silibus Bintang & Log Game Tajwid` (folder Drive `03 Kurikulum & Silibus/Silibus & Peta Bintang`).
- **Format peperiksaan muktamad**: 20 soalan (10 kuiz + 10 lisan), lulus 80% (16/20) terus naik Bintang, 3 set (A → B → C → A), had seminggu sekali. Pelajar jawab dengan suara; guru tekan jawapan dalam skrin peperiksaan sistem.
- **Peperiksaan B1–B4, Set A/B/C** (draf): Google Doc dalam folder `Bank Soalan & Penilaian/Bintang 0n`, tab dalam Sheet `WRQ - Bank Soalan Peperiksaan`, dan JSON dalam `silibus/peperiksaan/`. Gaya tulisan disahkan: sukun diuji dua huruf (أَبْ), fathatain dengan alif (بًا), mad wau/ya gaya Iqra' dengan sukun (بُوْ بِيْ).
- **Game tajwid harian**: B1, B2, B3 lengkap 10 game setiap satu (#01–#08 kanak-kanak, #09–#10 dewasa).
- **Skrin peperiksaan dalam sistem** (Fasa 6B) dibina dan membaca bank soalan terus.

## 2. Dalam progress
- **Modul Canva B1** (`DAHZKUP_kIs`, 73 halaman):
  - #01–#05 kenal huruf hijaiyah, #06 titik & turutan, #07 5 tempat makhraj (hlm 59–65), #08 Kenal Kerongkong 3 tingkat (hlm 66–72, dibina oleh scheduled task malam — perlu disemak).
  - 2 placeholder gambar belum diisi: 3D mulut (hlm 59) dan 3D kerongkong 3 tingkat (hlm 67).
  - Outline asal 13 bahagian: tinggal #09–#13 (anggota pertuturan, lidah, bibir, hidung dll. ikut Doc `Log Modul Bintang Akademi`).
- **Game B4**: #01–#06 siap; #07–#10 dibuat oleh scheduled task harian.
- **Draf Adab Membaca Quran (B6)**: [`DRAF-ADAB-MEMBACA-QURAN-B6.md`](DRAF-ADAB-MEMBACA-QURAN-B6.md), menunggu semakan.
- **Semakan draf peperiksaan B1–B4**: semua soalan masih Status `Draf`. Selepas launch hanya `Disahkan` dipakai sistem.

## 3. Belum buat
- **Peperiksaan B5–B10**: 18 set, ±360 soalan. B10 tambah borang pindah ke kelas lanjutan (tadarus / tilawah / tadabbur / tafsir). Wajib siap sebelum launch April 2027.
- **Modul Canva B2–B10** (kanak-kanak).
- **Modul versi dewasa**: menunggu ikon gaya dewasa.
- **Game B5–B9**.
- **Sijil graduasi B10**.
- **Folder Drive `Audio Game Tajwid`** untuk rakaman suara (game bunyi huruf hampir sama).

## 4. Keputusan yang menyekat kerja
1. Fathah berdiri, kasrah berdiri, dhommah terbalik: diajar di Bintang mana? (menghalang peperiksaan B5 ke atas)
2. Draf Adab B6: lulus atau ubah?
3. Kedalaman sifat huruf B9 dan susunan B8 #6–#7 / B9 (lihat 4A).

## 4A. Perincian topik B6–B9 (ikut Al-Tajwid Al-Musawwar)
Sumber: artifact "Peta Silibus Bintang" (06/11/2026), disusun dari tab Susunan Topik, Peta Bintang dan Perbandingan dalam Sheet `Perbandingan_Silibus_Tajwid_vs_Akademi` / Excel `Silibus_Tajwid_Peta_Bintang_Kemas.xlsx`. Semua **Teori** kecuali yang ditanda Praktikal.

### B6 — Al-Fatihah & Juz 30 (16 topik · bab 2, 3, 4, 15, 16, 17 · ms 8–29, 196–231)
| # | Topik | Rujukan |
|---|---|---|
| 1 | Bacaan Fatihah, Juz 30 hingga khatam, kemudian Juz 1 (**Praktikal**) | Mushaf |
| 2 | Pengenalan Al-Quran: definisi, mutawatir, peringkat penulisan, penyampaian lisan | Bab 2 · ms 8–12 |
| 3 | Definisi tajwid dan perbahasan utama | Bab 3 · ms 17–18 |
| 4 | Adab membaca Al-Quran | Tiada dalam buku · draf `DRAF-ADAB-MEMBACA-QURAN-B6.md` |
| 5 | Kesalahan bacaan: lahn jali dan khafi | Bab 3 · ms 18–19 |
| 6 | Hukum berpegang dengan tajwid | Bab 3 · ms 20–21 |
| 7 | Tahap kelajuan bacaan (dipindah dari B10) | Bab 3 · ms 22–23 |
| 8 | Isti'azah (ta'awwudz) dan basmalah | Bab 4 · ms 24–26 |
| 9 | Basmalah antara dua surah | Bab 4 · ms 26–29 |
| 10 | Cara berhenti: waqaf pada akhir perkataan dan perkataan bertanwin (disahkan 02/11/2026) | Bab 16 · ms 222–223 |
| 11 | Jenis waqaf: tam, kafi, hasan, qabih | Bab 15 · ms 196–199 |
| 12 | Tanda-tanda waqaf dalam mushaf | Bab 15 · ms 200–202 |
| 13 | Waqaf ikhtibari/idhtirori dan kaitan rasm | Bab 15 · ms 203–209 |
| 14 | Cara mula: jenis ibtida' (tam, kafi, hasan, qabih) | Bab 15 · ms 212–215 |
| 15 | Hamzah wasal: kata kerja, kata nama, kata hubung | Bab 17 · ms 224–228 |
| 16 | Hamzah qat'ie dan pertemuan dengan hamzah wasal | Bab 17 · ms 229–231 |

### B7 — Hukum Nun & Mim (8 topik · bab 8, 10, 11 · ms 73–75, 85–87, 124–153)
| # | Topik | Rujukan |
|---|---|---|
| 1 | Nun dan mim bertasydid | Bab 11 · ms 128 |
| 2 | Hukum mim sakinah | Bab 11 · ms 128–135 |
| 3 | Nun sakinah & tanwin: izhar, idgham, iqlab, ikhfa' | Bab 11 · ms 136–151 |
| 4 | Tempoh bacaan ghunnah | Bab 11 · ms 152–153 |
| 5 | Qalqalah | Bab 8 · ms 85–87 |
| 6 | Hukum lam lafaz Jalalah | Bab 8 · ms 74–75 |
| 7 | Hukum huruf alif | Bab 8 · ms 73 |
| 8 | Lam ta'rif (alif lam ma'rifah) | Bab 10 · ms 124–127 |

### B8 — Mad Far'i (7 topik · bab 10, 12 · ms 115–123, 159–179)
| # | Topik | Rujukan |
|---|---|---|
| 1 | Mad badal dan mad 'iwadh | Bab 12 · ms 159–160 |
| 2 | Mad munfasil, muttasil, silah | Bab 12 · ms 161–167 |
| 3 | Mad lazim dan huruf muqotto'ah | Bab 12 · ms 168–171 |
| 4 | Mad 'aridh lissukun dan mad lin | Bab 12 · ms 172–173 |
| 5 | Kesalahan ketika menyebut huruf mad | Bab 12 · ms 174–175 |
| 6 | Kaedah faktor terkuat (lanjutan, dewasa sahaja) — *belum disahkan* | Bab 12 · ms 176–179 |
| 7 | Idgham mutamathilain, mutajanisain, mutaqoribain, mutaba'idain — *belum disahkan* | Bab 10 · ms 115–123 |

### B9 — Sifat & Gharib (12 topik · bab 8, 13, 14, 15 · ms 55–93, 180–195, 210–211) — *semua belum disahkan*
| # | Topik | Rujukan | Nota peta asal |
|---|---|---|---|
| 1 | Hams/jahr, syiddah/rakhawah/bainiyyah | Bab 8 · ms 55–63 | Kedalaman belum putus |
| 2 | Ukuran tempoh huruf bukan vokal dan berbaris | Bab 8 · ms 64–67 | Terlalu teknikal untuk pelajar biasa |
| 3 | Isti'la'/istifal, tafkhim/tarqiq | Bab 8 · ms 68–72 | |
| 4 | Hukum huruf ra' | Bab 8 · ms 76–81 | |
| 5 | Itbaq/infitah | Bab 8 · ms 82–84 | |
| 6 | Sofir | Bab 8 · ms 85–87 | Qalqalah dah di B7 |
| 7 | Lin, inhiraf, takrir, tafassyi, istitholah | Bab 8 · ms 88–91 | Sebut ringkas, atau khas dewasa |
| 8 | Dengung dari segi sifat, pengagihan sifat pada huruf | Bab 8 · ms 91–93 | |
| 9 | Dua huruf sakin bertemu dalam satu atau dua perkataan | Bab 13 · ms 180–185 | Boleh B9 atau dewasa |
| 10 | Bacaan gharib: tashil hamzah, imalah, nabr | Bab 14 · ms 186–191 | |
| 11 | Perkataan khas riwayat Hafs | Bab 14 · ms belum dikenal pasti | |
| 12 | Saktah | Bab 15 · ms 210–211 | |

**Perlu disemak:** B8 #6–#7 dan semua B9 disusun semula dari tab Perbandingan (tab Susunan Topik tak sempat dibaca ketika itu). Jumlah topik sepadan, tetapi urutan dan muka surat perlu disemak dengan tab Susunan Topik sebelum modul dan peperiksaan dibina. Kedalaman sifat huruf B9 (biasa vs dewasa) juga perlu diputuskan.

## 5. Cara kerja
### Peperiksaan
1. Salin `silibus/scripts/jana_b4.py` → `jana_b5.py`, tukar skop dan soalan.
2. Jalankan, kemudian `python3 silibus/scripts/semak_bank.py` untuk semak format bank.
3. Hasil: `silibus/peperiksaan/B5/` (JSON + HTML) + baris untuk tab `B5` dalam Sheet bank soalan + Google Doc dalam folder `Bintang 05`.
4. Fakta tajwid ikut Al-Tajwid Al-Musawwar (rujukan utama) dan makhraj Imam al-Jazari. Ayat Quran mesti tepat dengan surah:ayat. Ejaan nama huruf ikut Iqra' Malaysia (Shod, bukan Sod).
5. Status `Draf` sehingga disemak; tukar ke `Disahkan` selepas semakan.

### Modul Canva
- Halaman baru hanya ditambah di **hujung** design Bintang itu. Jangan ubah halaman sedia ada.
- Ikut gaya design B1 (A4 794×1123, warna `#1e3a2b`, sage `#5f7a63`, emas `#fab61f`, biru `#436c8a`, krim `#f1e6d2`). Spesifikasi penuh ada dalam prompt scheduled task "Modul Bintang Akademi".
- Kemas kini Doc `Log Modul Bintang Akademi` setiap kali bahagian siap.

### Scheduled task (akaun Claude pengasas)
| Task | Masa (MYT) | Nota |
|---|---|---|
| Game Tajwid Harian | 11:43 pagi | Bina 1 game guna "Enjin Game Tajwid", tambah log dalam Doc silibus |
| Modul Bintang Akademi | 4:30 petang | Cadang bahagian modul; auto bina dalam Canva jika tiada balasan sebelum 1:00 pagi |

Mesej task ini pergi kepada pengasas, bukan partner. Putuskan: teruskan, jeda, atau partner set semula dalam akaun sendiri.

## 6. Akses yang partner perlukan
- Folder Drive `03 Kurikulum & Silibus` (akaun akademi)
- Sheet `WRQ - Bank Soalan Peperiksaan` (`12ytnVzOn5dUSExcow7Km23ksAon_3bg9SG-L_KHBliI`)
- Doc `Silibus Bintang & Log Game Tajwid` dan `Log Modul Bintang Akademi`
- Canva: `DAHZKUP_kIs` (Modul B1) dan `DAHYz14s8TQ` (Maskot)
- Repo GitHub `AkademiWeReadQuran/Sistem-Akademi`
- Artifact game (private): pengasas share link yang diperlukan. Senarai dalam [`docs/INVENTORI-BAHAN.md`](../../docs/INVENTORI-BAHAN.md)
