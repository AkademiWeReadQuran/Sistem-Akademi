# Spesifikasi Skrin Peperiksaan Naik Bintang (untuk subprojek 2 · Sistem Akademi)

Disediakan oleh subprojek 3 (Silibus & Modul), 20/11/2026 (dikemas kini: kuiz auto-semak, ulang set A, seminggu sekali). Diluluskan Cikgu: dibina **dalam Sistem Akademi** (peranan Guru).

## Sumber soalan
- Google Sheet `WRQ - Bank Soalan Peperiksaan` (akaun akademi), ID `12ytnVzOn5dUSExcow7Km23ksAon_3bg9SG-L_KHBliI`.
- Tab `B1` … `B10`. Tab `Panduan` menerangkan lajur.
- Lajur: `ID | Set | No | Bahagian | Jenis | Aras | Soalan (paparan pelajar) | Huruf / item (paparan besar) | Pilihan 1–4 | Jawapan (guru sahaja) | Penerangan / syarat markah (guru sahaja) | Markah | Status`.
- `Bahagian` = `Kuiz` (No 1–10) atau `Lisan` (No 11–20). `Jenis` = `objektif`, `padanan`, `lisan_guru`.
- Subprojek 3 urus kandungan; Sistem hanya **membaca** Sheet ini (jangan tulis).
- Sebelum launch, soalan `Draf` boleh diguna untuk ujian dalaman. Selepas launch, guna `Status = Disahkan` sahaja.

## Aliran guru
1. Guru log masuk → pilih pelajar (dari senarai pelajar guru itu sahaja) → sistem cadang Bintang semasa pelajar dan set yang belum dicuba (A → B → C).
2. Guru tekan **Mula** → skrin paparan dibuka; guru kongsi tab ini dalam Google Meet.
3. Setiap soalan: paparan pelajar tunjuk `Soalan` + `Huruf / item` (besar, font Arab jelas seperti Amiri) + pilihan (Kuiz) dalam susunan **diacak**. **Jawapan dan penerangan tidak dipaparkan.**
4. **Soalan Kuiz (objektif, No 1–10):** pelajar sebut jawapan; **guru tekan pilihan yang pelajar sebut**; sistem semak sendiri dengan lajur `Jawapan` dan beri 1/0 secara automatik.
5. **Padanan:** papar huruf (dipisah `|`) dan pilihan tempat; untuk setiap huruf, guru tekan tempat yang pelajar sebut; sistem beri 1 hanya jika semua pasangan betul.
6. **Soalan Lisan (No 11–20) sahaja:** guru tekan **✅ Betul** atau **❌ Salah** berdasarkan `Penerangan / syarat markah` (dipapar di panel guru sahaja, bukan di skrin kongsi).
7. Selepas setiap jawapan: animasi ringkas (bintang bertambah / galakan) → soalan seterusnya. Butang **Undur** untuk betulkan salah tekan.
8. Tamat 20 soalan → skor besar. ≥16/20: animasi "Naik Bintang!". <16: mesej galakan + cadangan set seterusnya.

## Rekod (Sheet `WRQ - Sistem Akademi`, tab baharu `KeputusanPeperiksaan`)
`Tarikh | PelajarID | NamaPelajar | GuruID | Bintang | Set | MarkahKuiz | MarkahLisan | Jumlah | Keputusan (Lulus/Gagal) | Percubaan (1/2/3) | ButiranJawapan (JSON: ID soalan → 1/0) | Catatan`

## Peraturan
- Lulus = jumlah ≥ 16/20 (80%), semua Bintang.
- **Lulus → Bintang pelajar dinaikkan automatik** (tiada pengesahan admin). Admin nampak dalam dashboard/notifikasi.
- Gagal → ulang dengan set seterusnya (A → B → C). Selepas set C gagal, **kembali ke set A**.
- Had: **satu percubaan seminggu** bagi setiap pelajar (sistem sekat percubaan kedua dalam tempoh 7 hari).
- B10 lulus → graduasi + borang pindah ke kelas tadarus / tilawah / tadabbur / tafsir (borang belum direka).
- Akses: guru hanya untuk pelajarnya sendiri; semakan peranan di pelayan (ikut keputusan PDPA).

## Jawapan Sistem (20/11/2026, diluluskan Cikgu)
- Bintang dan lencana dalam portal ibu bapa dikemas kini **serta-merta** selepas lulus; kad laporan dikemas kini **bulanan**.
- Skrin peperiksaan dijadualkan dalam **Fasa 6 (Portal Guru)** sistem, selepas data Pelajar/Bintang wujud (Fasa 2).
- Sistem baca bank soalan dari pelayan (`openById`, Script Property `ID_SHEET_BANK_SOALAN`), baca sahaja.
- **Jika format lajur bank soalan berubah, maklumkan sesi "2. Sistem".**

## Format yang dikunci oleh Sistem (24/11/2026, `Peperiksaan.gs`, wereadquran-sistem b4b4d9e)
- Lajur dibaca ikut **kedudukan** A–P. Jangan sisip atau susun semula lajur.
- Satu set mesti **tepat 20 soalan** (10 Kuiz) berstatus yang dibenarkan; "Tidak guna" diabaikan.
- `objektif`: Jawapan mesti **sama persis** (selepas trim) dengan salah satu Pilihan.
- `padanan`: item dipisah " | ", Jawapan "item=pilihan; ..." dan setiap pilihan mesti sama persis dengan Pilihan.
- Tetapan sistem `PEPERIKSAAN_GUNA_DRAF=YA` sebelum launch; `TIDAK` selepas launch (Disahkan sahaja).
- Sebelum muat naik soalan baharu, jalankan `python3 scripts/semak_bank.py`.
