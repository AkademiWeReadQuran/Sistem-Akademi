# Website Akademi WeReadQuran

Laman statik BM/EN. Boleh dibaca crawler Google dan AI (tiada kandungan yang bergantung pada JavaScript, kecuali Kuiz Bintang).

## Cara guna
- Ubah teks, yuran, silibus, kuiz: `src/content.py`
- Ubah rupa: `src/style.css`
- Jana semula: `python3 build.py` (pilihan: `BASE_URL=https://... python3 build.py`) → hasil dalam `dist/` (tidak disimpan dalam git)

## Paparan
- **Sekarang: GitHub Pages.** Deploy automatik setiap push ke `main` (lihat `README.md` di akar repo). `BASE_URL` diisi oleh workflow.

### Cloudflare Pages (pelan asal)
- Cloudflare bina sendiri setiap push ke `main`: build command `python3 build.py`, output `dist`.
- **Sebelum launch:** `CONFIG["sudah_launch"] = False` → noindex (meta, `robots.txt`, header `X-Robots-Tag`).
- **Hari launch:** tukar ke `True`, push, kemudian sambung domain di Cloudflare.

## Perlu diisi sebelum launch (`CONFIG` dalam content.py)
- [ ] Domain (`base_url`)
- [ ] Nombor WhatsApp
- [ ] Pautan Google Form waitlist (jika kosong, butang percubaan buka WhatsApp)
- [ ] No. pendaftaran SSM

## Keputusan yang diandaikan (sahkan)
- Warna: set Kit Ikon `#1E3A2B #B98F4C #5F7A63`
- Tips Tajwid: draf, semak dengan Al-Tajwid Al-Musawwar
- Polisi refund: tempoh notis belum ditetapkan, jadi tidak dipaparkan
- 7 anak ke atas: "hubungi kami"
- Logo: sementara (huruf ق), ganti dengan logo rasmi
- Kuiz Bintang: 9 soalan baharu (prototype lama tak dapat dibaca)
