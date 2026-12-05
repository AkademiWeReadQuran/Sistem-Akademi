// Jana gambar pratonton pautan (Open Graph) 1200x630 JPG ke src/assets/.
// Guna: node tools/make_og.js   (perlu Playwright + akses Google Fonts)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..');
const emblem = 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'src/assets/logo-emblem.webp')).toString('base64');

const V = {
  'og-bm.jpg':      { k: 'Kelas Quran 1-on-1 atas talian', a: 'Anak mengaji dengan yakin,', b: 'dari rumah.', chips: ['Silibus 10 Bintang', 'BM & English', '5–18 tahun & dewasa'], cta: 'Kelas percubaan 30 minit percuma' },
  'og-en.jpg':      { k: 'Live 1-on-1 online Quran classes', a: 'Confident Quran reading,', b: 'from home.', chips: ['10-Star syllabus', 'English & BM', 'Ages 5–18 & adults'], cta: 'Free 30-minute trial class' },
  'og-guru-bm.jpg': { k: 'Pengambilan guru dibuka', a: 'Jadi guru Quran online,', b: 'mengajar dari rumah.', chips: ['Elaun 70% yuran', 'Silibus & bahan siap', 'Pilih jam sendiri'], cta: 'Mohon di website kami' },
  'og-guru-en.jpg': { k: 'Now hiring Quran teachers', a: 'Teach the Quran online,', b: 'from home.', chips: ['Earn 70% of fees', 'Ready syllabus', 'Choose your hours'], cta: 'Apply on our website' },
};

const html = v => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600&family=Poppins:wght@600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:Inter,sans-serif;background:#F4F8F5;position:relative;overflow:hidden}
.dots{position:absolute;inset:0;background:radial-gradient(circle at 1px 1px,rgba(29,55,37,.08) 1px,transparent 0) 0 0/24px 24px}
.circle{position:absolute;right:-60px;top:65px;width:500px;height:500px;border-radius:50%;background:#F1DFB4}
.emb{position:absolute;right:30px;top:150px;width:330px}
.wrap{position:absolute;left:72px;top:64px;width:690px}
.brand{display:flex;align-items:center;gap:14px;margin-bottom:46px}
.brand img{width:62px}.brand small{display:block;font-size:13px;letter-spacing:.32em;color:#617661;font-weight:600}
.brand b{font-family:Poppins;font-size:28px;color:#1D3725}.brand b span{color:#B7904B}
.k{display:inline-block;font-size:17px;font-weight:600;color:#9C7A3D;background:#F8F1E1;border:1.5px solid #E2C88F;border-radius:999px;padding:7px 18px;margin-bottom:20px}
h1{font-family:Poppins;font-weight:600;font-size:60px;line-height:1.12;color:#1D3725;letter-spacing:-.01em}h1 span{color:#B7904B}
.chips{display:flex;gap:10px;margin-top:30px}.chips span{background:#fff;border-radius:8px;padding:10px 16px;font-size:18px;font-weight:600;color:#2E6045;box-shadow:0 6px 18px -10px rgba(29,55,37,.3)}
.bar{position:absolute;left:0;right:0;bottom:0;height:64px;background:#1D3725;color:#fff;display:flex;align-items:center;padding:0 72px;font-size:21px;font-weight:600;gap:12px}
.bar i{width:10px;height:10px;border-radius:50%;background:#E2C88F}
</style></head><body><div class="dots"></div><div class="circle"></div><img class="emb" src="${emblem}">
<div class="wrap"><div class="brand"><img src="${emblem}"><div><small>AKADEMI</small><b>WeRead<span>Quran</span></b></div></div>
<span class="k">${v.k}</span><h1>${v.a} <span>${v.b}</span></h1>
<div class="chips">${v.chips.map(c => `<span>${c}</span>`).join('')}</div></div>
<div class="bar"><i></i>${v.cta}</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [file, v] of Object.entries(V)) {
    await p.setContent(html(v), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    console.log(file, 'Poppins loaded:', await p.evaluate(() => document.fonts.check('600 20px Poppins')));
    await p.screenshot({ path: path.join(root, 'src/assets', file), type: 'jpeg', quality: 86 });
  }
  await b.close();
})();
