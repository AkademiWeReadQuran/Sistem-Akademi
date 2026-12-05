# Panduan Fasa 4: Invois & Bayaran

Masa: lebih kurang 15 minit.

## Apa yang baharu

**Menu Invois**
- Paparan ikut bulan, dengan tiga angka utama: **Dijangka**, **Diterima** dan **Tertunggak**.
- **Invois bulanan** dijana automatik pada **1hb** untuk setiap keluarga Aktif. Admin juga boleh tekan butang **Jana invois**.
  - Pengiraan: `Yuran bulanan − (harga sekelas × sesi cuti) − kredit belum guna`
  - Anak yang diaktifkan selepas 1hb mula dikira pada bulan berikutnya.
  - Nombor invois berjujukan, contohnya `WRQ-2027-04-001`.
- **Butiran invois** mengandungi:
  - Pecahan jumlah
  - Butang WhatsApp yang berubah ikut keadaan invois:
    - Belum lewat: **Hantar invois**
    - Lewat bayar: **Peringatan bayaran**
    - Lewat lebih 14 hari: **Makluman hold kelas**
    - Sudah dibayar: **Bayaran diterima**
  - Butang **Sahkan bayaran** (selepas Cikgu semak akaun bank), dengan ruang rujukan pilihan.
  - Butang **Hold kelas berbaki**, yang hanya boleh ditekan selepas lewat 14 hari dari tarikh akhir (mulai 21hb). Kelas yang di-hold disambung **automatik** bila bayaran disahkan.
  - Butang **Batal invois**, untuk kes silap kira. Kredit yang digunakan dipulangkan, dan invois boleh dijana semula.
  - Butang 🔒 **Muat naik resit**, yang masih dikunci sehingga Portal Ibu Bapa (Fasa 7).

**Halaman Utama → "Perlu tindakan hari ini"**
- Bahagian baharu **Bayaran lewat**:
  - 🟡 Lewat bayar: hantar peringatan.
  - 🔴 Lewat lebih 14 hari: minta hold kelas.

**Butiran keluarga**
- Kad **Invois** menyenaraikan invois keluarga itu.
- Pilihan **Invois permulaan** untuk keluarga yang mula pertengahan bulan. Jumlahnya ialah harga sekelas × kelas berbaki.
- **Yuran khas** untuk keluarga 7 anak ke atas. Medan ini muncul dalam kad Wakil & guru bila ada 7 anak aktif.

## Langkah 1: Kemas kini fail

| Fail | Tindakan |
|---|---|
| `Config` | Ganti semua |
| `Setup` | Ganti semua |
| `Keluarga` | Ganti semua |
| `Jadual` | Ganti semua |
| `Api` | Ganti semua |
| `Invois` | **Baharu**: klik **＋ → Script**, beri nama `Invois`, dan tampal `apps-script/Invois.gs` |
| `Gaya` | Ganti semua |
| `Aplikasi` | Ganti semua |

Fail yang **tidak berubah**: `Util`, `Data`, `Auth`, `Admin`, `Peti`, `Guru`, `Ujian` dan `Index`.

Tekan **Ctrl+S**.

## Langkah 2: Jalankan `setupSheets`

Log patut menunjukkan baris berikut:
- `🔄 Invois: lajur dikemas kini (tab masih kosong)`
- `➕ Keluarga: lajur baharu YuranKhas`
- `➕ Kredit: lajur baharu InvoisID` (kalau tab Kredit sudah ada data ujian)
- `✅ Tetapan ditambah: 4 kunci`
- `✅ Templat WhatsApp ditambah: 8`

## Langkah 3: Isi butiran akaun bank akademi

Buka Sheet `WRQ - Sistem Akademi`, tab **Tetapan**. Isi lajur **Nilai** untuk tiga baris ini:

| Kunci | Contoh |
|---|---|
| `BANK_NAMA` | Maybank |
| `BANK_NO_AKAUN` | nombor akaun akademi |
| `BANK_PEMEGANG` | nama pada akaun (contoh: WEREADQURAN) |

> Lajur ini sudah diformat sebagai teks, jadi digit nombor akaun tidak akan hilang. **Jangan** hantar nombor akaun dalam chat.

## Langkah 4: Pasang semula pencetus (untuk invois 1hb)

Buka fail `Jadual`, pilih **`pasangPencetus`**, kemudian klik **▶ Run**. Log patut menunjukkan dua baris:
- `✅ Pencetus 1: sesi bulan depan ... 25hb`
- `✅ Pencetus 2: invois bulan semasa ... 1hb`

Dalam menu **⏰ Triggers**, sepatutnya ada dua pencetus: `janaSesiAuto` dan `janaInvoisAuto`.

## Langkah 5: Kemas kini deployment

Pilih **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.

## Langkah 6: Cuba

1. Pastikan keluarga ujian ada anak **Aktif** dan **slot mingguan**.
2. Buka **Invois**, kemudian tekan **Jana invois** untuk bulan semasa.
3. Buka invois itu:
   - Semak pecahan jumlah.
   - Tekan butang WhatsApp, kemudian **jangan hantar**. Semak sahaja mesejnya.
4. Tekan **Sahkan bayaran diterima**. Status invois akan bertukar kepada "Dibayar", dan butang WhatsApp bertukar kepada "Bayaran diterima".
5. Cuba **Batal invois** pada invois ujian yang lain, kemudian jana semula.

> Nota: untuk keluarga ujian yang anaknya baru diaktifkan bulan ini, invois bulanan **tidak** dijana. Ini ikut polisi "anak baharu dikira bulan berikutnya". Guna **Invois permulaan** dalam butiran keluarga.

## Ubah teks mesej invois

Mesej invois boleh diubah dalam tab **TemplatMesej** (kunci `invois_hantar`, `invois_peringatan`, `invois_hold` dan `invois_terima`). Ruang isian yang boleh digunakan:

`{nama}` `{admin}` `{bulan}` `{noInvois}` `{butiran}` `{jumlah}` `{tarikhAkhir}` `{bank}`
