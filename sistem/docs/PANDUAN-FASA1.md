# Panduan Fasa 1: Peti Masuk Admin

Masa: lebih kurang 15 minit. Buka projek Apps Script **WRQ Sistem**.

## Apa yang baharu

- Menu **Peti masuk**: senarai Pendaftaran dan Permohonan guru, dengan penapis ikut status.
- Panel **Perlu tindakan hari ini** di halaman Utama:
  - 🔴 Pendaftaran/permohonan `Baru` yang belum dihubungi lebih 24 jam
  - 🔴 Kelas percubaan atau temu duga yang dijadualkan **hari ini**
  - 🟡 Rekod baru masuk, atau status yang tiada perubahan lebih 3 hari
- Paparan butiran setiap rekod:
  - Maklumat penuh
  - Butang WhatsApp dengan mesej siap ditulis (BM/EN)
  - Tukar status, tarikh janji dan catatan
  - Sejarah semua tindakan
- Status:
  - Pendaftaran: `Baru` → `Dihubungi` → `Percubaan` → `Aktif` / `Tiada respons` / `Tolak`
  - Permohonan guru: `Baru` → `Dihubungi` → `Temu duga` → `Aktif` / `Tiada respons` / `Tolak`
- Sistem **hanya menukar lajur Status** dalam Sheet `WRQ - Pendaftaran Website`. Sejarah dan catatan disimpan dalam tab baharu `Susulan` dalam Sheet induk.

## Langkah 1: Kemas kini fail

Untuk fail sedia ada, klik dalam kod, tekan **Ctrl+A**, **Delete**, kemudian tampal versi terkini dari GitHub.

| Fail | Tindakan |
|---|---|
| `Config` | Ganti semua |
| `Setup` | Ganti semua |
| `Api` | Ganti semua |
| `Peti` | **Baharu**: klik **＋ → Script**, beri nama `Peti`, dan tampal `apps-script/Peti.gs` |
| `Gaya` | Ganti semua |
| `Aplikasi` | Ganti semua |

Fail lain (`Util`, `Data`, `Auth`, `Admin`, `Ujian`, `Index`) **tidak berubah**.

Semak baris kedua `Peti`: `* Peti.gs — Fasa 1: Peti Masuk Admin.` Kemudian tekan **Ctrl+S**.

## Langkah 2: Jalankan `setupSheets`

Pilih **`setupSheets`** dan klik **▶ Run**. Log patut menunjukkan:
- `✅ Tab dicipta: Susulan`
- `✅ Tab dicipta: TemplatMesej`
- `✅ Tetapan ditambah: 2 kunci`
- `✅ Templat WhatsApp ditambah: 16`
- `🎉 setupSheets selesai.`

## Langkah 3: Kemas kini deployment (URL kekal sama)

1. Klik **Deploy**, kemudian **Manage deployments**.
2. Klik ✏️ **Edit**.
3. Pada **Version**, pilih **New version**. Description: `Fasa 1`.
4. Klik **Deploy**.

## Langkah 4: Cuba

1. Buka bookmark portal dan log masuk.
2. **Utama**: panel "Perlu tindakan hari ini" menyenaraikan pendaftaran sebenar.
3. **Peti masuk**: tukar tab Pendaftaran / Permohonan guru dan cuba penapis status.
4. Buka satu rekod:
   - Tekan butang WhatsApp **tanpa menghantar** untuk lihat mesej yang terisi.
   - Kalau Cikgu mahu uji tukar status, buat pada rekod ujian sendiri (contoh: daftar sekali melalui website guna nombor Cikgu).
5. Semak Sheet `WRQ - Pendaftaran Website`: lajur Status rekod itu turut berubah.

## Ubah teks mesej WhatsApp

Buka Sheet `WRQ - Sistem Akademi`, kemudian tab **TemplatMesej**.
- Ubah lajur **Teks** sahaja. Jangan ubah lajur `Kunci` atau `Bahasa`.
- Ruang isian yang boleh digunakan:
  - `{nama}`: nama ibu bapa / pemohon
  - `{admin}`: nama admin yang sedang log masuk
  - `{tarikh}`: tarikh janji kelas percubaan atau temu duga
- Perubahan berkuat kuasa serta-merta, tanpa perlu deploy.

## Ubah had masa "perlu tindakan"

Tab **Tetapan**:
- `JAM_HUBUNGI_BARU` (24): had masa untuk menghubungi rekod `Baru`
- `HARI_TERSANGKUT` (3): bilangan hari sebelum status dianggap tersangkut

## Nota PDPA

- Dalam senarai, nombor telefon dipaparkan bertopeng. Nombor penuh hanya muncul dalam butiran rekod.
- Setiap kali admin membuka butiran rekod, tindakan itu dicatat dalam tab **Log** (`LIHAT_PETI`).
- Rekod berstatus `Tolak` atau `Tiada respons` memaparkan tarikh ia akan dipadam (6 bulan selepas status terakhir berubah). Pemadaman automatik akan dibina dalam Fasa 9.
