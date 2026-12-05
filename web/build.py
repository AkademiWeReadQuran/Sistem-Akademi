#!/usr/bin/env python3
"""Jana website statik Akademi WeReadQuran ke folder dist/.

Guna: python3 build.py
Semua teks ada dalam src/content.py. Jangan ubah fail dalam dist/ secara terus.
"""
import json, os, shutil, sys
from html import escape as e
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).parent
sys.path.insert(0, str(ROOT / "src"))
from content import (CONFIG, YURAN, BINTANG, KUIZ, TIPS, T, EXTRA, LEGAL, GURU, PAGES,  # noqa: E402
                     ELAUN_PERATUS, ELAUN_PERCUBAAN)

DIST = ROOT / "dist"
CSS = (ROOT / "src" / "style.css").read_text()
# Fon disimpan sendiri (tiada permintaan ke Google Fonts). FONTDIR diganti ikut kedalaman halaman.
FONTS_CSS = (ROOT / "src" / "assets" / "fonts" / "fonts.css").read_text()
# BASE_URL (env) mengatasi CONFIG["base_url"], cth. GitHub Pages: https://akademiwereadquran.github.io/sistem-akademi
BASE = (os.environ.get("BASE_URL") or CONFIG["base_url"]).rstrip("/") + "/"
# Pratonton (noindex) selagi CONFIG["sudah_launch"] False, atau bila PREVIEW=1
PREVIEW = os.environ.get("PREVIEW") == "1" or not CONFIG.get("sudah_launch", False)
# "noindex" sahaja (tanpa nofollow) supaya bot pratonton pautan masih boleh mengambil og:image
NOINDEX = '<meta name="robots" content="noindex">\n' if PREVIEW else ""

# Ikon garisan: grid 24px, garisan 1.6px, hujung bulat (gaya Kit Ikon WRQ)
ICONS = {
    "user": '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.8-3.7 3.6-5.6 7.2-5.6s6.4 1.9 7.2 5.6"/>',
    "home": '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.8 9.6V20h12.4V9.6"/><path d="M10 20v-5h4v5"/>',
    "star": '<path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/>',
    "badge": '<circle cx="12" cy="9.5" r="5.5"/><path d="m8.8 14-1.3 6.4 4.5-2.4 4.5 2.4-1.3-6.4"/>',
    "play": '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11" r=".6"/><circle cx="17.2" cy="13" r=".6"/>',
    "people": '<circle cx="8.5" cy="8.5" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 19c.6-3 2.8-4.6 5.5-4.6S13.4 16 14 19"/><path d="M14.6 14.6c2.6-.4 5.6.8 6.4 4.4"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "video": '<rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="m16 10.5 5-3v9l-5-3"/>',
    "globe": '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5Z"/>',
    "check": '<path d="m5 12.5 4.2 4.2L19 7"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "lock": '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/>',
    "form": '<rect x="4.5" y="3.5" width="15" height="17" rx="2.5"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4"/>',
    "calendar": '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    "book": '<path d="M12 6.5c-1.8-1.4-4.6-2-7.5-1.8v13c2.9-.2 5.7.4 7.5 1.8 1.8-1.4 4.6-2 7.5-1.8v-13c-2.9-.2-5.7.4-7.5 1.8Z"/><path d="M12 6.5v13"/>',
    "chat": '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z"/>',
}
STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8Z"/></svg>'
STAR_OFF = STAR.replace("<svg ", '<svg class="off" ')
WA_SVG = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9a8.1 8.1 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3a8.1 8.1 0 1 1 6.7 3.6Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>')
WA_SVG_SM = WA_SVG.replace("<svg ", '<svg style="width:18px;height:18px;fill:currentColor" ')
SLUG = {"silibus": "syl", "syllabus": "syl", "yuran": "fee", "fees": "fee",
        "kuiz-bintang": "quiz", "star-quiz": "quiz"}


def icon(name):
    return f'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>'


def wa_link(text):
    return f"https://wa.me/{CONFIG['whatsapp']}?text={quote(text)}"


# WhatsApp dikunci selagi nombor contoh belum diganti
WA_READY = CONFIG["whatsapp"] not in ("", "60000000000")


def locked(label, lang, cls="btn-gold"):
    """Butang yang fungsinya belum dibina: dipaparkan berkunci dengan tanda 'Akan datang'."""
    x = EXTRA[lang]
    return (f'<span class="btn {cls} is-locked" role="link" aria-disabled="true" title="{e(x["locked"])}">'
            f'{icon("lock")}{e(label)}<em>{e(x["locked"])}</em></span>')


def wa_btn(label, text, lang, cls="btn-ghost"):
    if WA_READY:
        return f'<a class="btn {cls}" href="{wa_link(text)}">{WA_SVG_SM}{e(label)}</a>'
    return locked(label, lang, cls)


# PORTAL_URL (env) untuk ujian tempatan sahaja
PORTAL = os.environ.get("PORTAL_URL") or CONFIG.get("portal_url", "")


def login_label(lang):
    """Sehingga Portal Ibu Bapa siap, hanya guru boleh guna portal."""
    x = EXTRA[lang]
    return x["login"] if CONFIG.get("portal_ibubapa") else x["login_guru"]


def login_btn(lang, cls):
    """Butang Log Masuk: pautan ke portal Sistem (tab baharu) jika URL ada, jika tidak berkunci."""
    if PORTAL:
        return f'<a class="btn {cls}" href="{e(PORTAL)}" target="_blank" rel="noopener">{icon("user")}{e(login_label(lang))}</a>'
    return locked(login_label(lang), lang, cls)


def trial_link(t, cur="", lang="bm"):
    """Butang percubaan menghala ke borang daftar di laman utama."""
    return CONFIG["form_percubaan"] or (rel(cur, PAGES["home"][lang]) + "#daftar")


def rel(from_path, to_path):
    """Pautan relatif supaya laman boleh dibuka terus dari fail atau mana-mana hos."""
    return ("../" * from_path.count("/")) + (to_path or "") or "./"


def nav_href(lang, slug, cur):
    if slug.startswith("#"):
        return rel(cur, PAGES["home"][lang]) + slug
    return rel(cur, PAGES[SLUG[slug]][lang])


def masa(minit, t):
    if minit < 60:
        return f"{minit} {t['minit']}"
    return f"{minit // 60} {t['jam']}" + (f" {minit % 60} {t['minit']}" if minit % 60 else "")


def layout(lang, page_key, title, desc, body, extra_head="", extra_js="", og=None):
    t = T[lang]
    cur = PAGES[page_key][lang]
    other = "en" if lang == "bm" else "bm"
    alt = PAGES[page_key][other]
    a = rel(cur, "assets/")
    nav = "".join(
        f'<a href="{nav_href(lang, s, cur)}"' + (' aria-current="page"' if SLUG.get(s) == page_key else "")
        + f">{e(label)}</a>" for label, s in t["nav"])
    home = rel(cur, PAGES["home"][lang])
    footer_nav = "".join(f'<a href="{nav_href(lang, s, cur)}">{e(l)}</a>' for l, s in t["nav"])
    x = EXTRA[lang]
    login_foot = (f'<a href="{e(PORTAL)}" target="_blank" rel="noopener">{e(login_label(lang))}</a>' if PORTAL
                  else f'<span class="lk">{icon("lock")}{e(login_label(lang))}</span>')
    # Menu telefon: butang di header disembunyikan, jadi Log Masuk ditambah dalam menu
    nav_login = (f'<a class="nav-login" href="{e(PORTAL)}" target="_blank" rel="noopener">{e(login_label(lang))}</a>'
                 if PORTAL else "")
    wa_foot = (f'<a href="{wa_link(t["wa_text"])}">WhatsApp</a>' if WA_READY
               else f'<span class="lk">{icon("lock")}WhatsApp</span>')
    wa_float = (f'<a class="wa-float" href="{wa_link(t["wa_text"])}" aria-label="{e(t["wa_float"])}">{WA_SVG}<span>{e(t["wa_float"])}</span></a>'
                if WA_READY else "")
    org = {"@context": "https://schema.org", "@type": "EducationalOrganization",
           "name": "WeReadQuran Akademi", "url": BASE, "logo": BASE + "assets/logo-penuh.webp",
           "description": T[lang]["home_desc"], "areaServed": "MY", "availableLanguage": ["ms", "en"]}
    return f"""<!doctype html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{NOINDEX}<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}{cur}">
<link rel="alternate" hreflang="{T[lang]['lang']}" href="{BASE}{cur}">
<link rel="alternate" hreflang="{T[other]['lang']}" href="{BASE}{alt}">
<link rel="alternate" hreflang="x-default" href="{BASE}{PAGES[page_key]['bm']}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{BASE}{cur}">
<meta property="og:image" content="{BASE}assets/{og or ('og-' + lang + '.jpg')}">
<meta property="og:image:secure_url" content="{BASE}assets/{og or ('og-' + lang + '.jpg')}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="WeReadQuran Akademi">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="WeReadQuran Akademi">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:locale" content="{t['locale']}">
<meta name="theme-color" content="#1D3725">
<link rel="icon" type="image/png" href="{a}favicon.png">
<link rel="apple-touch-icon" href="{a}apple-touch-icon.png">
<link rel="preload" href="{a}fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{a}fonts/poppins-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>{FONTS_CSS.replace("FONTDIR", a + "fonts")}{CSS}</style>
<script type="application/ld+json">{json.dumps(org, ensure_ascii=False)}</script>
{extra_head}
</head>
<body>
<a class="skip" href="#isi">Skip</a>
<header class="hdr"><div class="wrap"><div class="hdr-card">
  <a class="logo" href="{home}"><img src="{a}logo-emblem-96.webp" alt="" width="44" height="38"><span><small>AKADEMI</small><b>WeRead<span>Quran</span></b></span></a>
  <nav class="nav" id="nav">{nav}{nav_login}<a class="lang" href="{rel(cur, alt)}" hreflang="{T[other]['lang']}">{icon('globe')}{e(t['switch_label'])}</a></nav>
  <div class="hdr-act">{login_btn(lang, 'btn-ghost btn-sm btn-login')}<a class="btn btn-green btn-sm" href="{trial_link(t, cur, lang)}">{e(x['cta_header'])}</a></div>
  <button class="menu-btn" aria-label="{e(t['menu'])}" aria-expanded="false" aria-controls="nav">{icon('menu')}</button>
</div></div></header>
<main id="isi">
{body}
</main>
<footer class="ftr"><div class="wrap">
  <div class="cols">
    <div><div class="brand"><img src="{a}logo-emblem-96.webp" alt="" width="52" height="45"><b>WeRead<span>Quran</span> Akademi</b></div><p>{e(x['footer_about'])}</p></div>
    <div><h2 class="ftr-h">{e(t['footer_explore'])}</h2><nav>{footer_nav}</nav></div>
    <div><h2 class="ftr-h">{e(x['footer_more'])}</h2><nav>{wa_foot}{login_foot}<a href="{rel(cur, PAGES['guru'][lang])}">{e(x['join'])}</a><a href="{rel(cur, PAGES['legal'][lang])}">{e(x['terms'])}</a></nav></div>
  </div>
  <p class="copy">© {CONFIG['tahun']} {e(CONFIG['ssm'])}. {e(t['footer_rights'])}</p>
</div></footer>
{wa_float}
<script>
(function(){{var b=document.querySelector('.menu-btn'),n=document.getElementById('nav');
b.addEventListener('click',function(){{var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)}});
n.addEventListener('click',function(ev){{if(ev.target.closest('a')){{n.classList.remove('open');b.setAttribute('aria-expanded',false)}}}})}})();
{extra_js}
</script>
</body>
</html>
"""


def fee_table(t):
    th = "".join(f"<th>{e(h)}</th>" for h in t["fee_th"])
    rows = "".join(
        f"<tr><td>{anak} {t['anak']}</td><td>{masa(minit, t)}</td>"
        f"<td class='rm'>RM{bm}<small>{t['per_bulan']}</small></td>"
        f"<td class='rm'>RM{en}<small>{t['per_bulan']}</small></td></tr>"
        for anak, minit, bm, en in YURAN)
    return (f'<div class="table-wrap"><table><thead><tr>{th}</tr></thead><tbody>{rows}</tbody></table></div>'
            f'<p class="small" style="margin-top:12px">{e(t["fee_7"])}</p>')


def fee_plans(lang):
    """Kad harga dengan togol bahasa. Harga BM dipapar secara lalai (boleh dibaca tanpa JS)."""
    t = T[lang]
    cards = ""
    for i, name in enumerate(t["tiers"]):
        rows = ""
        for anak, minit, bm, en in YURAN[i * 2:i * 2 + 2]:
            unit = t["anak"]
            rows += (f'<div class="price-row"><span class="who">{anak} {unit}</span>'
                     f'<span class="price"><span class="price-bm">RM{bm}</span><span class="price-en">RM{en}</span>'
                     f'<small>{t["per_bulan"]}</small></span></div>')
        minit = YURAN[i * 2][1]
        cards += (f'<div class="plan"><h3>{e(name)}</h3><p class="meta">{e(t["tier_note"].format(m=masa(minit, t)))}</p>{rows}</div>')
    b1, b2 = t["fee_toggle"]
    first_en = lang == "en"
    seg = (f'<div class="seg" role="group" aria-label="{e(b1)} / {e(b2)}">'
           f'<button type="button" data-l="bm" aria-pressed="{str(not first_en).lower()}">{e(b1)}</button>'
           f'<button type="button" data-l="en" aria-pressed="{str(first_en).lower()}">{e(b2)}</button></div>')
    incl = "".join(f"<span>{icon('check')}{e(x)}</span>" for x in t["fee_incl"])
    cls = "plans-wrap lang-en" if first_en else "plans-wrap"
    return (f'{seg}<div class="{cls}" id="plans"><div class="plans">{cards}</div></div>'
            f'<div class="incl"><b>{e(t["fee_incl_h"])}:</b>{incl}</div>'
            f'<p class="small" style="margin-top:14px">{e(t["fee_7"])}</p>')


SEG_JS = """(function(){var w=document.getElementById('plans');if(!w)return;
document.querySelectorAll('.seg button').forEach(function(b){b.addEventListener('click',function(){
document.querySelectorAll('.seg button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
w.classList.toggle('lang-en',b.dataset.l==='en')})})})();"""


# BORANG_URL (env) untuk ujian tempatan sahaja
if os.environ.get("BORANG_URL"):
    CONFIG["borang_url"] = os.environ["BORANG_URL"]
FORM_READY = bool(CONFIG.get("borang_url"))


def form_html(lang):
    x = EXTRA[lang]
    def chips(name, opts, typ="radio"):
        return '<div class="chips">' + "".join(
            f'<label><input type="{typ}" name="{name}" value="{e(o)}"><span>{e(o)}</span></label>' for o in opts) + "</div>"
    req = "<i>*</i>"
    err = lambda k: f'<span class="ferr" data-for="{k}" aria-live="polite" hidden></span>'
    submit = (f'<button type="submit" class="btn btn-green" id="f-submit">{e(x["f_submit"])}</button>'
              if FORM_READY else f'{locked(x["f_submit"], lang, "btn-green")}<span class="small">{e(x["f_locked_note"])}</span>')
    jopt = "".join(f'<option value="{e(o)}">{e(o)}</option>' for o in x["f_an_jantina_opt"])
    tahap = "".join(f'<option value="{e(o)}">' for o in x["f_an_tahap_opt"])
    # Templat satu baris anak (diklon oleh JS ikut bilangan anak). "__" diganti dengan nombor baris.
    tpl = f"""<template id="anak-tpl"><div class="anak-row">
  <div class="anak-head"><b class="anak-t"></b><button type="button" class="anak-rm">{e(x['f_an_remove'])}</button></div>
  <div class="anak-grid">
    <div class="field an-wide"><label for="an-nama-__">{e(x['f_an_nama'])}{req}</label><input id="an-nama-__" class="an-nama" type="text" maxlength="100" autocomplete="off" placeholder="{e(x['f_an_nama_ph'])}"></div>
    <div class="field"><label for="an-tahun-__">{e(x['f_an_tahun'])}{req}</label><input id="an-tahun-__" class="an-tahun" type="text" inputmode="numeric" maxlength="4" placeholder="{e(x['f_an_tahun_ph'])}"></div>
    <div class="field"><label for="an-jantina-__">{e(x['f_an_jantina'])}{req}</label><select id="an-jantina-__" class="an-jantina"><option value="">—</option>{jopt}</select></div>
    <div class="field an-wide"><label for="an-tahap-__">{e(x['f_an_tahap'])}</label><input id="an-tahap-__" class="an-tahap" type="text" maxlength="60" list="tahap-list" placeholder="{e(x['f_an_tahap_ph'])}"></div>
  </div></div></template><datalist id="tahap-list">{tahap}</datalist>"""
    return f"""<form class="fgrid" id="daftar-form" novalidate>
  <div class="field"><label for="f-nama">{e(x['f_nama'])}{req}</label><input id="f-nama" name="nama" type="text" maxlength="100" placeholder="{e(x['f_nama_ph'])}" autocomplete="name">{err('nama')}</div>
  <div class="field"><label for="f-tel">{e(x['f_tel'])}{req}</label><input id="f-tel" name="telefon" type="tel" maxlength="20" placeholder="{e(x['f_tel_ph'])}" autocomplete="tel">{err('telefon')}</div>
  <div class="field full"><label for="f-email">{e(x['f_email'])}</label><input id="f-email" name="email" type="email" maxlength="120" placeholder="{e(x['f_email_ph'])}" autocomplete="email">{err('email')}</div>
  <fieldset class="field full"><legend>{e(x['f_anak'])}{req}</legend>{chips('anak', x['f_anak_opt'])}{err('anak')}</fieldset>
  <fieldset class="field full anak-box" id="anak-box" hidden><legend>{e(x['f_an_h'])}{req}</legend>
    <div id="anak-rows"></div>
    <button type="button" class="btn btn-ghost btn-sm" id="anak-add">+ {e(x['f_an_add'])}</button>
    {err('butiran')}{tpl}
  </fieldset>
  <fieldset class="field"><legend>{e(x['f_bahasa'])}{req}</legend>{chips('bahasa', x['f_bahasa_opt'])}{err('bahasa')}</fieldset>
  <fieldset class="field"><legend>{e(x['f_jantina'])}</legend>{chips('jantina', x['f_jantina_opt'])}</fieldset>
  <fieldset class="field full"><legend>{e(x['f_waktu'])}</legend>{chips('waktu', x['f_waktu_opt'], 'checkbox')}</fieldset>
  <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="notis">{e(x['f_notis'])} <a href="{rel(PAGES['home'][lang], PAGES['legal'][lang])}">{e(x['terms'])}</a></p>
  <label class="consent"><input type="checkbox" name="setuju"> {e(x['f_pdpa'])}</label>
  {err('setuju')}
  <div class="form-foot">{submit}<span class="ferr" id="f-general" hidden></span></div>
</form>
<div class="form-ok" id="daftar-ok" hidden><h3>{e(x['f_ok_h'])}</h3><p>{e(x['f_ok_p'])}</p>
  <a class="btn btn-wa" id="ok-wa" href="{wa_link(T[lang]['wa_text'])}">{WA_SVG_SM}{e(x['f_ok_wa'])}</a></div>"""


def form_js(lang):
    if not FORM_READY:
        return ""
    x = EXTRA[lang]
    cfg = {"url": CONFIG["borang_url"], "lang": lang, "err": x["f_err"], "sending": x["f_sending"],
           "submit": x["f_submit"], "wa": wa_link(""), "waText": x["f_ok_wa_text"], "unit": T[lang]["anak"],
           "row": x["f_an_row"], "self": x["f_an_self"], "male": x["f_an_jantina_opt"][0], "female": x["f_an_jantina_opt"][1]}
    return r"""(function(){var C=%s,f=document.getElementById('daftar-form');if(!f)return;
var box=document.getElementById('anak-box'),rows=document.getElementById('anak-rows'),tpl=document.getElementById('anak-tpl'),
add=document.getElementById('anak-add'),MAX=6,YR=new Date().getFullYear();
function q(r,c){return r.querySelector(c)}
function data(){return [].map.call(rows.children,function(r){return {nama:q(r,'.an-nama').value,tahun:q(r,'.an-tahun').value,
jantina:q(r,'.an-jantina').value,tahap:q(r,'.an-tahap').value,manual:r.dataset.manual||''}})}
function render(n,adult,d){d=d||data();rows.innerHTML='';
for(var i=0;i<n;i++){var c=tpl.content.cloneNode(true),r=c.firstElementChild,v=d[i]||{};
[].forEach.call(r.querySelectorAll('[id],[for]'),function(el){['id','for'].forEach(function(a){if(el.hasAttribute(a))el.setAttribute(a,el.getAttribute(a).replace('__',i))})});
q(r,'.anak-t').textContent=adult?C.self:C.row.replace('{n}',i+1);
q(r,'.an-nama').value=v.nama||'';q(r,'.an-tahun').value=v.tahun||'';q(r,'.an-jantina').value=v.jantina||'';q(r,'.an-tahap').value=v.tahap||'';
if(v.manual)r.dataset.manual=v.manual;q(r,'.anak-rm').hidden=adult||n<2;rows.appendChild(r)}
box.hidden=n<1;add.hidden=adult||n>=MAX}
function pick(n){var el=f.querySelector('[name="anak"][value="'+n+'"]');if(el)el.checked=true}
[].forEach.call(f.querySelectorAll('[name="anak"]'),function(el){el.addEventListener('change',function(){
var adult=!/^\d$/.test(el.value);render(adult?1:+el.value,adult)})});
add.addEventListener('click',function(){var d=data();if(d.length>=MAX)return;d.push({});pick(d.length);render(d.length,false,d);
var l=rows.lastElementChild;if(l)q(l,'.an-nama').focus()});
rows.addEventListener('click',function(ev){var b=ev.target.closest('.anak-rm');if(!b)return;
var r=b.closest('.anak-row'),i=[].indexOf.call(rows.children,r),d=data();d.splice(i,1);pick(d.length);render(d.length,false,d)});
rows.addEventListener('input',function(ev){var t=ev.target;t.classList.remove('bad');if(!t.classList.contains('an-nama'))return;
var r=t.closest('.anak-row');if(r.dataset.manual)return;var n=' '+t.value.toUpperCase().replace(/\s+/g,' ')+' ';
var s=q(r,'.an-jantina');if(/ (BINTI|BT\.?) /.test(n))s.value=C.female;else if(/ (BIN|B\.) /.test(n))s.value=C.male});
rows.addEventListener('change',function(ev){ev.target.classList.remove('bad');if(ev.target.classList.contains('an-jantina'))ev.target.closest('.anak-row').dataset.manual='1'});
rows.addEventListener('focusout',function(ev){var t=ev.target;if(t.classList.contains('an-nama'))t.value=t.value.toUpperCase().replace(/\s+/g,' ').trim()});
function show(k,on){var el=f.querySelector('.ferr[data-for="'+k+'"]');if(el){el.textContent=on?C.err[k]:'';el.hidden=!on}}
function val(n){var el=f.querySelector('[name="'+n+'"]:checked')||f.elements[n];return el&&el.value?el.value.trim():''}
f.addEventListener('submit',function(ev){ev.preventDefault();
var butiran=data().map(function(a){return {nama:a.nama.toUpperCase().replace(/\s+/g,' ').trim(),tahun:a.tahun.trim(),jantina:a.jantina,tahap:a.tahap.trim()}});
var badRow=null;[].forEach.call(rows.children,function(r,i){var a=butiran[i],y=+a.tahun;
var bn=a.nama.length<3,by=!/^\d{4}$/.test(a.tahun)||y<1930||y>YR,bj=!a.jantina;
q(r,'.an-nama').classList.toggle('bad',bn);q(r,'.an-tahun').classList.toggle('bad',by);q(r,'.an-jantina').classList.toggle('bad',bj);
if(!badRow&&(bn||by||bj))badRow=q(r,bn?'.an-nama':by?'.an-tahun':'.an-jantina')});
var d={nama:val('nama'),telefon:val('telefon').replace(/[^\d+]/g,''),email:val('email'),umur:'',
anak:val('anak'),bahasa:val('bahasa'),jantina:val('jantina'),bintang:'',lang:C.lang,butiran:butiran,
waktu:[].map.call(f.querySelectorAll('[name="waktu"]:checked'),function(i){return i.value}),
setuju:f.elements.setuju.checked,website:f.elements.website.value};
var bad={nama:d.nama.length<2,telefon:!/^\+?\d{9,13}$/.test(d.telefon),email:!!d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email),
anak:!d.anak,butiran:!!d.anak&&!!badRow,bahasa:!d.bahasa,setuju:!d.setuju},first=null;
Object.keys(bad).forEach(function(k){show(k,bad[k]);if(bad[k]&&!first)first=k});
var g=document.getElementById('f-general');g.hidden=true;
if(first){var t=first==='butiran'?badRow:f.querySelector('[name="'+first+'"]');if(t)t.focus();return}
var b=document.getElementById('f-submit');b.disabled=true;b.textContent=C.sending;
fetch(C.url,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(r){
if(r&&r.ok){f.hidden=true;var ok=document.getElementById('daftar-ok');ok.hidden=false;
var ak=/^\d$/.test(d.anak)?d.anak+' '+C.unit:d.anak;
document.getElementById('ok-wa').href=C.wa+encodeURIComponent(C.waText.replace('{nama}',d.nama).replace('{anak}',ak).replace('{bahasa}',d.bahasa));
ok.scrollIntoView({block:'center'});return}
var k=r&&r.error;if(k&&bad.hasOwnProperty(k)){show(k,true)}else{g.textContent=C.err[k==='rate'?'rate':'server'];g.hidden=false}
}).catch(function(){g.textContent=C.err.server;g.hidden=false}).then(function(){b.disabled=false;b.textContent=C.submit})});})();""" % json.dumps(cfg, ensure_ascii=False)


def page_home(lang):
    t, x = T[lang], EXTRA[lang]
    cur = PAGES["home"][lang]
    a = rel(cur, "assets/")
    rows = "".join(f'<div class="mock-row"><span>{e(k)}</span><span>{e(v)}</span></div>' for k, v in t["mock_rows"])
    mock = f"""<div class="mock" aria-hidden="true">
  <div class="mock-top"><span class="live">{e(t['mock_live'])}</span><span>{e(t['mock_meta'])}</span></div>
  <div class="mock-board"><h3>{e(t['mock_title'])}</h3><p>Google Meet</p>
    <div class="mock-letters"><span>بَ</span><span>بِ</span><span>بُ</span></div>
    <div class="mock-stars">{STAR * 2}{STAR_OFF * 8}</div></div>
  <div class="mock-rows">{rows}</div>
</div>"""
    stats = "".join(f'<div class="stat"><b>{e(n)}</b><span>{e(l)}</span></div>' for n, l in x["stats"])
    adv = "".join(f"<li>{e(v)}</li>" for v in x["adv"])
    step_ic = ["star", "form", "calendar", "chat"]
    steps = "".join(
        f'<li class="c{i}"><div class="step-line"><i></i><s></s><i></i></div><div class="step"><div class="sq">{icon(step_ic[i-1])}</div>'
        f'<h3>{e(h)}</h3><p>{e(p)}</p></div></li>' for i, (h, p) in enumerate(t["how"], 1))
    path = "".join(f'<li><div class="no">{STAR}{e(t["bintang"])} {i}</div><h3>{e(h)}</h3><p>{e(p)}</p></li>'
                   for i, (h, p) in enumerate(BINTANG[lang], 1))
    tips = "".join(f'<article class="tip"><span class="ar" lang="ar">{e(ar)}</span><div><h3>{e(h)}</h3><p>{e(p)}</p></div></article>'
                   for h, ar, p in TIPS[lang])
    faq = "".join(f"<details><summary>{e(q)}</summary><p>{e(ans)}</p></details>" for q, ans in t["faq"])
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in t["faq"]]}
    body = f"""
<section class="hero"><div class="wrap">
  <div>
    <h1>{e(x['hero_h1_a'])} <span class="b">{e(x['hero_h1_b'])}</span></h1>
    <p class="sub">{e(x['hero_sub'])}</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="#daftar">{e(t['cta_trial'])}</a>
      <a class="btn btn-ghost" href="{rel(cur, PAGES['quiz'][lang])}">{e(t['cta_quiz'])}</a>
    </div>
    <p class="hero-note">{STAR}{e(x['hero_note'])}</p>
  </div>
  <div class="visual">
    <div class="badge b1">{icon('people')}<div><b>{e(x['badge1'][0])}</b><span>{e(x['badge1'][1])}</span></div></div>
    {mock}
    <div class="badge b2">{icon('video')}<div><b>{e(x['badge2'][0])}</b><span>{e(x['badge2'][1])}</span></div></div>
  </div>
</div></section>

<section class="sec"><div class="wrap intro">
  <div><img src="{a}logo-penuh-240.webp" alt="WeReadQuran Akademi" width="120" height="119"><p>{e(x['intro'])}</p></div>
  <div class="stats">{stats}</div>
</div></section>

<section class="sec" style="padding-top:0"><div class="wrap"><div class="band">
  <div class="band-art"><img src="{a}logo-emblem-640.webp" srcset="{a}logo-emblem-192.webp 192w, {a}logo-emblem-640.webp 640w" sizes="(max-width:860px) 230px, 330px" alt="" width="300" height="261" loading="lazy"></div>
  <div class="band-txt"><span class="ar" lang="ar">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</span>
    <h2>{e(x['band_h'])}</h2><hr><p>{e(x['band_p'])}</p></div>
</div></div></section>

<section class="sec sec-grey"><div class="wrap adv">
  <div><h2>{e(x['adv_h_a'])}<br><span style="color:var(--brand)">{e(x['adv_h_b'])}</span></h2>
    <a class="btn btn-gold" href="{rel(cur, PAGES['syl'][lang])}">{e(x['adv_cta'])}</a></div>
  <ul class="dots">{adv}</ul>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-title center"><h2>{e(x['how_h_a'])} <span style="color:var(--brand)">{e(x['how_h_b'])}</span></h2></div>
  <ol class="steps">{steps}</ol>
  <div class="cta-center"><a class="btn btn-gold" href="#daftar">{e(t['cta_trial'])}</a></div>
</div></section>

<section class="sec sec-mint"><div class="wrap">
  <div class="sec-title"><h2>{e(x['syl_h_a'])} <span style="color:var(--brand)">{e(x['syl_h_b'])}</span></h2><p>{e(t['syl_p'])}</p></div>
  <ol class="path">{path}</ol>
  <div class="cta-center"><a class="btn btn-ghost" href="{rel(cur, PAGES['syl'][lang])}">{e(t['syl_more'])}{icon('arrow')}</a></div>
</div></section>

<section class="sec" id="yuran"><div class="wrap">
  <div class="sec-title"><h2>{e(x['fee_h_a'])} <span style="color:var(--brand)">{e(x['fee_h_b'])}</span></h2><p>{e(t['fee_p'])}</p></div>
  {fee_plans(lang)}
  <div class="cta-center"><a class="btn btn-ghost" href="{rel(cur, PAGES['fee'][lang])}">{e(t['fee_more'])}{icon('arrow')}</a></div>
</div></section>

<section class="sec" id="soalan" style="padding-top:0"><div class="wrap"><div class="faq-panel">
  <h2>{e(t['faq_h2'])}</h2>
  <div class="faq">{faq}</div>
</div></div></section>

<section class="sec sec-mint"><div class="wrap quote">
  <figure class="quote-card" style="margin:0"><span class="ar" lang="ar">خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ</span>
    <q>{e(x['hadis'])}</q><cite>{e(x['hadis_src'])}</cite></figure>
  <div><p class="tips-h">{e(x['tips_h_a'])} <span style="color:var(--brand)">{e(x['tips_h_b'])}</span></p><div class="tips">{tips}</div></div>
</div></section>

<section class="sec sec-mint" id="daftar" style="padding-top:0"><div class="wrap"><div class="form-card">
  <h2>{e(x['form_h'])}</h2><p>{e(x['form_p'])}</p>
  {form_html(lang)}
</div></div></section>
"""
    head = f'<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>'
    return layout(lang, "home", t["home_title"], t["home_desc"], body, head, SEG_JS + form_js(lang))


def page_syl(lang):
    t = T[lang]
    cur = PAGES["syl"][lang]
    items = "".join(f'<li><div class="b-badge">{i}</div><div><h2>{e(t["bintang"])} {i}: {e(h)}</h2><p>{e(p)}</p></div></li>'
                    for i, (h, p) in enumerate(BINTANG[lang], 1))
    body = f"""
<section class="page-head"><div class="wrap"><h1>{e(t['syl_h2'])}</h1><p>{e(t['syl_p'])}</p></div></section>
<section class="sec" style="padding-top:48px"><div class="wrap">
  <ol class="b-list">{items}</ol>
  <div class="card" style="margin-top:20px"><h3>{e(t['syl_ref_h'])}</h3><p>{e(t['syl_ref'])}</p></div>
  <div class="cta-row"><a class="btn btn-gold" href="{trial_link(t, cur, lang)}">{e(t['cta_trial'])}{icon('arrow')}</a>
  <a class="btn btn-ghost" href="{rel(PAGES['syl'][lang], PAGES['quiz'][lang])}">{e(t['cta_quiz'])}</a></div>
</div></section>
"""
    return layout(lang, "syl", t["syl_title"], t["syl_desc"], body)


def page_fee(lang):
    t = T[lang]
    cur = PAGES["fee"][lang]
    li = lambda xs: "".join(f"<li>{e(x)}</li>" for x in xs)
    body = f"""
<section class="page-head"><div class="wrap"><h1>{e(t['fee_h2'])}</h1><p>{e(t['fee_p'])}</p></div></section>
<section class="sec" style="padding-top:48px"><div class="wrap">
  {fee_table(t)}
  <div class="cols3 cols-fee">
    <div class="card"><h2 class="card-h">{e(t['fee_rules_h'])}</h2><ul class="check">{li(t['fee_rules'])}</ul></div>
    <div class="card"><h2 class="card-h">{e(t['pol_h'])}</h2><ul class="check">{li(t['pol'])}</ul></div>
    <div class="card"><h2 class="card-h">{e(t['pay_h'])}</h2><p>{e(t['pay'])}</p></div>
  </div>
  <div class="cta-row"><a class="btn btn-gold" href="{trial_link(t, cur, lang)}">{e(t['cta_trial'])}{icon('arrow')}</a></div>
</div></section>
"""
    return layout(lang, "fee", t["fee_title"], t["fee_desc"], body)


def guru_form(lang):
    g = GURU[lang]
    def chips(name, opts, typ="radio"):
        return '<div class="chips">' + "".join(
            f'<label><input type="{typ}" name="{name}" value="{e(o)}"><span>{e(o)}</span></label>' for o in opts) + "</div>"
    req = "<i>*</i>"
    err = lambda k: f'<span class="ferr" data-for="{k}" aria-live="polite" hidden></span>'
    submit = (f'<button type="submit" class="btn btn-green" id="g-submit">{e(g["f_submit"])}</button>'
              if FORM_READY else locked(g["f_submit"], lang, "btn-green"))
    return f"""<form class="fgrid" id="guru-form" novalidate>
  <div class="field"><label for="g-nama">{e(g['f_nama'])}{req}</label><input id="g-nama" name="nama" type="text" maxlength="100" autocomplete="name">{err('nama')}</div>
  <div class="field"><label for="g-tel">{e(g['f_tel'])}{req}</label><input id="g-tel" name="telefon" type="tel" maxlength="20" placeholder="012-345 6789" autocomplete="tel">{err('telefon')}</div>
  <div class="field"><label for="g-email">{e(g['f_email'])}</label><input id="g-email" name="email" type="email" maxlength="120" autocomplete="email">{err('email')}</div>
  <div class="field"><label for="g-umur">{e(g['f_umur'])}</label><input id="g-umur" name="umur" type="text" inputmode="numeric" maxlength="3" placeholder="{e(g['f_umur_ph'])}">{err('umur')}</div>
  <fieldset class="field"><legend>{e(g['f_jantina'])}{req}</legend>{chips('jantina', g['f_jantina_opt'])}{err('jantina')}</fieldset>
  <div class="field"><label for="g-negeri">{e(g['f_negeri'])}</label><input id="g-negeri" name="negeri" type="text" maxlength="40" placeholder="{e(g['f_negeri_ph'])}"></div>
  <fieldset class="field"><legend>{e(g['f_bahasa'])}{req}</legend>{chips('bahasa', g['f_bahasa_opt'], 'checkbox')}{err('bahasa')}</fieldset>
  <fieldset class="field"><legend>{e(g['f_sasaran'])}{req}</legend>{chips('sasaran', g['f_sasaran_opt'], 'checkbox')}{err('sasaran')}</fieldset>
  <div class="field full"><label for="g-kel">{e(g['f_kelayakan'])}{req}</label><textarea id="g-kel" name="kelayakan" rows="3" maxlength="600" placeholder="{e(g['f_kelayakan_ph'])}"></textarea>{err('kelayakan')}</div>
  <fieldset class="field full"><legend>{e(g['f_pengalaman'])}{req}</legend>{chips('pengalaman', g['f_pengalaman_opt'])}{err('pengalaman')}</fieldset>
  <fieldset class="field full"><legend>{e(g['f_jam'])}{req}</legend>{chips('jam', g['f_jam_opt'])}{err('jam')}</fieldset>
  <fieldset class="field full"><legend>{e(g['f_waktu'])}</legend>{chips('waktu', g['f_waktu_opt'], 'checkbox')}</fieldset>
  <div class="field full"><label for="g-pautan">{e(g['f_pautan'])}</label><input id="g-pautan" name="pautan" type="url" maxlength="300" placeholder="{e(g['f_pautan_ph'])}">{err('pautan')}</div>
  <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <label class="consent"><input type="checkbox" name="peralatan"> {e(g['f_peralatan'])}</label>
  {err('peralatan')}
  <p class="notis">{e(g['f_notis'])} <a href="{rel(PAGES['guru'][lang], PAGES['legal'][lang])}">{e(EXTRA[lang]['terms'])}</a></p>
  <label class="consent"><input type="checkbox" name="setuju"> {e(g['f_pdpa'])}</label>
  {err('setuju')}
  <div class="form-foot">{submit}<span class="ferr" id="g-general" hidden></span></div>
</form>
<div class="form-ok" id="guru-ok" hidden><h3>{e(g['f_ok_h'])}</h3><p>{e(g['f_ok_p'])}</p>
  <a class="btn btn-wa" id="g-ok-wa" href="{wa_link(g['f_ok_wa_text'].replace('{nama}', ''))}">{WA_SVG_SM}{e(g['f_ok_wa'])}</a></div>"""


def guru_js(lang):
    if not FORM_READY:
        return ""
    g = GURU[lang]
    cfg = {"url": CONFIG["borang_url"], "lang": lang, "err": g["f_err"], "sending": EXTRA[lang]["f_sending"],
           "submit": g["f_submit"], "wa": wa_link(""), "waText": g["f_ok_wa_text"]}
    return r"""(function(){var C=%s,f=document.getElementById('guru-form');if(!f)return;
function show(k,on){var el=f.querySelector('.ferr[data-for="'+k+'"]');if(el){el.textContent=on?C.err[k]:'';el.hidden=!on}}
function val(n){var el=f.querySelector('[name="'+n+'"]:checked')||f.elements[n];return el&&el.value?el.value.trim():''}
function many(n){return [].map.call(f.querySelectorAll('[name="'+n+'"]:checked'),function(i){return i.value})}
f.addEventListener('submit',function(ev){ev.preventDefault();
var d={type:'guru',nama:val('nama'),telefon:val('telefon').replace(/[^\d+]/g,''),email:val('email'),umur:val('umur').replace(/\D/g,''),
jantina:val('jantina'),negeri:val('negeri'),bahasa:many('bahasa'),sasaran:many('sasaran'),kelayakan:val('kelayakan'),
pengalaman:val('pengalaman'),jam:val('jam'),waktu:many('waktu'),pautan:val('pautan'),lang:C.lang,
peralatan:f.elements.peralatan.checked,setuju:f.elements.setuju.checked,website:f.elements.website.value};
var bad={nama:d.nama.length<2,telefon:!/^\+?\d{9,13}$/.test(d.telefon),email:!!d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email),
umur:!!d.umur&&(+d.umur<16||+d.umur>90),jantina:!d.jantina,bahasa:!d.bahasa.length,sasaran:!d.sasaran.length,
kelayakan:d.kelayakan.length<5,pengalaman:!d.pengalaman,jam:!d.jam,pautan:!!d.pautan&&!/^https:\/\/\S+$/.test(d.pautan),
peralatan:!d.peralatan,setuju:!d.setuju},first=null;
Object.keys(bad).forEach(function(k){show(k,bad[k]);if(bad[k]&&!first)first=k});
var gn=document.getElementById('g-general');gn.hidden=true;
if(first){var t=f.querySelector('[name="'+first+'"]');if(t)t.focus();return}
var b=document.getElementById('g-submit');b.disabled=true;b.textContent=C.sending;
fetch(C.url,{method:'POST',body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(r){
if(r&&r.ok){f.hidden=true;var ok=document.getElementById('guru-ok');ok.hidden=false;
document.getElementById('g-ok-wa').href=C.wa+encodeURIComponent(C.waText.replace('{nama}',d.nama));ok.scrollIntoView({block:'center'});return}
var k=r&&r.error;if(k&&bad.hasOwnProperty(k)){show(k,true)}else{gn.textContent=C.err[k==='rate'?'rate':'server'];gn.hidden=false}
}).catch(function(){gn.textContent=C.err.server;gn.hidden=false}).then(function(){b.disabled=false;b.textContent=C.submit})});})();""" % json.dumps(cfg, ensure_ascii=False)


def rm(v):
    return f"RM{v:,.2f}".replace(".00", "")


def page_guru(lang):
    g, t = GURU[lang], T[lang]
    cur = PAGES["guru"][lang]
    pct = ELAUN_PERATUS / 100
    stats = "".join(f'<div class="stat"><b>{e(n)}</b><span>{e(l)}</span></div>' for n, l in g["stats"])
    ben = "".join(f'<div class="ben">{icon(ic)}<h3>{e(h)}</h3><p>{e(p)}</p></div>' for ic, h, p in g["ben"])
    rows = "".join(
        f"<tr><td>{anak} {t['anak']}</td><td>{masa(minit, t)}</td>"
        f"<td class='rm'>{rm(bm * pct)}<small>{t['per_bulan']}</small></td>"
        f"<td class='rm'>{rm(en * pct)}<small>{t['per_bulan']}</small></td></tr>"
        for anak, minit, bm, en in YURAN)
    th = "".join(f"<th>{e(h)}</th>" for h in g["pay_th"])
    rules = "".join(f"<li>{e(r)}</li>" for r in g["pay_rules"])
    example = g["example"].replace("{amt}", f"{10 * YURAN[0][2] * pct:,.0f}")
    imp = "".join(f"<li>{e(r)}</li>" for r in g["rules"])
    req = "".join(f"<li>{e(r)}</li>" for r in g["req"])
    step_ic = ["form", "video", "book", "star"]
    steps = "".join(
        f'<li class="c{i}"><div class="step-line"><i></i><s></s><i></i></div><div class="step"><div class="sq">{icon(step_ic[i-1])}</div>'
        f'<h3>{e(h)}</h3><p>{e(p)}</p></div></li>' for i, (h, p) in enumerate(g["steps"], 1))
    body = f"""
<section class="hero"><div class="wrap">
  <div>
    <span class="pill-k">{e(g['kicker'])}</span>
    <h1>{e(g['h1_a'])} <span class="b">{e(g['h1_b'])}</span></h1>
    <p class="sub">{e(g['sub'])}</p>
    <div class="cta-row"><a class="btn btn-gold" href="#mohon">{e(g['cta'])}</a><a class="btn btn-ghost" href="#elaun">{e(g['cta2'])}</a></div>
    <p class="hero-note">{STAR}{e(g['note'])}</p>
  </div>
  <div class="visual">
    <div class="badge b1">{icon('badge')}<div><b>{e(g['badge1'][0])}</b><span>{e(g['badge1'][1])}</span></div></div>
    <div class="guru-art"><img src="{rel(cur, 'assets/')}logo-emblem-640.webp" srcset="{rel(cur, 'assets/')}logo-emblem-192.webp 192w, {rel(cur, 'assets/')}logo-emblem-640.webp 640w" sizes="300px" alt="" width="260" height="226"></div>
    <div class="badge b2">{icon('home')}<div><b>{e(g['badge2'][0])}</b><span>{e(g['badge2'][1])}</span></div></div>
  </div>
</div></section>

<section class="sec" style="padding-bottom:40px"><div class="wrap"><div class="stats">{stats}</div></div></section>

<section class="sec sec-grey"><div class="wrap">
  <div class="sec-title center"><h2>{e(g['ben_h_a'])} <span style="color:var(--brand)">{e(g['ben_h_b'])}</span></h2></div>
  <div class="bens">{ben}</div>
</div></section>

<section class="sec" id="elaun"><div class="wrap">
  <div class="sec-title"><h2>{e(g['pay_h_a'])} <span style="color:var(--brand)">{e(g['pay_h_b'])}</span></h2><p>{e(g['pay_p'])}</p></div>
  <div class="table-wrap"><table><thead><tr>{th}</tr></thead><tbody>{rows}</tbody></table></div>
  <div class="pay-grid">
    <div class="card"><ul class="check">{rules}</ul></div>
    <div class="example"><span>{e(g['example_h'])}</span><p>{e(example)}</p></div>
  </div>
</div></section>

<section class="sec sec-mint"><div class="wrap adv">
  <div><h2>{e(g['rules_h_a'])}<br><span style="color:var(--brand)">{e(g['rules_h_b'])}</span></h2>
    <div class="card req"><h3>{e(g['req_h'])}</h3><ul class="check">{req}</ul></div></div>
  <ul class="dots">{imp}</ul>
</div></section>

<section class="sec"><div class="wrap">
  <div class="sec-title center"><h2>{e(g['steps_h_a'])} <span style="color:var(--brand)">{e(g['steps_h_b'])}</span></h2></div>
  <ol class="steps">{steps}</ol>
</div></section>

<section class="sec sec-mint" id="mohon"><div class="wrap"><div class="form-card">
  <h2>{e(g['form_h'])}</h2><p>{e(g['form_p'])}</p>
  {guru_form(lang)}
</div></div></section>
"""
    return layout(lang, "guru", g["title"], g["desc"], body, extra_js=guru_js(lang), og=f"og-guru-{lang}.jpg")


def page_legal(lang):
    L, t = LEGAL[lang], T[lang]
    cur = PAGES["legal"][lang]
    def block(items):
        out = ""
        for h, paras in items:
            body = ("<ul class=\"check\">" + "".join(f"<li>{e(p)}</li>" for p in paras) + "</ul>") if len(paras) > 1 \
                else f"<p>{e(paras[0])}</p>"
            out += f'<div class="legal-item"><h3>{e(h)}</h3>{body}</div>'
        return out
    pid, tid = L["toc"][0][0], L["toc"][1][0]
    toc = "".join(f'<a href="#{i}">{e(n)}</a>' for i, n in L["toc"])
    wa = (f'<a class="btn btn-green" href="{wa_link(t["wa_text"])}">{WA_SVG_SM}WhatsApp 011-5422 4184</a>' if WA_READY else "")
    body = f"""
<section class="page-head"><div class="wrap"><h1>{e(L['h1'])}</h1><p>{e(L['updated'])}</p>
  <nav class="legal-toc">{toc}</nav></div></section>
<section class="sec legal" style="padding-top:48px"><div class="wrap">
  <article class="card legal-card" id="{pid}"><h2>{e(L['privacy_h'])}</h2><p class="lead-s">{e(L['privacy_intro'])}</p>{block(L['privacy'])}</article>
  <article class="card legal-card" id="{tid}"><h2>{e(L['terms_h'])}</h2><p class="lead-s">{e(L['terms_intro'])}</p>{block(L['terms'])}</article>
  <div class="card legal-card"><h2>{e(L['contact_h'])}</h2><p class="lead-s">{e(L['contact_p'])}</p><div class="cta-row">{wa}</div>
    <p class="small" style="margin-top:14px">{e(CONFIG['ssm'])}</p></div>
</div></section>
"""
    return layout(lang, "legal", L["title"], L["desc"], body)


def page_quiz(lang):
    t = T[lang]
    cur = PAGES["quiz"][lang]
    data = {"q": KUIZ[lang], "names": [h for h, _ in BINTANG[lang]], "star": t["bintang"],
            "qof": t["q_of"], "wa": wa_link("") if WA_READY else "", "waText": t["result_wa"],
            "trial": trial_link(t, cur, lang)}
    body = f"""
<section class="page-head"><div class="wrap"><h1>{e(t['quiz_h1'])}</h1><p>{e(t['quiz_p'])}</p></div></section>
<section class="sec" style="padding-top:48px"><div class="wrap">
  <div class="quiz" id="quiz">
    <noscript><p>{e(t['noscript'])}</p><a class="btn btn-gold" href="{trial_link(t, cur, lang)}">{e(t['cta_trial'])}</a></noscript>
    <div id="q-ask" hidden>
      <div class="q-prog"><span id="q-bar"></span></div>
      <div class="q-count" id="q-count"></div>
      <div class="q-text" id="q-text" aria-live="polite"></div>
      <div class="q-btns"><button class="btn btn-gold" id="q-yes">{e(t['yes'])}</button><button class="btn btn-ghost" id="q-no">{e(t['no'])}</button></div>
    </div>
    <div id="q-res" class="q-result" hidden>
      <div class="q-count">{e(t['result_pre'])}</div>
      <div class="b-badge" id="r-n"></div>
      <h2 id="r-name"></h2>
      <p>{e(t['result_p'])}</p>
      <div class="cta-row" style="justify-content:center"><a class="btn btn-gold" id="r-wa" href="#">{e(t['cta_trial'])}</a></div>
      <button class="q-back" id="q-again">{e(t['restart'])}</button>
    </div>
  </div>
</div></section>
"""
    js = """(function(){var D=%s,i=0,$=function(x){return document.getElementById(x)};
function ask(){$('q-ask').hidden=false;$('q-res').hidden=true;$('q-count').textContent=D.qof.replace('{n}',i+1);
$('q-text').textContent=D.q[i];$('q-bar').style.width=(i/D.q.length*100)+'%%'}
function done(n){$('q-ask').hidden=true;$('q-res').hidden=false;$('r-n').textContent=n;
$('r-name').textContent=D.star+' '+n+': '+D.names[n-1];$('r-wa').href=D.wa?D.wa+encodeURIComponent(D.waText.replace('{n}',n)):D.trial}
$('q-yes').onclick=function(){i++;i>=D.q.length?done(10):ask()};
$('q-no').onclick=function(){done(i+1)};
$('q-again').onclick=function(){i=0;ask()};ask()})();""" % json.dumps(data, ensure_ascii=False)
    return layout(lang, "quiz", t["quiz_title"], t["quiz_desc"], body, extra_js=js)


PAGE_404 = """<!doctype html><html lang="ms"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Halaman tidak dijumpai | WeReadQuran Akademi</title><link rel="icon" type="image/png" href="{BASE}assets/favicon.png">
<style>body{font-family:system-ui,sans-serif;background:#FAF8F4;color:#1D3725;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:20px}
img{width:90px;margin:0 auto 12px;display:block}a{display:inline-block;margin:16px 4px 0;background:#1D3725;color:#fff;padding:12px 22px;border-radius:12px;text-decoration:none;font-weight:700}</style>
</head><body><div><img src="{BASE}assets/logo-emblem-192.webp" alt="" width="90" height="78"><h1>Halaman tidak dijumpai</h1><p>Page not found</p>
<a href="{BASE}">Laman utama</a><a href="{BASE}en/">Home</a></div></body></html>
"""


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    builders = {"home": page_home, "syl": page_syl, "fee": page_fee, "quiz": page_quiz, "legal": page_legal, "guru": page_guru}
    urls = []
    for key, fn in builders.items():
        for lang in ("bm", "en"):
            path = PAGES[key][lang]
            out = DIST / path / "index.html"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(fn(lang))
            urls.append(BASE + path)
    shutil.copytree(ROOT / "src" / "assets", DIST / "assets",
                    ignore=shutil.ignore_patterns("logo-asal.*", "fonts.css"))
    (DIST / "404.html").write_text(PAGE_404.replace("{BASE}", BASE))
    sm = "".join(f"<url><loc>{u}</loc></url>" for u in urls)
    (DIST / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>\n')
    if PREVIEW:
        # Pratonton: Google dihalang, tetapi bot pratonton pautan (WhatsApp/Facebook) dibenarkan
        (DIST / "robots.txt").write_text(
            "User-agent: facebookexternalhit\nAllow: /\n\nUser-agent: WhatsApp\nAllow: /\n\n"
            "User-agent: *\nDisallow: /\n")
        (DIST / "_headers").write_text("/*\n  X-Robots-Tag: noindex\n\n/assets/*\n  ! X-Robots-Tag\n")
    else:
        (DIST / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n")
    llms = ["# WeReadQuran Akademi", "", "> " + T["en"]["home_desc"], ""]
    llms += [f"- [{T['bm']['home_title']}]({BASE})", f"- [{T['en']['home_title']}]({BASE}en/)",
             f"- [{T['bm']['syl_title']}]({BASE}silibus/)", f"- [{T['bm']['fee_title']}]({BASE}yuran/)"]
    (DIST / "llms.txt").write_text("\n".join(llms) + "\n")
    print(f"Siap: {len(urls)} halaman dalam {DIST}" + (" (PRATONTON, noindex)" if PREVIEW else ""))


if __name__ == "__main__":
    main()
