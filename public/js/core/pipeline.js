/* PWA Promo Kit · registro passi di rendering e restore.
   L'ordine di registrazione È l'ordine di esecuzione: niente più wrapper. */

const PASSES = { render: [], restore: [] };

function registerPass(phase, name, fn) {
  PASSES[phase].push({ name, fn });
}

function runPasses(phase, arg) {
  const list = PASSES[phase];
  for (let i = 0; i < list.length; i++) list[i].fn(arg);
}

function passNames(phase) {
  return PASSES[phase].map(p => p.name);
}
