/* PWA Promo Kit · undo/redo, autosave, progetto su file */

const AUTOKEY='pwaPromoKit.autosave.v1';
let restoring=false,hist={stack:[],idx:-1},commitTimer=null;

function uiSnap(){
  return{
    w1:$('w1').value,w2:$('w2').value,
    showB:$('showB').checked,showLogo:$('showLogo').checked,
    cropA:$('cropA').value,cropB:$('cropB').value,
    pxRatio:$('pxRatio').value,target:$('target').value,preset:$('preset').value
  };
}

function snap(withShots){
  const s=withShots?state:{...state,shots:undefined};
  return JSON.stringify({app:'pwa-promo-kit',version:1,state:s,ui:uiSnap()});
}

function applySnapshot(p){
  Object.assign(state,p.state);
  const u=p.ui||{};
  $('w1').value=u.w1??'Sound';
  $('w2').value=u.w2??'Script';
  $('showB').checked=u.showB!==false;
  $('showLogo').checked=u.showLogo!==false;
  $('cropA').value=u.cropA||0;
  $('cropB').value=u.cropB||0;
  $('pxRatio').value=u.pxRatio||'1';
  $('target').value=u.target||'a1';
  $('brandSel').value=state.brand;
  $('styleSel').value=state.style;
  $('storeSel').value=state.store;
  $('format').value=state.format;
  if(u.preset)$('preset').value=u.preset;
  $('langIt').classList.toggle('on',state.lang==='it');
  $('langEn').classList.toggle('on',state.lang==='en');
  $('h2auto').checked=state.h2auto;
  $('dotsAuto').checked=state.dotsAuto;
  view.mode='fit';view.pan={x:0,y:0};
  runPasses('restore',p);
}

function syncHist(){
  $('undo').disabled=hist.idx<=0;
  $('redo').disabled=hist.idx>=hist.stack.length-1;
}

function doCommit(){
  if(restoring)return;
  const s=snap(false);
  if(hist.stack[hist.idx]===s)return;
  hist.stack=hist.stack.slice(0,hist.idx+1);
  hist.stack.push(s);
  if(hist.stack.length>30)hist.stack.shift();
  hist.idx=hist.stack.length-1;
  syncHist();
  try{localStorage.setItem(AUTOKEY,snap(true));}
  catch(e){try{localStorage.setItem(AUTOKEY,snap(false));}catch(e2){}}
}

function scheduleCommit(){clearTimeout(commitTimer);commitTimer=setTimeout(doCommit,400);}
function commitNow(){clearTimeout(commitTimer);doCommit();}

function undo(){
  if(hist.idx<=0)return;
  hist.idx--;
  restoring=true;applySnapshot(JSON.parse(hist.stack[hist.idx]));restoring=false;
  syncHist();
  $('status').textContent='Annullato ↶';
}

function redo(){
  if(hist.idx>=hist.stack.length-1)return;
  hist.idx++;
  restoring=true;applySnapshot(JSON.parse(hist.stack[hist.idx]));restoring=false;
  syncHist();
  $('status').textContent='Ripristinato ↷';
}

$('undo').onclick=undo;
$('redo').onclick=redo;

$('projSave').onclick=()=>{
  const blob=new Blob([snap(true)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=(($('w1').value+$('w2').value).toLowerCase().replace(/[^a-z0-9]+/g,'')||'progetto')+'.promokit';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  $('status').textContent='Progetto salvato ✓';
};

$('projOpen').onclick=()=>$('projFile').click();

$('projFile').onchange=e=>{
  const f=e.target.files[0];
  if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
    try{
      const p=JSON.parse(r.result);
      if(p.app!=='pwa-promo-kit')throw 0;
      restoring=true;applySnapshot(p);restoring=false;commitNow();
      $('status').textContent='Progetto aperto ✓';
    }catch{$('status').textContent='File non valido.';}
  };
  r.readAsText(f);
  e.target.value='';
};

document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}
  else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();redo();}
});
