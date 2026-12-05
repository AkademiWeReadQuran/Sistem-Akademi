"""Semak bank soalan ikut peraturan bacaan Sistem (Peperiksaan.gs, wereadquran-sistem b4b4d9e).
Guna: python3 scripts/semak_bank.py   (semak semua peperiksaan/B*/bank-soalan-rows.json)"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
def un(v): return v[1:] if isinstance(v, str) and v.startswith("'") else v
masalah = 0
for f in sorted(ROOT.glob("peperiksaan/B*/bank-soalan-rows.json")):
    rows = json.load(open(f)); hdr, data = rows[0], rows[1:]
    if len(hdr) != 16: print(f, "tajuk mesti 16 lajur (A-P)"); masalah += 1
    sets = {}
    for x in data:
        x = [un(v) for v in x]; sets.setdefault(x[1], []).append(x)
        pil = [str(p).strip() for p in x[8:12] if str(p).strip()]
        if x[4] == "objektif" and str(x[12]).strip() not in pil: print(x[0], "Jawapan tiada dalam Pilihan"); masalah += 1
        if x[4] == "padanan":
            items = [i.strip() for i in x[7].split(" | ")]
            pairs = dict(p.split("=", 1) for p in x[12].split("; "))
            if set(items) != set(pairs) or any(v.strip() not in pil for v in pairs.values()):
                print(x[0], "padanan tidak sepadan"); masalah += 1
    for s, l in sets.items():
        if len(l) != 20 or sum(1 for x in l if x[3] == "Kuiz") != 10:
            print(f.parent.name, "set", s, "mesti 20 soalan dengan 10 Kuiz"); masalah += 1
print("Masalah:", masalah); sys.exit(1 if masalah else 0)
