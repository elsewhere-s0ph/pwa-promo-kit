/* PWA Promo Kit · brand, gallery 2×4, preset salvati */

function applyBrand(k){
  const b=BRANDS[k];
  if(!b)return;
  state.brand=k;state.pal={...b.pal};state.style=b.style;
  $('w1').value=b.name[0];$('w2').value=b.name[1];
  state.logo=b.logo?svgUrl(b.logo):null;
  const norm=o=>{const t={...emptyTxt(),...o};if(Array.isArray(t.pills))t.pills=t.pills.join(', ');return t;};
  state.txt={it:norm(b.txt.it),en:norm(b.txt.en)};
  if(b.dots){state.dots=[...b.dots];state.dotsAuto=false;}else{state.dotsAuto=true;}
  $('dotsAuto').checked=state.dotsAuto;
  state.h2auto=true;$('h2auto').checked=true;
  $('styleSel').value=b.style;
  state.gallery=Array.from({length:8},()=>({l1:'',l2:'',bg:'',shot:-1}));
  applyPalette();syncTextInputs();buildGalRows();render();
  $('status').textContent='Brand '+k+' applicato ✓';
}
$('brandSel').onchange=e=>applyBrand(e.target.value);

/* ----- gallery ----- */
function galDefs(){return (BRANDS[state.brand]&&BRANDS[state.brand].gal)||GAL_SS;}

function panelBg(i){
  const g=state.gallery[i];
  if(g.bg)return g.bg;
  const A=hexToHsl(state.pal.a1),C=hexToHsl(state.pal.a2),dark=hexToHsl(state.pal.bg).l<.5;
  switch(THEMES[i]){
    case 'accent':return state.pal.a1;
    case 'ink':return hslToHex(A.h,.30,.10);
    case 'tint':return dark?hslToHex(C.h,.25,.16):hslToHex(C.h,.45,.93);
    default:return state.pal.bg;
  }
}

function panelColors(bg){
  const L=hexToHsl(bg).l,A=hexToHsl(state.pal.a1),light=L>.55,isAcc=bg===state.pal.a1;
  return{
    l1:light?'#17141f':'#ffffff',
    l2:light?(isAcc?'#ffffff':hslToHex(A.h,.72,.40)):(isAcc?'#17141f':hslToHex(A.h,.85,.72))
  };
}

function renderGallery(){
  const defs=galDefs()[state.lang];
  $('galleryGrid').innerHTML=state.gallery.map((g,i)=>{
    const bg=panelBg(i),c=panelColors(bg);
    const si=g.shot>=0?g.shot:(state.shots.length?i%state.shots.length:-1);
    const shot=state.shots[si];
    const inner=shot?`<img src="${shot.url}" draggable="false">`:`<div class="pph">screenshot ${i+1}</div>`;
    return `<div class="panel" style="background:${bg}">
      <div class="pbrand" style="color:${c.l1}">${esc(($('w1').value+$('w2').value)||'App')}</div>
      <h2 style="color:${c.l1}">${esc(g.l1||defs[i][0])}<span class="pl2" style="color:${c.l2}">${esc(g.l2||defs[i][1])}</span></h2>
      <div class="pphone" style="transform:rotate(${TILTS[i]}deg)"><div class="screen">${inner}</div></div>
    </div>`;
  }).join('');
}

function buildGalRows(){
  const defs=galDefs()[state.lang];
  $('galRows').innerHTML=state.gallery.map((g,i)=>{
    const opts=`<option value="-1">auto</option>`+state.shots.map((s,j)=>
      `<option value="${j}" ${g.shot===j?'selected':''}>${j+1}</option>`).join('');
    return `<div class="galRow"><b>${i+1}</b>
      <input type="text" data-g="${i}" data-k="l1" value="${esc(g.l1)}" placeholder="${esc(defs[i][0])}">
      <input type="text" data-g="${i}" data-k="l2" value="${esc(g.l2)}" placeholder="${esc(defs[i][1])}">
      <input type="color" data-g="${i}" data-k="bg" value="${panelBg(i)}" title="Sfondo pannello">
      <select data-g="${i}" data-k="shot">${opts}</select></div>`;
  }).join('');
}

$('galRows').oninput=e=>{
  const t=e.target,i=+t.dataset.g,k=t.dataset.k;
  if(isNaN(i))return;
  state.gallery[i][k]=(k==='shot')?+t.value:t.value;
  renderGallery();
};

$('galReset').onclick=()=>{
  state.gallery=Array.from({length:8},()=>({l1:'',l2:'',bg:'',shot:-1}));
  buildGalRows();renderGallery();
};

/* ----- preset salvati ----- */
function loadSaved(){
  try{return JSON.parse(localStorage.getItem(LSKEY)||'[]');}catch{return[];}
}

function renderSaved(){
  const list=loadSaved();
  $('savedList').innerHTML=list.length
    ?list.map((p,i)=>
      `<div class="saved"><button class="btn ghost" data-load="${i}">${esc(p.name)}</button>
       <button class="del" data-del="${i}">×</button></div>`).join('')
    :'<div class="hint">Nessun preset salvato.</div>';
}

$('btnSave').onclick=()=>{
  const name=$('saveName').value.trim();
  if(!name){$('status').textContent='Dai un nome al preset.';return;}
  const list=loadSaved();
  list.push({name,style:state.style,pal:{...state.pal},h2auto:state.h2auto,h2:state.h2,
             dotsAuto:state.dotsAuto,dots:[...state.dots],store:state.store});
  try{
    localStorage.setItem(LSKEY,JSON.stringify(list));
    $('saveName').value='';renderSaved();
    $('status').textContent='Preset "'+name+'" salvato ✓';
  }catch{$('status').textContent='localStorage non disponibile in questo browser.';}
};

$('savedList').onclick=e=>{
  const l=e.target.dataset.load,d=e.target.dataset.del;
  const list=loadSaved();
  if(l!==undefined){
    const p=list[+l];
    if(!p)return;
    state.style=p.style;state.pal={...p.pal};state.h2auto=p.h2auto;state.h2=p.h2;
    state.dotsAuto=p.dotsAuto;state.dots=[...p.dots];state.store=p.store;
    $('styleSel').value=p.style;$('storeSel').value=p.store;
    $('h2auto').checked=p.h2auto;$('dotsAuto').checked=p.dotsAuto;
    applyPalette();render();
    $('status').textContent='Preset "'+p.name+'" caricato ✓';
  }
  if(d!==undefined){
    list.splice(+d,1);
    try{localStorage.setItem(LSKEY,JSON.stringify(list));}catch{}
    renderSaved();
  }
};
