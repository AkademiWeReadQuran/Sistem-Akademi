# Panduan Fasa 0 (Backend): Pasang Apps Script "WRQ Sistem"

Masa: lebih kurang 30 minit. Guna komputer (bukan telefon).
Log masuk ke **akaun Google akademi** (akaun yang memiliki Sheet `WRQ - Pendaftaran Website`).

Kod ada dalam folder [`apps-script/`](../apps-script) repo ini (9 fail).

---

## Langkah 1: Cipta projek Apps Script

1. Buka **script.google.com**, kemudian klik **Projek baharu** (*New project*).
2. Klik tajuk "Untitled project" di atas dan tukar nama kepada **`WRQ Sistem`**.

> Projek ini berdiri sendiri. Ia **bukan** projek dalam Sheet pendaftaran, jadi kod website yang sedia ada tidak terusik.

## Langkah 2: Tunjukkan fail `appsscript.json`

1. Klik ikon **⚙️ Project Settings** di menu kiri.
2. Tandakan ☑️ **Show "appsscript.json" manifest file in editor**.
3. Kembali ke **< > Editor**. Fail `appsscript.json` kini kelihatan.
4. Buka fail itu, padam semua isinya, dan tampal isi daripada [`apps-script/appsscript.json`](../apps-script/appsscript.json).

## Langkah 3: Tampal 8 fail kod

Untuk setiap fail dalam senarai di bawah:

1. Di GitHub, buka fail tersebut dan klik butang **Copy raw file** (ikon 📋 di kanan atas kotak kod).
2. Di editor Apps Script, klik **＋** di sebelah "Files", kemudian pilih **Script**. Taip nama fail **tanpa** `.gs`.
3. Padam isi lalai `function myFunction() {}` dan tampal kod.

| Nama dalam editor | Fail GitHub |
|---|---|
| `Config` | `apps-script/Config.gs` |
| `Util` | `apps-script/Util.gs` |
| `Data` | `apps-script/Data.gs` |
| `Auth` | `apps-script/Auth.gs` |
| `Admin` | `apps-script/Admin.gs` |
| `Api` | `apps-script/Api.gs` |
| `Setup` | `apps-script/Setup.gs` |
| `Ujian` | `apps-script/Ujian.gs` |

4. Fail asal `Code.gs` boleh dipadam: klik ⋮ di sebelahnya, kemudian **Delete**.
5. Tekan **Ctrl+S** (Mac: Cmd+S) untuk simpan. Pastikan tiada ralat merah.

> Susunan fail tidak penting.

## Langkah 4: Isi ID Sheet pendaftaran

1. Buka Sheet **`WRQ - Pendaftaran Website`**. Salin ID daripada URL, iaitu bahagian di antara `/d/` dan `/edit`:
   `https://docs.google.com/spreadsheets/d/`**`1AbC...xyz`**`/edit`
2. Di Apps Script, buka **⚙️ Project Settings**, tatal ke **Script Properties**, kemudian klik **Add script property**:
   - Property: `ID_SHEET_PENDAFTARAN`
   - Value: ID yang disalin tadi
3. Klik **Save script properties**.

## Langkah 5: Jalankan `setupSheets`

1. Di **Editor**, buka fail `Setup`.
2. Di bar atas, pilih fungsi **`setupSheets`**, kemudian klik **▶ Run**.
3. Kali pertama, Google akan minta kebenaran:
   1. Klik **Review permissions** dan pilih akaun akademi.
   2. Skrin "Google hasn't verified this app" akan muncul. Ini **normal** kerana skrip ini Cikgu tulis sendiri dan belum disemak Google.
   3. Klik **Advanced**, kemudian **Go to WRQ Sistem (unsafe)**, kemudian **Allow**.
4. Tunggu **Execution log** di bawah. Cikgu patut nampak:
   - `✅ PEPPER dijana...`
   - `✅ Sheet baharu dicipta: https://docs.google.com/...`
   - `✅ Tab dicipta: Akaun` ... hingga `Log`
   - `✅ Peti masuk ada tab Pendaftaran` dan `PermohonanGuru`
   - `🎉 setupSheets selesai.`
5. Buka pautan Sheet tersebut. Ia ada 14 tab dengan baris tajuk hijau, dan tab **Tetapan** sudah berisi yuran.

**Dua perkara penting selepas langkah ini:**
- 🔐 Pergi ke **Project Settings → Script Properties**. Salin nilai `PEPPER` dan simpan di tempat selamat (contoh: pengurus kata laluan). Kalau PEPPER hilang atau berubah, **semua kata laluan jadi tidak sah**.
- 🚫 **Jangan kongsi** Sheet `WRQ - Sistem Akademi` dengan sesiapa, dan jangan guna "Publish to web". Semua akses mesti melalui sistem.

## Langkah 6: Cipta akaun admin Cikgu (`bootstrapAdmin`)

1. Di **Script Properties**, tambah dua property:
   - `BOOTSTRAP_NAMA`: nama Cikgu (contoh `Cikgu Aminah`)
   - `BOOTSTRAP_TELEFON`: nombor telefon Cikgu (contoh `0123456789`)
2. Kembali ke Editor, pilih fungsi **`bootstrapAdmin`**, kemudian klik **▶ Run**.
3. Execution log akan papar:
   ```
   ✅ Akaun admin sedia untuk Cikgu Aminah (6012****789)
   🔑 Kata laluan sementara: Xy7kPq3ma5
   ```
4. **Salin kata laluan sementara itu.** Cikgu akan diminta menukarnya pada log masuk pertama (selepas skrin login siap).
5. Kedua-dua property BOOTSTRAP dipadam secara automatik.

## Langkah 7: Uji (`ujiFasa0`)

1. Pilih fungsi **`ujiFasa0`**, kemudian klik **▶ Run**.
2. Baris terakhir log patut berbunyi: **`—— Keputusan: 16 lulus, 0 gagal ——`**
3. Perhatikan juga baris `⏱️ Satu hash mengambil ... ms`.
4. **Hantar kepada saya** (salin dan tampal dalam sesi ini):
   - Baris keputusan
   - Baris ⏱️ masa hash
   - Sebarang baris ❌ atau ralat merah

   **Jangan** tampal kata laluan sementara.

Belum perlu **Deploy**. Teruskan ke Bahagian B di bawah.

---

# Bahagian B (Frontend): Skrin login dan deploy web app

> Kalau Cikgu sudah buat Langkah 1–7 sebelum 20/11/2026, fail `Config.gs` dan `Api.gs` telah berubah. Ikut Langkah 8 untuk kemas kini.

## Langkah 8: Kemas kini 2 fail `.gs`

Ganti **semua** isi fail ini dengan versi terbaru daripada GitHub:
- `Config` (tambah tab `KeputusanPeperiksaan` dan 2 tetapan peperiksaan)
- `Api` (paparan portal sebenar)

Kemudian jalankan **`setupSheets`** sekali lagi. Ia selamat: hanya tab dan tetapan baharu ditambah, data sedia ada tidak diusik.

## Langkah 9: Tambah 3 fail HTML

Klik **＋** di sebelah "Files", kemudian pilih **HTML**. Taip nama **tanpa** `.html`, padam isi lalai, dan tampal kod:

| Nama dalam editor | Fail GitHub |
|---|---|
| `Index` | `apps-script/Index.html` |
| `Gaya` | `apps-script/Gaya.html` |
| `Aplikasi` | `apps-script/Aplikasi.html` |

Tekan **Ctrl+S**.

## Langkah 10: Deploy web app (kali pertama)

1. Klik butang biru **Deploy**, kemudian **New deployment**.
2. Klik ⚙️ di sebelah "Select type" dan pilih **Web app**.
3. Isi:
   - Description: `Fasa 0`
   - Execute as: **Me** (akaun akademi)
   - Who has access: **Anyone**
4. Klik **Deploy**. Jika diminta, beri kebenaran sama seperti Langkah 5.
5. Salin **Web app URL** (berakhir dengan `/exec`). Inilah alamat portal.

> **Kenapa "Anyone"?** Supaya ibu bapa dan guru tidak perlu akaun Google. Keselamatan dijaga oleh sistem login kita sendiri, dan setiap tindakan disemak di pelayan.
> Di atas portal akan ada jalur kelabu "This application was created by a Google Apps Script user". Itu normal untuk akaun Gmail.

## Langkah 11: Cuba log masuk

1. Buka URL `/exec` dalam tetingkap **Incognito** (supaya sama seperti pengguna sebenar).
2. Masukkan nombor telefon Cikgu dan kata laluan sementara dari Langkah 6.
3. Sistem minta Cikgu **tukar kata laluan**. Pilih kata laluan sekurang-kurangnya 8 aksara yang ada huruf dan nombor, dan simpan di tempat selamat.
4. Halaman **Utama** dipaparkan dengan kad-kad modul akan datang.
5. Buka **Akaun Admin**. Cikgu patut nampak nama sendiri dengan label "Anda" dan nombor telefon bertopeng.
6. Cuba **Log keluar**, kemudian log masuk semula dengan kata laluan baharu.

## Setiap kali kod dikemas kini (fasa seterusnya)

1. Tampal fail yang berubah dan tekan **Ctrl+S**.
2. Klik **Deploy**, kemudian **Manage deployments**.
3. Klik ✏️ (Edit), dan pada **Version** pilih **New version**.
4. Klik **Deploy**.

URL `/exec` **kekal sama**, jadi pautan dalam website tidak perlu ditukar.

> Jangan guna "New deployment" untuk kemas kini. Cara itu menghasilkan URL baharu.

---

## Cara tambah admin lain (masa depan)

**Cara biasa (selepas dashboard siap):**
1. Buka **Tetapan → Akaun Admin → Tambah admin**.
2. Isi nama dan nombor telefon. Sistem akan papar **kata laluan sementara sekali sahaja**.
3. Hantar kata laluan itu kepada admin baharu secara peribadi. Mereka wajib menukarnya pada log masuk pertama.
4. Untuk menghentikan akses, klik **Nyahaktif**. Rekod tidak dipadam, dan semua sesi mereka terus terbatal.
5. Admin tidak boleh nyahaktifkan akaun sendiri.

**Cara kecemasan (Cikgu terlupa kata laluan atau akaun dikunci):**
1. Ulang **Langkah 6** dengan nombor telefon Cikgu.
2. Kata laluan sementara baharu akan dijana dan akaun dibuka semula.
3. Hanya pemilik akaun Google akademi boleh buat ini, kerana fungsi ini menolak panggilan dari web app.

---

## Apa yang backend ini lindungi (7 Teknik)

| # | Teknik | Di mana |
|---|---|---|
| 1 | Tiada "Publish to web"; semua melalui Apps Script | `Api.gs`: satu pintu `api()` sahaja |
| 2 | Kata laluan di-hash (SHA-256 × 1000, salt unik setiap akaun, pepper rahsia) | `Auth.gs` |
| 3 | Token sesi rawak, tamat dalam 8 jam, disemak setiap permintaan; Sheet hanya simpan hash token | `Auth.gs` |
| 4 | Role disemak di pelayan, diambil daripada tab Akaun, bukan daripada pelayar | `perlukanSesi_` |
| 5 | Had login: 5 kali salah → akaun dikunci 15 minit; 10 cubaan / 10 minit setiap nombor | `login_` |
| 6 | Formula injection dineutralkan sebelum menulis ke Sheet; ralat sebenar tidak dihantar ke pelayar | `bersih_`, `api()` |
| 7 | Telefon bertopeng dalam senarai; log audit tanpa kata laluan | `topengTelefon_`, tab Log |

Fungsi yang berakhir dengan `_` tidak boleh dipanggil dari pelayar. `setupSheets`, `bootstrapAdmin` dan `ujiFasa0` hanya berfungsi bila dijalankan oleh pemilik dari editor.
