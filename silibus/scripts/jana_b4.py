"""Jana 3 set peperiksaan Bintang 4 (bacaan satu perkataan: huruf berbaris + mad).
Tulisan: mad wau/ya gaya Iqra' dengan sukun (بُوْ بِيْ); fathatain beralif.
Elak: syaddah, nun/mim sakinah, qalqalah sukun, lam ta'rif, hamzah wasal, mad far'ie (B6-B9)."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from jana_b1 import obj, pad, lisan, split, rows, to_html, HEADERS

OUT = pathlib.Path(__file__).resolve().parent.parent / "peperiksaan" / "B4"
F, K, D, S = "َ", "ِ", "ُ", "ْ"
FT, KT, DT = "ً", "ٍ", "ٌ"
A, W, Y = "ا", "و", "ي"

def w(*suku):
    """Bina perkataan daripada suku kata: (huruf, tanda) atau (huruf, 'a'/'i'/'u' mad)."""
    out = ""
    for h, t in suku:
        out += h + {"f": F, "k": K, "d": D, "s": S, "ft": FT + A, "kt": KT, "dt": DT,
                    "aa": F + A, "ii": K + Y + S, "uu": D + W + S}[t]
    return out
def j(*xs): return "  ".join(xs)

KATABA   = w(("ك","f"),("ت","f"),("ب","f"))
JAALA    = w(("ج","f"),("ع","f"),("ل","f"))
QOOLA    = w(("ق","aa"),("ل","f"))
YAQUULU  = w(("ي","f"),("ق","uu"),("ل","d"))
QIILA    = w(("ق","ii"),("ل","f"))
NUURU    = w(("ن","uu"),("ر","d"))
NASHORO  = w(("ن","f"),("ص","f"),("ر","f"))
SAMIA    = w(("س","f"),("م","k"),("ع","f"))
FATAHA   = w(("ف","f"),("ت","f"),("ح","f"))
YASMAU   = w(("ي","f"),("س","s"),("م","f"),("ع","d"))
ROZAQO   = w(("ر","f"),("ز","f"),("ق","f"))
KHOLAQO  = w(("خ","f"),("ل","f"),("ق","f"))
DIINU    = w(("د","ii"),("ن","d"))
DAKHOLA  = w(("د","f"),("خ","f"),("ل","f"))
YAQUULUUNA = w(("ي","f"),("ق","uu"),("ل","uu"),("ن","f"))
KAANA    = w(("ك","aa"),("ن","f"))
HIINA    = w(("ح","ii"),("ن","f"))
YAFALU   = w(("ي","f"),("ف","s"),("ع","f"),("ل","d"))
NAZALA   = w(("ن","f"),("ز","f"),("ل","f"))
SHODAQO  = w(("ص","f"),("د","f"),("ق","f"))
YAKTUBU  = w(("ي","f"),("ك","s"),("ت","d"),("ب","d"))
QOOMA    = w(("ق","aa"),("م","f"))
TAFTAHU  = w(("ت","f"),("ف","s"),("ت","f"),("ح","d"))
KITAABUN = w(("ك","k"),("ت","aa"),("ب","dt"))
BAABUN   = w(("ب","aa"),("ب","dt"))
KHOROJA  = w(("خ","f"),("ر","f"),("ج","f"))
YALAMUUNA = w(("ي","f"),("ع","s"),("ل","f"),("م","uu"),("ن","f"))

BACA = "Baca perkataan dengan baris penuh (tidak diwaqafkan), lancar tanpa mengeja, tanpa bantuan guru"
B2 = "Kedua-dua perkataan betul; beza bunyi jelas"

SETS = {
 "A": {
  "kuiz": [
   obj(1, 1, "Apa bacaan perkataan ini?  " + KATABA, ["kataba", "katiba", "kutiba", "katabu"], "kataba", "Ketiga-tiga huruf berbaris fathah: ka-ta-ba."),
   obj(2, 1, "Berapa huruf dalam perkataan ini?  " + JAALA, ["3", "2", "4", "5"], "3", "Jim, 'Ain, Lam: 3 huruf."),
   obj(3, 2, "Apa huruf mad dalam perkataan ini?  " + QOOLA, ["Alif", "Wau", "Ya", "Tiada"], "Alif", "Alif selepas Qof berbaris fathah: qoo-la."),
   obj(4, 2, "Berapa mad tobi'ie dalam perkataan ini?  " + YAQUULU, ["1", "2", "3", "0"], "1", "Satu wau mad selepas Qof: ya-quu-lu."),
   obj(5, 3, "Tekan perkataan 'qiila'.", [QIILA, QOOLA, w(("ق","d"),("ل","s")), w(("ق","ii"),("ل","d"))], QIILA, "Qof kasrah + ya mad, kemudian Lam fathah: qii-la."),
   obj(6, 3, "Perkataan manakah ADA mad?", [NUURU, NASHORO, SAMIA, FATAHA], NUURU, "Nuu-ru: wau mad selepas Nun berbaris dhommah."),
   obj(7, 3, "Perkataan manakah ada huruf BERSUKUN?", [YASMAU, SAMIA, JAALA, ROZAQO], YASMAU, "Ya-s-ma-'u: Sin bersukun."),
   obj(8, 4, "Tekan bacaan 'kholaqo'.", [KHOLAQO, w(("ح","f"),("ل","f"),("ق","f")), w(("خ","f"),("ل","f"),("ق","d")), w(("خ","d"),("ل","k"),("ق","f"))], KHOLAQO, "Kho (bukan Ha), semua berbaris fathah."),
   obj(9, 4, "Perkataan ini dibaca 'diinu'. Kenapa 'dii' dibaca panjang?  " + DIINU, ["Ada ya sukun selepas kasrah", "Ada tanwin", "Ada alif", "Ada syaddah"], "Ada ya sukun selepas kasrah", "Ya mati selepas kasrah ialah mad tobi'ie."),
   pad(4, "Padankan perkataan dengan bacaannya.", {KATABA: "kataba", QOOLA: "qoola", NUURU: "nuuru"}, "Bezakan baris pendek dan mad."),
  ],
  "lisan": [
   lisan(1, "Baca perkataan ini.", w(("ذ","f"),("ه","f"),("ب","f")), "dzahaba", BACA),
   lisan(1, "Baca perkataan ini.", ROZAQO, "rozaqo", BACA),
   lisan(2, "Baca perkataan ini.", SHODAQO, "shodaqo", BACA),
   lisan(2, "Baca perkataan bermad ini.", HIINA, "hiina", BACA),
   lisan(3, "Baca perkataan bersukun ini.", w(("ي","f"),("ع","s"),("ل","f"),("م","d")), "ya'lamu", BACA),
   lisan(3, "Baca perkataan bermad dan bertanwin ini.", KITAABUN, "kitaabun", BACA),
   lisan(4, "Baca kedua-dua perkataan. Bunyi mesti berbeza.", j(w(("س","aa"),("ر","f")), w(("ص","aa"),("ر","f"))), "saaro, shooro", B2),
   lisan(4, "Baca kedua-dua perkataan: satu pendek, satu panjang.", j(w(("ع","f"),("ل","k"),("م","f")), w(("ع","aa"),("ل","k"),("م","d"))), "'alima, 'aalimu", "Kedua-dua betul; mad 2 harakat tepat"),
   lisan(3, "Baca ketiga-tiga perkataan, dari kanan ke kiri.", j(FATAHA, DAKHOLA, KHOROJA), "fataha, dakhola, khoroja", "Ketiga-tiga betul tanpa mengeja"),
   lisan(4, "Baca perkataan dengan dua mad ini.", YAQUULUUNA, "yaquuluuna", "Betul; kedua-dua mad 2 harakat"),
  ],
 },
 "B": {
  "kuiz": [
   obj(1, 1, "Apa bacaan perkataan ini?  " + NASHORO, ["nashoro", "nushiro", "nashiro", "nashoru"], "nashoro", "Ketiga-tiga huruf berbaris fathah: na-sho-ro."),
   obj(2, 1, "Berapa huruf dalam perkataan ini?  " + DAKHOLA, ["3", "2", "4", "5"], "3", "Dal, Kho, Lam: 3 huruf."),
   obj(3, 2, "Apa huruf mad dalam perkataan ini?  " + DIINU, ["Ya", "Alif", "Wau", "Tiada"], "Ya", "Ya sukun selepas Dal berbaris kasrah: dii-nu."),
   obj(4, 2, "Berapa mad tobi'ie dalam perkataan ini?  " + YAQUULUUNA, ["2", "1", "3", "0"], "2", "Dua wau mad: ya-quu-luu-na."),
   obj(5, 3, "Tekan perkataan 'kaana'.", [KAANA, w(("ك","f"),("ن","f")), w(("ك","d"),("ن","f")), w(("ك","aa"),("ن","d"))], KAANA, "Kaf fathah + alif, kemudian Nun fathah: kaa-na."),
   obj(6, 3, "Perkataan manakah ADA mad?", [HIINA, w(("ح","f"),("س","f"),("ن","f")), w(("ف","f"),("ع","f"),("ل","f")), w(("ذ","f"),("ه","f"),("ب","f"))], HIINA, "Hii-na: ya mad selepas Ha berbaris kasrah."),
   obj(7, 3, "Perkataan manakah ada huruf BERSUKUN?", [YAFALU, w(("ف","f"),("ع","f"),("ل","f")), NAZALA, SHODAQO], YAFALU, "Ya-f-'a-lu: Fa bersukun."),
   obj(8, 4, "Tekan bacaan 'shodaqo'.", [SHODAQO, w(("س","f"),("د","f"),("ق","f")), w(("ص","f"),("د","f"),("ك","f")), w(("ص","d"),("د","k"),("ق","f"))], SHODAQO, "Shod (tebal, bukan Sin) dan Qof (bukan Kaf)."),
   obj(9, 4, "Perkataan ini dibaca 'kaana'. Kenapa 'kaa' dibaca panjang?  " + KAANA, ["Ada alif selepas fathah", "Ada tanwin", "Ada ya sukun", "Ada syaddah"], "Ada alif selepas fathah", "Alif selepas fathah ialah mad tobi'ie."),
   pad(4, "Padankan perkataan dengan bacaannya.", {SAMIA: "sami'a", QIILA: "qiila", YAQUULU: "yaquulu"}, "Bezakan baris pendek dan mad."),
  ],
  "lisan": [
   lisan(1, "Baca perkataan ini.", NAZALA, "nazala", BACA),
   lisan(1, "Baca perkataan ini.", w(("ر","f"),("ج","f"),("ع","f")), "roja'a", BACA),
   lisan(2, "Baca perkataan ini.", w(("ط","f"),("ل","f"),("ع","f")), "thola'a", BACA),
   lisan(2, "Baca perkataan bermad ini.", NUURU, "nuuru", BACA),
   lisan(3, "Baca perkataan bersukun ini.", w(("ي","f"),("ش","s"),("ك","d"),("ر","d")), "yasykuru", BACA),
   lisan(3, "Baca perkataan bermad dan bertanwin ini.", BAABUN, "baabun", BACA),
   lisan(4, "Baca kedua-dua perkataan. Bunyi mesti berbeza.", j(w(("ع","f"),("ل","k"),("م","f")), w(("أ","f"),("ل","k"),("م","f"))), "'alima, alima", B2),
   lisan(4, "Baca kedua-dua perkataan: satu pendek, satu panjang.", j(NASHORO, w(("ن","aa"),("ص","k"),("ر","d"))), "nashoro, naashiru", "Kedua-dua betul; mad 2 harakat tepat"),
   lisan(3, "Baca ketiga-tiga perkataan, dari kanan ke kiri.", j(QOOMA, w(("ن","aa"),("م","f")), w(("ز","aa"),("د","f"))), "qooma, naama, zaada", "Ketiga-tiga betul tanpa mengeja"),
   lisan(4, "Baca perkataan dengan dua mad ini.", w(("ت","f"),("ق","uu"),("ل","uu"),("ن","f")), "taquuluuna", "Betul; kedua-dua mad 2 harakat"),
  ],
 },
 "C": {
  "kuiz": [
   obj(1, 1, "Apa bacaan perkataan ini?  " + SAMIA, ["sami'a", "sama'a", "sumi'a", "sami'u"], "sami'a", "Sa-mi-'a: Mim berbaris kasrah."),
   obj(2, 1, "Berapa huruf dalam perkataan ini?  " + FATAHA, ["3", "2", "4", "5"], "3", "Fa, Ta, Ha: 3 huruf."),
   obj(3, 2, "Apa huruf mad dalam perkataan ini?  " + NUURU, ["Wau", "Alif", "Ya", "Tiada"], "Wau", "Wau sukun selepas Nun berbaris dhommah: nuu-ru."),
   obj(4, 2, "Berapa mad tobi'ie dalam perkataan ini?  " + KITAABUN, ["1", "2", "0", "3"], "1", "Satu alif mad (taa). Tanwin bukan mad."),
   obj(5, 3, "Tekan perkataan 'yaktubu'.", [YAKTUBU, w(("ي","f"),("ك","s"),("ت","f"),("ب","d")), w(("ي","d"),("ك","s"),("ت","f"),("ب","d")), w(("ي","f"),("ك","s"),("ت","d"),("ب","f"))], YAKTUBU, "Ya-k-tu-bu: Kaf bersukun, Ta dan Ba berbaris dhommah."),
   obj(6, 3, "Perkataan manakah ADA mad?", [QOOMA, w(("ق","f"),("ت","f"),("ل","f")), JAALA, KHOLAQO], QOOMA, "Qoo-ma: alif mad selepas Qof berbaris fathah."),
   obj(7, 3, "Perkataan manakah ada huruf BERSUKUN?", [TAFTAHU, FATAHA, w(("ذ","f"),("ه","f"),("ب","f")), w(("ع","f"),("ل","k"),("م","f"))], TAFTAHU, "Ta-f-ta-hu: Fa bersukun."),
   obj(8, 4, "Tekan bacaan 'hiina'.", [HIINA, w(("ه","ii"),("ن","f")), w(("ح","k"),("ن","f")), w(("ح","ii"),("ن","d"))], HIINA, "Ha (bukan Ha Bulat), ya mad, Nun berbaris fathah."),
   obj(9, 4, "Perkataan ini dibaca 'nuuru'. Kenapa 'nuu' dibaca panjang?  " + NUURU, ["Ada wau sukun selepas dhommah", "Ada tanwin", "Ada alif", "Ada syaddah"], "Ada wau sukun selepas dhommah", "Wau mati selepas dhommah ialah mad tobi'ie."),
   pad(4, "Padankan perkataan dengan bacaannya.", {KHOROJA: "khoroja", DIINU: "diinu", BAABUN: "baabun"}, "Bezakan baris pendek, mad dan tanwin."),
  ],
  "lisan": [
   lisan(1, "Baca perkataan ini.", w(("ف","f"),("ع","f"),("ل","f")), "fa'ala", BACA),
   lisan(1, "Baca perkataan ini.", w(("ب","f"),("ل","f"),("غ","f")), "balagho", BACA),
   lisan(2, "Baca perkataan ini.", w(("ظ","f"),("ل","f"),("م","f")), "zholama", BACA),
   lisan(2, "Baca perkataan bermad ini.", w(("ط","ii"),("ن","d")), "thiinu", BACA),
   lisan(3, "Baca perkataan bersukun ini.", w(("ي","f"),("ح","s"),("س","f"),("ب","d")), "yahsabu", BACA),
   lisan(3, "Baca perkataan bermad dan bertanwin ini.", w(("س","f"),("ل","aa"),("م","dt")), "salaamun", BACA),
   lisan(4, "Baca kedua-dua perkataan. Bunyi mesti berbeza.", j(w(("ح","f"),("ل","f"),("ق","f")), KHOLAQO), "halaqo, kholaqo", B2),
   lisan(4, "Baca kedua-dua perkataan: satu pendek, satu panjang.", j(KATABA, w(("ك","aa"),("ت","k"),("ب","d"))), "kataba, kaatibu", "Kedua-dua betul; mad 2 harakat tepat"),
   lisan(3, "Baca ketiga-tiga perkataan, dari kanan ke kiri.", j(w(("س","aa"),("ر","f")), w(("ع","aa"),("د","f")), w(("ط","aa"),("ر","f"))), "saaro, 'aada, thooro", "Ketiga-tiga betul tanpa mengeja"),
   lisan(4, "Baca perkataan bersukun dan bermad ini.", YALAMUUNA, "ya'lamuuna", "Betul; sukun jelas dan mad 2 harakat"),
  ],
 },
}

def build():
    allrows = [HEADERS]
    for s, d in SETS.items():
        for n, q in enumerate(d["kuiz"], 1): q["id"] = f"B04-{s}-K{n:02d}"; split(q)
        for n, q in enumerate(d["lisan"], 1): q["id"] = f"B04-{s}-L{n:02d}"
        data = {"bintang": "B4", "set": s, "topik": "Bacaan satu perkataan (huruf berbaris, tanwin, sukun dan mad tobi'ie)",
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
