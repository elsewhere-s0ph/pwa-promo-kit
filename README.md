# PWA Promo Kit

Tool single-file, 100% client-side, per generare immagini promozionali di PWA:
screenshot reali in mockup CSS, preset brand (palette/stile/font/logo/testi IT-EN),
export PNG a 1× e 2×. Nessun backend, nessun build step.

## Sviluppo locale
Apri `public/index.html` nel browser, oppure (con headers/redirect reali di Pages):

    npm install
    npm run dev        # http://localhost:8788

## Deploy (Git integration — consigliato)
Repo collegato a Cloudflare Pages. Impostazioni build:
- Framework preset: **None**
- Build command: *(vuoto)*
- Build output directory: **`public`**

Ogni push su `main` → produzione. Ogni branch/PR → preview URL automatica.
Rollback: Dashboard → Workers & Pages → pwa-promo-kit → Deployments → Rollback.

## Deploy alternativo (CLI)

    npm install
    npx wrangler login
    npm run deploy

## Aggiornare il kit
Modifica `public/index.html`, commit, push. Il deploy è automatico.

## Note
- I preset salvati nel browser sono per-origine: quelli salvati su `file://`
  non compaiono sul dominio `pages.dev`; ri-salvali una volta sul nuovo URL.
- PWA installabile/offline: vedi snippet nel README di setup (manifest + sw.js).
