/* PWA Promo Kit · render base, pipeline dichiarata, reset, avvio */

/* Rete di sicurezza: se un modulo opzionale mancasse, l'app resta viva. */
if(typeof hlWrap!=='function')        window.hlWrap=(t)=>esc(t);
if(typeof hlContrastRow!=='function') window.hlContrastRow=()=>null;
if(typeof syncHlUI!=='function')      window.syncHlUI=()=>{};
if(typeof syncCompUI!=='function')    window.syncCompUI=()=>{};
if(typeof compApply!=='function')     window.compApply=()=>{};
if(typeof HL_DEF==='undefined')       window.HL_DEF={on:false,line:2,frag:'',mode:'auto',color:'auto',hex:'#22d3ee',weight:40};
if(typeof renderSafeUI!=='function')  window.renderSafeUI=()=>{};
if(typeof syncSafeUI!=='function')    window.syncSafeUI=()=>{};
if(typeof safeIssues!=='function')    window.safeIssues=()=>[];

function renderBase(){
  const t=I18N[state.lang],tx=state.txt[state.lang],f=FORMATS[state.format];
  stage.dataset.format=state.format;
  stage.dataset.style=state.style;
  stage.style.width=f.w+'px';
  stage.style.height=f.h+'px';

  $('bw1').textContent=$('w1').value;
  $('bw2').textContent=$('w2').value;

  const showL=$('showLogo').checked;
  $('waveMark').style.display=(showL&&!state.logo)?'':'none';
  $('logoImg').style.display=(showL&&state.logo)?'':'none';
  if(state.logo)$('logoImg').src=state.logo;

  $('h1a').innerHTML=hlWrap(tx.l1||t.h1a,1);
  $('h1b').innerHTML=hlWrap(tx.l2||t.h1b,2);
  $('sub').textContent=tx.sub||t.sub;

  const arr=Array.isArray(tx.pills)?tx.pills:(tx.pills?String(tx.pills).split(',').map(s=>s.trim()).filter(Boolean):t.pills);
  const dc=state.dotsAuto?[state.pal.a1,state.pal.a2,state.a3]:state.dots;
  $('pills').innerHTML=arr.map((p,i)=>
    `<span class="pill"><i class="dot" style="background:${dc[i%3]}"></i>${esc(p)}</span>`).join('');

  const bt=tx.badge||t.badge;
  $('store').innerHTML=state.store==='pwa'?`<span class="badge">${esc(bt)}</span>`
    :state.store==='play'?PLAY
    :state.store==='github'?GH
    :state.store==='both'?PLAY+GH:'';

  $('foot').innerHTML=t.foot;
  $('phA').innerHTML=t.phA;
  $('phB').innerHTML=t.phB;
  $('phoneB').style.display=$('showB').checked?'':'none';

  refreshShots();
  renderGallery();
  fit();
}

function render(){ runPasses('render'); }

/* ----- reset globale ----- */
$('btnResetAll').onclick=()=>{
  if(!confirm('Resettare tutto allo stato iniziale?\n\nVengono cancellati: screenshot caricati, testi, palette, stile, logo, sticker e QR, fondo, device, resa e status bar, layout libero, scene, evidenziazione, font del brand, formato output, guide safe-area, auto-fit, lingua e formato.\n\nI preset salvati (sezione «Preset salvati») vengono mantenuti.'))return;
  state.lang='it';state.format='hero';state.style='editorial';state.brand='soundscript';
  state.shots=[];state.a=0;state.b=0;
  state.zoomA=112;state.zoomB=112;
  state.pal={...PRESETS.soundscript};state.a3='#10b981';
  state.logo=null;state.store='pwa';
  state.txt={it:emptyTxt(),en:emptyTxt()};
  state.h2auto=true;state.h2='#4338ca';state.dotsAuto=true;state.dots=['#6366f1','#06b6d4','#10b981'];
  state.gallery=Array.from({length:8},()=>({l1:'',l2:'',bg:'',shot:-1}));
  state.stickers=[];stkSel=null;
  state.fit={...FIT_DEF};
  state.dev={...DEV_DEF};
  state.bg={...BG_DEF};
  state.sbar={a:{...SBAR_DEF},b:{...SBAR_DEF}};
  state.hl={it:{...HL_DEF},en:{...HL_DEF}};
  state.out={fmt:'png',q:.92};
  state.safe={on:false};
  state.free={...FREE_DEF,maps:{}};freeSel=null;freeHover=null;
  $('langIt').classList.add('on');$('langEn').classList.remove('on');
  $('format').value='hero';$('styleSel').value='editorial';$('brandSel').value='soundscript';
  $('storeSel').value='pwa';$('preset').value='soundscript';
  $('w1').value='Sound';$('w2').value='Script';
  $('showB').checked=true;$('showLogo').checked=true;
  $('h2auto').checked=true;$('dotsAuto').checked=true;
  $('cropA').value=0;$('cropB').value=0;$('target').value='a1';
  $('pxRatio').value='1';
  applyPalette();syncTextInputs();buildSelects();
  syncFitUI();syncDevUI();buildStkList();syncStkUI();syncFreeUI();syncShotUI();syncSbarUI();
  syncHlUI();syncCompUI();syncOutUI();syncSafeUI();
  render();
  $('status').textContent='Reset completo ✓';
};

/* ----- pipeline: l'ordine QUI è l'ordine di esecuzione ----- */
let lastFmt=state.format;

registerPass('render','bg',applyBg);
registerPass('render','look',applyLook);
registerPass('render','devices',applyDevices);
registerPass('render','fmt-reset',()=>{
  if(state.format!==lastFmt){lastFmt=state.format;view.mode='fit';view.pan={x:0,y:0};}
});
registerPass('render','base',renderBase);
registerPass('render','commit',()=>{ if(!restoring)scheduleCommit(); });
registerPass('render','qa',scheduleQA);
registerPass('render','free-apply',applyFree);
registerPass('render','fit',fitPass);
registerPass('render','stickers',renderStickers);
registerPass('render','free-ui',renderFreeUI);
registerPass('render','safe',renderSafeUI);

registerPass('restore','base',()=>{
  applyPalette();syncTextInputs();buildSelects();buildGalRows();render();
});
registerPass('restore','fit-ui',()=>syncFitUI());
registerPass('restore','dev-ui',()=>syncDevUI());
registerPass('restore','stickers',()=>{
  state.stickers=state.stickers||[];stkSel=null;buildStkList();syncStkUI();
});
registerPass('restore','hl-ui',()=>syncHlUI());
registerPass('restore','comp-ui',()=>syncCompUI());
registerPass('restore','out-ui',()=>{ if(typeof syncOutUI==='function')syncOutUI(); });
registerPass('restore','safe-ui',()=>syncSafeUI());
registerPass('restore','free',()=>{
  state.free=state.free||{...FREE_DEF,maps:{}};
  if(!state.free.maps)state.free.maps={};
  state.sbar=state.sbar||{a:{...SBAR_DEF},b:{...SBAR_DEF}};
  state.sbar.a=state.sbar.a||{...SBAR_DEF};
  state.sbar.b=state.sbar.b||{...SBAR_DEF};
  sbCache.clear();
  freeSel=null;freeHover=null;
  syncFreeUI();syncShotUI();syncSbarUI();
});

/* ----- avvio ----- */
buildSelects();
applyPalette();
syncTextInputs();
renderSaved();
syncShotUI();
syncFitUI();
syncDevUI();
buildStkList();
syncStkUI();
syncFreeUI();
syncSbarUI();
syncHlUI();
syncCompUI();
if(typeof syncOutUI==='function')syncOutUI();
syncSafeUI();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>render());

try{
  const auto=JSON.parse(localStorage.getItem(AUTOKEY)||'null');
  if(auto&&auto.app==='pwa-promo-kit'){
    restoring=true;applySnapshot(auto);restoring=false;
    $('status').textContent='Autosave ripristinato ✓';
  }else{
    render();
  }
}catch(e){
  render();
}

commitNow();
