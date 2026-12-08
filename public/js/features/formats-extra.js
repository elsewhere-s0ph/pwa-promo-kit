/* PWA Promo Kit · formati aggiuntivi.
   Un formato nuovo si registra qui (dati, zona device, QA, layout libero,
   safe-area); il layout visivo vive in styles/stage.css.
   Va caricato dopo i moduli che definiscono i registri e prima di main.js. */

/* Instagram feed ritratto 4:5 — occupa più schermo del quadrato nel feed. */
FORMATS.portrait={w:1080,h:1350};

/* Zona del solver device quando non è il layout auto a due telefoni. */
DEV_ZONE.portrait={x:150,y:540,w:780,h:700};

/* Soglie tipografiche per la guardia contrasto (px nominali del formato). */
QA_FONT.portrait={sub:24,pill:15,badge:16,foot:15};

/* Layout libero e scene pronte disponibili anche qui. */
FREE_OK.portrait=true;

/* La griglia del profilo IG ritaglia il 4:5 a 1:1 centrale:
   le fasce alto/basso da 135px sono a rischio. */
SAFE_RULES.portrait={type:'bands',axis:'y',a:.10,
  label:'Griglia profilo Instagram: crop 1:1 centrale, fasce alto/basso a rischio'};
