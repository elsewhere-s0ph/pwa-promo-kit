/* PWA Promo Kit · loghi brand + preset palette (richiede i18n.js già caricato) */

const svgUrl = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

const LOGO_COLOPHON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="128" fill="#fff6e0"/><rect x="96" y="118" width="74" height="272" rx="18" fill="#0e6e7e"/><rect x="96" y="160" width="74" height="14" fill="#a6eeff"/><rect x="96" y="334" width="74" height="14" fill="#a6eeff"/><rect x="184" y="86" width="82" height="304" rx="18" fill="#f2b84b"/><rect x="184" y="128" width="82" height="14" fill="#fff6e0"/><circle cx="225" cy="300" r="16" fill="#fff6e0"/><g transform="rotate(14 372 390)"><rect x="296" y="112" width="86" height="278" rx="18" fill="#585c7d"/><rect x="296" y="152" width="86" height="14" fill="#dfe0ff"/><rect x="296" y="334" width="86" height="14" fill="#dfe0ff"/></g><rect x="64" y="390" width="384" height="22" rx="11" fill="#00363f"/></svg>`;

const LOGO_REAIDING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs><linearGradient id="g" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#14B5B8"/><stop offset="1" stop-color="#04363A"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="url(#g)"/><g transform="translate(256 256) scale(1) translate(-256 -256)"><path d="M470.0 262.0L469.2 270.4L466.9 278.6L463.3 286.5L458.9 294.1L453.9 301.4L449.0 308.3L444.5 315.1L440.6 322.0L437.7 329.0L435.6 336.4L434.3 344.2L433.5 352.4L432.8 361.0L431.8 369.7L430.2 378.4L427.6 386.6L423.8 394.2L418.7 401.0L412.5 406.6L405.2 411.2L397.2 414.8L388.9 417.6L380.5 419.9L372.3 422.0L364.5 424.4L357.3 427.3L350.6 431.0L344.4 435.5L338.4 440.8L332.5 446.7L326.4 452.8L320.0 458.8L313.0 464.2L305.6 468.6L297.7 471.7L289.5 473.2L281.0 473.2L272.5 471.8L264.1 469.2L256.0 465.8L248.1 462.1L240.5 458.6L233.1 455.6L225.7 453.4L218.2 452.1L210.4 451.7L202.4 452.1L194.0 452.8L185.3 453.6L176.5 453.9L167.8 453.4L159.4 451.7L151.5 448.7L144.3 444.2L138.1 438.5L132.7 431.7L128.1 424.2L124.2 416.4L120.5 408.5L117.0 401.0L113.1 394.1L108.7 387.8L103.6 382.1L97.8 377.0L91.2 372.1L84.3 367.2L77.1 362.2L70.3 356.6L64.1 350.5L59.0 343.6L55.2 336.1L52.9 328.0L52.1 319.5L52.6 310.8L54.2 302.1L56.3 293.6L58.5 285.4L60.5 277.4L61.9 269.6L62.4 262.0L61.9 254.4L60.5 246.6L58.5 238.6L56.3 230.4L54.2 221.9L52.6 213.2L52.1 204.5L52.9 196.0L55.2 187.9L59.0 180.4L64.1 173.5L70.3 167.4L77.1 161.8L84.3 156.8L91.2 151.9L97.8 147.0L103.6 141.9L108.7 136.2L113.1 129.9L117.0 123.0L120.5 115.5L124.2 107.6L128.1 99.8L132.7 92.3L138.1 85.5L144.3 79.8L151.5 75.3L159.4 72.3L167.8 70.6L176.5 70.1L185.3 70.4L194.0 71.2L202.4 71.9L210.4 72.3L218.2 71.9L225.7 70.6L233.1 68.4L240.5 65.4L248.1 61.9L256.0 58.2L264.1 54.8L272.5 52.2L281.0 50.8L289.5 50.8L297.7 52.3L305.6 55.4L313.0 59.8L320.0 65.2L326.4 71.2L332.5 77.3L338.4 83.2L344.4 88.5L350.6 93.0L357.3 96.7L364.5 99.6L372.3 102.0L380.5 104.1L388.9 106.4L397.2 109.2L405.2 112.8L412.5 117.4L418.7 123.0L423.8 129.8L427.6 137.4L430.2 145.6L431.8 154.3L432.8 163.0L433.5 171.6L434.3 179.8L435.6 187.6L437.7 195.0L440.6 202.0L444.5 208.9L449.0 215.7L453.9 222.6L458.9 229.9L463.3 237.5L466.9 245.4L469.2 253.6Z" fill="#fff" opacity=".13"/><g transform="translate(17 0)"><path d="M132 372L190 170Q196 150 214 150Q232 150 238 170L296 372" transform="translate(-6 0)" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/><path d="M158 318H264" transform="translate(-6 0)" stroke="#fff" stroke-width="34" stroke-linecap="round"/><rect x="320" y="150" width="46" height="222" rx="23" fill="#fff"/><path d="M312 112H374V262L343 236L312 262Z" fill="#F4A62A"/><path d="M312 112H374V126H312Z" fill="#D98A0F"/><path d="M412 150L417.0 165.0L432 170L417.0 175.0L412 190L407.0 175.0L392 170L407.0 165.0Z" fill="#FFE09A"/></g></g></svg>`;

const BRANDS = {
  soundscript: {
    pal: { bg: '#f7f6fc', a1: '#4f46e5', a2: '#22d3ee' }, style: 'editorial', name: ['Sound', 'Script'],
    logo: null, dots: null, txt: { it: {}, en: {} }, gal: GAL_SS
  },
  colophon: {
    pal: { bg: '#f8f2e7', a1: '#0e6e7e', a2: '#f2b84b' }, style: 'colophon', name: ['Colophon', ''],
    logo: LOGO_COLOPHON, dots: ['#0e6e7e', '#a06a00', '#585c7d'],
    txt: {
      it: {
        l1: 'Il tuo EPUB,', l2: 'più pulito.',
        sub: 'Editor EPUB interamente nel browser: metadati, tipografia, note, OCR e accessibilità. Nessun account, nessun upload.',
        pills: ['Tutto client-side', 'Nessun upload', 'IT / EN'], badge: 'PWA · Gratis nel browser'
      },
      en: {
        l1: 'Your EPUB,', l2: 'cleaner than ever.',
        sub: 'An EPUB editor that lives entirely in your browser: metadata, typography, notes, OCR and accessibility. No account, no upload.',
        pills: ['Fully client-side', 'No upload', 'IT / EN'], badge: 'PWA · Free in your browser'
      }
    },
    gal: {
      it: [['Metadati', 'e copertina.'], ['Tipografia', 'come si deve.'], ['OCR', 'e scansioni.'], ['Note', 'rimandate.'],
        ['Titoli', 'veri.'], ['Codice', 'pulito.'], ['Trova', 'e sostituisci.'], ['EPUB 3', 'accessibile.']],
      en: [['Metadata', 'and cover.'], ['Typography', 'done right.'], ['OCR', 'and scans.'], ['Notes', 'linked back.'],
        ['Real', 'headings.'], ['Clean', 'code.'], ['Find', 'and replace.'], ['EPUB 3', 'accessible.']]
    }
  },
  reaiding: {
    pal: { bg: '#f5fafa', a1: '#00686c', a2: '#944d00' }, style: 'reaiding', name: ['reAIding', ' companion'],
    logo: LOGO_REAIDING, dots: ['#00686c', '#944d00', '#466468'],
    txt: {
      it: {
        l1: 'Un’AI che sa', l2: 'fermarsi in tempo.',
        sub: 'Compagno di lettura con Spoiler Shield: l’AI vede solo i capitoli che hai letto. Tua chiave o modello locale, tutto sul dispositivo.',
        pills: ['Spoiler Shield', 'BYOK + locale', 'IT / EN'], badge: 'PWA · Nessuno spoiler'
      },
      en: {
        l1: 'An AI that knows', l2: 'when to stop.',
        sub: 'A reading companion with a Spoiler Shield: the AI only sees chapters you have read. Your key or a local model, all on device.',
        pills: ['Spoiler Shield', 'BYOK + local', 'IT / EN'], badge: 'PWA · No spoilers'
      }
    },
    gal: {
      it: [['Spoiler', 'Shield.'], ['La tua chiave,', 'le tue regole.'], ['Modello', 'sul telefono.'], ['Il libro', 'è tuo.'],
        ['Capitoli', 'bloccati.'], ['Domande', 'libere.'], ['Offline,', 'ovunque.'], ['Niente account,', 'niente server.']],
      en: [['Spoiler', 'Shield.'], ['Your key,', 'your rules.'], ['Model', 'on phone.'], ['The book', 'is yours.'],
        ['Chapters', 'locked.'], ['Questions', 'unlimited.'], ['Offline,', 'anywhere.'], ['No account,', 'no server.']]
    }
  },
  provianty: {
    pal: { bg: '#f3ead9', a1: '#166534', a2: '#f59e0b' }, style: 'editorial', name: ['Provianty', ''],
    logo: null, dots: null,
    txt: {
      it: {
        l1: 'Cosa scade', l2: 'per primo?',
        sub: 'Traccia le scadenze e ricevi avvisi quando un cibo in dispensa viene richiamato.',
        pills: ['Avvisi scadenza', 'Richiami alimentari', 'EN'], badge: 'GET IT ON Google Play'
      },
      en: {
        l1: 'What expires', l2: 'next?',
        sub: 'Track expiry dates and get alerts when food in your kitchen is recalled.',
        pills: ['Expiry alerts', 'Recall notices', 'EN'], badge: 'GET IT ON Google Play'
      }
    },
    gal: GAL_SS
  },
  melodiam: {
    pal: { bg: '#faf3e7', a1: '#ea580c', a2: '#7c3aed' }, style: 'pop', name: ['Melodiam', ''],
    logo: null, dots: null,
    txt: {
      it: {
        l1: 'La tua musica.', l2: 'A modo tuo.',
        sub: 'Ogni brano pronto offline, mix e temi personalizzabili.',
        pills: ['Libreria offline', 'Sleep timer', 'Temi'], badge: 'GET IT ON Google Play'
      },
      en: {
        l1: 'Your music.', l2: 'Your way.',
        sub: 'Every track ready offline, with mixes and customizable themes.',
        pills: ['Offline library', 'Sleep timer', 'Themes'], badge: 'GET IT ON Google Play'
      }
    },
    gal: GAL_SS
  },
  scanship: {
    pal: { bg: '#171a21', a1: '#f97316', a2: '#ef4444' }, style: 'tech', name: ['ScanShip', ''],
    logo: null, dots: null,
    txt: {
      it: {
        l1: 'Scansiona, imballa', l2: 'e spedisci.',
        sub: 'Packing list, inventario scatole, PDF UPU CN22 e Balikbayan.',
        pills: ['Barcode scanner', 'CN22 & Balikbayan', 'Excel & PDF'], badge: 'GET IT ON Google Play'
      },
      en: {
        l1: 'Scan, Pack', l2: '& Ship.',
        sub: 'Packing lists, box inventory, UPU CN22 & Balikbayan PDFs.',
        pills: ['Barcode scanner', 'CN22 & Balikbayan', 'Excel & PDF'], badge: 'GET IT ON Google Play'
      }
    },
    gal: GAL_SS
  }
};

const PRESETS = {
  soundscript: BRANDS.soundscript.pal,
  provianty: BRANDS.provianty.pal,
  melodiam: BRANDS.melodiam.pal,
  scanship: BRANDS.scanship.pal,
  colophon: BRANDS.colophon.pal,
  'colophon-dark': { bg: '#191611', a1: '#6cd0e4', a2: '#f2b84b' },
  reaiding: BRANDS.reaiding.pal,
  'reaiding-dark': { bg: '#0b1517', a1: '#5edade', a2: '#ffb869' },
  swiss: { bg: '#ffffff', a1: '#e2231a', a2: '#111111' },
  terminal: { bg: '#0b0f0c', a1: '#3ddc84', a2: '#7ee787' },
    riso: { bg: '#f4efe4', a1: '#ff4858', a2: '#2f4bdd' },
  blueprint: { bg: '#10243e', a1: '#5ad0ff', a2: '#ffd166' },
  clay: { bg: '#fff6f0', a1: '#e07a5f', a2: '#3d8f88' },
  noir: { bg: '#0b0a08', a1: '#c8a24a', a2: '#efe9dc' }
};
