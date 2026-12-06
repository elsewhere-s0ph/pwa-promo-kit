/* PWA Promo Kit · su schermo stretto il pannello parte chiuso,
   così la prima cosa che vedi è l'anteprima, non i controlli. */
(() => {
  const mq = matchMedia('(max-width:900px)');

  const scrim = document.createElement('div');
  scrim.id = 'scrim';
  document.body.appendChild(scrim);
  scrim.addEventListener('click', () => {
    document.body.classList.add('closed');
    if (window.fit) setTimeout(window.fit, 280);
  });

  let was = null;
  const apply = () => {
    const m = mq.matches;
    if (m === was) return;
    was = m;
    document.body.classList.toggle('closed', m);
    if (window.fit) setTimeout(window.fit, 280);
  };

  apply();
  mq.addEventListener('change', apply);
})();
