// Font pairing page: lazy font loading, live text, mood filter, dark mode and CSS copy.
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const FALLBACK = { sans: 'sans-serif', serif: 'serif', display: 'serif', handwriting: 'cursive', mono: 'monospace' };
  const fam = (n) => encodeURIComponent(n).replace(/%20/g, '+');
  const cards = $$('.pair');

  $('#favCount').textContent = JSON.parse(localStorage.getItem('fontket:favs') || '[]').length;

  // ---------- Load each pair's fonts when it nears the screen ----------
  const loaded = new Set();
  function load(card) {
    const { h, hw, b } = card.dataset;
    const parts = [];
    if (!loaded.has(h + hw)) { loaded.add(h + hw); parts.push(`family=${fam(h)}:wght@${hw}`); }
    if (!loaded.has(b)) {
      loaded.add(b);
      const ws = card.dataset.bws.split(',').map(Number);
      const want = [400, 700].filter((w) => ws.includes(w));
      parts.push(`family=${fam(b)}` + (want.length ? `:wght@${want.join(';')}` : ''));
    }
    if (!parts.length) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${parts.join('&')}&display=swap`;
    document.head.appendChild(link);
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); load(e.target); }
  }, { rootMargin: '500px 0px' });
  cards.forEach((c) => io.observe(c));

  // ---------- Live text ----------
  const bindText = (input, sel) => input.addEventListener('input', () => {
    const v = input.value || input.defaultValue;
    $$(sel).forEach((el) => { el.textContent = v; });
  });
  bindText($('#pairH'), '.pair-h');
  bindText($('#pairB'), '.pair-b');

  // ---------- Mood filter ----------
  $$('#moods button').forEach((btn) => btn.addEventListener('click', () => {
    $$('#moods button').forEach((x) => x.classList.toggle('on', x === btn));
    const m = btn.dataset.m;
    cards.forEach((c) => { c.hidden = !!m && c.dataset.mood !== m; });
  }));

  // ---------- Dark mode for the samples ----------
  $('#pairDark').addEventListener('change', (e) => $('#pairs').classList.toggle('dark', e.target.checked));

  // ---------- Copy CSS for both fonts ----------
  function spec(name, weights, variable) {
    if (weights.length > 1) return `${fam(name)}:wght@` + (variable === '1' ? `${weights[0]}..${weights[weights.length - 1]}` : weights.join(';'));
    return fam(name) + (weights[0] !== 400 ? `:wght@${weights[0]}` : '');
  }
  cards.forEach((card) => $('.copy', card).addEventListener('click', async () => {
    const d = card.dataset;
    const hws = d.hws.split(',').map(Number), bws = d.bws.split(',').map(Number);
    const css =
      `<link href="https://fonts.googleapis.com/css2?family=${spec(d.h, hws, d.hv)}&family=${spec(d.b, bws, d.bv)}&display=swap" rel="stylesheet">\n\n` +
      `h1, h2, h3 { font-family: "${d.h}", ${FALLBACK[d.hc]}; font-weight: ${d.hw}; }\n` +
      `body { font-family: "${d.b}", ${FALLBACK[d.bc]}; }`;
    try { await navigator.clipboard.writeText(css); }
    catch {
      const ta = Object.assign(document.createElement('textarea'), { value: css });
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    toast(`${d.h} + ${d.b} için CSS kopyalandı`);
  }));

  let timer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove('show'), 1800);
  }
})();
