"""Jana 3 set peperiksaan Bintang 1 (JSON + HTML untuk Google Doc guru)."""
import json, pathlib, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "peperiksaan" / "B1"

def obj(i, aras, soalan, pilihan, jawapan, penerangan, semak=False, sebab=None):
    d = {"jenis": "objektif", "aras": aras, "soalan": soalan, "pilihan": pilihan,
         "jawapan": jawapan, "penerangan": penerangan, "markah": 1, "xp": 5,
         "perlu_semakan_guru": semak}
    if sebab: d["sebab_semakan"] = sebab
    return d

def pad(aras, soalan, pasangan, penerangan):
    return {"jenis": "padanan", "aras": aras, "soalan": soalan, "pasangan": pasangan,
            "penerangan": penerangan, "markah": 1, "xp": 5, "perlu_semakan_guru": False,
            "nota_markah": "1 markah jika semua pasangan betul"}

def lisan(aras, arahan, item, jawapan, kriteria, semak=False, sebab=None):
    d = {"jenis": "lisan_guru", "aras": aras, "arahan": arahan, "item": item,
         "jawapan": jawapan, "kriteria_betul": kriteria, "markah": 1,
         "perlu_semakan_guru": semak}
    if sebab: d["sebab_semakan"] = sebab
    return d

NAMA = "Sebut nama huruf dengan betul tanpa bantuan guru"

SETS = {
 "A": {
  "kuiz": [
   obj(1, 1, "Apa nama huruf ini?  ج", ["Jim", "Ha", "Kho", "Dal"], "Jim", "ج ialah Jim (titik satu di dalam, di bawah)."),
   obj(2, 1, "Apa nama huruf ini?  ض", ["Shod", "Dhod", "Tho", "Zho"], "Dhod", "ض ialah Dhod: bentuk Shod dengan satu titik di atas."),
   obj(3, 3, "Huruf manakah TIDAK bertitik?", ["ح", "خ", "ج", "ش"], "ح", "Ha (ح) tiada titik. Kho titik atas, Jim titik bawah, Syin tiga titik."),
   obj(4, 2, "Berapa titik pada huruf ini?  ث", ["1", "2", "3", "Tiada"], "3", "Tsa (ث) ada tiga titik di atas."),
   obj(5, 3, "Huruf manakah titiknya di BAWAH?", ["ب", "ت", "ن", "ث"], "ب", "Ba (ب) ada satu titik di bawah."),
   obj(6, 4, "Huruf ini sama bentuk dengan د tetapi ada satu titik di atas. Huruf apa?", ["ذ", "ز", "ر", "ض"], "ذ", "Dzal (ذ) = bentuk Dal + satu titik di atas."),
   obj(7, 3, "Huruf apa yang hilang?  ا  ب  ت  __  ج", ["ث", "ح", "خ", "ن"], "ث", "Turutan: Alif, Ba, Ta, Tsa, Jim."),
   obj(8, 2, "Huruf ini keluar dari mana?  ف", ["Bibir", "Lidah", "Kerongkong", "Hidung"], "Bibir", "Fa ialah salah satu daripada 4 huruf bibir."),
   obj(9, 3, "Huruf manakah keluar dari KERONGKONG?", ["ح", "ج", "ش", "ي"], "ح", "Ha (ح) huruf kerongkong (tengah). Jim, Syin, Ya huruf lidah."),
   pad(4, "Padankan huruf dengan tempat keluarnya.", {"ب": "Bibir", "ق": "Lidah", "ع": "Kerongkong"}, "Ba: bibir. Qof: pangkal lidah. 'Ain: kerongkong tengah."),
  ],
  "lisan": [
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "أ", "Alif / Hamzah", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "خ", "Kho", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ص", "Shod", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ظ", "Zho", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ق", "Qof", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ه", "Ha Bulat", NAMA),
   lisan(4, "Sebut kedua-dua huruf. Bunyi mesti berbeza.", "ح  ه", "Ha, Ha Bulat", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Sebut kedua-dua huruf. Bunyi mesti berbeza.", "ث  س", "Tsa, Sin", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(3, "Sebut ikut turutan, dari kanan ke kiri.", "ا ب ت ث ج ح خ", "Alif, Ba, Ta, Tsa, Jim, Ha, Kho", "Semua 7 huruf betul dan ikut turutan"),
   lisan(3, "Sebut nama huruf, kemudian tunjuk/sebut tempat keluarnya.", "ب  ع", "Ba: bibir. 'Ain: kerongkong", "Kedua-dua nama dan tempat betul"),
  ],
 },
 "B": {
  "kuiz": [
   obj(1, 1, "Apa nama huruf ini?  ط", ["Tho", "Zho", "Shod", "Ta"], "Tho", "ط ialah Tho (tiada titik)."),
   obj(2, 1, "Tekan huruf Qof.", ["ف", "ق", "ك", "و"], "ق", "Qof (ق) ada dua titik di atas; Fa satu titik."),
   obj(3, 3, "Huruf manakah TIDAK bertitik?", ["ع", "غ", "ظ", "ز"], "ع", "'Ain (ع) tiada titik."),
   obj(4, 2, "Berapa titik pada huruf ini?  ي", ["1", "2", "3", "Tiada"], "2", "Ya (ي) ada dua titik di bawah."),
   obj(5, 4, "Huruf ini sama bentuk dengan ح tetapi ada satu titik di bawah. Huruf apa?", ["ج", "خ", "ح", "ي"], "ج", "Jim (ج) = bentuk Ha + satu titik di bawah."),
   obj(6, 3, "Huruf apa yang hilang?  س  ش  __  ض", ["ص", "ط", "ز", "ظ"], "ص", "Turutan: Sin, Syin, Shod, Dhod."),
   obj(7, 2, "Huruf ini keluar dari mana?  ب", ["Bibir", "Lidah", "Kerongkong", "Rongga"], "Bibir", "Ba ialah huruf bibir."),
   obj(8, 3, "Huruf manakah keluar dari LIDAH?", ["ت", "ه", "ب", "غ"], "ت", "Ta (ت) huruf lidah. Ha Bulat dan Ghain kerongkong, Ba bibir."),
   obj(9, 4, "ح dan ه sama-sama huruf kerongkong. Yang mana keluar dari kerongkong BAWAH (paling dalam)?", ["ه", "ح", "Kedua-duanya", "Bukan kedua-duanya"], "ه", "Kerongkong bawah: Hamzah dan Ha Bulat. Kerongkong tengah: 'Ain dan Ha."),
   pad(3, "Padankan huruf dengan tempat keluarnya.", {"م": "Bibir", "غ": "Kerongkong", "ل": "Lidah"}, "Mim: bibir. Ghain: kerongkong atas. Lam: lidah."),
  ],
  "lisan": [
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ث", "Tsa", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ذ", "Dzal", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ض", "Dhod", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "غ", "Ghain", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ك", "Kaf", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "لا", "Lam Alif", NAMA),
   lisan(4, "Sebut kedua-dua huruf. Bunyi mesti berbeza.", "ع  أ", "'Ain, Alif/Hamzah", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Sebut kedua-dua huruf. Bunyi mesti berbeza.", "ذ  ز", "Dzal, Zai", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(3, "Sebut ikut turutan, dari kanan ke kiri.", "د ذ ر ز س ش ص", "Dal, Dzal, Ro, Zai, Sin, Syin, Shod", "Semua 7 huruf betul dan ikut turutan"),
   lisan(3, "Sebut nama huruf, kemudian tunjuk/sebut tempat keluarnya.", "م  ق", "Mim: bibir. Qof: lidah", "Kedua-dua nama dan tempat betul"),
  ],
 },
 "C": {
  "kuiz": [
   obj(1, 1, "Apa nama huruf ini?  ذ", ["Dal", "Dzal", "Zai", "Ro"], "Dzal", "ذ ialah Dzal (Dal + satu titik)."),
   obj(2, 1, "Tekan huruf Lam Alif.", ["لا", "ك", "ل", "ا"], "لا", "Lam Alif (لا) ialah gabungan Lam dan Alif."),
   obj(3, 3, "Huruf manakah titiknya di ATAS?", ["ن", "ب", "ي", "ج"], "ن", "Nun (ن) ada satu titik di atas."),
   obj(4, 2, "Berapa titik pada huruf ini?  ش", ["1", "2", "3", "Tiada"], "3", "Syin (ش) ada tiga titik di atas."),
   obj(5, 4, "Huruf ini sama bentuk dengan ص tetapi ada satu titik di atas. Huruf apa?", ["ض", "ظ", "ط", "ش"], "ض", "Dhod (ض) = bentuk Shod + satu titik."),
   obj(6, 3, "Huruf apa yang hilang?  ف  ق  __  ل", ["ك", "م", "ن", "و"], "ك", "Turutan: Fa, Qof, Kaf, Lam."),
   obj(7, 2, "Berapa huruf keluar dari BIBIR?", ["4", "3", "6", "18"], "4", "Huruf bibir: Fa, Ba, Mim, Wau."),
   obj(8, 4, "Huruf manakah keluar dari KERONGKONG?", ["خ", "ك", "ق", "ش"], "خ", "Kho (خ) kerongkong atas. Kaf dan Qof dari pangkal lidah, bukan kerongkong."),
   obj(9, 4, "ع dan أ sama-sama huruf kerongkong. Yang mana keluar dari kerongkong TENGAH?", ["ع", "أ", "Kedua-duanya", "Bukan kedua-duanya"], "ع", "Kerongkong tengah: 'Ain dan Ha. Hamzah dari kerongkong bawah."),
   pad(3, "Padankan huruf dengan tempat keluarnya.", {"ف": "Bibir", "ح": "Kerongkong", "س": "Lidah"}, "Fa: bibir. Ha: kerongkong tengah. Sin: hujung lidah."),
  ],
  "lisan": [
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ت", "Ta", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ح", "Ha", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ش", "Syin", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ط", "Tho", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ن", "Nun", NAMA),
   lisan(1, "Guru tunjuk huruf, pelajar sebut nama.", "ي", "Ya", NAMA),
   lisan(4, "Sebut kedua-dua huruf. Bunyi mesti berbeza.", "ص  س", "Shod, Sin", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Sebut kedua-dua huruf. Bunyi mesti berbeza.", "ق  ك", "Qof, Kaf", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(3, "Sebut ikut turutan, dari kanan ke kiri.", "ف ق ك ل م ن و ه لا ي", "Fa, Qof, Kaf, Lam, Mim, Nun, Wau, Ha Bulat, Lam Alif, Ya", "Semua 10 huruf betul dan ikut turutan"),
   lisan(3, "Sebut nama huruf, kemudian tunjuk/sebut tempat keluarnya.", "خ  ل", "Kho: kerongkong. Lam: lidah", "Kedua-dua nama dan tempat betul"),
  ],
 },
}

def split(q):
    if q["jenis"] == "objektif" and "  " in q["soalan"]:
        t, item = q["soalan"].split("  ", 1)
        q["soalan"], q["item"] = t.strip(), " ".join(item.split())
    return q

HEADERS = ["ID", "Set", "No", "Bahagian", "Jenis", "Aras", "Soalan (paparan pelajar)",
           "Huruf / item (paparan besar)", "Pilihan 1", "Pilihan 2", "Pilihan 3", "Pilihan 4",
           "Jawapan (guru sahaja)", "Penerangan / syarat markah (guru sahaja)", "Markah", "Status"]

def esc(v):
    """Lindungi teks supaya Sheets tidak tukar jadi nombor atau buang apostrof di depan."""
    if isinstance(v, str) and (v.isdigit() or v.startswith("'")):
        return "'" + v
    return v

def nota(q, teks):
    return teks + (" [PERLU SEMAKAN CIKGU: " + q.get("sebab_semakan", "") + "]" if q.get("perlu_semakan_guru") else "")

def rows(d):
    r = []
    for n, q in enumerate(d["kuiz"], 1):
        if q["jenis"] == "padanan":
            item = " | ".join(q["pasangan"]); pil = list(q["pasangan"].values()) + [""]
            jaw = "; ".join(f"{k}={v}" for k, v in q["pasangan"].items())
        else:
            item = q.get("item", ""); pil = q["pilihan"]; jaw = q["jawapan"]
        r.append([q["id"], d["set"], n, "Kuiz", q["jenis"], q["aras"], q["soalan"], item,
                  *[esc(p) for p in pil[:4]], esc(jaw), esc(nota(q, q["penerangan"])), 1, "Draf"])
    for n, q in enumerate(d["lisan"], 11):
        r.append([q["id"], d["set"], n, "Lisan", "lisan_guru", q["aras"], q["arahan"], q["item"],
                  "", "", "", "", esc(q["jawapan"]), esc(nota(q, q["kriteria_betul"])), 1, "Draf"])
    return r

def build():
    out = {}
    for s, d in SETS.items():
        for n, q in enumerate(d["kuiz"], 1): q["id"] = f"B01-{s}-K{n:02d}"; split(q)
        for n, q in enumerate(d["lisan"], 1): q["id"] = f"B01-{s}-L{n:02d}"
        data = {"bintang": "B1", "set": s, "topik": "Huruf hijaiyyah dan makhraj umum",
                "jenis_penilaian": "exam_naik_bintang", "status": "draf",
                "struktur": "10 kuiz bergamifikasi (sistem) + 10 lisan (guru)",
                "susunan_soalan": "Kuiz 1-10, Lisan 11-20", "jumlah_markah": 20, "lulus": 16, "kuiz": d["kuiz"], "lisan": d["lisan"]}
        (OUT / f"set-{s}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2))
        out[s] = data
    return out

def to_html(d):
    e = html.escape
    h = [f"<h1>Peperiksaan Bintang {d['bintang'][1:]} · Set {d['set']}</h1>",
         f"<p><b>Topik:</b> {e(d['topik'])}. <b>Jumlah:</b> 20 markah (10 kuiz + 10 lisan). "
         "<b>Lulus:</b> 16/20 (80%). <b>Status:</b> DRAF, belum disahkan Cikgu.</p>",
         "<p><b>Cara guna:</b> Guru kongsi skrin peperiksaan (Sistem Akademi) dalam Google Meet. Pelajar jawab semua soalan "
         "dengan suara. Kuiz: guru tekan pilihan yang pelajar sebut, sistem semak sendiri. Lisan: guru tekan Betul/Salah. "
         "Doc ini rujukan skema untuk guru. Gagal: ulang seminggu kemudian dengan set seterusnya (A, B, C, kembali ke A).</p>",
         "<h2>Bahagian A · Kuiz (10 markah)</h2><ol>"]
    for q in d["kuiz"]:
        if q["jenis"] == "padanan":
            pairs = "; ".join(f"{k} → {v}" for k, v in q["pasangan"].items())
            h.append(f"<li>{e(q['soalan'])} (padanan, aras {q['aras']})<br>"
                     f"<b>Jawapan:</b> {e(pairs)}<br><i>{e(q['penerangan'])}</i></li>")
        else:
            it = f" <b>{e(q['item'])}</b>" if q.get("item") else ""
            fl = " <b>[PERLU SEMAKAN CIKGU: " + e(q.get("sebab_semakan", "")) + "]</b>" if q.get("perlu_semakan_guru") else ""
            h.append(f"<li>{e(q['soalan'])}{it} (aras {q['aras']}){fl}<br>Pilihan: {e(' / '.join(q['pilihan']))}<br>"
                     f"<b>Jawapan:</b> {e(q['jawapan'])}<br><i>{e(q['penerangan'])}</i></li>")
    h.append("</ol><h2>Bahagian B · Lisan bersama guru (10 markah)</h2>"
             "<p>1 markah jika betul tanpa bantuan. 0 jika salah, lupa atau perlu dibantu.</p><ol>")
    for q in d["lisan"]:
        fl = " <b>[PERLU SEMAKAN CIKGU: " + e(q.get("sebab_semakan", "")) + "]</b>" if q.get("perlu_semakan_guru") else ""
        h.append(f"<li>{e(q['arahan'])}{fl}<br><b>Huruf:</b> {e(q['item'])}<br>"
                 f"<b>Jawapan:</b> {e(q['jawapan'])}<br><b>Syarat 1 markah:</b> {e(q['kriteria_betul'])}<br>"
                 "Markah: ☐ 1   ☐ 0</li>")
    h.append("</ol><h2>Rekod markah</h2><p>Nama pelajar: ________  Guru: ________  Tarikh: ________</p>"
             "<p>Kuiz: ___/10   Lisan: ___/10   Jumlah: ___/20   ☐ Lulus (≥16)   ☐ Ulang dengan set lain</p>")
    return "\n".join(h)

if __name__ == "__main__":
    allrows = [HEADERS]
    for s, d in build().items():
        (OUT / f"set-{s}.html").write_text(to_html(d))
        allrows += rows(d)
    (OUT / "bank-soalan-rows.json").write_text(json.dumps(allrows, ensure_ascii=False))
    print("ok")
