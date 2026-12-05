# Panduan Fasa 7: Portal Ibu Bapa + muat naik resit

Semua langkah dibuat **sekali** sahaja. Masa: lebih kurang 20 minit.

> Prasyarat: Fasa 0 hingga 6 sudah dipasang dan berjalan.

## Apa yang baharu

**Ibu bapa (log masuk dengan nombor telefon keluarga):**
- **Utama**: invois belum bayar, kelas seterusnya + butang Google Meet, kredit, anak dengan Bintang dan lencana.
- **Jadual**: kelas akan datang dan 30 hari lepas. Butang **Batal kelas** dengan polisi 24 jam dikira automatik:
  - ≥ 24 jam: pilih kelas ganti atau kredit.
  - < 24 jam: tiada kredit, guru atur kelas ganti dalam bulan yang sama.
  - Selepas batal, butang **WhatsApp guru** dengan mesej siap ditulis (BM/EN).
- **Kad laporan** (ikut bulan): hadir, tidak hadir, dibatalkan, lencana Bintang, keputusan peperiksaan, catatan guru.
- **Invois**: butiran bank, kredit, senarai invois, **muat naik resit** (gambar atau PDF, maks 5MB). Tiada nombor rujukan perlu diisi.
- Paparan dalam **English** untuk keluarga yang bahasa kelasnya EN.

**Admin:**
- Halaman Utama: senarai **Resit menunggu pengesahan**.
- Butiran invois: butang **Lihat resit** (gambar dipaparkan terus; PDF boleh dimuat turun).

**Keselamatan:** ibu bapa hanya nampak keluarga sendiri (disemak di pelayan). Resit disimpan dalam folder Drive peribadi akademi, tidak dikongsi. Jenis fail disemak ikut kandungan, bukan nama fail. Had 10 muat naik sejam setiap akaun.

## Langkah 1: Ganti fail kod

Untuk setiap fail di bawah: buka dalam editor Apps Script, **Ctrl+A**, **Delete**, tampal versi terkini dari GitHub (`sistem/apps-script/`).

**Fail sedia ada (ganti semua isinya):**
`Config` · `Auth` · `Api` · `Setup` · `Invois` · `Gaya` · `Aplikasi`

**Fail baharu (klik ＋ → Script):**

| Nama | Fail GitHub |
|---|---|
| `PortalIbuBapa` | `sistem/apps-script/PortalIbuBapa.gs` |

Tekan **Ctrl+S**.

## Langkah 2: Jalankan `setupSheets`

Google akan minta **kebenaran baharu untuk Google Drive** (untuk simpan resit). Klik **Review permissions → pilih akaun akademi → Allow**.

Log patut menunjukkan:
- `➕ Invois: lajur baharu ResitDimuatNaik`
- `✅ Templat WhatsApp ditambah: 2` (templat `ibubapa_batal` BM/EN)
- `✅ Folder resit dicipta: https://drive.google.com/...`

> Jangan kongsi folder **WRQ - Resit Bayaran (PERIBADI)** dengan sesiapa (PDPA).

## Langkah 3: Kemas kini deployment

**Deploy → Manage deployments → ✏️ → New version → Deploy**. URL portal kekal sama.

## Langkah 4: Cuba sebagai ibu bapa

1. Admin: **Keluarga** → buka keluarga ujian → **Cipta akaun portal** (atau **Reset kata laluan**).
2. Buka URL portal dalam tetingkap **Incognito**, log masuk dengan telefon keluarga, tukar kata laluan.
3. **Jadual** → **Batal kelas** pada kelas > 24 jam lagi → pilih **Kredit** → **Sahkan batal** (tekan dua kali). Semak butang **WhatsApp guru** membuka mesej yang betul.
4. **Invois** → pilih gambar resit → **Hantar resit**.
5. Kembali sebagai admin: Utama patut menunjukkan **Resit menunggu pengesahan** → buka → **Lihat resit** → **Sahkan bayaran diterima**.
6. Ulang langkah 2 dengan keluarga yang bahasa kelasnya **EN** untuk semak paparan English.

## Langkah 5: Selepas diuji, buka di website

Dalam `web/src/content.py`, tukar `"portal_ibubapa": False` kepada `True` dan push ke `main`. Label butang website bertukar daripada **Log Masuk Guru** kepada **Log Masuk**.

## Templat yang boleh diubah

Tab **TemplatMesej**, kunci `ibubapa_batal`. Ruang isian: `{guru} {nama} {anak} {tarikh} {masa} {sebab} {pilihan}`.
