# Panduan Fasa 2: Keluarga, Pelajar & Guru

Masa: lebih kurang 15 minit. Selesaikan Fasa 1 dahulu.

## Apa yang baharu

- Dalam **Peti masuk**, rekod berstatus `Aktif` kini ada butang **Jadikan Keluarga** (untuk pendaftaran) atau **Jadikan Guru** (untuk permohonan guru).
  - Borangnya terisi sendiri daripada pendaftaran.
  - Satu rekod tidak boleh ditukar dua kali.
- Menu **Keluarga**:
  - Senarai dengan carian dan penapis status.
  - Butiran setiap keluarga: wakil, guru, anak-anak, **yuran bulanan automatik**, dan akaun portal.
- Menu **Guru**:
  - Senarai guru.
  - Butiran guru: maklumat bank, keluarga yang diajar, dan akaun portal.
- Butiran anak:
  - **Nama penuh** ditulis HURUF BESAR secara automatik.
  - **Tahun lahir** sahaja.
  - **Jantina** diteka automatik daripada BIN/BINTI.
  - **Tahap semasa**.
  - **Bintang** ditetapkan selepas kelas percubaan.
- Status keluarga dikira **automatik** daripada status anak-anak:
  - Ada anak Aktif → keluarga **Aktif**.
  - Ada anak Percubaan → keluarga **Percubaan**.
  - Semua anak Berhenti → keluarga **Berhenti**.
- Yuran:
  - Dikira daripada bilangan anak **Aktif** dan bahasa kelas (Campur dikira kadar EN).
  - Untuk 7 anak ke atas, sistem papar "Hubungi admin".
- Guru baharu direkod sebagai **Sambilan**. Cikgu boleh tukar kepada **Tetap** dalam butiran guru.
- Butang **Cipta akaun portal** ada untuk keluarga dan guru. Ia tidak wajib digunakan sekarang, kerana Portal Guru dan Portal Ibu Bapa masih dibina.

## Langkah 1: Kemas kini fail

| Fail | Tindakan |
|---|---|
| `Config` | Ganti semua |
| `Setup` | Ganti semua |
| `Api` | Ganti semua |
| `Admin` | Ganti semua |
| `Peti` | Ganti semua |
| `Keluarga` | **Baharu**: klik **＋ → Script**, beri nama `Keluarga`, dan tampal `apps-script/Keluarga.gs` |
| `Guru` | **Baharu**: klik **＋ → Script**, beri nama `Guru`, dan tampal `apps-script/Guru.gs` |
| `Gaya` | Ganti semua |
| `Aplikasi` | Ganti semua |

Fail yang **tidak berubah**: `Util`, `Data`, `Auth`, `Ujian` dan `Index`.

Tekan **Ctrl+S**.

## Langkah 2: Jalankan `setupSheets`

Log patut menunjukkan baris berikut:
- `🔄 Keluarga: lajur dikemas kini (tab masih kosong)`
- `🔄 Pelajar: lajur dikemas kini (tab masih kosong)`
- `🔄 Guru: lajur dikemas kini (tab masih kosong)`
- `🎉 setupSheets selesai.`

> Tiga tab ini masih kosong, jadi baris tajuknya ditulis semula ikut susunan lajur baharu. Tab yang sudah ada data **tidak** akan ditulis semula.

## Langkah 3: Kemas kini deployment

Pilih **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.

## Langkah 4: Cuba

1. Dalam **Peti masuk**, buka satu pendaftaran ujian dan tukar status kepada `Aktif`. Butang **Jadikan Keluarga** akan muncul.
2. Lengkapkan butiran anak, kemudian klik **Simpan keluarga**.
3. Dalam butiran keluarga:
   - Klik **Ubah** pada seorang anak.
   - Tetapkan Bintang dan tukar status kepada **Aktif**.
   - Kad **Yuran bulanan** sepatutnya memaparkan RM70 (BM) atau RM90 (EN).
4. Buat perkara yang sama untuk permohonan guru menggunakan **Jadikan Guru**. Isi maklumat bank.
5. Kembali ke halaman keluarga dan pilih guru tersebut dalam ruangan **Guru**.

## Nota

- **Keluarga tanpa pendaftaran website**, contohnya yang daftar melalui WhatsApp: guna **Keluarga → + Tambah keluarga**. Rekod persetujuan PDPA akan tertulis "tiada rekod". Pastikan persetujuan diperoleh secara bertulis, contohnya melalui WhatsApp.
- **Pelajar dewasa**: cipta 1 keluarga dengan seorang pelajar sahaja, iaitu dirinya sendiri sebagai wakil dan pelajar.
- **PDPA**:
  - Setiap kali butiran keluarga atau guru dibuka, ia dicatat dalam Log.
  - Keluarga atau guru yang berhenti memaparkan tarikh data akan dipadam.
  - Nombor akaun bank tidak dipaparkan dalam senarai guru.
