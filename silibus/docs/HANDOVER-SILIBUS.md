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
