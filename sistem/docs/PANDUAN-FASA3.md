# Panduan Fasa 3: Jadual Kelas

Masa: lebih kurang 15 minit.

## Apa yang baharu

**Menu Jadual**
- Paparan semua sesi kelas mengikut bulan, dengan butang ← dan → untuk tukar bulan, serta penapis guru.
- **Cuti akademi**: tambah dan padam cuti (contohnya Aidilfitri dan Aidiladha).
  - Sesi pada tarikh cuti ditanda `Cuti` dan tidak diadakan.
  - Yuran untuk hari cuti akan ditolak dalam Fasa 4.
- **Beban mingguan guru**: jumlah minit seminggu setiap guru, dan tanda "Layak bonus" untuk guru Tetap yang mengajar ≥ 600 minit. Paparan ini untuk admin sahaja.
- Butang **Jana sesi** untuk menjana sesi bulan yang belum dijana.

**Butiran keluarga → kad Jadual**
- **Slot mingguan**: hari, masa dan minit (maksimum 90 minit setiap slot).
  - Sistem menolak slot kalau guru dah ada kelas lain pada masa yang sama.
  - Sistem beri amaran kalau jumlah minit slot tidak sepadan dengan pakej. Contoh: 3 anak sepatutnya 60 minit seminggu.
- **Kelas percubaan**: 30 minit, sekali sahaja untuk setiap anak. Sistem menolak percubaan kedua.
- **Sesi bulan ini dan bulan depan**, dengan butang **Batal** dan **Jadual ganti**.
- **Kredit belum guna**, iaitu kredit yang akan ditolak dalam invois bulan depan (Fasa 4).

**Polisi batal yang dikira automatik** daripada "masa notis diterima":

| Siapa batal | Notis | Keputusan sistem |
|---|---|---|
| Pelajar | ≥ 24 jam | Ikut pilihan: kelas ganti (bulan sama) **atau** kredit bulan depan |
| Pelajar | < 24 jam | Kelas ganti sahaja, tiada kredit |
| Guru | ≥ 1 jam | Kelas ganti wajib |
| Guru | < 1 jam | Kredit, tetapi kredit dibatalkan kalau kelas ganti dibuat dalam bulan yang sama |

- Kelas ganti **mesti dalam bulan yang sama**, dan tidak boleh jatuh pada hari cuti.
- Pelajar yang tidak hadir 15 minit selepas kelas bermula akan direkod oleh guru melalui Portal Guru (Fasa 6), bukan dalam menu ini.

**Lain-lain**
- Rekod guru kini ada medan **Pautan Google Meet** (satu pautan untuk setiap guru).
- Butang **Jadikan Keluarga** kini muncul semasa status pendaftaran **Percubaan** juga, supaya kelas percubaan boleh dijadualkan dalam sistem.

## Langkah 1: Kemas kini fail

| Fail | Tindakan |
|---|---|
| `Config` | Ganti semua |
| `Data` | Ganti semua |
| `Keluarga` | Ganti semua |
| `Guru` | Ganti semua |
| `Api` | Ganti semua |
| `Jadual` | **Baharu**: klik **＋ → Script**, beri nama `Jadual`, dan tampal `apps-script/Jadual.gs` |
| `Gaya` | Ganti semua |
| `Aplikasi` | Ganti semua |

Fail yang **tidak berubah**: `Util`, `Auth`, `Admin`, `Peti`, `Setup`, `Ujian` dan `Index`.

Tekan **Ctrl+S**.

## Langkah 2: Jalankan `setupSheets`

Log patut menunjukkan baris berikut:
- `🔄 Slot: lajur dikemas kini (tab masih kosong)`
- `🔄 SesiKelas: lajur dikemas kini (tab masih kosong)`
- `🔄 CutiAkademi: lajur dikemas kini (tab masih kosong)`
- `➕ Guru: lajur baharu PautanMeet` (kalau tab Guru dah ada data ujian)
- `✅ Tetapan ditambah: 1 kunci`

## Langkah 3: Pasang jana automatik 25hb (sekali sahaja)

1. Buka fail `Jadual`.
2. Pilih fungsi **`pasangPencetus`**, kemudian klik **▶ Run**.
3. Google akan minta kebenaran baharu ("manage triggers"). Klik **Review permissions** → pilih akaun → **Advanced** → **Go to WRQ Sistem** → **Allow**.
4. Log patut menunjukkan: `✅ Pencetus dipasang: sesi bulan depan dijana automatik setiap 25hb...`

Untuk semak: buka menu kiri **⏰ Triggers**. Satu pencetus `janaSesiAuto` (Month timer) sepatutnya kelihatan.

## Langkah 4: Kemas kini deployment

Pilih **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.

## Langkah 5: Cuba (guna keluarga ujian)

1. **Guru**: buka guru ujian, isi **Pautan Google Meet**, kemudian klik Simpan.
2. **Keluarga**: buka keluarga ujian. Pastikan guru dah ditetapkan.
3. Dalam kad **Jadual**:
   1. Tambah slot, contohnya Isnin 3:00 petang, 30 minit. Sesi bulan ini dijana serta-merta.
   2. Klik **Jadual percubaan** untuk seorang anak.
   3. Klik **Batal** pada satu sesi. Pilih "Pelajar", kemudian cuba dua masa notis: satu lebih 24 jam dan satu kurang 24 jam sebelum kelas. Perhatikan keputusan sistem.
   4. Klik **Jadual ganti** pada sesi yang dibatalkan.
4. **Jadual**: tukar ke bulan depan dan tekan **Jana sesi**.
5. Cuba tambah cuti akademi pada tarikh sesi. Sesi itu akan bertukar kepada `Cuti`.

Selepas ujian, padam data ujian terus dalam Sheet (tab Slot, SesiKelas, Kredit, CutiAkademi), atau biarkan sahaja sehingga sebelum launch.

## Nota

- **Tukar waktu kelas keluarga:** klik **Tamatkan** pada slot lama, kemudian tambah slot baharu. Sesi akan datang daripada slot lama dipadam secara automatik. Sesi yang sudah dibatalkan atau sudah berlalu disimpan sebagai rekod.
- **Tukar guru keluarga:** pilih guru baharu dalam kad Wakil & guru. Slot dan sesi akan datang dipindah kepada guru baharu, dengan syarat guru baharu tiada kelas bertindih.
- **Keluarga yang berhenti** tidak akan dijana sesi baharu.
- Untuk 7 anak ke atas (lebih 90 minit), tambah 2–3 slot berasingan.
