/* PWA Promo Kit · font del brand caricabile (woff2/woff).
   Famiglia fissa 'BrandCustom': il file viene iniettato come @font-face
   con data-URL, così viaggia anche nell'embed di export senza fetch. */

const BF_FAMILY='BrandCustom';
const BF_MAX=1.5*1024*1024;
const BF_VARS=['--f-head','--f-head2','--f-word','--f-body'];
const BF_ROLES={
  head:['--f-head','--f-head2'],
  headword:['--f-head','--f-head2','--f-word'],
  body:['--f-body'],
  all:['--f-head','--f-head2','--f-word','--f-body']
};

function bfCfg(){
  state.font=state.font||{name:'',role:'head',css:'',file:'',size:0};
  return state.font;
}

function bfStyleEl(){
  let el=document.getElementById('brandFont');
  if(!el){
    el=document.createElement('style');
    el.id='brandFont';
    document.head.appendChild(el);
  }
  return el;
}

function bfFaceCss(dataUrl,fmt){
  return '@font-face{font-family:\''+BF_FAMILY+'\';src:url('+dataUrl+') format(\''+fmt+'\');'
       + 'font-weight:100 900;font-style:normal;font-display:swap;}';
}

function bfApply(){
  const c=bfCfg();
  if(!c.css){
    bfStyleEl().textContent='';
    BF_VARS.forEach(v=>stage.style.removeProperty(v));
    return;
  }
  bfStyleEl().textContent=c.css;
  BF_VARS.forEach(v=>stage.style.removeProperty(v));
  const fam='\''+BF_FAMILY+'\',Inter,system-ui,sans-serif';
  (BF_ROLES[c.role]||BF_ROLES.head).forEach(v=>stage.style.setProperty(v,fam));
}

function bfEmbedCSS(){
  return bfCfg().css||'';
}

function bfLoadFile(f){
  if(!f) return;
  const isW2=/\.woff2$/i.test(f.name)||f.type==='font/woff2';
  const isW=/\.woff$/i.test(f.name)||f.type==='font/woff';
  if(!isW2&&!isW){
    $('status').textContent='Font non valido: carica un .woff2 o .woff';
    return;
  }
  if(f.size>BF_MAX){
    $('status').textContent='Font troppo pesante (>1,5 MB): rallenterebbe ogni export';
    return;
  }
  const r=new FileReader();
  r.onload=()=>{
    const c=bfCfg();
    c.file=f.name;
    c.size=f.size;
    c.css=bfFaceCss(r.result,isW2?'woff2':'woff');
    if(!c.name) c.name=(f.name.replace(/\.[^.]+$/,'').replace(/[^\w -]/g,'').trim())||BF_FAMILY;
    bfApply();
    syncBfUI();
    render();
    if(document.fonts&&document.fonts.load) document.fonts.load('400 100px '+BF_FAMILY).catch(()=>{});
    $('status').textContent='Font del brand attivo ✓';
  };
  r.readAsDataURL(f);
}

function bfClear(){
  const c=bfCfg();
  c.name='';c.css='';c.file='';c.size=0;
  bfApply();
  syncBfUI();
  render();
  $('status').textContent='Font del brand rimosso';
}

function syncBfUI(){
  if(!$('bfFile')) return;
  const c=bfCfg();
  $('bfName').value=c.name||'';
  $('bfRole').value=c.role||'head';
  $('bfInfo').textContent=c.file?(c.file+' · '+Math.round((c.size||0)/1024)+' KB'):'nessun font caricato';
  $('bfClear').disabled=!c.css;
}

if($('bfFile')){
  $('bfFile').onchange=e=>{ bfLoadFile(e.target.files[0]); e.target.value=''; };
  $('bfName').oninput=e=>{ bfCfg().name=e.target.value; };
  $('bfRole').onchange=e=>{ bfCfg().role=e.target.value; bfApply(); render(); };
  $('bfClear').onclick=()=>bfClear();
  /* il reset globale gira dopo: puliamo anche il font */
  $('btnResetAll').addEventListener('click',()=>{
    const c=bfCfg();
    c.name='';c.css='';c.file='';c.size=0;
    bfApply();
    syncBfUI();
  });
}

/* undo / redo / autosave / .promokit: reinietta o rimuovi il font dallo stato */
registerPass('restore','brandfont',()=>{ bfApply(); syncBfUI(); });
