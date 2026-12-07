/* PWA Promo Kit · vendorizza html-to-image + font woff2 in public/
   Uso:  node tools/fetch-assets.mjs
   Rieseguibile: sovrascrive solo ciò che riscarica. */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PUB = path.resolve('public');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const FONT_CSS_URL =
  'https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Charis+SIL:ital,wght@0,400;0,700;1,400&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,600;1,9..144,700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap';

const LIB_URLS = [
  'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js',
  'https://unpkg.com/html-to-image@1.11.11/dist/html-to-image.js'
];

const manifest = [];

async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(r.status + ' ' + url);
  return r;
}

async function save(rel, data) {
  const file = path.join(PUB, rel);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
  manifest.push('/' + rel.split(path.sep).join('/'));
  console.log('  ✓', rel, '(' + data.length + ' byte)');
}

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function vendorLib() {
  console.log('\n[1/2] html-to-image');
  for (const url of LIB_URLS) {
    try {
      const buf = Buffer.from(await (await get(url)).arrayBuffer());
      if (buf.length < 10000) throw new Error('file sospetto, troppo corto');
      await save('vendor/html-to-image.js', buf);
      return;
    } catch (e) {
      console.warn('  ! fallback:', e.message);
    }
  }
  throw new Error('libreria non scaricabile da nessuna CDN');
}

async function vendorFonts() {
  console.log('\n[2/2] font woff2 (subset latin)');
  const css = await (await get(FONT_CSS_URL)).text();
  const faces = css.match(/@font-face\s*{[^}]*}/g) || [];
  const out = [];
  const seen = new Set();

  for (const f of faces) {
    const ur = (f.match(/unicode-range:\s*([^;]+);/) || [])[1] || '';
    if (ur && !/U\+0000-00FF/i.test(ur)) continue;

    const url = (f.match(/url\((https:[^)]+)\)/) || [])[1];
    if (!url) continue;

    const fam = (f.match(/font-family:\s*['"]?([^;'"]+)['"]?;/) || [])[1]?.trim() || 'font';
    const style = (f.match(/font-style:\s*([^;]+);/) || [])[1]?.trim() || 'normal';
    const weight = (f.match(/font-weight:\s*([^;]+);/) || [])[1]?.trim() || '400';

    const name = slug(fam) + '-' + weight + (style === 'italic' ? '-italic' : '') + '.woff2';
    if (seen.has(name)) continue;
    seen.add(name);

    const buf = Buffer.from(await (await get(url)).arrayBuffer());
    await save('fonts/' + name, buf);

    out.push(
      f.replace(/url\([^)]+\)/, `url('./${name}') format('woff2')`)
       .replace(/unicode-range:[^;]+;/g, '')
    );
  }

  if (!out.length) throw new Error('nessun font latin trovato');
  await save('fonts/fonts.css', Buffer.from(out.join('\n') + '\n', 'utf8'));
}

(async () => {
  try {
    await vendorLib();
    await vendorFonts();
    await save('asset-manifest.json', Buffer.from(JSON.stringify(manifest, null, 2), 'utf8'));
    console.log('\nFatto. Commit di public/vendor, public/fonts e public/asset-manifest.json.\n');
  } catch (e) {
    console.error('\nERRORE:', e.message);
    process.exit(1);
  }
})();
