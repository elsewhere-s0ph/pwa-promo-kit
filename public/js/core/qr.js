/* PWA Promo Kit · encoder QR offline (versioni 1-9, livello L, byte mode) */

const qrCache = new Map();

const GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11D; }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();
const gmul = (a, b) => (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];

function rsGen(n) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) {
      next[j] ^= gmul(g[j], GF_EXP[i]);
      next[j + 1] ^= g[j];
    }
    g = next;
  }
  return g;
}

function rsEncode(data, ec) {
  const g = rsGen(ec), res = new Array(data.length + ec).fill(0);
  for (let i = 0; i < data.length; i++) res[i] = data[i];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) for (let j = 0; j <= ec; j++) res[i + j] ^= gmul(g[ec - j], coef);
  }
  return res.slice(data.length);
}

const QR_CAP = [19, 34, 55, 80, 108, 136, 156, 194, 232];
const QR_ECB = [7, 10, 15, 20, 26, 18, 20, 24, 30];
const QR_NB = [1, 1, 1, 1, 1, 2, 2, 2, 2];
const QR_AP = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]];
const QR_VI = { 7: 0x07C94, 8: 0x085BC, 9: 0x09A99 };
const QR_FMT = [0x77C4, 0x72F3, 0x7DAA, 0x789D, 0x662F, 0x6318, 0x6C41, 0x6976];
const QR_MASK = [
  (r, c) => ((r + c) % 2) === 0,
  (r, c) => (r % 2) === 0,
  (r, c) => (c % 3) === 0,
  (r, c) => ((r + c) % 3) === 0,
  (r, c) => ((Math.floor(r / 2) + Math.floor(c / 3)) % 2) === 0,
  (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
  (r, c) => (((r * c) % 2 + (r * c) % 3) % 2) === 0,
  (r, c) => (((r + c) % 2 + (r * c) % 3) % 2) === 0
];

function qrEncode(text) {
  const bytes = new TextEncoder().encode(text);
  let v = -1;
  for (let i = 0; i < 9; i++) { if (bytes.length + 2 <= QR_CAP[i]) { v = i + 1; break; } }
  if (v < 0) throw new Error('URL troppo lunga per il QR');
  const cap = QR_CAP[v - 1], ec = QR_ECB[v - 1], nb = QR_NB[v - 1];

  const bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4);
  put(bytes.length, 8);
  bytes.forEach(b => put(b, 8));
  const totalBits = cap * 8;
  for (let i = 0; i < 4 && bits.length < totalBits; i++) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  const pads = [0xEC, 0x11];
  let pi = 0;
  while (data.length < cap) data.push(pads[pi++ % 2]);

  const per = cap / nb, db = [], eb = [];
  for (let b = 0; b < nb; b++) {
    const d = data.slice(b * per, (b + 1) * per);
    db.push(d); eb.push(rsEncode(d, ec));
  }
  const out = [];
  for (let i = 0; i < per; i++) for (let b = 0; b < nb; b++) out.push(db[b][i]);
  for (let i = 0; i < ec; i++) for (let b = 0; b < nb; b++) out.push(eb[b][i]);

  const size = 17 + 4 * v, m = [], res = [];
  for (let r = 0; r < size; r++) { m.push(new Array(size).fill(0)); res.push(new Array(size).fill(false)); }
  const setF = (r, c, val) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    m[r][c] = val; res[r][c] = true;
  };

  const finder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
      const ring = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6));
      const core = (r >= 2 && r <= 4 && c >= 2 && c <= 4);
      setF(r0 + r, c0 + c, (ring || core) ? 1 : 0);
    }
  };
  finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) { setF(6, i, i % 2 === 0 ? 1 : 0); setF(i, 6, i % 2 === 0 ? 1 : 0); }

  const ap = QR_AP[v - 1];
  for (const r of ap) for (const c of ap) {
    if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const on = (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0;
      setF(r + dr, c + dc, on);
    }
  }

  setF(size - 8, 8, 1);
  for (let i = 0; i < 9; i++) {
    if (!res[8][i]) setF(8, i, 0);
    if (!res[i][8]) setF(i, 8, 0);
  }
  for (let i = 0; i < 8; i++) setF(8, size - 1 - i, 0);
  for (let i = 0; i < 7; i++) setF(size - 1 - i, 8, 0);

  if (v >= 7) {
    const vi = QR_VI[v];
    for (let i = 0; i < 18; i++) {
      const bit = (vi >>> i) & 1, r = Math.floor(i / 3), c = i % 3;
      setF(size - 11 + c, r, bit);
      setF(r, size - 11 + c, bit);
    }
  }

  const total = out.length * 8;
  const getBit = i => i < total ? ((out[i >> 3] >>> (7 - (i & 7))) & 1) : 0;
  let idx = 0, up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const row = up ? size - 1 - i : i;
      for (let k = 0; k < 2; k++) {
        const c = col - k;
        if (!res[row][c]) m[row][c] = getBit(idx++);
      }
    }
    up = !up;
  }

  const placeFormat = (mm, mask) => {
    const f = QR_FMT[mask];
    for (let i = 0; i < 15; i++) {
      const bit = (f >>> i) & 1;
      if (i < 6) mm[i][8] = bit;
      else if (i === 6) mm[7][8] = bit;
      else if (i === 7) mm[8][8] = bit;
      else if (i === 8) mm[8][7] = bit;
      else mm[8][14 - i] = bit;
      if (i < 8) mm[8][size - 1 - i] = bit;
      else mm[size - 15 + i][8] = bit;
    }
  };

  const penalty = mm => {
    let p = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mm[r][c] === mm[r][c - 1]) run++;
        else { if (run >= 5) p += run - 2; run = 1; }
      }
      if (run >= 5) p += run - 2;
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mm[r][c] === mm[r - 1][c]) run++;
        else { if (run >= 5) p += run - 2; run = 1; }
      }
      if (run >= 5) p += run - 2;
    }
    for (let r = 0; r < size - 1; r++) for (let c = 0; c < size - 1; c++) {
      const val = mm[r][c];
      if (val === mm[r][c + 1] && val === mm[r + 1][c] && val === mm[r + 1][c + 1]) p += 3;
    }
    const pa = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pb = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    const hit = (arr, i, pat) => { for (let k = 0; k < 11; k++) if (arr[i + k] !== pat[k]) return false; return true; };
    for (let r = 0; r < size; r++) for (let c = 0; c + 11 <= size; c++) {
      if (hit(mm[r], c, pa) || hit(mm[r], c, pb)) p += 40;
    }
    for (let c = 0; c < size; c++) {
      const col = [];
      for (let r = 0; r < size; r++) col.push(mm[r][c]);
      for (let r = 0; r + 11 <= size; r++) if (hit(col, r, pa) || hit(col, r, pb)) p += 40;
    }
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += mm[r][c];
    p += Math.floor(Math.abs(dark * 100 / (size * size) - 50) / 5) * 10;
    return p;
  };

  let best = null, bestP = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const mm = m.map(r => r.slice());
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
      if (!res[r][c] && QR_MASK[mask](r, c)) mm[r][c] ^= 1;
    }
    placeFormat(mm, mask);
    const p = penalty(mm);
    if (p < bestP) { bestP = p; best = mm; }
  }
  return best;
}

function qrSvg(text, dark, light) {
  const key = text + '|' + dark + '|' + light;
  if (qrCache.has(key)) return qrCache.get(key);
  const m = qrEncode(text), n = m.length, q = 4, dim = n + q * 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) d += `M${c + q} ${r + q}h1v1h-1z`;
  const svg = `<svg viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">` +
    `<rect width="${dim}" height="${dim}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
  if (qrCache.size > 40) qrCache.clear();
  qrCache.set(key, svg);
  return svg;
}
