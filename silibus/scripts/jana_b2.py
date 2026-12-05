"""Jana 3 set peperiksaan Bintang 2 (huruf individu berbaris, tanwin, sukun)."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from jana_b1 import obj, pad, lisan, split, rows, to_html, HEADERS

OUT = pathlib.Path(__file__).resolve().parent.parent / "peperiksaan" / "B2"
F, K, D, FT, KT, DT, S = "َ", "ِ", "ُ", "ً", "ٍ", "ٌ", "ْ"
A = "ا"  # alif

SUKUN = "Bacaan sukun memerlukan huruf berbaris sebelumnya (contoh gaya Iqra'). Sahkan format dua huruf ini sesuai untuk B2."
FTN = "Fathatain ditulis dengan alif (gaya mushaf). Sahkan sama ada B2 guna tulisan ini atau tanpa alif."
BACA = "Baca dengan betul (bunyi dan makhraj) tanpa bantuan guru"

SETS = {
 "A": {
  "kuiz": [
   obj(1, 1, "Apa nama baris pada huruf ini?  ب" + F, ["Fathah", "Kasrah", "Dhommah", "Sukun"], "Fathah", "Fathah: garis condong di atas huruf, bunyi 'a'."),
   obj(2, 1, "Apa nama baris pada huruf ini?  ت" + DT, ["Dhommatain", "Dhommah", "Fathatain", "Kasratain"], "Dhommatain", "Dua dhommah = dhommatain (tanwin), bunyi 'un'."),
   obj(3, 2, "Baris manakah ditulis di BAWAH huruf?", ["Kasrah", "Fathah", "Dhommah", "Sukun"], "Kasrah", "Kasrah ditulis di bawah huruf, bunyi 'i'."),
   obj(4, 2, "Apa bacaan huruf ini?  د" + D, ["du", "da", "di", "dun"], "du", "Dal berbaris dhommah dibaca 'du'."),
   obj(5, 3, "Tekan bacaan 'mi'.", ["م" + K, "م" + F, "م" + D, "م" + KT], "م" + K, "Mim berbaris kasrah dibaca 'mi'. Mim kasratain dibaca 'min'."),
   obj(6, 3, "Apa bacaan huruf ini?  ك" + DT, ["kun", "ku", "kan", "kin"], "kun", "Kaf dhommatain dibaca 'kun'."),
   obj(7, 3, "Huruf manakah BERTANWIN?", ["س" + KT, "س" + K, "س" + F, "س" + S], "س" + KT, "Dua kasrah (kasratain) ialah tanwin, bunyi 'sin'."),
   obj(8, 4, "Tekan bacaan 'ab'.", ["أ" + F + "ب" + S, "أ" + F + "ب" + F, "أ" + F + "ب" + K, "أ" + D + "ب" + S], "أ" + F + "ب" + S, "Ba bersukun dimatikan: 'ab'.", True, SUKUN),
   obj(9, 4, "Tekan bacaan 'khi'.", ["خ" + K, "ح" + K, "ه" + K, "خ" + F], "خ" + K, "Kho berbaris kasrah: 'khi'. Ha dan Ha Bulat berbunyi 'hi'."),
   pad(4, "Padankan huruf dengan bacaannya.", {"ج" + F: "ja", "ج" + K: "ji", "ج" + D: "ju"}, "Fathah 'a', kasrah 'i', dhommah 'u'."),
  ],
  "lisan": [
   lisan(1, "Baca huruf berbaris ini.", "ص" + F, "sho", BACA),
   lisan(1, "Baca huruf berbaris ini.", "ع" + K, "'i", BACA),
   lisan(1, "Baca huruf berbaris ini.", "ق" + D, "qu", BACA),
   lisan(2, "Baca ketiga-tiga huruf, dari kanan ke kiri.", "  ".join(["ر" + F, "ر" + K, "ر" + D]), "ro, ri, ru", "Ketiga-tiga betul"),
   lisan(3, "Baca huruf bertanwin ini, dari kanan ke kiri.", "  ".join(["ب" + FT + A, "ب" + KT, "ب" + DT]), "ban, bin, bun", "Ketiga-tiga betul, dengung tanwin jelas", True, FTN),
   lisan(4, "Baca kedua-dua huruf. Bunyi mesti berbeza.", "  ".join(["س" + F, "ص" + F]), "sa, sho", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Baca kedua-dua huruf. Bunyi mesti berbeza.", "  ".join(["ح" + D, "ه" + D]), "hu (Ha), hu (Ha Bulat)", "Kedua-dua betul dan makhraj jelas berbeza"),
   lisan(3, "Baca huruf bersukun ini, dari kanan ke kiri.", "  ".join(["أ" + F + "م" + S, "إ" + K + "ن" + S]), "am, in", "Kedua-dua betul, huruf sukun dimatikan", True, SUKUN),
   lisan(3, "Baca huruf berbaris ini, dari kanan ke kiri.", "  ".join(["ج" + F, "د" + K, "ز" + D, "ط" + F, "غ" + K]), "ja, di, zu, tho, ghi", "Semua 5 betul tanpa bantuan"),
   lisan(4, "Baca huruf berbaris dan bertanwin ini, dari kanan ke kiri.", "  ".join(["ف" + D, "ف" + DT, "ل" + K, "ل" + KT]), "fu, fun, li, lin", "Semua 4 betul; beza baris dan tanwin jelas"),
  ],
 },
 "B": {
  "kuiz": [
   obj(1, 1, "Apa nama baris pada huruf ini?  ن" + K, ["Kasrah", "Fathah", "Dhommah", "Kasratain"], "Kasrah", "Kasrah: garis condong di bawah huruf, bunyi 'i'."),
   obj(2, 1, "Apa nama tanda pada huruf ini?  ل" + S, ["Sukun", "Fathah", "Dhommah", "Tanwin"], "Sukun", "Sukun: bulatan kecil di atas huruf; huruf dimatikan."),
   obj(3, 2, "Baris manakah berbunyi 'u'?", ["Dhommah", "Fathah", "Kasrah", "Sukun"], "Dhommah", "Dhommah berbunyi 'u'."),
   obj(4, 2, "Apa bacaan huruf ini?  ز" + F, ["za", "zi", "zu", "zan"], "za", "Zai berbaris fathah dibaca 'za'."),
   obj(5, 3, "Tekan bacaan 'tu'.", ["ت" + D, "ت" + F, "ت" + K, "ت" + DT], "ت" + D, "Ta dhommah dibaca 'tu'. Ta dhommatain dibaca 'tun'."),
   obj(6, 3, "Apa bacaan huruf ini?  ه" + KT, ["hin", "hi", "han", "hun"], "hin", "Ha Bulat kasratain dibaca 'hin'."),
   obj(7, 3, "Huruf manakah BERSUKUN?", ["م" + S, "م" + F, "م" + DT, "م" + K], "م" + S, "Bulatan kecil di atas huruf ialah sukun."),
   obj(8, 4, "Tekan bacaan 'ud'.", ["أ" + D + "د" + S, "أ" + D + "د" + D, "أ" + F + "د" + S, "إ" + K + "د" + S], "أ" + D + "د" + S, "Hamzah dhommah + Dal sukun: 'ud'.", True, SUKUN),
   obj(9, 4, "Tekan bacaan 'tho'.", ["ط" + F, "ت" + F, "ظ" + F, "ط" + K], "ط" + F, "Tho (ط) tebal; Ta (ت) nipis; Zho (ظ) bunyi lain."),
   dict(pad(4, "Padankan huruf dengan bacaannya.", {"ق" + FT + A: "qon", "ق" + KT: "qin", "ق" + DT: "qun"}, "Tanwin: 'an', 'in', 'un'."), perlu_semakan_guru=True, sebab_semakan=FTN),
  ],
  "lisan": [
   lisan(1, "Baca huruf berbaris ini.", "ث" + F, "tsa", BACA),
   lisan(1, "Baca huruf berbaris ini.", "ض" + K, "dhi", BACA),
   lisan(1, "Baca huruf berbaris ini.", "غ" + D, "ghu", BACA),
   lisan(2, "Baca ketiga-tiga huruf, dari kanan ke kiri.", "  ".join(["ش" + F, "ش" + K, "ش" + D]), "sya, syi, syu", "Ketiga-tiga betul"),
   lisan(3, "Baca huruf bertanwin ini, dari kanan ke kiri.", "  ".join(["د" + FT + A, "د" + KT, "د" + DT]), "dan, din, dun", "Ketiga-tiga betul, dengung tanwin jelas", True, FTN),
   lisan(4, "Baca kedua-dua huruf. Bunyi mesti berbeza.", "  ".join(["ذ" + F, "ز" + F]), "dza, za", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Baca kedua-dua huruf. Bunyi mesti berbeza.", "  ".join(["ع" + F, "أ" + F]), "'a ('Ain), a (Hamzah)", "Kedua-dua betul dan makhraj jelas berbeza"),
   lisan(3, "Baca huruf bersukun ini, dari kanan ke kiri.", "  ".join(["أ" + F + "ل" + S, "أ" + D + "ف" + S]), "al, uf", "Kedua-dua betul, huruf sukun dimatikan", True, SUKUN),
   lisan(3, "Baca huruf berbaris ini, dari kanan ke kiri.", "  ".join(["ب" + K, "خ" + F, "ر" + D, "ك" + K, "ي" + F]), "bi, kho, ru, ki, ya", "Semua 5 betul tanpa bantuan"),
   lisan(4, "Baca huruf berbaris dan bertanwin ini, dari kanan ke kiri.", "  ".join(["و" + F, "و" + FT + A, "ح" + D, "ح" + DT]), "wa, wan, hu, hun", "Semua 4 betul; beza baris dan tanwin jelas", True, FTN),
  ],
 },
 "C": {
  "kuiz": [
   obj(1, 1, "Apa nama baris pada huruf ini?  ف" + D, ["Dhommah", "Fathah", "Kasrah", "Dhommatain"], "Dhommah", "Dhommah: seperti wau kecil di atas huruf, bunyi 'u'."),
   obj(2, 1, "Apa nama baris pada huruf ini?  ج" + KT, ["Kasratain", "Kasrah", "Fathatain", "Sukun"], "Kasratain", "Dua kasrah = kasratain (tanwin), bunyi 'in'."),
   obj(3, 2, "Huruf bersukun dibaca bagaimana?", ["Dimatikan (tiada vokal)", "Dibaca 'a'", "Dibaca 'i'", "Dibaca 'un'"], "Dimatikan (tiada vokal)", "Sukun mematikan bunyi huruf."),
   obj(4, 2, "Apa bacaan huruf ini?  س" + K, ["si", "sa", "su", "sin"], "si", "Sin berbaris kasrah dibaca 'si'."),
   obj(5, 3, "Tekan bacaan 'na'.", ["ن" + F, "ن" + K, "ن" + D, "ن" + FT + A], "ن" + F, "Nun fathah dibaca 'na'. Dengan tanwin dibaca 'nan'."),
   obj(6, 3, "Apa bacaan huruf ini?  ع" + DT, ["'un", "'u", "'an", "'in"], "'un", "'Ain dhommatain dibaca ''un'."),
   obj(7, 3, "Huruf manakah berbaris FATHAH?", ["ي" + F, "ي" + K, "ي" + D, "ي" + S], "ي" + F, "Fathah: garis di atas huruf."),
   obj(8, 4, "Tekan bacaan 'is'.", ["إ" + K + "س" + S, "إ" + K + "س" + K, "أ" + F + "س" + S, "إ" + K + "ص" + S], "إ" + K + "س" + S, "Hamzah kasrah + Sin sukun: 'is'. Shod bunyi tebal.", True, SUKUN),
   obj(9, 4, "Tekan bacaan 'zho'.", ["ظ" + F, "ز" + F, "ذ" + F, "ض" + F], "ظ" + F, "Zho (ظ) tebal; Zai dan Dzal nipis; Dhod bunyi lain."),
   pad(4, "Padankan huruf dengan bacaannya.", {"ت" + F: "ta", "ت" + KT: "tin", "ت" + D: "tu"}, "Baris tunggal tanpa 'n'; tanwin berbunyi 'n'."),
  ],
  "lisan": [
   lisan(1, "Baca huruf berbaris ini.", "ح" + F, "ha", BACA),
   lisan(1, "Baca huruf berbaris ini.", "ظ" + K, "zhi", BACA),
   lisan(1, "Baca huruf berbaris ini.", "ك" + D, "ku", BACA),
   lisan(2, "Baca ketiga-tiga huruf, dari kanan ke kiri.", "  ".join(["ل" + F, "ل" + K, "ل" + D]), "la, li, lu", "Ketiga-tiga betul"),
   lisan(3, "Baca huruf bertanwin ini, dari kanan ke kiri.", "  ".join(["م" + FT + A, "م" + KT, "م" + DT]), "man, min, mun", "Ketiga-tiga betul, dengung tanwin jelas", True, FTN),
   lisan(4, "Baca kedua-dua huruf. Bunyi mesti berbeza.", "  ".join(["ت" + F, "ط" + F]), "ta, tho", "Kedua-dua betul dan bunyi jelas berbeza"),
   lisan(4, "Baca kedua-dua huruf. Bunyi mesti berbeza.", "  ".join(["ك" + F, "ق" + F]), "ka, qo", "Kedua-dua betul dan makhraj jelas berbeza"),
   lisan(3, "Baca huruf bersukun ini, dari kanan ke kiri.", "  ".join(["أ" + F + "خ" + S, "أ" + D + "ق" + S]), "akh, uq", "Kedua-dua betul, huruf sukun dimatikan", True, SUKUN),
   lisan(3, "Baca huruf berbaris ini, dari kanan ke kiri.", "  ".join(["ه" + F, "ث" + K, "ص" + D, "و" + K, "ء" + F]), "ha, tsi, shu, wi, a", "Semua 5 betul tanpa bantuan"),
   lisan(4, "Baca huruf berbaris dan bertanwin ini, dari kanan ke kiri.", "  ".join(["ر" + K, "ر" + KT, "س" + D, "س" + DT]), "ri, rin, su, sun", "Semua 4 betul; beza baris dan tanwin jelas"),
  ],
 },
}

DISAHKAN = {SUKUN, FTN}  # 23/11/2026: Cikgu sahkan sukun dua huruf (أَبْ) dan fathatain dengan alif

def build():
    allrows = [HEADERS]
    for d in SETS.values():
        for q in d["kuiz"] + d["lisan"]:
            if q.get("sebab_semakan") in DISAHKAN:
                q["perlu_semakan_guru"] = False; q.pop("sebab_semakan")
    for s, d in SETS.items():
        for n, q in enumerate(d["kuiz"], 1): q["id"] = f"B02-{s}-K{n:02d}"; split(q)
        for n, q in enumerate(d["lisan"], 1): q["id"] = f"B02-{s}-L{n:02d}"
        data = {"bintang": "B2", "set": s, "topik": "Huruf individu berbaris (fathah, kasrah, dhommah, tanwin, sukun)",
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
