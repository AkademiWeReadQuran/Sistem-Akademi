# Panduan gabungan: Fasa 5 + 6A + 6B (Elaun guru, Portal Guru, Peperiksaan)

Panduan ini menggantikan `PANDUAN-FASA5-6A.md`. Semua langkah dibuat **sekali** sahaja.
Masa: lebih kurang 30 minit.

> Prasyarat: Fasa 0 hingga 4 sudah dipasang, termasuk pembaikan invois 23/11.
> Kalau Cikgu tak pasti fail mana yang dah dikemas kini, ikut Langkah 1. Langkah itu menggantikan semua fail sekaligus.

## Langkah 1: Ganti semua fail kod

Untuk setiap fail dalam senarai di bawah: buka fail dalam editor Apps Script, tekan **Ctrl+A** dan **Delete**, kemudian tampal versi terkini dari GitHub (folder `apps-script/`).

**Fail sedia ada (ganti semua isinya):**
`Config` · `Util` · `Data` · `Auth` · `Admin` · `Api` · `Setup` · `Peti` · `Keluarga` · `Guru` · `Jadual` · `Invois` · `Ujian` · `Index` · `Gaya` · `Aplikasi`

**Fail baharu (klik ＋ → Script):**

| Nama | Fail GitHub |
|---|---|
| `Tuntutan` | `apps-script/Tuntutan.gs` |
| `PortalGuru` | `apps-script/PortalGuru.gs` |
| `Peperiksaan` | `apps-script/Peperiksaan.gs` |

Semak baris kedua setiap fail. Ia mesti menyebut nama fail itu sendiri, contohnya `* Peperiksaan.gs — Fasa 6B…`.

Kemudian tekan **Ctrl+S**.

## Langkah 2: Jalankan `setupSheets`

Log patut menunjukkan antara lain:
- `🔄 Tuntutan: lajur dikemas kini (tab masih kosong)`
- `➕ SesiKelas: lajur baharu CatatanGuru, DirekodPada, DirekodOleh`
- `✅ Tetapan ditambah: …`. Ini termasuk `HAD_BATAL_GURU` dan `PEPERIKSAAN_GUNA_DRAF`.
- `✅ Bank soalan boleh dibaca: WRQ - Bank Soalan Peperiksaan (10 tab Bintang)`

> Kalau keluar amaran **"Bank soalan tidak dapat dibuka"**, pastikan Sheet `WRQ - Bank Soalan Peperiksaan` berada dalam **akaun Google akademi** (akaun yang sama dengan projek WRQ Sistem).

## Langkah 3: Pasang semula pencetus

Buka fail `Jadual`, pilih **`pasangPencetus`**, kemudian klik **▶ Run**. Log patut menunjukkan **3 pencetus**:
1. Sesi bulan depan dijana setiap **25hb**.
2. Invois dijana setiap **1hb**.
3. Tuntutan elaun guru (bulan lepas) dijana setiap **1hb**.

## Langkah 4: Kemas kini deployment

Pilih **Deploy → Manage deployments → ✏️ → New version → Deploy**.

---

## Langkah 5: Cuba Portal Guru

1. Pergi ke **Guru**, buka guru ujian.
   - Isi **Pautan Google Meet**.
   - Klik **Cipta akaun portal** (atau **Reset kata laluan**).
2. Buka URL portal dalam tetingkap **Incognito**, log masuk sebagai guru, kemudian tukar kata laluan.
3. Halaman **Hari ini**:
   - **Rekod kelas → ✅ Selesai** pada kelas yang dah lepas.
   - **Batal kelas**, kemudian **Jadual kelas ganti**, pada kelas akan datang.
4. Halaman **Pelajar**: tetapkan **Bintang awal** untuk seorang anak.
5. Halaman **Elaun**: semak anggaran elaun.

## Langkah 6: Cuba Peperiksaan naik Bintang

Cara terbaik ialah menguji dengan **dua tab**, atau dalam panggilan Google Meet ujian dengan diri sendiri.

1. Sebagai guru, pergi ke **Pelajar**. Pada anak yang dah ada Bintang 1, klik **★ Peperiksaan Bintang 1 (Set A)**.
2. Klik **1. Buka skrin pelajar**. Satu tab baharu "Skrin Pelajar · WeReadQuran" akan dibuka. Kalau pelayar menyekat pop-up, klik **Benarkan pop-up** dan cuba lagi.
3. Dalam Google Meet, pilih **Present → A tab**, kemudian pilih tab skrin pelajar.
   - ⚠️ **Jangan** kongsi tab portal guru, kerana tab itu memaparkan jawapan.
4. Klik **3. Mula peperiksaan**:
   - **Kuiz objektif**: tekan pilihan yang pelajar sebut. Susunan pilihan diacak dan sama di kedua-dua skrin.
   - **Padanan**: untuk setiap huruf, tekan tempat yang pelajar sebut, kemudian tekan **Seterusnya**.
   - **Lisan**: tekan **✅ Betul** atau **❌ Salah** ikut syarat markah. Syarat itu hanya dipaparkan di panel guru.
   - Tersalah tekan? Guna **← Undur**.
5. Selepas soalan ke-20, tekan **Hantar & papar keputusan**:
   - **≥ 16**: skrin pelajar memaparkan animasi **"Naik Bintang X!"**, dan Bintang dinaikkan secara automatik.
   - **< 16**: skrin pelajar memaparkan mesej galakan dan set seterusnya (A → B → C → A).
6. Sebagai admin, buka butiran keluarga itu. Kad **Peperiksaan Bintang** memaparkan sejarah peperiksaan.

> **Had seminggu sekali:** selepas ujian, pelajar yang sama tidak boleh mengambil peperiksaan lagi selama 7 hari. Untuk menguji berulang kali, padam baris ujian dalam tab **KeputusanPeperiksaan** dan tetapkan semula Bintang dalam butiran keluarga.

## Langkah 7: Cuba Elaun guru (admin)

1. Pergi ke **Elaun guru**, pilih bulan, kemudian tekan **Jana / kira semula**.
2. Buka guru tersebut, tekan **Luluskan elaun**, kemudian **Tanda sudah dibayar**.
3. Halaman **Utama**: semak bahagian "Kelas & elaun".

---

## Selepas launch (April 2027)

Dalam tab **Tetapan**, tukar `PEPERIKSAAN_GUNA_DRAF` daripada `YA` kepada **`TIDAK`**. Selepas itu, hanya soalan berstatus **Disahkan** dalam bank soalan yang akan digunakan.

## Ringkasan peraturan yang dikuat kuasa sistem

| Perkara | Peraturan |
|---|---|
| Elaun kelas | 70% × harga sekelas (Selesai atau Tidak hadir 15 minit) |
| Elaun percubaan | RM10 BM / RM15 EN, hanya jika selesai |
| Bonus | RM20 untuk guru Tetap ≥ 600 minit seminggu, admin sahaja |
| Bayaran elaun | Dijana dan dibayar pada 1hb; rekod dikunci selepas diluluskan |
| Guru batal | Polisi 1 jam; admin diberi amaran jika guru batal > 3 kali sebulan |
| Peperiksaan | 20 soalan, lulus 16, auto naik Bintang, set A→B→C, had 7 hari, markah dikira di pelayan |
| PDPA | Guru hanya nampak pelajar sendiri (disemak di pelayan); skrin pelajar tidak menerima jawapan |
