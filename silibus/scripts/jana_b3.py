"""Jana 3 set peperiksaan Bintang 3 (huruf berbaris + mad tobi'ie)."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from jana_b1 import obj, pad, lisan, split, rows, to_html, HEADERS

OUT = pathlib.Path(__file__).resolve().parent.parent / "peperiksaan" / "B3"
A, W, Y = "\u0627", "\u0648", "\u064a"
F, K, D, FT, KT, DT, S = "\u064e", "\u0650", "\u064f", "\u064b", "\u064d", "\u064c", "\u0652"

def fa(h): return h + F + A      # mad alif:  بَا
def ki(h): return h + K + Y + S  # mad ya (gaya Iqra', disahkan 24/11/2026): بِيْ
def du(h): return h + D + W + S  # mad wau (gaya Iqra'): بُوْ
def j(*xs): return "  ".join(xs)

GAYA = ("Huruf mad wau dan ya ditulis tanpa tanda sukun (gaya mushaf). "
        "Sahkan sama ada B3 guna gaya ini atau gaya Iqra' dengan sukun (بُوْ، بِيْ).")
BACA = "Baca dengan betul, mad dipanjangkan 2 harakat, tanpa bantuan guru"

SETS = {
 "A": {
  "kuiz": [
   obj(1, 1, "Apa huruf mad dalam bacaan ini?  " + fa("ب"), ["Alif", "Wau", "Ya", "Ba"], "Alif", "Alif selepas fathah ialah huruf mad."),
   obj(2, 1, "Mad tobi'ie dibaca panjang berapa harakat?", ["2", "1", "4", "6"], "2", "Mad tobi'ie (mad asli) dipanjangkan 2 harakat."),
   obj(3, 2, "Bacaan ini pendek atau panjang?  ت" + F, ["Pendek", "Panjang 2 harakat", "Panjang 4 harakat", "Panjang 6 harakat"], "Pendek", "Tiada huruf mad selepasnya, jadi dibaca pendek (1 harakat)."),
   obj(4, 2, "Apa bacaan ini?  " + du("ت"), ["tuu", "tu", "taa", "tii"], "tuu", "Ta dhommah + wau mad: 'tuu' (2 harakat)."),
   obj(5, 3, "Tekan bacaan 'jii'.", [ki("ج"), "ج" + K, fa("ج"), du("ج")], ki("ج"), "Jim kasrah + ya mad: 'jii'."),
   obj(6, 3, "Huruf manakah ada mad tobi'ie?", [fa("س"), "س" + F, "س" + K, "س" + D], fa("س"), "Sin fathah diikuti alif: mad tobi'ie."),
   obj(7, 3, "Huruf mad YA datang selepas baris apa?", ["Kasrah", "Fathah", "Dhommah", "Tanwin"], "Kasrah", "Ya mad: ya mati selepas kasrah."),
   obj(8, 4, "Tekan bacaan panjang 'qoo'.", [fa("ق"), "ق" + F, fa("ك"), du("ق")], fa("ق"), "Qof fathah + alif: 'qoo'. Kaf berbunyi nipis."),
   obj(9, 4, "Kenapa و dalam " + du("ب") + " dibaca panjang?", ["Wau mati selepas dhommah", "Wau berbaris fathah", "Ada tanwin", "Ba berbaris kasrah"], "Wau mati selepas dhommah", "Wau mati yang didahului dhommah ialah huruf mad."),
   pad(4, "Padankan bacaan dengan sebutannya.", {fa("ب"): "baa", ki("ب"): "bii", du("ب"): "buu"}, "Alif selepas fathah, ya selepas kasrah, wau selepas dhommah."),
  ],
  "lisan": [
   lisan(1, "Baca bacaan bermad ini.", fa("ص"), "shoo", BACA),
   lisan(1, "Baca bacaan bermad ini.", ki("ق"), "qii", BACA),
   lisan(1, "Baca bacaan bermad ini.", du("ع"), "'uu", BACA),
   lisan(2, "Baca ketiga-tiga, dari kanan ke kiri.", j(fa("ر"), ki("ر"), du("ر")), "roo, rii, ruu", "Ketiga-tiga betul dan dipanjangkan 2 harakat"),
   lisan(3, "Baca kedua-duanya. Satu pendek, satu panjang.", j("ن" + F, fa("ن")), "na, naa", "Beza pendek (1) dan panjang (2 harakat) jelas"),
   lisan(4, "Baca kedua-duanya. Bunyi mesti berbeza.", j(fa("س"), fa("ص")), "saa, shoo", "Kedua-dua betul; nipis dan tebal jelas berbeza"),
   lisan(4, "Baca kedua-duanya. Bunyi mesti berbeza.", j(fa("ح"), fa("ه")), "haa (Ha), haa (Ha Bulat)", "Kedua-dua betul; makhraj jelas berbeza"),
   lisan(3, "Baca dari kanan ke kiri: ada pendek, ada panjang.", j("ب" + F, fa("ت"), "ث" + K, ki("ج"), du("ح")), "ba, taa, tsi, jii, huu", "Semua 5 betul; panjang pendek tepat"),
   lisan(3, "Baca dengan panjang tepat 2 harakat (tidak terlalu panjang atau pendek).", fa("د"), "daa", "Mad tepat 2 harakat"),
   lisan(4, "Baca dari kanan ke kiri: mad dan tanwin.", j(fa("م"), "م" + FT + A, ki("ل"), "ل" + KT), "maa, man, lii, lin", "Semua 4 betul; beza mad dan tanwin jelas"),
  ],
 },
 "B": {
  "kuiz": [
   obj(1, 1, "Apa huruf mad dalam bacaan ini?  " + ki("س"), ["Ya", "Alif", "Wau", "Sin"], "Ya", "Ya mati selepas kasrah ialah huruf mad."),
   obj(2, 1, "Berapa huruf mad?", ["3", "2", "4", "6"], "3", "Huruf mad: alif, wau, ya."),
   obj(3, 2, "Bacaan ini pendek atau panjang?  " + fa("ك"), ["Panjang 2 harakat", "Pendek", "Panjang 4 harakat", "Panjang 6 harakat"], "Panjang 2 harakat", "Kaf fathah + alif: mad tobi'ie 2 harakat."),
   obj(4, 2, "Apa bacaan ini?  " + ki("م"), ["mii", "mi", "maa", "muu"], "mii", "Mim kasrah + ya mad: 'mii'."),
   obj(5, 3, "Tekan bacaan 'nuu'.", [du("ن"), "ن" + D, ki("ن"), "ن" + DT], du("ن"), "Nun dhommah + wau mad: 'nuu'. Dhommatain berbunyi 'nun'."),
   obj(6, 3, "Huruf manakah TIADA mad?", ["ل" + K, fa("ل"), ki("ل"), du("ل")], "ل" + K, "Lam kasrah tanpa ya mad: dibaca pendek."),
   obj(7, 3, "Huruf mad ALIF datang selepas baris apa?", ["Fathah", "Kasrah", "Dhommah", "Sukun"], "Fathah", "Alif mad selepas fathah."),
   obj(8, 4, "Tekan bacaan panjang 'thoo'.", [fa("ط"), fa("ت"), "ط" + F, fa("ظ")], fa("ط"), "Tho fathah + alif: 'thoo' (tebal). Ta nipis."),
   obj(9, 4, "Kenapa ي dalam " + ki("د") + " dibaca panjang?", ["Ya mati selepas kasrah", "Ya berbaris fathah", "Ada tanwin", "Dal berbaris dhommah"], "Ya mati selepas kasrah", "Ya mati yang didahului kasrah ialah huruf mad."),
   pad(4, "Padankan bacaan dengan sebutannya.", {fa("ف"): "faa", "ف" + K: "fi", du("ف"): "fuu"}, "Ada mad: panjang. Tiada mad: pendek."),
  ],
  "lisan": [
   lisan(1, "Baca bacaan bermad ini.", fa("ث"), "tsaa", BACA),
   lisan(1, "Baca bacaan bermad ini.", ki("ض"), "dhii", BACA),
   lisan(1, "Baca bacaan bermad ini.", du("غ"), "ghuu", BACA),
   lisan(2, "Baca ketiga-tiga, dari kanan ke kiri.", j(fa("ش"), ki("ش"), du("ش")), "syaa, syii, syuu", "Ketiga-tiga betul dan dipanjangkan 2 harakat"),
   lisan(3, "Baca kedua-duanya. Satu pendek, satu panjang.", j("ك" + K, ki("ك")), "ki, kii", "Beza pendek (1) dan panjang (2 harakat) jelas"),
   lisan(4, "Baca kedua-duanya. Bunyi mesti berbeza.", j(fa("ذ"), fa("ز")), "dzaa, zaa", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Baca kedua-duanya. Bunyi mesti berbeza.", j(fa("ع"), "\u0622"), "'aa ('Ain), aa (Hamzah)", "Kedua-dua betul; makhraj jelas berbeza"),
   lisan(3, "Baca dari kanan ke kiri: ada pendek, ada panjang.", j(fa("خ"), "د" + D, ki("ذ"), "ر" + F, du("ز")), "khoo, du, dzii, ro, zuu", "Semua 5 betul; panjang pendek tepat"),
   lisan(3, "Baca dengan panjang tepat 2 harakat (tidak terlalu panjang atau pendek).", du("ي"), "yuu", "Mad tepat 2 harakat"),
   lisan(4, "Baca dari kanan ke kiri: mad dan tanwin.", j(du("ه"), "ه" + DT, fa("و"), "و" + FT + A), "huu, hun, waa, wan", "Semua 4 betul; beza mad dan tanwin jelas"),
  ],
 },
 "C": {
  "kuiz": [
   obj(1, 1, "Apa huruf mad dalam bacaan ini?  " + du("ح"), ["Wau", "Alif", "Ya", "Ha"], "Wau", "Wau mati selepas dhommah ialah huruf mad."),
   obj(2, 1, "Mad tobi'ie juga dipanggil apa?", ["Mad asli", "Mad far'ie", "Mad lazim", "Mad 'aridh"], "Mad asli", "Mad tobi'ie = mad asli, 2 harakat."),
   obj(3, 2, "Bacaan ini pendek atau panjang?  ج" + D, ["Pendek", "Panjang 2 harakat", "Panjang 4 harakat", "Panjang 6 harakat"], "Pendek", "Tiada huruf mad, dibaca pendek."),
   obj(4, 2, "Apa bacaan ini?  " + fa("ز"), ["zaa", "za", "zii", "zuu"], "zaa", "Zai fathah + alif: 'zaa'."),
   obj(5, 3, "Tekan bacaan 'shii'.", [ki("ص"), ki("س"), "ص" + K, fa("ص")], ki("ص"), "Shod kasrah + ya mad: 'shii'. Sin berbunyi 'sii'."),
   obj(6, 3, "Huruf manakah ada mad WAU?", [du("ك"), "ك" + D, "ك" + DT, fa("ك")], du("ك"), "Kaf dhommah + wau mati: mad tobi'ie."),
   obj(7, 3, "Huruf mad WAU datang selepas baris apa?", ["Dhommah", "Fathah", "Kasrah", "Sukun"], "Dhommah", "Wau mad: wau mati selepas dhommah."),
   obj(8, 4, "Tekan bacaan panjang 'khoo'.", [fa("خ"), fa("ح"), "خ" + F, fa("غ")], fa("خ"), "Kho fathah + alif: 'khoo'. Ha dan Ghain bunyi lain."),
   obj(9, 4, "Kenapa ا dalam " + fa("ت") + " dibaca panjang?", ["Alif selepas fathah", "Alif berbaris kasrah", "Ada tanwin", "Ta berbaris dhommah"], "Alif selepas fathah", "Alif selepas fathah ialah huruf mad."),
   pad(4, "Padankan bacaan dengan sebutannya.", {"ي" + F: "ya", fa("ي"): "yaa", du("ي"): "yuu"}, "Ada mad: panjang. Tiada mad: pendek."),
  ],
  "lisan": [
   lisan(1, "Baca bacaan bermad ini.", fa("ط"), "thoo", BACA),
   lisan(1, "Baca bacaan bermad ini.", ki("ظ"), "zhii", BACA),
   lisan(1, "Baca bacaan bermad ini.", du("ق"), "quu", BACA),
   lisan(2, "Baca ketiga-tiga, dari kanan ke kiri.", j(fa("ل"), ki("ل"), du("ل")), "laa, lii, luu", "Ketiga-tiga betul dan dipanjangkan 2 harakat"),
   lisan(3, "Baca kedua-duanya. Satu pendek, satu panjang.", j("ف" + D, du("ف")), "fu, fuu", "Beza pendek (1) dan panjang (2 harakat) jelas"),
   lisan(4, "Baca kedua-duanya. Bunyi mesti berbeza.", j(fa("ت"), fa("ط")), "taa, thoo", "Kedua-dua betul; nipis dan tebal jelas berbeza"),
   lisan(4, "Baca kedua-duanya. Bunyi mesti berbeza.", j(fa("ك"), fa("ق")), "kaa, qoo", "Kedua-dua betul; makhraj jelas berbeza"),
   lisan(3, "Baca dari kanan ke kiri: ada pendek, ada panjang.", j(ki("س"), "ش" + F, du("ص"), "ض" + K, fa("ع")), "sii, sya, shuu, dhi, 'aa", "Semua 5 betul; panjang pendek tepat"),
   lisan(3, "Baca dengan panjang tepat 2 harakat (tidak terlalu panjang atau pendek).", ki("ب"), "bii", "Mad tepat 2 harakat"),
   lisan(4, "Baca dari kanan ke kiri: mad dan tanwin.", j(fa("ن"), "ن" + FT + A, du("ر"), "ر" + DT), "naa, nan, ruu, run", "Semua 4 betul; beza mad dan tanwin jelas"),
  ],
 },
}

def build():
    allrows = [HEADERS]
    for s, d in SETS.items():
        for n, q in enumerate(d["kuiz"], 1): q["id"] = f"B03-{s}-K{n:02d}"; split(q)
        for n, q in enumerate(d["lisan"], 1): q["id"] = f"B03-{s}-L{n:02d}"
        data = {"bintang": "B3", "set": s, "topik": "Huruf berbaris dan mad tobi'ie (mad asli)",
                "jenis_penilaian": "exam_naik_bintang", "status": "draf",
                "struktur": "10 kuiz + 10 lisan, semua dijawab dengan suara",
                "susunan_soalan": "Kuiz 1-10, Lisan 11-20", "jumlah_markah": 20, "lulus": 16,
                "kuiz": d["kuiz"], "lisan": d["lisan"]}
        (OUT / f"set-{s}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2))
        (OUT / f"set-{s}.html").write_text(to_html(data))
        allrows += rows(data)
    (OUT / "bank-soalan-rows.json").write_text(json.dumps(allrows, ensure_ascii=False))

if __name__ == "__main__":
    build(); print("ok")
