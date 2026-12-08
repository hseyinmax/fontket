// Builds data/fonts.json from Google Fonts metadata.
// For every Latin font it downloads a tiny subset containing only the Turkish
// letters and reads the font's character map to confirm each glyph really exists.
//
// Usage:  node scripts/build-fonts.mjs            (downloads metadata)
//         node scripts/build-fonts.mjs <file>     (uses a saved metadata file)

import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';

const TURKISH = 'ĞğŞşİıÇçÖöÜü';
const OUT = path.join(import.meta.dirname, '..', 'data', 'fonts.json');
const CONCURRENCY = 10;

// Some networks break TLS session reuse; a fresh session per request avoids that.
const agent = new https.Agent({ keepAlive: true, maxCachedSessions: 0 });

function get(url, binary = false, tries = 3) {
  return new Promise((resolve, reject) => {
    https.get(url, { agent }, (res) => {
      if (res.statusCode !== 200) { res.resume(); return resolve(null); }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        resolve(binary ? buf : buf.toString('utf8'));
      });
    }).on('error', (e) => {
      if (tries > 1) setTimeout(() => get(url, binary, tries - 1).then(resolve, reject), 500);
      else reject(e);
    });
  });
}

// ---- Minimal TrueType/OpenType cmap reader (formats 4 and 12) ----
function codepoints(buf) {
  const numTables = buf.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    if (buf.toString('latin1', rec, rec + 4) === 'cmap') cmap = buf.readUInt32BE(rec + 8);
  }
  if (cmap < 0) return new Set();
  const set = new Set();
  const n = buf.readUInt16BE(cmap + 2);
  for (let i = 0; i < n; i++) {
    const off = cmap + buf.readUInt32BE(cmap + 4 + i * 8 + 4);
    const format = buf.readUInt16BE(off);
    if (format === 4) {
      const segX2 = buf.readUInt16BE(off + 6);
      const ends = off + 14, starts = ends + segX2 + 2;
      for (let s = 0; s < segX2; s += 2) {
        const end = buf.readUInt16BE(ends + s), start = buf.readUInt16BE(starts + s);
        if (start === 0xffff) continue;
        for (let c = start; c <= end; c++) set.add(c);
      }
    } else if (format === 12) {
      const groups = buf.readUInt32BE(off + 12);
      for (let g = 0; g < groups; g++) {
        const p = off + 16 + g * 12;
        const start = buf.readUInt32BE(p), end = buf.readUInt32BE(p + 4);
        if (end - start > 0x10000) continue;
        for (let c = start; c <= end; c++) set.add(c);
      }
    }
  }
  return set;
}

async function turkishSupport(family) {
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&text=${encodeURIComponent(TURKISH)}`;
  const css = await get(url);
  if (!css) return { ok: false, missing: TURKISH };
  const cps = new Set();
  for (const m of css.matchAll(/url\((.*?)\)/g)) {
    const font = await get(m[1], true);
    if (font) for (const c of codepoints(font)) cps.add(c);
  }
  const missing = [...TURKISH].filter((ch) => !cps.has(ch.codePointAt(0))).join('');
  return { ok: missing.length === 0, missing };
}

async function pool(items, fn, n) {
  let i = 0, done = 0;
  const workers = Array.from({ length: n }, async () => {
    while (i < items.length) {
      const item = items[i++];
      await fn(item);
      if (++done % 100 === 0) process.stdout.write(`  ${done}/${items.length}\n`);
    }
  });
  await Promise.all(workers);
}

const raw = process.argv[2]
  ? fs.readFileSync(process.argv[2], 'utf8')
  : await get('https://fonts.google.com/metadata/fonts');
const list = JSON.parse(raw.replace(/^\)\]\}'\s*/, '')).familyMetadataList;

// Every font that covers Latin (multi-script fonts included); drop icon fonts.
const latin = list.filter((f) =>
  f.subsets.includes('latin') && !(f.isNoto && f.primaryScript) && !/Material|Icons|Symbols/i.test(f.family));

console.log(`Checking ${latin.length} Latin fonts for Turkish letters…`);
const results = new Map();
await pool(latin, async (f) => {
  if (!f.subsets.includes('latin-ext')) { results.set(f.family, { ok: false }); return; }
  try { results.set(f.family, await turkishSupport(f.family)); }
  catch { results.set(f.family, { ok: false, error: true }); }
}, CONCURRENCY);

const CATEGORY = {
  'Sans Serif': 'sans', 'Serif': 'serif', 'Display': 'display',
  'Handwriting': 'handwriting', 'Monospace': 'mono'
};

const fonts = latin.map((f) => {
  const keys = Object.keys(f.fonts);
  const weights = [...new Set(keys.filter((k) => !k.endsWith('i')).map(Number))].sort((a, b) => a - b);
  const r = results.get(f.family) || {};
  return {
    f: f.family,
    c: CATEGORY[f.category] || 'display',
    w: weights,
    i: keys.some((k) => k.endsWith('i')) ? 1 : 0,
    v: f.axes && f.axes.length ? 1 : 0,
    p: f.popularity,
    d: f.dateAdded,
    by: (f.designers || [])[0] || '',
    tr: r.ok ? 1 : 0
  };
}).sort((a, b) => a.p - b.p);

const errors = [...results.values()].filter((r) => r.error).length;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), fonts }));
console.log(`Done: ${fonts.length} fonts, ${fonts.filter((f) => f.tr).length} with full Turkish support, ${errors} errors.`);
