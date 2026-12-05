# Pasang penerima borang pendaftaran (Google Sheet + Apps Script)

Borang "Daftar kelas percubaan" di website menghantar data ke Google Sheet melalui `Code.gs`.

## 1. Cipta Google Sheet khas
- Log masuk akaun Google akademi, buka https://sheets.new
- Namakan: `WRQ - Pendaftaran Website`
- **Jangan** guna Sheet dashboard, dan **jangan** "Publish to web".

## 2. Tampal kod
- Dalam Sheet: **Extensions → Apps Script**
- Padam semua kod dalam `Code.gs`, tampal isi fail `apps-script/Code.gs`, tekan **Save**.

## 3. Jalankan setup sekali
- Pilih fungsi `setup` di bar atas, tekan **Run**.
- Benarkan akses (Review permissions → pilih akaun → Advanced → Go to project → Allow).
- Tab `Pendaftaran` dengan tajuk lajur akan muncul dalam Sheet.

## 4. Deploy sebagai Web App
- **Deploy → New deployment** → ikon gear → **Web app**
- Description: `Borang website v1`
- Execute as: **Me**
- Who has access: **Anyone**
- **Deploy**, kemudian salin **Web app URL** (bermula `https://script.google.com/macros/s/.../exec`).

## 5. (Pilihan) Emel notifikasi
- Apps Script → **Project Settings** → **Script properties** → Add
- Property: `NOTIFY_EMAIL`, Value: email admin akademi

## 6. Sambung ke website
- Letak URL dalam `src/content.py` → `CONFIG["borang_url"]`, jalankan `python3 build.py`.
- Butang "Hantar maklumat" akan terbuka sendiri.

## Bila ubah Code.gs selepas ini
Deploy → **Manage deployments** → pensel (Edit) → Version: **New version** → Deploy.
URL kekal sama. (Jangan buat "New deployment" sebab itu cipta URL baharu.)

## Data yang disimpan
Tarikh, Status (Baru), Nama, Telefon, Email, Bilangan anak, Umur anak, Bahasa kelas,
Jantina guru, Waktu, Anggaran Bintang (dari Kuiz), Bahasa laman, Persetujuan.
Notis privasi di website menyatakan simpanan **6 bulan**: padam baris yang lebih lama
dari 6 bulan bagi pendaftar yang tidak menjadi pelajar.
