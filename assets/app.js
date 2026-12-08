(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const nf = new Intl.NumberFormat('tr-TR');

  const CAT_LABEL = { sans: 'Sans Serif', serif: 'Serif', display: 'Display', handwriting: 'El yazısı', mono: 'Monospace' };
  const FALLBACK = { sans: 'sans-serif', serif: 'serif', display: 'serif', handwriting: 'cursive', mono: 'monospace' };
  const BATCH = 30;
  const FAV_KEY = 'fontket:favs';

  // Pages in sub-folders set data-base="../"; use-case pages also define FONTKET_PAGE.
  const BASE = document.body.dataset.base || '';
  const PAGE = window.FONTKET_PAGE || null;
  const TARGET_WEIGHT = (PAGE && PAGE.weight) || 400;

  const state = {
    all: [], view: [], shown: 0,
    cat: '', tr: PAGE ? 'all' : 'yes', q: '', sort: PAGE ? 'pick' : 'pop',
    favsOnly: !PAGE && location.hash === '#favoriler',
    text: $('#text').value,
    favs: new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'))
  };

  const list = $('#list');
  const tpl = $('#rowTpl');

  // ---------- Font loading (only fonts that scroll into view) ----------
  const requested = new Set();
  let queue = [];
  let flushTimer = 0;

  const pickWeight = (w, target = TARGET_WEIGHT) =>
    (w.includes(target) ? target : w.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a), w[0]));

  function requestFont(font) {
    if (requested.has(font.f)) return;
    requested.add(font.f);
    queue.push(font);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flushQueue, 40);
  }
  function flushQueue() {
    while (queue.length) {
      const chunk = queue.splice(0, 15);
      const params = chunk.map((f) => {
        const w = pickWeight(f.w);
        return 'family=' + encodeURIComponent(f.f).replace(/%20/g, '+') + (w === 400 ? '' : ':wght@' + w);
      }).join('&');
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?${params}&display=swap`;
      document.head.appendChild(link);
      link.onload = () => chunk.forEach(markLoaded);
      link.onerror = () => chunk.forEach((f) => markLoaded(f, true));
    }
  }
  function markLoaded(font, failed) {
    const done = () => $$(`.preview[data-f="${CSS.escape(font.f)}"]`).forEach((p) => p.classList.remove('loading'));
    if (failed) return done();
    const w = pickWeight(font.w);
    Promise.race([
      document.fonts.load(`${w} 40px "${font.f}"`, state.text || 'Ağ'),
      new Promise((r) => setTimeout(r, 4000))
    ]).then(done, done);
  }

  const rowObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      rowObserver.unobserve(e.target);
      requestFont(e.target._font);
    }
  }, { rootMargin: '600px 0px' });

  // ---------- Rendering ----------
  function cssSnippet(f) {
    const fam = encodeURIComponent(f.f).replace(/%20/g, '+');
    let spec = '';
    if (f.w.length > 1) spec = f.v ? `:wght@${f.w[0]}..${f.w[f.w.length - 1]}` : `:wght@${f.w.join(';')}`;
    else if (f.w[0] !== 400) spec = `:wght@${f.w[0]}`;
    return `<link href="https://fonts.googleapis.com/css2?family=${fam}${spec}&display=swap" rel="stylesheet">\n` +
           `font-family: "${f.f}", ${FALLBACK[f.c]};`;
  }

  function makeRow(f) {
    const li = tpl.content.firstElementChild.cloneNode(true);
    li._font = f;
    $('.name', li).textContent = f.f;
    const styles = f.w.length + (f.i ? f.w.length : 0);
    $('.sub', li).textContent = `${CAT_LABEL[f.c]} · ${styles} stil${f.by ? ' · ' + f.by : ''}`;

    const badges = $('.badges', li);
    const add = (txt, cls) => { const b = document.createElement('span'); b.className = 'badge ' + (cls || ''); b.textContent = txt; badges.appendChild(b); };
    // In "Hepsi" the missing-Turkish note sits after Ticari serbest, in green like the rest.
    const lateMissing = !f.tr && state.tr === 'all';
    if (f.tr) add('Türkçe', 'tr'); else if (!lateMissing) add('Türkçe eksik', 'no');
    if (f.v) add('Değişken', 'ok');
    add('Ticari serbest', 'ok');
    if (lateMissing) add('Türkçe eksik', 'ok');

    const pv = $('.preview', li);
    pv.dataset.f = f.f;
    pv.classList.add('loading');
    pv.style.fontFamily = `"${f.f}", ${FALLBACK[f.c]}`;
    pv.style.fontWeight = pickWeight(f.w);
    pv.textContent = state.text || f.f;
    if (requested.has(f.f)) pv.classList.remove('loading');

    const fav = $('.fav', li);
    fav.classList.toggle('on', state.favs.has(f.f));
    fav.setAttribute('aria-pressed', state.favs.has(f.f));
    fav.addEventListener('click', () => toggleFav(f.f, fav));

    $('.copy', li).addEventListener('click', () => copy(cssSnippet(f), `${f.f} için CSS kopyalandı`));
    $('.open', li).href = `https://fonts.google.com/specimen/${encodeURIComponent(f.f).replace(/%20/g, '+')}`;

    rowObserver.observe(li);
    return li;
  }

  function renderMore() {
    const frag = document.createDocumentFragment();
    const next = state.view.slice(state.shown, state.shown + BATCH);
    next.forEach((f, i) => {
      const row = makeRow(f);
      row.style.animationDelay = Math.min(i, 10) * 25 + 'ms';
      frag.appendChild(row);
    });
    state.shown += next.length;
    list.appendChild(frag);
  }

  function revealList() {
    const top = $('#count').getBoundingClientRect().top;
    if (top > innerHeight * 0.75) {
      const bar = $('#toolbar');
      const stuck = bar && getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight : 0;
      scrollTo({ top: scrollY + top - stuck - 12, behavior: 'smooth' });
    }
  }

  function apply() {
    const q = state.q.trim().toLocaleLowerCase('tr');
    let v = state.all.filter((f) =>
      (state.tr === 'all' || (state.tr === 'yes') === !!f.tr) &&
      (!state.cat || f.c === state.cat) &&
      (!state.favsOnly || state.favs.has(f.f)) &&
      (!q || f.f.toLocaleLowerCase('tr').includes(q) || f.by.toLocaleLowerCase('tr').includes(q)));
    if (state.sort === 'az') v = [...v].sort((a, b) => a.f.localeCompare(b.f, 'tr'));
    else if (state.sort === 'new') v = [...v].sort((a, b) => b.d.localeCompare(a.d));
    else if (state.sort === 'pop') v = [...v].sort((a, b) => a.p - b.p);
    else if (state.sort === 'pick') v = [...v].sort((a, b) => a.rank - b.rank);
    state.view = v;
    state.shown = 0;
    list.replaceChildren();
    renderMore();
    $('#count').textContent = `${nf.format(v.length)} font` + (state.favsOnly ? ' · favoriler' : '');
    if ($('#trMode')) {
      const base = state.all.filter((f) =>
        (!state.cat || f.c === state.cat) &&
        (!state.favsOnly || state.favs.has(f.f)) &&
        (!q || f.f.toLocaleLowerCase('tr').includes(q) || f.by.toLocaleLowerCase('tr').includes(q)));
      const yes = base.filter((f) => f.tr).length;
      const n = { yes, no: base.length - yes, all: base.length };
      $$('#trMode i').forEach((el) => { el.textContent = nf.format(n[el.dataset.n]); });
    }
    $('#empty').hidden = v.length > 0;
  }

  new IntersectionObserver((e) => {
    if (e[0].isIntersecting && state.shown < state.view.length) renderMore();
  }, { rootMargin: '800px 0px' }).observe($('#sentinel'));

  // ---------- Favourites, copy, toast ----------
  function toggleFav(name, btn) {
    if (state.favs.has(name)) state.favs.delete(name); else state.favs.add(name);
    localStorage.setItem(FAV_KEY, JSON.stringify([...state.favs]));
    btn.classList.toggle('on', state.favs.has(name));
    btn.setAttribute('aria-pressed', state.favs.has(name));
    $('#favCount').textContent = state.favs.size;
    toast(state.favs.has(name) ? `${name} favorilere eklendi` : `${name} favorilerden çıkarıldı`);
  }

  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    toast(msg);
  }

  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  // ---------- Controls ----------
  const root = document.documentElement.style;

  let textTimer = 0;
  $('#text').addEventListener('input', (e) => {
    state.text = e.target.value;
    clearTimeout(textTimer);
    textTimer = setTimeout(() => {
      $$('.preview', list).forEach((p) => { p.textContent = state.text || p.dataset.f; });
    }, 60);
  });

  $('#size').addEventListener('input', (e) => {
    root.setProperty('--pv-size', e.target.value + 'px');
    $('#sizeOut').textContent = e.target.value;
  });

  function setColors(fg, bg) {
    root.setProperty('--pv-fg', fg);
    root.setProperty('--pv-bg', bg);
    $('#fg').value = fg; $('#bg').value = bg;
  }
  $$('.swatches button').forEach((b) => {
    b.style.setProperty('--sw-fg', b.dataset.fg);
    b.style.setProperty('--sw-bg', b.dataset.bg);
    b.addEventListener('click', () => {
      $$('.swatches button').forEach((x) => x.classList.toggle('on', x === b));
      setColors(b.dataset.fg, b.dataset.bg);
    });
  });
  ['#fg', '#bg'].forEach((id) => $(id).addEventListener('input', () => {
    $$('.swatches button').forEach((x) => x.classList.remove('on'));
    setColors($('#fg').value, $('#bg').value);
  }));

  $$('#cats button').forEach((b) => b.addEventListener('click', () => {
    $$('#cats button').forEach((x) => x.classList.toggle('on', x === b));
    state.cat = b.dataset.c;
    apply();
    revealList();
  }));
  $$('#trMode button').forEach((b) => b.addEventListener('click', () => {
    $$('#trMode button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    state.tr = b.dataset.m;
    apply();
    revealList();
  }));
  let searchTimer = 0;
  $('#search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = e.target.value; apply(); }, 120);
  });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; apply(); });
  $('#favNav')?.addEventListener('click', () => {
    state.favsOnly = !state.favsOnly;
    $('#favNav').classList.toggle('on', state.favsOnly);
    history.replaceState(null, '', state.favsOnly ? '#favoriler' : location.pathname);
    apply();
    $('#toolbar').scrollIntoView({ behavior: 'smooth' });
  });
  if (state.favsOnly) $('#favNav')?.classList.add('on');

  // ---------- Hero: one glyph pair, many typefaces ----------
  const HERO = ['Fraunces', 'Abril Fatface', 'Bebas Neue', 'Playfair Display', 'Pacifico', 'Space Grotesk',
                'DM Serif Display', 'Anton', 'Instrument Serif', 'Caveat', 'Syne', 'Righteous', 'Bodoni Moda', 'Unbounded'];
  function startHero() {
    if (!$('#glyph')) return;
    const byName = new Map(state.all.map((f) => [f.f, f]));
    const fonts = HERO.map((n) => byName.get(n)).filter((f) => f && f.tr);
    if (!fonts.length) return;
    const params = fonts.map((f) => 'family=' + encodeURIComponent(f.f).replace(/%20/g, '+') + (f.w.includes(400) ? '' : ':wght@' + pickWeight(f.w))).join('&');
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${params}&text=${encodeURIComponent('Ğş')}&display=block`;
    document.head.appendChild(link);

    const glyph = $('#glyph'), cap = $('#glyphName');
    let i = 0;
    const show = () => {
      const f = fonts[i % fonts.length];
      glyph.classList.add('swap');
      setTimeout(() => {
        glyph.style.fontFamily = `"${f.f}", ${FALLBACK[f.c]}`;
        glyph.style.fontWeight = pickWeight(f.w);
        cap.textContent = f.f;
        glyph.classList.remove('swap');
      }, 350);
      i++;
    };
    link.onload = () => { show(); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(show, 2200); };
  }

  // ---------- Boot ----------
  $('#favCount').textContent = state.favs.size;
  if (PAGE) {
    root.setProperty('--pv-size', PAGE.size + 'px');
    setColors(PAGE.fg, PAGE.bg);
  }
  fetch(BASE + 'data/fonts.json')
    .then((r) => r.json())
    .then((data) => {
      if (PAGE) {
        const rank = new Map(PAGE.fonts.map((n, i) => [n, i]));
        state.all = data.fonts.filter((f) => rank.has(f.f)).map((f) => ({ ...f, rank: rank.get(f.f) }));
      } else {
        state.all = data.fonts;
      }
      if ($('#statTr')) $('#statTr').textContent = nf.format(data.fonts.filter((f) => f.tr).length);
      if ($('#updated')) $('#updated').textContent = new Date(data.updated).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      apply();
      startHero();
    })
    .catch(() => {
      $('#empty').hidden = false;
      $('#empty').textContent = 'Font listesi yüklenemedi. Sayfayı bir sunucu üzerinden açtığından emin ol.';
    });
})();
