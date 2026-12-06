/* PWA Promo Kit · testi, formati, costanti */

const I18N = {
  it: {
    h1a: 'Cosa dice', h1b: 'quel vocale?',
    sub: 'Trascrivi i vocali di WhatsApp e ottieni il TL;DR. Catena API intelligente, fallback locale sul dispositivo.',
    pills: ['Fallback offline', 'Tue chiavi API', 'IT / EN'],
    badge: 'PWA · Nessuna installazione',
    foot: 'Un progetto di <b>Little Elsewhere</b>',
    phA: 'Schermata A<br><small>carica i tuoi PNG</small>', phB: 'Schermata B'
  },
  en: {
    h1a: 'What did', h1b: 'they say?',
    sub: 'Turn WhatsApp voice notes into transcripts and TL;DR summaries. Smart API chain, on-device fallback.',
    pills: ['Offline fallback', 'Your API keys', 'IT / EN'],
    badge: 'PWA · No install needed',
    foot: 'A project by <b>Little Elsewhere</b>',
    phA: 'Screen A<br><small>load your PNGs</small>', phB: 'Screen B'
  }
};

const GAL_SS = {
  it: [['Ogni vocale,', 'in testo.'], ['Riassunti', 'in un tap.'], ['Catena API', 'intelligente.'], ['Fallback', 'offline.'],
    ['Tue chiavi,', 'tuoi dati.'], ['Esporta', 'e condividi.'], ['Cronologia', 'sempre tua.'], ['PWA,', 'zero install.']],
  en: [['Every voice note,', 'in text.'], ['Summaries', 'in one tap.'], ['Smart API', 'chain.'], ['Offline', 'fallback.'],
    ['Your keys,', 'your data.'], ['Export', 'and share.'], ['History', 'always yours.'], ['PWA,', 'no install.']]
};

// Risolvo i riferimenti 'GAL_SS' dentro BRANDS (caricato prima)
Object.values(BRANDS).forEach(b => { if (b.gal === 'GAL_SS') b.gal = GAL_SS; });

const THEMES = ['accent', 'paper', 'paper', 'ink', 'tint', 'ink', 'paper', 'accent'];
const TILTS = [-4, 3, -3, 4, -5, 3, -2, 4];

const FORMATS = {
  hero: { w: 1600, h: 900 },
  square: { w: 1080, h: 1080 },
  feature: { w: 1024, h: 500 },
  gallery: { w: 2160, h: 1840 },
  og: { w: 1200, h: 630 },
  story: { w: 1080, h: 1920 },
  icon: { w: 512, h: 512 }
};

const LSKEY = 'pwaPromoKit.combos.v1';
const emptyTxt = () => ({ l1: '', l2: '', sub: '', pills: '', badge: '' });

const SBAR_DEF = { on: true, style: 'ios', time: '10:10', batt: 70, pct: true, charge: false, signal: 3,
  wifi: true, bt: false, alarm: false, dnd: false, bgMode: 'auto', bg: '#ffffff', h: 62 };
