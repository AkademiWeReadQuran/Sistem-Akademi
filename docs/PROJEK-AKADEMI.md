# Projek Akademi WeReadQuran — Fail Induk & Handover

Dikemas kini: **11/12/2026**. Fail ini ialah titik mula untuk sesiapa yang sambung kerja akademi (pengasas atau partner).
Ia menghimpunkan status dari repo GitHub ini, sesi Claude Code, artifact Claude, scheduled task Claude dan Canva.

> Baca dalam turutan ini: fail ini → [`KEPUTUSAN-EKOSISTEM.md`](KEPUTUSAN-EKOSISTEM.md) (semua keputusan polisi) → [`INVENTORI-BAHAN.md`](INVENTORI-BAHAN.md) (pautan semua bahan).

---

## 1. Ringkasan 1 minit

- **Apa:** kelas Quran/tajwid 1-on-1 melalui Google Meet, kanak-kanak 5–18 tahun dan dewasa, BM dan English. Silibus **10 Bintang**.
- **Pemilik:** WeReadQuran (SSM 202603220273 / 003881130-D). WhatsApp akademi 011-5422 4184.
- **Sasaran launch:** **April 2027** (selepas Aidilfitri 1448H, dijangka 9–10/03/2027).
- **Yuran:** ikut keluarga, BM RM70–210, EN RM90–270 sebulan (1–6 anak). Butiran penuh dalam `KEPUTUSAN-EKOSISTEM.md`.
- **Elaun guru:** 70% yuran keluarga, dikira per kelas.
- **Tiga subprojek dalam repo ini:** `web/` (website), `sistem/` (Admin/Guru/Ibu bapa, Google Apps Script), `silibus/` (silibus, modul, peperiksaan).

## 2. Status semasa ikut subprojek

### 2.1 Website (`web/`)
| Perkara | Status |
|---|---|
| Website statik BM/EN (jana `python3 web/build.py`) | ✅ Siap, live di https://akademiwereadquran.github.io/Sistem-Akademi/ (masih `noindex`) |
| Deploy automatik | ✅ Setiap push ke `main` yang ubah `web/` (`.github/workflows/pages.yml`) |
| Borang pendaftaran + permohonan guru → Sheet `WRQ - Pendaftaran Website` | ✅ Siap (`web/apps-script/Code.gs`) |
| Butang "Log Masuk" ke portal sistem | 🟡 Label masih **"Log Masuk Guru"**. Tukar `CONFIG["portal_ibubapa"] = True` dalam `web/src/content.py` **selepas** Fasa 7 diuji |
| Domain sebenar | ❌ Belum beli. `base_url` masih `akademiwereadquran.pages.dev` |
| Pratonton WhatsApp (og:image) | ❌ Ditangguh sampai domain sebenar disambung |
| Seksyen "Kenali Kami" | ❌ Selepas guru direkrut |
| Pindah ke Cloudflare Pages | ❌ Rancangan: bila sistem dah stabil |

### 2.2 Sistem Akademi (`sistem/`)
Satu web app Apps Script untuk Admin, Guru dan Ibu bapa. Pelan penuh: [`sistem/docs/PELAN-SISTEM.md`](../sistem/docs/PELAN-SISTEM.md).

| Fasa | Skop | Kod | Dipasang di akaun Google akademi? |
|---|---|---|---|
| 0 | Backend, login telefon + kata laluan | ✅ | ✅ (portal_url wujud) |
| 1 | Peti masuk pendaftaran & permohonan guru | ✅ 20/11 | ✅ andaian |
| 2 | Keluarga, Pelajar, Guru | ✅ | ✅ andaian |
| 3 | Jadual, slot, sesi auto 25hb | ✅ | ✅ andaian |
| 4 | Invois auto 1hb, sahkan bayaran, WhatsApp | ✅ 22/11 | ✅ andaian |
| 5–6 | Elaun guru, Portal Guru, skrin peperiksaan naik Bintang | ✅ 23–24/11 | ✅ andaian |
| **7** | **Portal Ibu Bapa + muat naik resit** | ✅ 05/12 (25 ujian pelayan lulus) | ❌ **BELUM** — lihat Tertangguh #1 |

"Andaian" = kod ada panduan pasang tetapi saya tak dapat sahkan dari sini (Sheet sistem dalam akaun Google akademi, bukan akaun yang disambung ke Claude). Pengasas perlu sahkan.

### 2.3 Silibus, Modul & Peperiksaan (`silibus/`)
Handover partner: [`silibus/docs/HANDOVER-SILIBUS.md`](../silibus/docs/HANDOVER-SILIBUS.md). Sejarah: [`silibus/docs/STATUS-SILIBUS-MODUL.md`](../silibus/docs/STATUS-SILIBUS-MODUL.md).

| Bintang | Topik | Modul Canva | Game harian | Peperiksaan (3 set × 20 soalan) |
|---|---|---|---|---|
| B1 | Huruf & makhraj | 🟡 Design `DAHZKUP_kIs`, 73 halaman: #01–#08 siap (#08 Kenal Kerongkong dibina auto), #09–#13 belum, 2 placeholder gambar 3D (hlm 59, 67) | ✅ #01–#10 | ✅ Draf A/B/C |
| B2 | Huruf berbaris, tanwin, sukun | ❌ | ✅ #01–#10 | ✅ Draf A/B/C (disahkan 23/11) |
| B3 | Berbaris + mad | ❌ | ✅ #01–#10 | ✅ Draf A/B/C |
| B4 | Satu perkataan | ❌ | 🟡 #01–#06 (game harian sedang berjalan) | ✅ Draf A/B/C |
| B5–B10 | 2–3 perkataan → graduasi | ❌ | ❌ | ❌ |

- Bank soalan: Sheet `WRQ - Bank Soalan Peperiksaan` (akaun akademi) + salinan JSON dalam `silibus/peperiksaan/B1..B4/` (61 baris setiap Bintang).
- Skop baki peperiksaan: **B5–B10 = 6 × 3 set × 20 soalan = 360 soalan** sebelum launch.
- Draf Adab membaca Quran (B6): `silibus/docs/DRAF-ADAB-MEMBACA-QURAN-B6.md` — menunggu semakan.

### 2.4 Operasi & jenama (di luar repo)
| Perkara | Status |
|---|---|
| Nama, logo, warna jenama (`#1D3725`, `#2E6045`, `#B7904B`, `#617661`) | ✅ |
| SSM | ✅ (nombor dalam website) |
| Domain, akaun bank bisnes, emel rasmi / Google Workspace | ❌ belum direkod siap |
| Guru awal | Pengasas + isteri (sehingga 10 pelajar); 2 kawan backup bila > 10 |
| SOP penuh (Pendaftaran, Pembayaran, Guru, Rekod, Penilaian) | ❌ Belum ditulis. Polisi sudah ada dalam `KEPUTUSAN-EKOSISTEM.md` |
| Template mesej WhatsApp | 🟡 Sebahagian dalam tab `TemplatMesej` sistem |
| Waitlist kelas percubaan (Form + poster + mesej) | 🟡 Bahan dibuat Okt 2026, status sebaran belum direkod |
| Media sosial (IG/TikTok) | ❌ |

## 3. Kerja tertangguh (ikut keutamaan)

| # | Kerja | Siapa | Langkah seterusnya |
|---|---|---|---|
| 1 | **Pasang Fasa 7 (Portal Ibu Bapa)** | Pengasas | Ikut [`sistem/docs/PANDUAN-FASA7.md`](../sistem/docs/PANDUAN-FASA7.md): ganti 7 fail Apps Script, tambah `PortalIbuBapa`, jalankan `setupSheets` (benarkan Drive), deploy versi baharu, uji sebagai ibu bapa (BM + EN) dan admin |
| 2 | Buka label "Log Masuk" di website | Claude / partner | Selepas #1 lulus: `web/src/content.py` → `"portal_ibubapa": True`, push ke `main` |
| 3 | Peperiksaan B5–B10 (3 set setiap satu) | Claude draf, pengasas semak | Ikut corak `silibus/scripts/jana_b4.py`. Perlu keputusan dulu: fathah berdiri, kasrah berdiri, dhommah terbalik diajar di Bintang mana |
| 4 | Semak draf peperiksaan B1–B4 dan tukar Status → `Disahkan` | Pengasas | Selepas launch hanya soalan Disahkan dipakai |
| 5 | Modul Canva B1: semak #08 (hlm 66–72, dibina auto), isi gambar 3D hlm 59 & 67, siapkan #09–#13 | Partner silibus | Buka design `DAHZKUP_kIs` |
| 6 | Modul Canva B2–B6 (kanak-kanak) | Scheduled task + pengasas approve | Bergantung pada scheduled task "Modul Bintang Akademi" |
| 7 | Uji sistem penuh dengan data palsu + seorang guru | Pengasas + partner | Uji aliran: pendaftaran → percubaan → keluarga aktif → jadual → invois → rekod kelas → elaun → peperiksaan |
| 8 | Beli domain, sambung ke website, semak og:image | Pengasas | Kemudian `sudah_launch = True` pada hari launch |
| 9 | SOP penuh + taklimat guru backup | Claude draf, pengasas semak | Sumber: `KEPUTUSAN-EKOSISTEM.md` |
| 10 | Soft launch 3–5 pelajar dari waitlist | Pengasas | Selepas #1, #7. Tarikh asal 20/12/2026 dalam peta minda dah tak selari dengan launch April 2027 — tetapkan semula |
| 11 | Akaun bank bisnes, emel rasmi | Pengasas | Perlu sebelum invois sebenar |
| 12 | Media sosial + hebahan launch | Bersama | Mula 2–3 bulan sebelum April 2027 |

## 4. Keputusan yang masih menunggu
1. Fathah berdiri, kasrah berdiri, dhommah terbalik: diajar di Bintang mana? (menghalang peperiksaan B5+)
2. Draf Adab membaca Quran B6 — lulus atau ubah?
3. Tempoh notis refund (peta minda status `need`). Nota: `KEPUTUSAN-EKOSISTEM.md` kini dah ada polisi batal 24 jam / 1 jam guru, jadi item ini mungkin dah selesai — sahkan dan tutup.
4. Tarikh soft launch baharu (selaras dengan launch April 2027).
5. Bila nak hidupkan semula scheduled task "Idea Harian Akademi" dan "Semak Peta Akademi" (kedua-duanya dimatikan).

## 5. Automasi Claude yang sedang berjalan (scheduled tasks)
| Nama | Jadual (MYT) | Status | Apa ia buat |
|---|---|---|---|
| **Game Tajwid Harian** | 11:43 pagi setiap hari | ✅ Aktif | Bina 1 game tajwid guna "Enjin Game Tajwid", publish artifact, tambah baris log dalam Doc `Silibus Bintang & Log Game Tajwid`. Kini di B4 #06 |
| **Modul Bintang Akademi** | 4:30 petang setiap hari | ✅ Aktif | Cadang bahagian modul seterusnya, tunggu approve; kalau tiada balasan sebelum 1:00 pagi, bina terus dalam Canva (auto-proceed) |
| Semak Peta Akademi | 8:43 pagi | ⏸ Dimatikan 10/11 | Laporan perubahan dalam peta minda |
| Idea Harian Akademi | 6:42 pagi | ⏸ Dimatikan 27/10 | 3 idea penambahbaikan sehari |
| Dashboard Admin/Guru/Pelajar | 5:00 petang | ⏸ Dimatikan 27/10 | Brainstorm dashboard (digantikan oleh `sistem/`) |

Scheduled task ini terikat pada akaun Claude pengasas. Partner **tidak** nampak atau terima mesejnya kecuali guna akaun yang sama.

## 6. Sejarah ringkas (supaya faham kenapa ada bahan lama)
- **Okt 2026:** prototaip website & "Dashboard Admin Fasa 1" dibina di claude.ai (artifact). Peta minda tugasan dibuat 01/11.
- **Awal Nov 2026:** kerja dipindah ke Claude Code. 4 repo dibuat: `wereadquran-web`, `wereadquran-sistem`, `wereadquran-silibus`, `skills-claude`. Tiga sesi Claude Code bertag `ekosistem-akademi-wrq`.
- **19–24/11/2026:** keputusan polisi dimuktamadkan (`KEPUTUSAN-EKOSISTEM.md`); Sistem Fasa 1–6 dibina; peperiksaan B1–B4 didraf.
- **05/12/2026:** 4 repo digabung ke repo ini (`AkademiWeReadQuran/Sistem-Akademi`), website pindah ke GitHub Pages, Fasa 7 dibina.
- **11/12/2026:** fail induk ini disediakan.

**Bahan lama yang sudah tidak terpakai** (jangan sambung kerja di situ):
- Artifact "Admin WeReadQuran Fasa 1", "Projek #1 : Dashboard Guru Muda", "WeReadQuran Website", sheet dashboard lama (ID `10JDN67a…`) → diganti `sistem/` dan `web/`.
- Peta Minda WeReadQuran: banyak tarikh dan andaian lama (launch Jan 2027, 5 set peperiksaan, promo). Guna sebagai rujukan sejarah sahaja; `KEPUTUSAN-EKOSISTEM.md` menang bila bercanggah.
- Design Canva `DAHYbcdzj-0` (BINTANG 1 lama), `DAHZKZhfcZM`, siri "AKADEMI WEREAD : TAHAP 1–7" (sistem Tahap lama).

## 7. Panduan handover untuk partner

### Akses yang partner perlukan
| Akses | Untuk apa | Siapa beri |
|---|---|---|
| GitHub repo `AkademiWeReadQuran/Sistem-Akademi` (collaborator) | Kod, dokumen, website | Pengasas: Settings → Collaborators |
| Akaun Google akademi (atau editor pada Sheet `WRQ - Sistem Akademi`, `WRQ - Pendaftaran Website`, `WRQ - Bank Soalan Peperiksaan`, projek Apps Script `WRQ Sistem`, folder Drive `03 Kurikulum & Silibus`) | Pasang kod sistem, urus data | Pengasas |
| Canva (team atau share design `DAHZKUP_kIs`, `DAHYz14s8TQ` maskot) | Modul | Pengasas |
| Akaun Admin dalam portal sistem | Guna sistem sebagai admin kedua | Sistem dah sokong tambah admin |
| Artifact Claude (game, kit ikon, enjin) | Semua artifact kini **private** kepada akaun pengasas | Pengasas perlu share link satu-satu dari claude.ai jika partner perlu |

**PDPA:** jangan kongsi folder `WRQ - Resit Bayaran (PERIBADI)`; partner guna akaun Admin dalam portal untuk lihat resit. Jangan "Publish to web" mana-mana Sheet.

### Cara sambung kerja dengan Claude Code
1. Buka repo ini dalam Claude Code (desktop atau claude.ai/code).
2. Mulakan dengan: *"Baca docs/PROJEK-AKADEMI.md dan sambung tugasan #N."*
3. Kerja kod → commit di branch, push, Pages deploy automatik dari `main`.
4. Kod Apps Script **tak** deploy sendiri: selepas ubah fail dalam `sistem/apps-script/`, salin ke editor Apps Script dan deploy versi baharu (ikut corak panduan Fasa).
5. Bila keputusan polisi berubah: kemas kini `KEPUTUSAN-EKOSISTEM.md` dahulu, kemudian kod.

### Pembahagian kerja dicadangkan
- **Pengasas:** keputusan polisi, semakan fakta tajwid/soalan, approve modul, urusan bank/SSM/domain.
- **Partner:** ujian sistem end-to-end, operasi harian (peti masuk, jadual, invois) selepas launch, SOP, media sosial.
- **Claude:** kod, draf soalan, draf SOP/mesej, game & modul (melalui scheduled task).

## 8. Had semakan fail ini
- **Chat claude.ai** (bukan Claude Code) tak boleh dibaca dari sesi ini. Ringkasan di sini datang dari dokumen repo, sesi Claude Code, artifact dan scheduled task. Kalau ada keputusan penting hanya dalam chat biasa atau Project "AKADEMI WEREADQURAN" di claude.ai, salin ke `KEPUTUSAN-EKOSISTEM.md`.
- **Google Drive** yang disambung ke Claude ialah akaun peribadi, bukan akaun akademi, jadi Sheet `WRQ - …` dan Doc log tak dapat disemak terus.
- Sesi Claude Code lama "Ekosistem Akademi WRQ · 1/2/3" tidak lagi tersenarai (mungkin diarkib). Kandungannya sudah dalam repo ini.
