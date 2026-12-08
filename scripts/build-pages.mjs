// Generates the static pages: use-case pages in kullanim/ (from scripts/collections.mjs)
// and the font-pairing page in eslestirme/ (from scripts/pairs.mjs).
// Each page gets its own URL, title and description so it can rank in search on its own.
//
// Usage: node scripts/build-pages.mjs

import fs from 'node:fs';
import path from 'node:path';
import collections from './collections.mjs';
import allPairs from './pairs.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'kullanim');
const { fonts } = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'fonts.json'), 'utf8'));
const byName = new Map(fonts.map((f) => [f.f, f]));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const famParam = (name) => encodeURIComponent(name).replace(/%20/g, '+');
// Public address of the site; used for canonical links, social cards and the sitemap.
export const SITE = 'https://hseyinmax.github.io/fontket/';
const FALLBACK = { sans: 'sans-serif', serif: 'serif', display: 'serif', handwriting: 'cursive', mono: 'monospace' };
const nearest = (w, target) => w.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a), w[0]);

// Keep only fonts that exist and pass the Turkish check.
for (const c of collections) {
  const kept = c.fonts.filter((n) => byName.get(n)?.tr);
  const dropped = c.fonts.filter((n) => !kept.includes(n));
  if (dropped.length) console.log(`${c.slug}: dropped ${dropped.join(', ')}`);
  c.fonts = kept;
  c.pick = byName.get(kept[0]);
}

function sampleLink(items) {
  // One request for every sample: each font only gets the letters it needs.
  const fams = items.map(({ font, weight }) => {
    const w = nearest(font.w, weight);
    return 'family=' + famParam(font.f) + (w === 400 ? '' : ':wght@' + w);
  }).join('&');
  const text = [...new Set(items.map((i) => i.text).join(''))].join('');
  return `https://fonts.googleapis.com/css2?${fams}&text=${encodeURIComponent(text)}&display=block`;
}

function layout({ title, description, canonical, body, head = '', script = '', active = 'use' }) {
  const cls = (k) => (k === active ? ' class="active"' : '');
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${SITE + canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Fontket">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE + canonical}">
  <meta property="og:image" content="${SITE}assets/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..700&family=DM+Sans:opsz,wght@9..40,400..700&family=JetBrains+Mono:wght@400;600&display=swap">
  <link rel="stylesheet" href="../assets/style.css?v=3">
${head}</head>
<body data-base="../">
  <header class="site-head">
    <a class="wordmark" href="../">Font<span>ket</span></a>
    <nav>
      <a href="../">Fontlar</a>
      <a href="../kullanim/"${cls('use')}>Kullanım alanları</a>
      <a href="../eslestirme/"${cls('pair')}>Eşleştirme</a>
      <a href="../#favoriler" class="fav-nav">♥ Favoriler <b id="favCount">0</b></a>
    </nav>
  </header>
${body}
  <footer class="site-foot">
    <p>Fontlar <a href="https://fonts.google.com" target="_blank" rel="noopener">Google Fonts</a>'tan; hepsi açık lisanslı (OFL / Apache) ve ticari kullanıma serbest. Her fontta 12 Türkçe harf tek tek kontrol edildi.</p>
    <p class="sig">hseyinmax</p>
  </footer>
${script}</body>
</html>
`;
}

const otherLinks = (current) => collections.filter((c) => c !== current).map((c) =>
  `<a href="${c.slug}.html">${esc(c.name)}</a>`).join('');

function collectionPage(c) {
  const pick = c.pick;
  const pageConfig = { fonts: c.fonts, text: c.text, fg: c.fg, bg: c.bg, size: c.size, weight: c.weight };
  const body = `
  <section class="c-hero">
    <div class="c-copy">
      <nav class="crumbs"><a href="./">Kullanım alanları</a><span>/</span>${esc(c.name)}</nav>
      <h1>${esc(c.title)}</h1>
      <p class="lede">${esc(c.lede)}</p>
      <ul class="tips">${c.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </div>
    <figure class="poster" style="--fg:${c.fg};--bg:${c.bg}">
      <span class="poster-text" style="font-family:'${esc(pick.f)}',${FALLBACK[pick.c]};font-weight:${nearest(pick.w, c.weight)}">${esc(c.text)}</span>
      <figcaption>Editörün seçimi · ${esc(pick.f)}</figcaption>
    </figure>
  </section>

  <section class="toolbar" id="toolbar">
    <div class="tb-row">
      <label class="field grow">
        <span class="sr">Önizleme metni</span>
        <input id="text" type="text" spellcheck="false" autocomplete="off" value="${esc(c.text)}" placeholder="Kendi yazını yaz…">
      </label>
      <label class="field size">
        <span class="mono-label">Boyut <output id="sizeOut">${c.size}</output></span>
        <input id="size" type="range" min="20" max="160" value="${c.size}">
      </label>
      <div class="swatches" role="radiogroup" aria-label="Renkler">
        <button type="button" data-fg="${c.fg}" data-bg="${c.bg}" class="on" title="Bu sayfanın renkleri"></button>
        <button type="button" data-fg="#1e2a3a" data-bg="#f6f1e9" title="Kâğıt"></button>
        <button type="button" data-fg="#f6f1e9" data-bg="#1e2a3a" title="Gece"></button>
        <button type="button" data-fg="#ffffff" data-bg="#8c2a46" title="Bordo"></button>
        <label class="custom" title="Kendi rengin">
          <input id="fg" type="color" value="${c.fg}" aria-label="Yazı rengi">
          <input id="bg" type="color" value="${c.bg}" aria-label="Arka plan rengi">
        </label>
      </div>
    </div>
    <div class="tb-row second">
      <p class="count" id="count"></p>
      <div class="find">
        <input id="search" class="search" type="search" placeholder="Bu listede ara…" autocomplete="off">
        <select id="sort" aria-label="Sıralama">
          <option value="pick">Önerilen</option>
          <option value="pop">Popüler</option>
          <option value="az">A–Z</option>
        </select>
      </div>
    </div>
  </section>

  <main>
    <ol class="list" id="list"></ol>
    <div id="sentinel"></div>
    <p class="empty" id="empty" hidden>Bu aramayla eşleşen font yok.</p>
    <nav class="others"><h2>Diğer kullanım alanları</h2><div>${otherLinks(c)}</div></nav>
  </main>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
${rowTemplate}`;
  const script = `  <script>window.FONTKET_PAGE = ${JSON.stringify(pageConfig)};</script>
  <script src="../assets/app.js?v=3"></script>
`;
  return layout({
    title: `${c.title} — Türkçe karakter destekli | Fontket`,
    description: `${c.title}: ${c.fonts.length} ücretsiz font, hepsi ğ, ş, ı ve İ harflerini destekliyor. ${c.lede}`,
    canonical: `kullanim/${c.slug}.html`,
    head: `  <link rel="stylesheet" href="${sampleLink([{ font: pick, weight: c.weight, text: c.text }])}">\n`,
    body, script
  });
}

const rowTemplate = `
  <template id="rowTpl">
    <li class="row">
      <div class="meta">
        <h2 class="name"></h2>
        <p class="sub"></p>
        <p class="badges"></p>
      </div>
      <div class="preview"></div>
      <div class="actions">
        <button type="button" class="fav" aria-label="Favorilere ekle">♥</button>
        <button type="button" class="copy">CSS kopyala</button>
        <a class="open" target="_blank" rel="noopener">İndir ↗</a>
      </div>
    </li>
  </template>
`;

function indexPage() {
  const cards = collections.map((c) => `
      <a class="card" href="${c.slug}.html" style="--fg:${c.fg};--bg:${c.bg}">
        <span class="card-sample" style="font-family:'${esc(c.pick.f)}',${FALLBACK[c.pick.c]};font-weight:${nearest(c.pick.w, c.weight)}">${esc(c.short || c.text)}</span>
        <span class="card-foot"><b>${esc(c.title)}</b><i>${c.fonts.length} font →</i></span>
      </a>`).join('');
  const body = `
  <section class="c-hero solo">
    <div class="c-copy">
      <p class="eyebrow">Kullanım alanları</p>
      <h1>Ne için font arıyorsun?</h1>
      <p class="lede">Her alan için elle seçilmiş fontlar ve kısa ipuçları. Hepsi Türkçe karakter kontrolünden geçti; seçemediklerimizi listeye almadık.</p>
    </div>
  </section>
  <main>
    <div class="cards">${cards}
    </div>
  </main>
  <script>document.getElementById('favCount').textContent = JSON.parse(localStorage.getItem('fontket:favs') || '[]').length;</script>
`;
  return layout({
    title: 'Kullanım alanına göre fontlar — Fontket',
    description: 'YouTube thumbnail, logo, oyun, davetiye, sosyal medya, sunum ve kod için Türkçe karakter destekli ücretsiz fontlar.',
    canonical: 'kullanim/',
    head: `  <link rel="stylesheet" href="${sampleLink(collections.map((c) => ({ font: c.pick, weight: c.weight, text: c.short || c.text })))}">\n`,
    body
  });
}

// ---------- Font pairing page ----------
const pairs = allPairs.filter((p) => {
  const ok = byName.get(p.h)?.tr && byName.get(p.b)?.tr;
  if (!ok) console.log(`pair dropped: ${p.h} + ${p.b}`);
  return ok;
});
const MOODS = [...new Set(pairs.map((p) => p.mood))];
const PAIR_H = 'Ağaçların gölgesinde yeni bir başlangıç';
const PAIR_B = 'Güneş batarken şehrin ışıkları birer birer yandı. Çarşıdaki küçük kahveci son müşterisine çayını uzatırken gülümsedi; İstanbul’un bu saatlerinde herkes biraz yavaşlar.';

function pairsPage() {
  const cards = pairs.map((p) => {
    const H = byName.get(p.h), B = byName.get(p.b);
    const hw = nearest(H.w, p.hw);
    return `
      <article class="pair" data-mood="${esc(p.mood)}" data-h="${esc(p.h)}" data-hw="${hw}" data-hc="${H.c}" data-hv="${H.v}" data-hws="${H.w.join(',')}"
               data-b="${esc(p.b)}" data-bc="${B.c}" data-bv="${B.v}" data-bws="${B.w.join(',')}">
        <div class="pair-sample">
          <span class="pair-kicker">${esc(p.mood)}</span>
          <h2 class="pair-h" style="font-family:'${esc(p.h)}',${FALLBACK[H.c]};font-weight:${hw}">${esc(PAIR_H)}</h2>
          <p class="pair-b" style="font-family:'${esc(p.b)}',${FALLBACK[B.c]}">${esc(PAIR_B)}</p>
        </div>
        <footer class="pair-foot">
          <div>
            <p class="pair-names"><b>${esc(p.h)}</b><span>+</span><b>${esc(p.b)}</b></p>
            <p class="pair-why">${esc(p.why)}</p>
          </div>
          <button type="button" class="copy">CSS kopyala</button>
        </footer>
      </article>`;
  }).join('');
  const chips = ['<button type="button" data-m="" class="on">Tümü</button>']
    .concat(MOODS.map((m) => `<button type="button" data-m="${esc(m)}">${esc(m)}</button>`)).join('');
  const body = `
  <section class="c-hero solo">
    <div class="c-copy">
      <p class="eyebrow">Font eşleştirme</p>
      <h1>Hangi başlık, hangi metinle?</h1>
      <p class="lede">${pairs.length} uyumlu ikili: biri başlıkta dikkat çeker, diğeri metinde rahat okunur. Kendi başlığını ve paragrafını yaz, hepsinde aynı anda gör. Hepsi Türkçe karakter kontrolünden geçti.</p>
    </div>
  </section>

  <section class="toolbar pair-toolbar" id="toolbar">
    <div class="tb-row">
      <label class="field grow">
        <span class="mono-label">Başlık</span>
        <input id="pairH" type="text" spellcheck="false" autocomplete="off" value="${esc(PAIR_H)}">
      </label>
      <label class="field grow">
        <span class="mono-label">Metin</span>
        <input id="pairB" class="small" type="text" spellcheck="false" autocomplete="off" value="${esc(PAIR_B)}">
      </label>
    </div>
    <div class="tb-row second">
      <div class="chips" id="moods">${chips}</div>
      <label class="toggle">
        <input id="pairDark" type="checkbox">
        <span class="track"></span>
        <span>Koyu zemin</span>
      </label>
    </div>
  </section>

  <main>
    <div class="pairs" id="pairs">${cards}
    </div>
  </main>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>
`;
  return layout({
    title: 'Font eşleştirme: başlık ve metin fontu ikilileri — Fontket',
    description: `${pairs.length} uyumlu başlık + metin font ikilisi. Türkçe karakter destekli, ücretsiz, canlı önizlemeli ve tek tıkla CSS.`,
    canonical: 'eslestirme/',
    active: 'pair',
    body,
    script: '  <script src="../assets/pairs.js?v=3"></script>\n'
  });
}

fs.mkdirSync(path.join(ROOT, 'eslestirme'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'eslestirme', 'index.html'), pairsPage());
console.log(`Wrote ${pairs.length} pairs to eslestirme/`);

// ---------- Sitemap ----------
const today = new Date().toISOString().slice(0, 10);
const urls = ['', 'kullanim/', ...collections.map((c) => `kullanim/${c.slug}.html`), 'eslestirme/'];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${SITE + u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  '\n</urlset>\n');
console.log(`Wrote sitemap.xml with ${urls.length} URLs`);

fs.mkdirSync(OUT, { recursive: true });
for (const c of collections) fs.writeFileSync(path.join(OUT, `${c.slug}.html`), collectionPage(c));
fs.writeFileSync(path.join(OUT, 'index.html'), indexPage());
console.log(`Wrote ${collections.length} collection pages + index to kullanim/`);
