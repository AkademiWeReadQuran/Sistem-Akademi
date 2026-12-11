# Ekosistem Akademi WeReadQuran

Semua subprojek akademi dalam satu repo.

**Mula di sini:** [`docs/PROJEK-AKADEMI.md`](docs/PROJEK-AKADEMI.md) — status semua subprojek, kerja tertangguh dan panduan handover. Pautan semua bahan luar repo: [`docs/INVENTORI-BAHAN.md`](docs/INVENTORI-BAHAN.md).

| Folder | Isi | Asal |
|---|---|---|
| [`web/`](web) | Website statik BM/EN (jana dengan `python3 build.py`) | `wereadquran-web` |
| [`sistem/`](sistem) | Sistem Admin, Guru, Ibu bapa (Google Apps Script) | `wereadquran-sistem` |
| [`silibus/`](silibus) | Silibus 10 Bintang, modul, set peperiksaan | `wereadquran-silibus` |
| [`.claude/`](.claude) | Plugin dan skills Claude Code | `skills-claude` |
| [`docs/KEPUTUSAN-EKOSISTEM.md`](docs/KEPUTUSAN-EKOSISTEM.md) | Keputusan bersama (yuran, polisi, elaun, PDPA) | dikongsi semua subprojek |

## Website di GitHub Pages
- URL: https://akademiwereadquran.github.io/Sistem-Akademi/ (huruf besar/kecil penting)
- Setiap push ke `main` yang mengubah `web/` akan jana dan deploy website secara automatik (`.github/workflows/pages.yml`).
- Ubah teks: `web/src/content.py`. Ubah rupa: `web/src/style.css`.
- Selagi `CONFIG["sudah_launch"] = False`, laman ditanda `noindex`.

Nota: GitHub Pages tidak membaca fail `_headers` (itu ciri Cloudflare). Tag meta `noindex` dan `robots.txt` masih berfungsi.
