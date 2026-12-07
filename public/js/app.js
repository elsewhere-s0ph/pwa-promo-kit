/* ============================================================
   FONT EMBED + LIBRERIA EXPORT · local-first, fallback CDN
   ============================================================ */
const FONT_LOCAL_CSS='/fonts/fonts.css';
const FONT_REMOTE_CSS='https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Charis+SIL:ital,wght@0,400;0,700;1,400&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,600;1,9..144,700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap';
const FONT_NEED=['Archivo','JetBrains Mono'];

function abToB64(buf){
  const u=new Uint8Array(buf);
  let s='';
  const CH=0x8000;
  for(let i=0;i<u.length;i+=CH) s+=String.fromCharCode.apply(null,u.subarray(i,i+CH));
  return btoa(s);
}

async function buildFontEmbedFrom(cssUrl){
  const base=new URL(cssUrl,location.href).href;
  const cssRes=await fetch(base,{cache:'no-store'});
  if(!cssRes.ok) throw new Error('HTTP '+cssRes.status);
  const ct=(cssRes.headers.get('content-type')||'').toLowerCase();
  if(cssUrl.startsWith('/')&&!ct.includes('css')) throw new Error('MIME '+ct);
  const css=await cssRes.text();
  const faces=css.match(/@font-face\s*{[^}]*}/g)||[];
  const out=[];
  for(const f of faces){
    const ur=(f.match(/unicode-range:\s*([^;]+);/)||[])[1]||'';
    if(ur&&!/U\+0000-00FF/i.test(ur)) continue;
    const raw=(f.match(/url\(([^)]+)\)/)||[])[1];
    if(!raw) continue;
    const clean=raw.trim().replace(/^['"]|['"]$/g,'');
    const abs=new URL(clean,base).href;
    const fr=await fetch(abs);
    if(!fr.ok) throw new Error('HTTP '+fr.status+' su '+abs);
    const b64=abToB64(await fr.arrayBuffer());
    out.push(f.replace(/url\([^)]+\)/,`url(data:font/woff2;base64,${b64})`)
              .replace(/unicode-range:[^;]+;/g,''));
  }
  if(!out.length) throw new Error('nessun font latin in '+cssUrl);
  return out.join('\n');
}

const fontEmbedReady=(async()=>{
  let lastErr=null;
  for(const src of [FONT_LOCAL_CSS,FONT_REMOTE_CSS]){
    try{
      const cssOut=await buildFontEmbedFrom(src);
      const miss=FONT_NEED.filter(f=>!cssOut.includes(f));
      if(miss.length) throw new Error('famiglie mancanti: '+miss.join(', '));
      $('embFonts').textContent=cssOut;
      await document.fonts.ready;
      $('status').textContent='Font incorporati ✓';
      return cssOut;
    }catch(e){ lastErr=e; }
  }
  if(lastErr)console.warn('Embed font non riuscito (uso i <link> CSS):',lastErr.message);
  return null;
})();

const libReady=(()=>new Promise(res=>{
  const urls=['/vendor/html-to-image.js',
              'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js',
              'https://unpkg.com/html-to-image@1.11.11/dist/html-to-image.js'];
  let i=0;
  const next=()=>{
    if(window.htmlToImage) return res(true);
    if(i>=urls.length) return res(false);
    const s=document.createElement('script');
    s.src=urls[i++];
    s.onload=()=>{ if(window.htmlToImage) res(true); else next(); };
    s.onerror=next;
    document.head.appendChild(s);
  };
  next();
}))();

/* ============================================================
   STATO
   ============================================================ */
const state={
  lang:'it',format:'hero',style:'editorial',brand:'soundscript',shots:[],a:0,b:0,
  zoomA:112,zoomB:112,
  pal:{...PRESETS.soundscript},a3:'#10b981',logo:null,store:'pwa',
  txt:{it:emptyTxt(),en:emptyTxt()},
  h2auto:true,h2:'#4338ca',dotsAuto:true,dots:['#6366f1','#06b6d4','#10b981'],
  gallery:Array.from({length:8},()=>({l1:'',l2:'',bg:'',shot:-1})),
  fit:{on:true,min:55,wrap:true,word:true,gal:true},
  dev:{a:'phone',b:'phone',scale:100,tilt:0,url:'soundscript.pages.dev',layout:'auto',gap:28,
       look:'rich',tone:'graphite',bezel:32,glass:45,shadow:70,island:true,btns:true,ground:true},
  bg:{kind:'blob',int:70,scale:100,ang:135},
  sbar:{a:{...SBAR_DEF},b:{...SBAR_DEF}},
  stickers:[],
  free:{on:false,snap:true,guides:true,grid:false,snapPx:8,gridPx:40,maps:{}}
};

const $=id=>document.getElementById(id);
const stage=$('stage'),viewport=$('viewport');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

/* ============================================================
   PALETTE
   ============================================================ */
function applyPalette(){
  const{bg,a1,a2}=state.pal;
  const B=hexToHsl(bg),A=hexToHsl(a1),C=hexToHsl(a2);
  const dark=B.l<.5,s1=Math.min(.85,Math.max(.45,A.s));
  const ink=dark?hslToHex(A.h,.15,.93):hslToHex(A.h,.30,.12);
  state.a3=hslToHex(A.h+150,.6,dark?.6:.42);
  const set=(k,v)=>stage.style.setProperty(k,v);

  set('--bg',bg);
  set('--a1',a1);
  set('--a2',a2);
  set('--a3',state.a3);
  set('--ink',ink);
  set('--head',hslToHex(A.h,s1,dark?.84:.40));
  set('--head2',state.h2auto?hslToHex(A.h,s1,dark?.76:.45):state.h2);
  set('--sub',dark?hslToHex(A.h,.12,.74):hslToHex(A.h,.16,.38));
  set('--pillbg',dark?hslToHex(A.h,.22,.17):'#ffffff');
  set('--pillborder',dark?hslToHex(A.h,.22,.30):hslToHex(A.h,.45,.90));
  set('--pilltext',dark?hslToHex(A.h,.15,.86):hslToHex(A.h,.22,.26));
  set('--badgebg',dark?hslToHex(A.h,.55,.68):hslToHex(A.h,.55,.20));
  set('--badgetext',dark?'#0b0d16':'#ffffff');
  set('--badgedot',dark?'#0b0d16':hslToHex(C.h,.8,.65));
  set('--foot',dark?hslToHex(A.h,.10,.62):hslToHex(A.h,.12,.50));
  set('--blob1',rgba(a1,dark?.30:.42));
  set('--blob2',rgba(a2,dark?.24:.34));
  set('--ph1',dark?hslToHex(A.h,.25,.18):hslToHex(A.h,.5,.95));
  set('--ph2',dark?hslToHex(C.h,.25,.16):hslToHex(C.h,.5,.95));
  set('--bezel',dark?'#04050a':'#0f1220');
  set('--ring',dark?rgba(a1,.20):rgba(ink,.10));
  set('--grid',rgba(a1,dark?.14:.10));
  set('--hairline',dark?hslToHex(A.h,.20,.28):hslToHex(A.h,.30,.78));
  set('--paperdeep',dark?hslToHex(B.h,.30,.10):hslToHex(B.h,.45,.92));
  set('--washA',rgba(a2,dark?.05:.10));
  set('--washB',rgba(a1,dark?.05:.07));
  set('--washC',rgba(state.a3,dark?.05:.08));
  set('--m3container',dark?hslToHex(A.h,.30,.16):hslToHex(A.h,.40,.92));
  set('--m3outline',dark?hslToHex(A.h,.15,.35):hslToHex(A.h,.20,.75));

  ['bg','a1','a2'].forEach(k=>{$('c_'+k).value=state.pal[k];$('t_'+k).value=state.pal[k];});
  $('c_h2').value=state.h2;
  $('c_h2').disabled=state.h2auto;
  ['c_d1','c_d2','c_d3'].forEach((id,i)=>{$(id).value=state.dots[i];$(id).disabled=state.dotsAuto;});
  syncSliders();
  $('swatches').innerHTML=['bg','a1','a2'].map(k=>
    `<span class="sw" data-hex="${state.pal[k]}" title="${k}: ${state.pal[k]}" style="background:${state.pal[k]}"></span>`).join('');
}

function syncSliders(){
  const c=hexToHsl(state.pal[$('target').value]);
  $('hR').value=Math.round(c.h);
  $('sR').value=Math.round(c.s*100);
  $('lR').value=Math.round(c.l*100);
  $('hO').value=Math.round(c.h)+'°';
  $('sO').value=Math.round(c.s*100);
  $('lO').value=Math.round(c.l*100);
}

function setPal(k,v){state.pal[k]=v;applyPalette();render();}

['bg','a1','a2'].forEach(k=>{
  $('c_'+k).oninput=e=>setPal(k,e.target.value);
  $('t_'+k).onchange=e=>{
    let v=e.target.value.trim();
    if(!v.startsWith('#'))v='#'+v;
    if(/^#[0-9a-f]{6}$/i.test(v))setPal(k,v.toLowerCase());
    else e.target.value=state.pal[k];
  };
});

$('target').onchange=syncSliders;

['hR','sR','lR'].forEach(id=>$(id).oninput=()=>{
  const k=$('target').value,c=hexToHsl(state.pal[k]);
  c.h=+$('hR').value;c.s=+$('sR').value/100;c.l=+$('lR').value/100;
  setPal(k,hslToHex(c.h,c.s,c.l));
});

$('preset').onchange=e=>{state.pal={...PRESETS[e.target.value]};applyPalette();render();};

$('swatches').onclick=async e=>{
  const h=e.target.dataset.hex;
  if(!h)return;
  try{await navigator.clipboard.writeText(h);$('status').textContent=h+' copiato ✓';}
  catch{$('status').textContent=h;}
};

$('h2auto').onchange=e=>{state.h2auto=e.target.checked;applyPalette();};
$('c_h2').oninput=e=>{state.h2=e.target.value;state.h2auto=false;$('h2auto').checked=false;applyPalette();};
$('dotsAuto').onchange=e=>{state.dotsAuto=e.target.checked;applyPalette();render();};
['c_d1','c_d2','c_d3'].forEach((id,i)=>$(id).oninput=e=>{
  state.dots[i]=e.target.value;state.dotsAuto=false;$('dotsAuto').checked=false;applyPalette();render();
});

/* ============================================================
   BRAND
   ============================================================ */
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

/* ============================================================
   ESTRAZIONE PALETTE DA IMMAGINE
   ============================================================ */
function loadImage(url){
  return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
}

function extractPalette(img){
  const cv=document.createElement('canvas'),sc=120/Math.max(img.width,img.height);
  cv.width=Math.max(1,Math.round(img.width*sc));
  cv.height=Math.max(1,Math.round(img.height*sc));
  const cx=cv.getContext('2d',{willReadFrequently:true});
  cx.drawImage(img,0,0,cv.width,cv.height);
  const d=cx.getImageData(0,0,cv.width,cv.height).data;
  const bins=Array.from({length:24},()=>({w:0,s:0,l:0}));
  let lum=0,n=0;
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<128)continue;
    const c=rgbToHsl(d[i],d[i+1],d[i+2]);
    lum+=c.l;n++;
    if(c.s<.22||c.l<.12||c.l>.88)continue;
    const w=c.s*(1-Math.abs(c.l-.5)),b=bins[Math.floor(c.h/15)%24];
    b.w+=w;b.s+=c.s*w;b.l+=c.l*w;
  }
  const mean=lum/Math.max(1,n);
  const order=bins.map((b,i)=>({i,...b})).filter(b=>b.w>0).sort((a,b)=>b.w-a.w);
  if(!order.length)return{...PRESETS.soundscript};
  const P=order[0],h1=P.i*15+7.5,s1=P.s/P.w;
  const sec=order.find(o=>{const dh=Math.abs(o.i*15+7.5-h1);return Math.min(dh,360-dh)>=45;});
  const h2=sec?sec.i*15+7.5:(h1+45)%360,dark=mean<.35;
  return{
    bg:dark?hslToHex(h1,.25,.12):hslToHex(h1,.35,.97),
    a1:hslToHex(h1,Math.min(.85,Math.max(.55,s1)),.52),
    a2:hslToHex(h2,.72,.55)
  };
}

async function analyze(url){
  $('status').textContent='Analisi colori…';
  try{
    state.pal=extractPalette(await loadImage(url));
    applyPalette();render();
    $('status').textContent='Palette estratta ✓';
  }catch{$('status').textContent='Impossibile analizzare l\'immagine.';}
}

$('btnPal').onclick=()=>{const s=state.shots[+$('selPal').value];if(s)analyze(s.url);};
$('btnPalFile').onclick=()=>$('palFile').click();
$('palFile').onchange=e=>{
  const f=e.target.files[0];
  if(!f)return;
  const r=new FileReader();
  r.onload=()=>analyze(r.result);
  r.readAsDataURL(f);
};

/* ============================================================
   STORE BADGE
   ============================================================ */
const PLAY=`<span class="sbadge"><svg class="sic" viewBox="0 0 24 24"><path fill="#00D7FE" d="M3 1.5v21L13.5 12z"/><path fill="#00F076" d="M3 1.5l10.5 10.5 3.2-3.2z"/><path fill="#FF3A44" d="M3 22.5l10.5-10.5 3.2 3.2z"/><path fill="#FFCE00" d="M13.5 12l3.2-3.2 3.9 2.1c1.1.6 1.1 1.6 0 2.2l-3.9 2.1z"/></svg><span class="st"><small>GET IT ON</small><b>Google Play</b></span></span>`;

const GH=`<span class="sbadge"><svg class="sic" viewBox="0 0 24 24"><path fill="#fff" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg><span class="st"><small>GET IT FROM</small><b>GitHub</b></span></span>`;

/* ============================================================
   GALLERY
   ============================================================ */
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

/* ============================================================
   PRESET SALVATI (localStorage)
   ============================================================ */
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

/* ============================================================
   SINCRONIZZAZIONE INPUT
   ============================================================ */
function buildSelects(){
  ['selA','selB','selPal'].forEach((id,k)=>{
    const sel=$(id);
    sel.innerHTML='';
    state.shots.forEach((s,i)=>{
      const o=document.createElement('option');
      o.value=i;
      o.textContent=(i+1)+' · '+(s.name.length>22?s.name.slice(0,22)+'…':s.name);
      sel.appendChild(o);
    });
    sel.value=k===0?state.a:(k===1?state.b:Math.max(0,state.shots.length-1));
    sel.disabled=!state.shots.length;
  });
  $('btnPal').disabled=!state.shots.length;
  buildGalRows();
}

function syncPhone(img,ph,idx,crop,zoom){
  const s=state.shots[idx];
  if(!s){img.hidden=true;ph.style.display='flex';applyStatusBars();return;}
  img.hidden=false;ph.style.display='none';
  if(img.getAttribute('src')!==s.url)img.src=s.url;
  const scr=img.parentElement;
  const place=()=>{
    const bw=scr.clientWidth,bh=scr.clientHeight,iw=img.naturalWidth,ih=img.naturalHeight;
    if(!bw||!bh||!iw||!ih)return;
    const cover=Math.max(bw/iw,bh/ih);
    const sc=cover*(Math.max(100,zoom)/100);
    const dw=iw*sc,dh=ih*sc;
    const ox=Math.max(0,dw-bw),oy=Math.max(0,dh-bh);
    let tx=-ox/2,ty=-oy*(crop/100);
    if(oy<1&&ox>=1){tx=-ox*(crop/100);ty=0;}
    img.style.objectFit='fill';
    img.style.width=dw+'px';
    img.style.height=dh+'px';
    img.style.left=tx+'px';
    img.style.top=ty+'px';
    applyStatusBars();
  };
  if(img.naturalWidth)place();else img.onload=place;
}

function refreshShots(){
  syncPhone($('imgA'),$('phA'),state.a,+$('cropA').value,state.zoomA);
  syncPhone($('imgB'),$('phB'),state.b,+$('cropB').value,state.zoomB);
}

function syncShotUI(){
  $('cropZoomA').value=state.zoomA;$('cropZoomAO').value=state.zoomA+'%';
  $('cropZoomB').value=state.zoomB;$('cropZoomBO').value=state.zoomB+'%';
  $('cropAO').value=(+$('cropA').value)+'%';
  $('cropBO').value=(+$('cropB').value)+'%';
}

function syncTextInputs(){
  const x=state.txt[state.lang];
  $('tL1').value=x.l1;$('tL2').value=x.l2;$('tSub').value=x.sub;
  $('tPills').value=x.pills;$('tBadge').value=x.badge;
}

/* ============================================================
   VIEWPORT: FIT / ZOOM / PAN
   ============================================================ */
const view={mode:'fit',zoom:1,pan:{x:0,y:0}};

function fit(){
  const f=FORMATS[state.format],box=$('preview');
  const base=Math.min((box.clientWidth-24)/f.w,(box.clientHeight-24)/f.h,1);
  const sc=view.mode==='fit'?base:view.zoom;
  if(view.mode==='fit'){view.pan.x=0;view.pan.y=0;}
  viewport.style.transform='translate('+view.pan.x+'px,'+view.pan.y+'px) scale('+sc+')';
  viewport.style.width=f.w+'px';
  viewport.style.height=f.h+'px';
  const zp=$('zoomPct');
  if(zp)zp.textContent=Math.round(sc*100)+'%';
}

function curScale(){
  const f=FORMATS[state.format],box=$('preview');
  return view.mode==='fit'?Math.min((box.clientWidth-24)/f.w,(box.clientHeight-24)/f.h,1):view.zoom;
}

function setZoom(z){
  view.zoom=Math.min(4,Math.max(.1,z));
  view.mode='manual';
  fit();
}

/* ============================================================
   RENDER BASE (il passo 'base' della pipeline)
   ============================================================ */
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

  $('h1a').textContent=tx.l1||t.h1a;
  $('h1b').textContent=tx.l2||t.h1b;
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

/* ============================================================
   RESET GLOBALE
   ============================================================ */
$('btnResetAll').onclick=()=>{
  if(!confirm('Resettare tutto allo stato iniziale?\n\nVengono cancellati: screenshot caricati, testi, palette, stile, logo, sticker e QR, fondo, device, resa e status bar, layout libero, auto-fit, lingua e formato.\n\nI preset salvati (sezione «Preset salvati») vengono mantenuti.'))return;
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
  render();
  $('status').textContent='Reset completo ✓';
};

/* ============================================================
   HANDLER UI
   ============================================================ */
$('langIt').onclick=()=>{
  state.lang='it';
  $('langIt').classList.add('on');$('langEn').classList.remove('on');
  syncTextInputs();buildGalRows();render();
};
$('langEn').onclick=()=>{
  state.lang='en';
  $('langEn').classList.add('on');$('langIt').classList.remove('on');
  syncTextInputs();buildGalRows();render();
};

$('format').onchange=e=>{state.format=e.target.value;render();};
$('styleSel').onchange=e=>{state.style=e.target.value;render();};
$('storeSel').onchange=e=>{state.store=e.target.value;render();};
$('selA').onchange=e=>{state.a=+e.target.value;render();};
$('selB').onchange=e=>{state.b=+e.target.value;render();};

['cropA','cropB','w1','w2'].forEach(id=>$(id).oninput=()=>{
  if(id==='cropA')$('cropAO').value=(+$('cropA').value)+'%';
  if(id==='cropB')$('cropBO').value=(+$('cropB').value)+'%';
  render();
});
$('cropZoomA').oninput=e=>{state.zoomA=+e.target.value;$('cropZoomAO').value=state.zoomA+'%';render();};
$('cropZoomB').oninput=e=>{state.zoomB=+e.target.value;$('cropZoomBO').value=state.zoomB+'%';render();};

$('showB').onchange=$('showLogo').onchange=()=>render();

[['tL1','l1'],['tL2','l2'],['tSub','sub'],['tPills','pills'],['tBadge','badge']].forEach(([id,k])=>
  $(id).oninput=e=>{state.txt[state.lang][k]=e.target.value;render();});

$('toggle').onclick=()=>{document.body.classList.toggle('closed');setTimeout(fit,270);};
$('side').addEventListener('transitionend',fit);
window.onresize=fit;

$('files').onchange=e=>{
  const files=[...e.target.files];
  let n=0;
  files.forEach(f=>{
    const r=new FileReader();
    r.onload=()=>{
      state.shots.push({name:f.name,url:r.result});
      if(++n===files.length){
        state.a=state.shots.length-1;
        state.b=Math.max(0,state.shots.length-2);
        sbCache.clear();
        buildSelects();render();
        $('status').textContent=state.shots.length+' screenshot caricati ✓';
      }
    };
    r.readAsDataURL(f);
  });
};

$('logoFile').onchange=e=>{
  const f=e.target.files[0];
  if(!f)return;
  const r=new FileReader();
  r.onload=()=>{state.logo=r.result;render();$('status').textContent='Logo caricato ✓';};
  r.readAsDataURL(f);
};

$('btnLogoReset').onclick=()=>{
  state.logo=BRANDS[state.brand].logo?svgUrl(BRANDS[state.brand].logo):null;
  render();
  $('status').textContent='Logo del brand ripristinato.';
};

/* ============================================================
   EXPORT PNG SINGOLO
   ============================================================ */
const keepNode=n=>!(n.tagName==='IMG'&&!n.getAttribute('src'))
  &&!(n.classList&&(n.classList.contains('stk-ui')||n.classList.contains('free-ui')));

$('export').onclick=async()=>{
  const btn=$('export');
  btn.disabled=true;
  try{
    $('status').textContent='Carico libreria…';
    if(!await libReady)throw new Error('libreria export non raggiungibile (serve internet al primo avvio)');
    $('status').textContent='Preparo font…';
    const fcss=await fontEmbedReady;
    await document.fonts.ready;
    try{
      await Promise.all([
        document.fonts.load('600 100px Fraunces'),
        document.fonts.load('italic 600 100px Fraunces'),
        document.fonts.load('800 100px Fraunces'),
        document.fonts.load('800 100px Inter'),
        document.fonts.load('400 100px "Charis SIL"'),
        document.fonts.load('italic 400 100px "Charis SIL"'),
        document.fonts.load('800 100px Archivo'),
        document.fonts.load('700 100px "JetBrains Mono"')
      ]);
    }catch{}

    const f=FORMATS[state.format],pr=+$('pxRatio').value||1;
    const opts={width:f.w,height:f.h,pixelRatio:pr,...(fcss?{fontEmbedCSS:fcss}:{}),filter:keepNode};

    $('status').textContent='Rendering…';
    try{await htmlToImage.toPng(stage,{...opts,pixelRatio:.1});}catch{}
    await new Promise(r=>setTimeout(r,60));

    let url,rev=false;
    try{
      const blob=await htmlToImage.toBlob(stage,opts);
      if(!blob)throw new Error('blob vuoto');
      url=URL.createObjectURL(blob);rev=true;
    }catch(e1){
      url=await htmlToImage.toPng(stage,opts);
    }

    const slug=(($('w1').value+$('w2').value).toLowerCase().replace(/[^a-z0-9]+/g,''))||'app';
    const a=document.createElement('a');
    a.download=slug+'-'+state.format+'-'+state.lang+'.png';
    a.href=url;
    document.body.appendChild(a);a.click();a.remove();
    if(rev)setTimeout(()=>URL.revokeObjectURL(url),5000);
    $('status').textContent='PNG salvato ✓ ('+(f.w*pr)+'×'+(f.h*pr)+')';
  }catch(err){
    console.error(err);
    $('status').textContent='Errore export: '+(err&&err.message?err.message:err);
  }
  btn.disabled=false;
};

/* ============================================================
   GRANA EXPORT-SAFE
   ============================================================ */
(()=>{
  const c=document.createElement('canvas');
  c.width=c.height=180;
  const x=c.getContext('2d'),d=x.createImageData(180,180);
  let s=42;
  const rnd=()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
  for(let i=0;i<d.data.length;i+=4){
    const v=(rnd()*256)|0;
    d.data[i]=d.data[i+1]=d.data[i+2]=v;
    d.data[i+3]=13;
  }
  x.putImageData(d,0,0);
  document.querySelector('.grain').style.backgroundImage='url('+c.toDataURL('image/png')+')';
})();

/* ============================================================
   PROGETTO SU FILE + UNDO/REDO + AUTOSAVE + ZOOM
   ============================================================ */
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

$('zoomIn').onclick=()=>setZoom(curScale()*1.25);
$('zoomOut').onclick=()=>setZoom(curScale()/1.25);
$('zoomFit').onclick=()=>{view.mode='fit';fit();};
$('zoom100').onclick=()=>setZoom(1);

$('preview').addEventListener('wheel',e=>{
  if(!e.ctrlKey)return;
  e.preventDefault();
  setZoom(curScale()*(e.deltaY<0?1.1:0.9));
},{passive:false});

$('preview').addEventListener('dblclick',()=>{view.mode='fit';fit();});

let drag=null;
const pv=$('preview');
pv.style.cursor='grab';
pv.style.userSelect='none';

pv.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(view.mode==='fit'){view.zoom=curScale();view.mode='manual';}
  drag={x:e.clientX,y:e.clientY,px:view.pan.x,py:view.pan.y};
  pv.setPointerCapture(e.pointerId);
  pv.style.cursor='grabbing';
});

pv.addEventListener('pointermove',e=>{
  if(!drag)return;
  view.pan.x=drag.px+(e.clientX-drag.x);
  view.pan.y=drag.py+(e.clientY-drag.y);
  fit();
});

pv.addEventListener('pointerup',()=>{drag=null;pv.style.cursor='grab';});

document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}
  else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();redo();}
});

/* ============================================================
   GUARDIA QUALITÀ WCAG + RISOLUZIONE
   ============================================================ */
const QA_FONT={
  hero:{sub:28,pill:16,badge:17,foot:16},
  square:{sub:22,pill:14,badge:15,foot:14},
  feature:{sub:17,pill:12,badge:13,foot:0},
  gallery:{sub:0,pill:0,badge:0,foot:0},
  og:{sub:20,pill:14,badge:14,foot:13},
  story:{sub:26,pill:17,badge:17,foot:16},
  icon:{sub:0,pill:0,badge:0,foot:0}
};

function qaVar(n){
  const v=getComputedStyle(stage).getPropertyValue(n).trim();
  return /^#[0-9a-f]{6}$/i.test(v)?v:null;
}

function qaSev(r,need){return r>=need?'ok':r>=need*.7?'warn':'fail';}

function qaContrast(){
  if(state.format==='icon')return[];
  const rows=[],F=QA_FONT[state.format]||QA_FONT.hero;
  const add=(label,fg,bg,need,hint)=>{
    const a=qaVar(fg),b=qaVar(bg);
    if(!a||!b)return;
    const r=qaRatio(a,b);
    rows.push({kind:'c',label,value:r.toFixed(2)+':1 · richiesto '+need+':1',sev:qaSev(r,need),hint:r>=need?'':hint});
  };
  if(state.format==='gallery'){
    state.gallery.forEach((g,i)=>{
      const bg=panelBg(i),c=panelColors(bg);
      const r=Math.min(qaRatio(c.l1,bg),qaRatio(c.l2,bg));
      rows.push({kind:'c',label:'Pannello gallery '+(i+1),value:r.toFixed(2)+':1 · richiesto 3:1',sev:qaSev(r,3),
        hint:r>=3?'':'Cambia lo sfondo del pannello '+(i+1)+' nella sezione Gallery.'});
    });
  }else{
    add('Titolo','--head','--bg',3,'Allontana la luminosità dello sfondo da quella dell’Accento 1.');
    add('Riga corsivo','--head2','--bg',3,state.h2auto?'Cambia Accento 1 o sfondo.':'Togli la spunta "auto" e scegli un colore corsivo più contrastato.');
    if(F.sub)add('Sottotitolo','--sub','--bg',F.sub>=24?3:4.5,'Scurisci lo sfondo (o schiariscilo) per staccare il testo.');
    if(F.pill)add('Testo pills','--pilltext','--pillbg',4.5,'Il testo pills deriva dallo sfondo: prova un’altra palette.');
    if(F.badge&&state.store==='pwa')add('Badge PWA','--badgetext','--badgebg',4.5,'Il fondo del badge deriva dall’Accento 1: cambialo.');
    if(F.foot)add('Footer','--foot','--bg',4.5,'Avvicina lo sfondo a un tono medio.');
    add('Wordmark','--a1','--bg',3,'Accento 1 troppo vicino allo sfondo.');
  }
  return rows;
}

function qaBox(el){
  if(!el)return null;
  const cs=getComputedStyle(el);
  const w=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const h=el.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  return w>0&&h>0?{w,h}:null;
}

function qaResolution(){
  const rows=[],r=+$('pxRatio').value||1;
  const push=(label,img,box)=>{
    if(!img||!img.naturalWidth||!box)return;
    const nw=Math.ceil(box.w*r),nh=Math.ceil(box.h*r);
    const pct=Math.min(img.naturalWidth/nw,img.naturalHeight/nh);
    rows.push({kind:'r',label,value:img.naturalWidth+'×'+img.naturalHeight+' px · richiesti '+nw+'×'+nh+' px ('+r+'×)',
      sev:pct>=1?'ok':pct>=.75?'warn':'fail',hint:pct>=1?'':'Carica uno screenshot più grande oppure esporta a 1×.'});
  };
  if(state.format==='gallery'){
    const box=qaBox(document.querySelector('#galleryGrid .pphone')),seen=new Set();
    document.querySelectorAll('#galleryGrid .pphone img').forEach((im,i)=>{
      const src=im.getAttribute('src');
      if(!src||seen.has(src))return;
      seen.add(src);
      const idx=state.shots.findIndex(s=>s.url===src);
      push('Screenshot '+(idx>=0?idx+1:i+1),im,box);
    });
  }else{
    const dA=(state.dev&&state.dev.a)||'phone',dB=(state.dev&&state.dev.b)||'phone';
    const nm={phone:'Telefono',tablet:'Tablet',browser:'Browser',laptop:'Laptop'};
    if(state.shots[state.a])push(nm[dA]+' A',$('imgA'),qaBox($('phoneA').querySelector('.screen')));
    if($('showB').checked&&state.shots[state.b])push(nm[dB]+' B',$('imgB'),qaBox($('phoneB').querySelector('.screen')));
  }
  return rows;
}

let qaTimer=null,qaRetry=0,qaLast={rows:[],sev:'ok'};

function renderQAPop(){
  const {rows,sev}=qaLast,bad=rows.filter(r=>r.sev!=='ok').length;
  const grp=(t,list)=>list.length
    ?`<div class="qagroup">${t}</div>`+list.map(r=>
      `<div class="qarow ${r.sev}"><b>${r.label}</b><small>${r.value}</small>${r.hint?`<em>${r.hint}</em>`:''}</div>`).join('')
    :'';
  $('qaBody').innerHTML=rows.length
    ?grp('Contrasto testo · WCAG AA',rows.filter(r=>r.kind==='c'))+grp('Risoluzione screenshot',rows.filter(r=>r.kind==='r'))
    :'<div class="qarow ok"><b>Nessun controllo attivo</b><small>Carica uno screenshot o cambia formato.</small></div>';
  $('qaSummary').textContent=rows.length+' controlli · '+(bad?bad+(bad===1?' avviso':' avvisi'):'tutto ok ✓');
  $('qaFix').hidden=qaLast.sev==='ok';
  $('qaProposal').textContent=qaLast.sev==='ok'?'':'Correzione proposta: '+qaProposalTxt();
}

function runQA(){
  const imgs=[...document.querySelectorAll('#galleryGrid img'),$('imgA'),$('imgB')];
  if(imgs.some(i=>i&&i.getAttribute('src')&&!i.complete)&&qaRetry<3){qaRetry++;setTimeout(runQA,350);return;}
  qaRetry=0;
  const rows=[...qaContrast(),...qaResolution()],bad=rows.filter(r=>r.sev!=='ok');
  const sev=bad.some(r=>r.sev==='fail')?'fail':bad.length?'warn':'ok';
  qaLast={rows,sev};
  $('qaChip').dataset.sev=sev;
  $('qaDot').className='qadot '+sev;
  $('qaChipTxt').textContent=bad.length?bad.length+(bad.length===1?' avviso':' avvisi'):'Qualità OK';
  renderQAPop();
}

function scheduleQA(){clearTimeout(qaTimer);qaRetry=0;qaTimer=setTimeout(runQA,260);}

$('qaChip').onclick=e=>{
  e.stopPropagation();
  const p=$('qaPop');
  p.hidden=!p.hidden;
  if(!p.hidden)renderQAPop();
};
$('qaClose').onclick=()=>$('qaPop').hidden=true;
$('qaRecheck').onclick=()=>{qaRetry=0;runQA();};

function qaProposalTxt(){
  const rows=qaLast.rows.filter(r=>r.sev!=='ok');
  if(!rows.length)return'';
  const p=[];
  if(rows.some(r=>/Titolo|Sottotitolo|Footer/.test(r.label)))p.push('luminosità sfondo');
  if(rows.some(r=>r.label==='Wordmark'))p.push('luminosità Accento 1');
  if(rows.some(r=>r.label==='Riga corsivo'))p.push('colore corsivo manuale');
  if(rows.some(r=>/^Pannello gallery/.test(r.label)))p.push('sfondi pannelli gallery');
  if(rows.some(r=>r.kind==='r'))p.push(+$('pxRatio').value>1?'export a 1×':'serve uno screenshot più grande (non automatico)');
  return p.join(' · ');
}

function qaEnsure(fg,bg,need){
  const c=hexToHsl(fg),up=qaLum(fg)>=qaLum(bg);
  for(let i=0;i<60;i++){
    if(qaRatio(hslToHex(c.h,c.s,c.l),bg)>=need)break;
    c.l=Math.min(1,Math.max(0,c.l+(up?.02:-.02)));
  }
  return hslToHex(c.h,c.s,c.l);
}

function qaNudge(key,dir){
  const c=hexToHsl(state.pal[key]);
  c.l=Math.min(.98,Math.max(.02,c.l+dir*.02));
  state.pal[key]=hslToHex(c.h,c.s,c.l);
}

function qaFailingPairs(){
  const F=QA_FONT[state.format]||QA_FONT.hero,out=[];
  const pair=(fg,bg,need,lever)=>{
    const a=qaVar(fg),b=qaVar(bg);
    if(!a||!b)return;
    if(qaRatio(a,b)<need)out.push({lever,dir:qaLum(a)>qaLum(b)?(lever==='bg'?-1:1):(lever==='bg'?1:-1)});
  };
  pair('--head','--bg',3,'bg');
  if(F.sub)pair('--sub','--bg',F.sub>=24?3:4.5,'bg');
  if(F.foot)pair('--foot','--bg',4.5,'bg');
  pair('--a1','--bg',3,'a1');
  return out;
}

function qaFixPanel(i){
  const cur=panelBg(i),c=hexToHsl(cur);
  const test=L=>{
    const hex=hslToHex(c.h,c.s,L),pc=panelColors(hex);
    return Math.min(qaRatio(pc.l1,hex),qaRatio(pc.l2,hex));
  };
  if(test(c.l)>=3)return false;
  for(const dir of[1,-1])for(let s=1;s<=48;s++){
    const L=Math.min(1,Math.max(0,c.l+dir*s*.02));
    if(test(L)>=3){state.gallery[i].bg=hslToHex(c.h,c.s,L);return true;}
  }
  return false;
}

function qaFix(){
  const done=[];
  if(state.format==='gallery')state.gallery.forEach((g,i)=>{
    const bg=panelBg(i),pc=panelColors(bg);
    if(Math.min(qaRatio(pc.l1,bg),qaRatio(pc.l2,bg))<3&&qaFixPanel(i))done.push('pannello '+(i+1));
  });
  const bgv=qaVar('--bg'),h2v=qaVar('--head2');
  if(bgv&&h2v&&qaRatio(h2v,bgv)<3){
    state.h2=qaEnsure(h2v,bgv,3);
    state.h2auto=false;
    $('h2auto').checked=false;
    done.push('corsivo');
  }
  for(let it=0;it<80;it++){
    const m=new Map();
    qaFailingPairs().forEach(f=>{if(!m.has(f.lever))m.set(f.lever,f.dir);});
    if(!m.size)break;
    m.forEach((d,k)=>{
      qaNudge(k,d);
      const n=k==='bg'?'sfondo':'accento 1';
      if(!done.includes(n))done.push(n);
    });
    applyPalette();
  }
  if(qaResolution().some(r=>r.sev!=='ok')&&(+$('pxRatio').value)>1){$('pxRatio').value='1';done.push('export 1×');}
  applyPalette();buildGalRows();render();runQA();
  const left=qaLast.rows.filter(r=>r.sev!=='ok');
  $('status').textContent=done.length&&!left.length
    ?'Correzione applicata ✓ ('+done.join(', ')+') · Ctrl+Z per annullare'
    :done.length?'Correzione parziale ✓ · '+left.length+' avvisi non automatici'
    :'Nessuna correzione automatica disponibile.';
}
$('qaFix').onclick=qaFix;

document.addEventListener('click',e=>{
  const p=$('qaPop');
  if(!p.hidden&&!p.contains(e.target)&&!$('qaChip').contains(e.target))p.hidden=true;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('qaPop').hidden=true;});
$('pxRatio').onchange=scheduleQA;
$('galRows').addEventListener('input',scheduleQA);

/* ============================================================
   TIPOGRAFIA AUTO-FIT
   ============================================================ */
const FIT_DEF={on:true,min:55,wrap:true,word:true,gal:true};

function syncFitUI(){
  const f=state.fit=state.fit||{...FIT_DEF};
  $('fitOn').checked=f.on;
  $('fitMin').value=f.min;
  $('fitMinO').value=f.min+'%';
  $('fitWrap').checked=f.wrap;
  $('fitWord').checked=f.word;
  $('fitGal').checked=f.gal;
}

function fitBase(el){
  el.style.fontSize='';
  return parseFloat(getComputedStyle(el).fontSize);
}

function fitLine(el,avail,base,floor,wrap){
  el.style.fontSize=base+'px';
  el.style.whiteSpace='nowrap';
  let w=el.scrollWidth;
  if(w<=avail+.5)return{pct:1,over:false,wrapped:false};
  let size=Math.max(floor,base*avail/w),over=true;
  for(let i=0;i<7;i++){
    el.style.fontSize=size+'px';
    w=el.scrollWidth;
    if(w<=avail+.5){over=false;break;}
    const next=Math.max(floor,size*avail/w);
    if(next>=size-.01){size=floor;el.style.fontSize=floor+'px';over=el.scrollWidth>avail+.5;break;}
    size=next;
  }
  let wrapped=false;
  if(over&&wrap){el.style.whiteSpace='normal';wrapped=true;over=false;}
  return{pct:parseFloat(el.style.fontSize)/base,over,wrapped};
}

function fitCopyBlock(minPct){
  const copy=document.querySelector('.copy'),sub=$('sub'),pills=$('pills'),st=$('store');
  const cs=getComputedStyle(st);
  const reserve=(parseFloat(cs.bottom)||0)+st.offsetHeight+16;
  const availH=stage.clientHeight-copy.offsetTop-reserve;
  const bs=parseFloat(getComputedStyle(sub).fontSize);
  const bp=pills.firstElementChild?parseFloat(getComputedStyle(pills.firstElementChild).fontSize):0;
  let f=1;
  for(let i=0;i<8&&copy.offsetHeight>availH;i++){
    f=Math.max(minPct,f*.94);
    sub.style.fontSize=(bs*f)+'px';
    [...pills.children].forEach(p=>p.style.fontSize=(bp*f)+'px');
    if(f<=minPct)break;
  }
  return{pct:f,over:copy.offsetHeight>availH};
}

function fitWordmark(minPct){
  const brand=document.querySelector('.brand'),word=brand.querySelector('.word');
  const base=fitBase(word);
  const lg=state.logo?$('logoImg'):$('waveMark');
  const lw=lg&&getComputedStyle(lg).display!=='none'?(parseFloat(getComputedStyle(lg).width)||0):0;
  const dvA=(state.dev&&state.dev.a)||'phone';
  const phoneLeft=dvA!=='phone'
    ?$('phoneA').offsetLeft
    :({hero:905,square:600,feature:600,og:680,story:1080,icon:512,gallery:2160}[state.format]||600);
  const avail=phoneLeft-brand.offsetLeft-lw-48;
  if(avail<=40)return{pct:1,over:false};
  let w=word.scrollWidth;
  if(w<=avail)return{pct:1,over:false};
  const floor=base*minPct;
  let size=Math.max(floor,base*avail/w);
  for(let i=0;i<6;i++){
    word.style.fontSize=size+'px';
    w=word.scrollWidth;
    if(w<=avail)break;
    const n=Math.max(floor,size*avail/w);
    if(n>=size-.01){size=floor;word.style.fontSize=size+'px';break;}
    size=n;
  }
  return{pct:parseFloat(word.style.fontSize||base)/base,over:word.scrollWidth>avail};
}

function fitPanels(minPct){
  let reduced=0,over=false;
  document.querySelectorAll('#galleryGrid .panel').forEach(p=>{
    const h2=p.querySelector('h2'),pl2=p.querySelector('.pl2'),ph=p.querySelector('.pphone');
    if(!h2||!pl2||!ph)return;
    const b=fitBase(h2),b2=fitBase(pl2);
    const avail=ph.offsetTop-h2.offsetTop-10;
    if(avail<=20)return;
    let f=1;
    for(let i=0;i<8&&h2.offsetHeight>avail;i++){
      f=Math.max(minPct,f*.94);
      h2.style.fontSize=(b*f)+'px';
      pl2.style.fontSize=(b2*f)+'px';
      if(f<=minPct)break;
    }
    if(f<1)reduced++;
    if(h2.offsetHeight>avail)over=true;
  });
  return{reduced,over};
}

function fitCore(){
  const f=state.fit=state.fit||{...FIT_DEF};
  const h1a=$('h1a'),h1b=$('h1b'),sub=$('sub'),pills=$('pills'),word=document.querySelector('.brand .word');
  [h1a,h1b,sub,word].forEach(e=>{if(e){e.style.fontSize='';e.style.whiteSpace='';}});
  [...pills.children].forEach(p=>p.style.fontSize='');
  const info=$('fitInfo');
  if(!f.on){info.textContent='disattivato';info.className='off';return;}
  const minPct=Math.max(.3,Math.min(1,(f.min||55)/100));
  const parts=[];
  let over=false;
  if(state.format==='gallery'){
    if(f.gal!==false){
      const r=fitPanels(minPct);
      if(r.reduced)parts.push(r.reduced+' pannelli ridotti');
      over=r.over;
    }
  }else{
    const copy=document.querySelector('.copy'),avail=copy.clientWidth;
    const b1=fitBase(h1a),b2=fitBase(h1b);
    const r1=fitLine(h1a,avail,b1,b1*minPct,f.wrap!==false);
    const r2=fitLine(h1b,avail,b2,b2*minPct,f.wrap!==false);
    if(r1.pct<.999)parts.push('titolo '+Math.round(r1.pct*100)+'%');
    if(r2.pct<.999)parts.push('corsivo '+Math.round(r2.pct*100)+'%');
    if(r1.wrapped||r2.wrapped)parts.push('a capo');
    over=r1.over||r2.over;
    const rb=fitCopyBlock(minPct);
    if(rb.pct<.999)parts.push('sub/pills '+Math.round(rb.pct*100)+'%');
    over=over||rb.over;
    if(f.word!==false){
      const rw=fitWordmark(minPct);
      if(rw.pct<.999)parts.push('nome '+Math.round(rw.pct*100)+'%');
      over=over||rw.over;
    }
  }
  info.textContent=over?'overflow residuo':(parts.length?parts.join(' · '):'nessuna riduzione');
  info.className=over?'bad':(parts.length?'warn':'ok');
}

function fitPass(){
  if(state.format==='icon'){
    const i=$('fitInfo');
    i.textContent='icona: solo logo';
    i.className='ok';
    return;
  }
  fitCore();
}

$('fitOn').onchange=e=>{state.fit.on=e.target.checked;render();};
$('fitMin').oninput=e=>{state.fit.min=+e.target.value;$('fitMinO').value=e.target.value+'%';render();};
$('fitWrap').onchange=e=>{state.fit.wrap=e.target.checked;render();};
$('fitWord').onchange=e=>{state.fit.word=e.target.checked;render();};
$('fitGal').onchange=e=>{state.fit.gal=e.target.checked;render();};
$('fitReset').onclick=()=>{
  state.fit={...FIT_DEF};
  syncFitUI();render();
  $('status').textContent='Auto-fit ripristinato ✓';
};

syncFitUI();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>render());

/* ============================================================
   EXPORT BATCH
   ============================================================ */
let batchCancel=false,batchRunning=false;

function blog(msg,cls){
  const l=$('batchLog'),d=document.createElement('div');
  if(cls)d.className=cls;
  d.textContent=msg;
  l.appendChild(d);
  l.scrollTop=l.scrollHeight;
}

function bprog(a,b){$('batchFill').style.width=(b?Math.round(a/b*100):0)+'%';}

async function waitImgs(){
  const imgs=[...stage.querySelectorAll('img')].filter(i=>i.getAttribute('src'));
  await Promise.all(imgs.map(i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=i.onerror=r;})));
  await new Promise(r=>setTimeout(r,70));
}

async function batchExport(){
  if(batchRunning)return;
  const fmts=[...document.querySelectorAll('#batchFormats input:checked')].map(i=>i.dataset.bf);
  const langs=[];
  if($('batchIt').checked)langs.push('it');
  if($('batchEn').checked)langs.push('en');
  $('batchLog').innerHTML='';
  if(!fmts.length||!langs.length){blog('Seleziona almeno un formato e una lingua.','err');return;}

  batchRunning=true;batchCancel=false;
  $('batchRun').disabled=true;
  $('batchStop').disabled=false;
  $('export').disabled=true;
  bprog(0,1);

  const pr=+$('batchPx').value||1,mode=$('batchMode').value,keep={format:state.format,lang:state.lang};
  const files=[];
  let ok=0,fail=0;

  try{
    blog('Carico libreria e font…');
    if(!await libReady)throw new Error('libreria export non raggiungibile');
    const fcss=await fontEmbedReady;
    await document.fonts.ready;
    try{
      await Promise.all([
        document.fonts.load('600 100px Fraunces'),
        document.fonts.load('italic 600 100px Fraunces'),
        document.fonts.load('800 100px Inter'),
        document.fonts.load('400 100px "Charis SIL"'),
        document.fonts.load('800 100px Archivo'),
        document.fonts.load('700 100px "JetBrains Mono"')
      ]);
    }catch{}

    const jobs=[];
    langs.forEach(l=>fmts.forEach(f=>jobs.push({l,f})));
    const slug=(($('w1').value+$('w2').value).toLowerCase().replace(/[^a-z0-9]+/g,''))||'app';
    restoring=true;

    try{await htmlToImage.toPng(stage,{width:FORMATS[state.format].w,height:FORMATS[state.format].h,pixelRatio:.1});}catch{}

    for(let i=0;i<jobs.length;i++){
      if(batchCancel){blog('Annullato dall’utente.','err');break;}
      const {l,f}=jobs[i],D=FORMATS[f];
      state.lang=l;state.format=f;
      $('format').value=f;
      $('langIt').classList.toggle('on',l==='it');
      $('langEn').classList.toggle('on',l==='en');
      syncTextInputs();buildGalRows();render();
      await waitImgs();

      const opts={width:D.w,height:D.h,pixelRatio:pr,...(fcss?{fontEmbedCSS:fcss}:{}),filter:keepNode};
      const name=slug+'-'+f+'-'+l+(pr>1?'@'+pr+'x':'')+'.png';

      try{
        let blob=await htmlToImage.toBlob(stage,opts);
        if(!blob){
          const u=await htmlToImage.toPng(stage,opts);
          blob=await (await fetch(u)).blob();
        }
        if(mode==='zip'){
          files.push({name,data:new Uint8Array(await blob.arrayBuffer())});
        }else{
          const a=document.createElement('a');
          a.href=URL.createObjectURL(blob);
          a.download=name;
          a.click();
          setTimeout(()=>URL.revokeObjectURL(a.href),8000);
          await new Promise(r=>setTimeout(r,260));
        }
        ok++;blog('✓ '+name,'ok');
      }catch(e){
        fail++;blog('✕ '+name+' — '+(e&&e.message?e.message:e),'err');
      }
      bprog(i+1,jobs.length);
      $('status').textContent='Batch '+(i+1)+'/'+jobs.length+'…';
    }

    if(mode==='zip'&&files.length){
      const names=files.map(f=>f.name);
      files.push({name:'manifest.json',data:new TextEncoder().encode(JSON.stringify({
        app:'pwa-promo-kit',kind:'batch',name:$('w1').value+$('w2').value,brand:state.brand,style:state.style,
        palette:state.pal,langs,formats:fmts,pixelRatio:pr,deviceLook:state.dev.look,bezel:state.dev.bezel,
        statusBar:{a:state.sbar.a,b:state.sbar.b},
        generatedAt:new Date().toISOString(),files:names
      },null,2))});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(zipStore(files));
      a.download=slug+'-promo-batch.zip';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      blog('✓ '+slug+'-promo-batch.zip ('+files.length+' file)','ok');
    }
  }catch(e){
    blog('Errore: '+(e&&e.message?e.message:e),'err');
  }finally{
    state.format=keep.format;state.lang=keep.lang;
    $('format').value=keep.format;
    $('langIt').classList.toggle('on',keep.lang==='it');
    $('langEn').classList.toggle('on',keep.lang==='en');
    syncTextInputs();buildGalRows();render();
    restoring=false;batchRunning=false;
    $('batchRun').disabled=false;
    $('batchStop').disabled=true;
    $('export').disabled=false;
    $('status').textContent='Batch: '+ok+' PNG'+(fail?' · '+fail+' errori':'')+(batchCancel?' (annullato)':' ✓');
  }
}

$('batchRun').onclick=batchExport;
$('batchStop').onclick=()=>{batchCancel=true;};
$('bfAll').onclick=()=>document.querySelectorAll('#batchFormats input').forEach(i=>i.checked=true);
$('bfNone').onclick=()=>document.querySelectorAll('#batchFormats input').forEach(i=>i.checked=false);

/* ============================================================
   FONDI · DEVICE · RESA
   ============================================================ */
const DEV_ASP={phone:.462,tablet:.72,browser:1.6,laptop:1.6};

const DEV_ZONE={
  hero:{x:856,y:64,w:704,h:792},
  square:{x:566,y:210,w:478,h:820},
  feature:{x:572,y:28,w:436,h:446},
  og:{x:644,y:44,w:528,h:548},
  story:{x:88,y:856,w:904,h:900},
  icon:null,
  gallery:null
};

const LOOK_DEF={look:'rich',tone:'graphite',bezel:32,glass:45,shadow:70,island:true,btns:true,ground:true};
const DEV_DEF={a:'phone',b:'phone',scale:100,tilt:0,url:'soundscript.pages.dev',layout:'auto',gap:28,...LOOK_DEF};
const BG_DEF={kind:'blob',int:70,scale:100,ang:135};

const DEV_TONE={
  graphite:{a:'#242a38',b:'#161b26',hi:'#4a5468',txt:'#aab2c8',pill:'rgba(255,255,255,.10)'},
  silver:{a:'#d3d9e2',b:'#b3bac6',hi:'#f4f7fa',txt:'#454d5e',pill:'rgba(0,0,0,.09)'},
  night:{a:'#141a27',b:'#080b12',hi:'#2c3648',txt:'#9fb0cc',pill:'rgba(255,255,255,.08)'}
};

const DECK_W=1.22,DECK_H=.055;

function applyLook(){
  const d=state.dev=state.dev||{...DEV_DEF};
  const T=DEV_TONE[d.tone||'graphite']||DEV_TONE.graphite;
  stage.dataset.look=d.look||'rich';
  stage.dataset.island=d.island!==false?'1':'0';
  stage.dataset.btns=d.btns!==false?'1':'0';
  stage.dataset.ground=d.ground!==false?'1':'0';
  stage.style.setProperty('--dz-1',T.a);
  stage.style.setProperty('--dz-2',T.b);
  stage.style.setProperty('--dz-hi',T.hi);
  stage.style.setProperty('--dz-txt',T.txt);
  stage.style.setProperty('--dz-pill',T.pill);
  stage.style.setProperty('--dgl',(((d.glass==null?45:d.glass)/100)*.95).toFixed(3));
  stage.style.setProperty('--dsh',((d.shadow==null?70:d.shadow)/100).toFixed(3));
}

/* ============================================================
   STATUS BAR FITTIZIA
   ============================================================ */
let sbarTarget='a';
const sbCache=new Map();
const sbLast={a:null,b:null};

function sbCfg(k){
  state.sbar=state.sbar||{a:{...SBAR_DEF},b:{...SBAR_DEF}};
  state.sbar[k]=state.sbar[k]||{...SBAR_DEF};
  return state.sbar[k];
}

function sbSample(img,scr,barH,idx){
  if(!img||img.hidden||!img.naturalWidth||!scr)return null;
  const dw=parseFloat(img.style.width)||0,dh=parseFloat(img.style.height)||0;
  const tx=parseFloat(img.style.left)||0,ty=parseFloat(img.style.top)||0;
  const bw=scr.clientWidth,bh=scr.clientHeight;
  if(!dw||!dh||!bw||!bh)return null;
  const key=idx+':'+Math.round(dw)+':'+Math.round(dh)+':'+Math.round(tx)+':'+Math.round(ty)+':'+barH;
  if(sbCache.has(key))return sbCache.get(key);
  const sc=dw/img.naturalWidth;
  const sx=clampN(-tx/sc,0,img.naturalWidth-1);
  const sy=clampN(-ty/sc,0,img.naturalHeight-1);
  const sw=clampN(bw/sc,1,img.naturalWidth-sx);
  const sh=clampN(barH/sc,1,img.naturalHeight-sy);
  let hex=null;
  try{
    const cw=48,ch=8;
    const cv=document.createElement('canvas');
    cv.width=cw;cv.height=ch;
    const cx=cv.getContext('2d',{willReadFrequently:true});
    cx.drawImage(img,sx,sy,sw,sh,0,0,cw,ch);
    const d=cx.getImageData(0,0,cw,ch).data;
    const bins=new Map();
    for(let i=0;i<d.length;i+=4){
      if(d[i+3]<200)continue;
      const k=((d[i]>>4)<<8)|((d[i+1]>>4)<<4)|(d[i+2]>>4);
      let b=bins.get(k);
      if(!b){b={n:0,r:0,g:0,bl:0};bins.set(k,b);}
      b.n++;b.r+=d[i];b.g+=d[i+1];b.bl+=d[i+2];
    }
    let best=null;
    bins.forEach(b=>{if(!best||b.n>best.n)best=b;});
    if(best){
      const t=v=>Math.round(v/best.n).toString(16).padStart(2,'0');
      hex='#'+t(best.r)+t(best.g)+t(best.bl);
    }
  }catch(e){hex=null;}
  if(sbCache.size>80)sbCache.clear();
  sbCache.set(key,hex);
  return hex;
}

function sbInkFor(bg){
  return qaRatio('#0b0d12',bg)>=qaRatio('#ffffff',bg)?'#0b0d12':'#ffffff';
}

function sbIcoSignal(n,h){
  let r='';
  for(let i=0;i<4;i++){
    const bh=3+i*3;
    r+=`<rect x="${(i*4.6).toFixed(1)}" y="${12-bh}" width="3.2" height="${bh}" rx="1" fill="currentColor" opacity="${i<n?1:.28}"/>`;
  }
  return `<svg class="sbi" viewBox="0 0 18 12" width="${(h*1.35).toFixed(1)}" height="${h}" xmlns="http://www.w3.org/2000/svg">${r}</svg>`;
}

function sbIcoWifi(h){
  return `<svg class="sbi" viewBox="0 0 16 13" width="${(h*1.15).toFixed(1)}" height="${h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M0.7 4.5Q8 -1.3 15.3 4.5"/><path d="M3.3 7.2Q8 3.1 12.7 7.2"/><path d="M5.9 9.8Q8 7.7 10.1 9.8"/><circle cx="8" cy="11.6" r=".95" fill="currentColor" stroke="none"/></svg>`;
}

function sbIcoBatt(pct,h,charge,ink){
  const fill=charge?'#30d158':(pct<=20?'#ff453a':ink);
  const inner=Math.max(0,18.2*clampN(pct,0,100)/100);
  return `<svg class="sbi" viewBox="0 0 26 12" width="${(h*1.95).toFixed(1)}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <rect x=".8" y=".8" width="21.4" height="10.4" rx="3.1" fill="none" stroke="currentColor" stroke-opacity=".42" stroke-width="1.4"/>
    <rect x="23.5" y="4" width="1.9" height="4" rx=".95" fill="currentColor" opacity=".42"/>
    <rect x="2.5" y="2.5" width="${inner.toFixed(2)}" height="7" rx="1.9" fill="${fill}"/></svg>`;
}

function sbIcoBolt(h){
  return `<svg class="sbi" viewBox="0 0 8 13" width="${(h*.6).toFixed(1)}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.9 0 0.6 7.1h2.7L2.6 13 7.4 5.4H4.3z" fill="currentColor"/></svg>`;
}

function sbIcoBt(h){
  return `<svg class="sbi" viewBox="0 0 10 14" width="${(h*.7).toFixed(1)}" height="${h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M5 1.2v11.6M5 1.2 8.4 4.4 2.2 9.4M5 12.8 8.4 9.6 2.2 4.6"/></svg>`;
}

function sbIcoAlarm(h){
  return `<svg class="sbi" viewBox="0 0 14 14" width="${h}" height="${h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
    <circle cx="7" cy="7.6" r="4.6"/><path d="M7 5.2v2.6l1.8 1.1"/><path d="M1.6 2.6 3.6 1M12.4 2.6 10.4 1"/></svg>`;
}

function sbIcoDnd(h){
  return `<svg class="sbi" viewBox="0 0 14 14" width="${h}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.4 8.9A5.9 5.9 0 0 1 5.1 1.6a5.9 5.9 0 1 0 7.3 7.3z" fill="currentColor"/></svg>`;
}

function sbMarkup(cfg,m,ink){
  const ih=m.ih,pSize=m.pSize;
  const pctTxt=cfg.pct?`<span class="sb-pct" style="font-size:${pSize}px">${clampN(cfg.batt,0,100)}%</span>`:'';
  const batt=sbIcoBatt(cfg.batt,ih,cfg.charge,ink);
  const bolt=cfg.charge?sbIcoBolt(ih):'';
  const sig=sbIcoSignal(clampN(cfg.signal,0,4),ih);
  const wifi=cfg.wifi?sbIcoWifi(ih):'';
  const extra=(cfg.dnd?sbIcoDnd(ih):'')+(cfg.alarm?sbIcoAlarm(ih):'')+(cfg.bt?sbIcoBt(ih):'');
  const time=`<span class="sb-t" style="font-size:${m.tSize}px">${esc(cfg.time||'')}</span>`;
  const left=time+extra;
  const right=cfg.style==='ios'
    ? sig+wifi+pctTxt+batt+bolt
    : wifi+sig+batt+pctTxt+bolt;
  return {left,right};
}

function applyStatusBars(){
  const pairs=[['a','phoneA','sbarA','imgA'],['b','phoneB','sbarB','imgB']];
  pairs.forEach(([k,pid,sid,iid])=>{
    const el=$(pid),bar=$(sid);
    if(!el||!bar)return;
    const cfg=sbCfg(k);
    const kind=el.dataset.dev||'phone';
    const scr=el.querySelector('.screen');
    const ok=cfg.on&&(kind==='phone'||kind==='tablet')&&el.offsetParent&&scr&&scr.clientWidth>0;
    if(!ok){bar.style.display='none';sbLast[k]=null;return;}

    const sw=scr.clientWidth,sh=scr.clientHeight;
    const barH=Math.max(11,Math.round(sh*clampN(cfg.h,30,120)/1000));
    const img=$(iid);
    let bg=null;
    if(cfg.bgMode==='auto')bg=sbSample(img,scr,barH,k==='a'?state.a:state.b)||'#f3f5fa';
    else if(cfg.bgMode==='light')bg='#ffffff';
    else if(cfg.bgMode==='dark')bg='#0b0d12';
    else bg=cfg.bg||'#ffffff';
    const ink=sbInkFor(bg);
    sbLast[k]={bg,ink};

    const ios=cfg.style!=='android';
    const islandOn=(state.dev.look||'rich')==='rich'&&state.dev.island!==false&&kind==='phone';
    const islandGap=islandOn?Math.round(sw*.30)+Math.round(sw*.025):0;
    const pad=Math.round(sw*(ios?.042:.034));

    let ih=clampN(Math.round(sw*.042),6,Math.max(6,Math.round(barH*.46)));
    let tSize=clampN(Math.round(sw*.046),7,Math.max(7,Math.round(barH*.50)));
    let pSize=Math.max(5,Math.round(ih*.95));
    let gap=Math.max(2,Math.round(ih*.38));

    bar.style.display='flex';
    bar.style.height=barH+'px';
    bar.style.background=bg;
    bar.style.color=ink;
    bar.style.paddingLeft=pad+'px';
    bar.style.paddingRight=pad+'px';

    const budget=sw-pad*2-islandGap;
    for(let it=0;it<8;it++){
      const m=sbMarkup(cfg,{ih,tSize,pSize},ink);
      bar.innerHTML=`<span class="sb-l" style="gap:${gap}px">${m.left}</span>`+
                    `<span class="sb-c" style="min-width:${islandGap}px"></span>`+
                    `<span class="sb-r" style="gap:${gap}px">${m.right}</span>`;
      const L=bar.querySelector('.sb-l'),R=bar.querySelector('.sb-r');
      const used=(L?L.offsetWidth:0)+(R?R.offsetWidth:0);
      if(used<=budget-1)break;
      if(gap>2)gap--;
      else if(ih>5){ih--;pSize=Math.max(4,pSize-1);}
      else if(tSize>6)tSize--;
      else break;
    }
  });
  const info=$('sbarBgInfo'),cur=sbLast[sbarTarget];
  if(info){
    const sw=info.querySelector('i'),tx=info.querySelector('span');
    if(cur){sw.style.background=cur.bg;tx.textContent=cur.bg+' · ink '+cur.ink;}
    else{sw.style.background='transparent';tx.textContent='barra non attiva su questo device';}
  }
}

function syncSbarUI(){
  const c=sbCfg(sbarTarget);
  document.querySelectorAll('#sbarTarget [data-sbt]').forEach(b=>b.classList.toggle('on',b.dataset.sbt===sbarTarget));
  $('sbOn').checked=c.on!==false;
  $('sbStyle').value=c.style||'ios';
  $('sbTime').value=c.time||'';
  $('sbBatt').value=c.batt;$('sbBattO').value=c.batt+'%';
  $('sbPct').checked=c.pct!==false;
  $('sbCharge').checked=!!c.charge;
  $('sbSignal').value=c.signal;$('sbSignalO').value=c.signal+'/4';
  $('sbWifi').checked=c.wifi!==false;
  $('sbBt').checked=!!c.bt;
  $('sbAlarm').checked=!!c.alarm;
  $('sbDnd').checked=!!c.dnd;
  $('sbBgMode').value=c.bgMode||'auto';
  $('sbBg').value=c.bg||'#ffffff';
  $('sbBg').disabled=(c.bgMode||'auto')!=='manual';
  $('sbH').value=c.h;$('sbHO').value=(c.h/10).toFixed(1)+'%';
  const kind=(sbarTarget==='a'?state.dev.a:state.dev.b)||'phone';
  const dis=(kind!=='phone'&&kind!=='tablet');
  ['sbStyle','sbTime','sbBatt','sbPct','sbCharge','sbSignal','sbWifi','sbBt','sbAlarm','sbDnd','sbBgMode','sbH']
    .forEach(id=>{$(id).disabled=dis;});
}

const sbSet=(fn)=>()=>{fn(sbCfg(sbarTarget));sbCache.clear();syncSbarUI();render();};

document.querySelectorAll('#sbarTarget [data-sbt]').forEach(b=>b.onclick=()=>{
  sbarTarget=b.dataset.sbt;syncSbarUI();applyStatusBars();
});
$('sbOn').onchange=sbSet(c=>{c.on=$('sbOn').checked;});
$('sbStyle').onchange=sbSet(c=>{c.style=$('sbStyle').value;});
$('sbTime').oninput=sbSet(c=>{c.time=$('sbTime').value;});
$('sbT1010').onclick=sbSet(c=>{c.time='10:10';});
$('sbT941').onclick=sbSet(c=>{c.time='9:41';});
$('sbBatt').oninput=sbSet(c=>{c.batt=+$('sbBatt').value;});
$('sbPct').onchange=sbSet(c=>{c.pct=$('sbPct').checked;});
$('sbCharge').onchange=sbSet(c=>{c.charge=$('sbCharge').checked;});
$('sbSignal').oninput=sbSet(c=>{c.signal=+$('sbSignal').value;});
$('sbWifi').onchange=sbSet(c=>{c.wifi=$('sbWifi').checked;});
$('sbBt').onchange=sbSet(c=>{c.bt=$('sbBt').checked;});
$('sbAlarm').onchange=sbSet(c=>{c.alarm=$('sbAlarm').checked;});
$('sbDnd').onchange=sbSet(c=>{c.dnd=$('sbDnd').checked;});
$('sbBgMode').onchange=sbSet(c=>{c.bgMode=$('sbBgMode').value;});
$('sbBg').oninput=sbSet(c=>{c.bg=$('sbBg').value;c.bgMode='manual';});
$('sbH').oninput=sbSet(c=>{c.h=+$('sbH').value;});
$('sbBoth').onclick=()=>{
  const src=sbCfg(sbarTarget),other=sbarTarget==='a'?'b':'a';
  state.sbar[other]={...src};
  sbCache.clear();render();
  $('status').textContent='Status bar applicata a entrambi i device ✓';
};
$('sbReset').onclick=()=>{
  state.sbar[sbarTarget]={...SBAR_DEF};
  sbCache.clear();syncSbarUI();render();
  $('status').textContent='Status bar ripristinata ✓';
};

/* Metriche in pixel, proporzionate alla larghezza reale del device. */
function applyDeviceMetrics(){
  const d=state.dev||{},rich=(d.look||'rich')==='rich';
  const bzPct=Math.max(10,Math.min(70,d.bezel==null?32:d.bezel))/1000;
  ['phoneA','phoneB'].forEach(id=>{
    const el=$(id);
    if(!el)return;
    const kind=el.dataset.dev||'phone';
    const scr=el.querySelector('.screen');
    const bar=el.querySelector('.devbar');
    const isl=el.querySelector('.devisland');
    const btns=el.querySelector('.devbtns');
    const deck=el.querySelector('.devdeck');
    const dots=bar?bar.querySelectorAll('i'):[];

    el.style.padding='';el.style.borderRadius='';
    if(scr)scr.style.borderRadius='';
    if(bar){bar.style.height='';bar.style.borderRadius='';}
    dots.forEach(dt=>{dt.style.width='';dt.style.height='';});
    if(isl){isl.style.width='';isl.style.height='';isl.style.top='';}
    if(btns)[...btns.children].forEach(b=>{b.style.left='';b.style.top='';b.style.width='';b.style.height='';});
    if(deck){deck.style.left='';deck.style.width='';deck.style.height='';deck.style.bottom='';}
    el.style.removeProperty('--cam');
    el.style.removeProperty('--camtop');

    const w=el.offsetWidth,h=el.offsetHeight;
    if(!w||!h)return;

    if(!rich){
      if(kind==='tablet'){
        const bz=Math.max(4,Math.round(w*.030));
        el.style.padding=bz+'px';
        el.style.borderRadius=Math.round(w*.062)+'px';
        if(scr)scr.style.borderRadius=Math.max(2,Math.round(w*.062)-bz)+'px';
        el.style.setProperty('--cam',Math.max(3,Math.round(w*.009))+'px');
        el.style.setProperty('--camtop',Math.max(2,Math.round(bz*.30))+'px');
      }
      return;
    }

    if(kind==='phone'||kind==='tablet'){
      const bz=Math.max(3,Math.round(w*(kind==='phone'?bzPct:bzPct*.94)));
      const or=Math.round(w*(kind==='phone'?.140:.062));
      el.style.padding=bz+'px';
      el.style.borderRadius=or+'px';
      if(scr)scr.style.borderRadius=Math.max(2,or-bz)+'px';

      if(kind==='tablet'){
        el.style.setProperty('--cam',Math.max(3,Math.round(w*.009))+'px');
        el.style.setProperty('--camtop',Math.max(2,Math.round(bz*.30))+'px');
      }

      if(isl){
        const sw=Math.max(20,w-bz*2),sh=Math.max(20,h-bz*2);
        const iw=Math.round(sw*.30),ih=Math.max(4,Math.round(iw/3.4));
        isl.style.width=iw+'px';
        isl.style.height=ih+'px';
        isl.style.top=Math.max(3,Math.round(sh*.013))+'px';
      }

      if(btns){
        const t=Math.max(2,Math.round(w*.009));
        const spec=[[-t,.150,.042],[-t,.232,.075],[-t,.330,.075],[w,.255,.115]];
        [...btns.children].forEach((b,i)=>{
          const s=spec[i];
          if(!s)return;
          b.style.left=s[0]+'px';
          b.style.top=Math.round(h*s[1])+'px';
          b.style.width=t+'px';
          b.style.height=Math.max(4,Math.round(h*s[2]))+'px';
        });
      }
    }else{
      el.style.padding='0px';
      const or=Math.max(6,Math.round(w*.016));
      el.style.borderRadius=or+'px';
      const bh=Math.max(16,Math.round(w*.042));
      if(bar){
        bar.style.height=bh+'px';
        bar.style.borderRadius=or+'px '+or+'px 0 0';
      }
      const ds=Math.max(5,Math.round(bh*.30));
      dots.forEach(dt=>{dt.style.width=ds+'px';dt.style.height=ds+'px';});
      if(scr)scr.style.borderRadius='0 0 '+or+'px '+or+'px';
      if(kind==='laptop'&&deck){
        const dh=Math.max(6,Math.round(h*DECK_H));
        const dw=Math.round(w*DECK_W);
        deck.style.width=dw+'px';
        deck.style.left=Math.round((w-dw)/2)+'px';
        deck.style.height=dh+'px';
        deck.style.bottom=(-dh)+'px';
      }
    }
  });
  refreshShots();
  applyStatusBars();
}

function renderGround(){
  const host=$('devGround');
  if(!host)return;
  const d=state.dev||{},rich=(d.look||'rich')==='rich';
  const on=rich&&d.ground!==false&&state.format!=='gallery'&&state.format!=='icon'&&!batchRunning;
  const els=[$('phoneA'),$('phoneB')];
  for(let i=0;i<2;i++){
    const el=els[i],n=host.children[i];
    if(!n)continue;
    if(!on||!el||!el.offsetParent){n.style.display='none';continue;}
    const w=el.offsetWidth,h=el.offsetHeight;
    if(!w||!h){n.style.display='none';continue;}
    const t=freeAngle(el)*Math.PI/180,c=Math.cos(Math.abs(t)),s=Math.sin(Math.abs(t));
    const bw=w*c+h*s,bh=w*s+h*c;
    const cx=el.offsetLeft+w/2;
    const by=el.offsetTop+h/2+bh/2+(el.dataset.dev==='laptop'?h*DECK_H:0);
    const gw=bw*1.02,gh=Math.max(12,bw*.11);
    n.style.display='block';
    n.style.left=(cx-gw/2)+'px';
    n.style.top=(by-gh*.55)+'px';
    n.style.width=gw+'px';
    n.style.height=gh+'px';
    n.style.opacity=Math.min(.6,.16+((d.shadow==null?70:d.shadow)/100)*.32).toFixed(3);
  }
}

function applyBg(){
  const b=state.bg=state.bg||{...BG_DEF};
  stage.dataset.bg=b.kind;
  const el=$('bgfx');
  if(!el)return;
  const {bg,a1,a2}=state.pal,a3=state.a3||'#10b981';
  const I=Math.max(0,Math.min(100,b.int))/100,
        S=Math.max(40,Math.min(200,b.scale))/100,
        rad=(b.ang||0)*Math.PI/180;
  const px=f=>Math.round(50+Math.cos(rad)*f*50),
        py=f=>Math.round(50+Math.sin(rad)*f*50);
  let img='',size='auto',rep='no-repeat';

  if(b.kind==='mesh'){
    img=[[px(-.62),py(-.5),a1,.60],[px(.58),py(-.3),a2,.50],[px(.16),py(.62),a3,.38],[px(-.45),py(.5),mixHex(a1,a2,.5),.42]]
      .map(([x,y,c,a])=>`radial-gradient(${Math.round(62*S)}% ${Math.round(56*S)}% at ${x}% ${y}%, ${rgba(c,a*I)}, ${rgba(c,0)} 72%)`)
      .join(',');
  }else if(b.kind==='aurora'){
    img=[
      `radial-gradient(${Math.round(74*S)}% ${Math.round(34*S)}% at ${px(-.3)}% ${py(-.48)}%, ${rgba(a1,.55*I)}, ${rgba(a1,0)} 66%)`,
      `radial-gradient(${Math.round(64*S)}% ${Math.round(28*S)}% at ${px(.42)}% ${py(.06)}%, ${rgba(a2,.5*I)}, ${rgba(a2,0)} 64%)`,
      `radial-gradient(${Math.round(84*S)}% ${Math.round(24*S)}% at ${px(-.08)}% ${py(.56)}%, ${rgba(a3,.38*I)}, ${rgba(a3,0)} 68%)`,
      `linear-gradient(${b.ang}deg, ${rgba(bg,0)}, ${rgba(mixHex(bg,a1,.3),.45*I)})`
    ].join(',');
  }else if(b.kind==='halftone'){
    const cell=Math.max(4,Math.round(11*S)),
          d1=Math.max(1,cell*.13),
          d2=Math.max(1,cell*.11);
    img=`linear-gradient(${b.ang}deg, ${rgba(bg,0)} 8%, ${rgba(bg,.92)} 82%),`+
        `radial-gradient(circle at ${cell/2}px ${cell/2}px, ${rgba(a2,.42*I)} ${d2}px, ${rgba(a2,0)} ${d2*1.5}px),`+
        `radial-gradient(circle at 1px 1px, ${rgba(a1,.6*I)} ${d1}px, ${rgba(a1,0)} ${d1*1.5}px)`;
    size='100% 100%, '+cell+'px '+cell+'px, '+cell+'px '+cell+'px';
    rep='no-repeat, repeat, repeat';
  }

  el.style.backgroundImage=img;
  el.style.backgroundSize=size;
  el.style.backgroundRepeat=rep;
}

function applyDevices(){
  const d=state.dev=state.dev||{...DEV_DEF},f=state.format,F=FORMATS[f],z=DEV_ZONE[f];
  const kinds={A:d.a||'phone',B:d.b||'phone'},els={A:$('phoneA'),B:$('phoneB')};
  const rich=(d.look||'rich')==='rich';
  const LBW=rich?DECK_W:1.18,LBH=rich?(1+DECK_H):1.046,LCTR=rich?DECK_H/2:.023;

  ['A','B'].forEach(s=>{
    els[s].dataset.dev=kinds[s];
    const u=els[s].querySelector('.devurltxt')||els[s].querySelector('.devurl');
    if(u)u.textContent=d.url||'';
  });

  const clear=el=>{
    el.style.left=el.style.top=el.style.width=el.style.height=el.style.transform='';
    const b=el.querySelector('.devbar');
    if(b)b.style.fontSize='';
  };

  if(!z){clear(els.A);clear(els.B);return;}

  const mode=d.layout||'auto';
  if(mode==='auto'&&kinds.A==='phone'&&kinds.B==='phone'){clear(els.A);clear(els.B);return;}

  const showB=$('showB').checked;
  const sc=Math.max(70,Math.min(130,d.scale||100))/100;
  const th=(d.tilt||0)*Math.PI/180;
  const gap=Math.max(0,d.gap==null?28:d.gap),r=.55;
  const zw=z.w*sc,zh=z.h*sc;

  const geom=(kind,t)=>{
    const a=DEV_ASP[kind],c=Math.cos(Math.abs(t)),s=Math.sin(Math.abs(t));
    const bw=kind==='laptop'?LBW:1,bh=kind==='laptop'?LBH:1;
    return{a,kW:(c+s/a)*bw,kH:(s+c/a)*bh};
  };

  const gA=geom(kinds.A,th),gB=geom(kinds.B,-th*.7);
  const solo=Math.min(zw/gA.kW,zh/gA.kH);
  const side=showB?Math.min((zw-gap)/(gA.kW+r*gB.kW),zh/gA.kH,zh/(r*gB.kH)):solo;
  const stack=showB?Math.min((zh-gap)/(gA.kH+r*gB.kH),zw/gA.kW,zw/(r*gB.kW)):solo;

  let lay=mode==='auto'?(side>=stack?'side':'stack'):mode;
  if(!showB)lay='solo';

  const wA=Math.max(40,lay==='side'?side:lay==='stack'?stack:solo);
  const hA=wA/gA.a,wB=wA*r,hB=wB/gB.a;

  const place=(el,w,h,cx,cy,t,kind)=>{
    const c=Math.cos(Math.abs(t)),s=Math.sin(Math.abs(t));
    const bw=(w*c+h*s)*(kind==='laptop'?LBW:1),bh=(w*s+h*c)*(kind==='laptop'?LBH:1);
    const L=cx-bw/2,T=cy-bh/2;
    const nL=Math.max(8,Math.min(F.w-8-bw,L)),nT=Math.max(8,Math.min(F.h-8-bh,T));
    const dx=nL-L,dy=nT-T;
    el.style.left=(cx-w/2+dx)+'px';
    el.style.top=(cy-h/2+dy-(kind==='laptop'?h*LCTR:0))+'px';
    el.style.width=w+'px';
    el.style.height=h+'px';
    el.style.transform='rotate('+(t*180/Math.PI).toFixed(2)+'deg)';
    const bar=el.querySelector('.devbar');
    if(bar)bar.style.fontSize=Math.max(7,Math.round(w*.021))+'px';
  };

  if(lay==='solo'){
    place(els.A,wA,hA,z.x+z.w/2,z.y+z.h/2,th,kinds.A);
    return;
  }

  if(lay==='side'){
    const total=wA*gA.kW+gap+wB*gB.kW,x0=z.x+(z.w-total)/2,cy=z.y+z.h/2;
    place(els.A,wA,hA,x0+wA*gA.kW/2,cy,th,kinds.A);
    place(els.B,wB,hB,x0+wA*gA.kW+gap+wB*gB.kW/2,cy,-th*.7,kinds.B);
  }else if(lay==='stack'){
    const total=wA*gA.kH+gap+wB*gB.kH,y0=z.y+(z.h-total)/2,cx=z.x+z.w/2;
    place(els.A,wA,hA,cx,y0+wA*gA.kH/2,th,kinds.A);
    place(els.B,wB,hB,cx,y0+wA*gA.kH+gap+wB*gB.kH/2,-th*.7,kinds.B);
  }else{
    const cxA=z.x+z.w*.42,wb=wA*.55,hb=wb/gB.a;
    place(els.A,wA,hA,cxA,z.y+z.h*.45,th,kinds.A);
    place(els.B,wb,hb,cxA+wA/2+wb*.15,z.y+z.h*.62,-th*.7,kinds.B);
  }
}

function syncDevUI(){
  const d=state.dev=state.dev||{...DEV_DEF},b=state.bg=state.bg||{...BG_DEF};
  $('bgKind').value=b.kind;
  $('bgInt').value=b.int;$('bgIntO').value=b.int+'%';
  $('bgScale').value=b.scale;$('bgScaleO').value=b.scale+'%';
  $('bgAng').value=b.ang;$('bgAngO').value=b.ang+'°';
  $('devA').value=d.a;
  $('devB').value=d.b;
  $('devScale').value=d.scale;$('devScaleO').value=d.scale+'%';
  $('devTilt').value=d.tilt;$('devTiltO').value=d.tilt+'°';
  $('devUrl').value=d.url;
  $('devLayout').value=d.layout||'auto';
  const gp=d.gap==null?28:d.gap;
  $('devGap').value=gp;$('devGapO').value=gp+'px';

  $('devLook').value=d.look||'rich';
  $('devTone').value=d.tone||'graphite';
  const bz=d.bezel==null?32:d.bezel,gl=d.glass==null?45:d.glass,sh=d.shadow==null?70:d.shadow;
  $('devBezel').value=bz;$('devBezelO').value=(bz/10).toFixed(1)+'%';
  $('devGlass').value=gl;$('devGlassO').value=gl+'%';
  $('devShadow').value=sh;$('devShadowO').value=sh+'%';
  $('devIsland').checked=d.island!==false;
  $('devBtns').checked=d.btns!==false;
  $('devGround').checked=d.ground!==false;
  const rich=(d.look||'rich')==='rich';
  ['devTone','devBezel','devGlass','devShadow','devIsland','devBtns','devGround'].forEach(id=>{$(id).disabled=!rich;});
}

$('bgKind').onchange=e=>{state.bg.kind=e.target.value;render();};
$('bgInt').oninput=e=>{state.bg.int=+e.target.value;$('bgIntO').value=e.target.value+'%';render();};
$('bgScale').oninput=e=>{state.bg.scale=+e.target.value;$('bgScaleO').value=e.target.value+'%';render();};
$('bgAng').oninput=e=>{state.bg.ang=+e.target.value;$('bgAngO').value=e.target.value+'°';render();};
$('devA').onchange=e=>{state.dev.a=e.target.value;syncSbarUI();render();};
$('devB').onchange=e=>{state.dev.b=e.target.value;syncSbarUI();render();};
$('devScale').oninput=e=>{state.dev.scale=+e.target.value;$('devScaleO').value=e.target.value+'%';render();};
$('devTilt').oninput=e=>{state.dev.tilt=+e.target.value;$('devTiltO').value=e.target.value+'°';render();};
$('devUrl').oninput=e=>{state.dev.url=e.target.value;render();};
$('devLayout').onchange=e=>{state.dev.layout=e.target.value;render();};
$('devGap').oninput=e=>{state.dev.gap=+e.target.value;$('devGapO').value=e.target.value+'px';render();};
$('devReset').onclick=()=>{
  state.dev={...DEV_DEF};state.bg={...BG_DEF};
  syncDevUI();syncSbarUI();render();
  $('status').textContent='Fondo e device ripristinati ✓';
};

$('devLook').onchange=e=>{
  state.dev.look=e.target.value;
  syncDevUI();render();
  $('status').textContent=e.target.value==='rich'?'Resa dettagliata ✓':'Resa flat · preset originali ✓';
};
$('devTone').onchange=e=>{state.dev.tone=e.target.value;render();};
$('devBezel').oninput=e=>{
  state.dev.bezel=+e.target.value;
  $('devBezelO').value=(state.dev.bezel/10).toFixed(1)+'%';
  render();
};
$('devGlass').oninput=e=>{state.dev.glass=+e.target.value;$('devGlassO').value=e.target.value+'%';render();};
$('devShadow').oninput=e=>{state.dev.shadow=+e.target.value;$('devShadowO').value=e.target.value+'%';render();};
$('devIsland').onchange=e=>{state.dev.island=e.target.checked;render();};
$('devBtns').onchange=e=>{state.dev.btns=e.target.checked;render();};
$('devGround').onchange=e=>{state.dev.ground=e.target.checked;render();};
$('lookReset').onclick=()=>{
  Object.assign(state.dev,LOOK_DEF);
  syncDevUI();render();
  $('status').textContent='Resa device ripristinata ✓';
};

syncDevUI();

/* ============================================================
   STICKER + QR
   ============================================================ */
let stkSel=null,stkDrag=null,stkSeq=1;

function stkList(){return state.stickers=state.stickers||[];}
function getStk(id){return stkList().find(s=>s.id===id);}

function stkColor(st){
  if(st.col==='a2')return state.pal.a2;
  if(st.col==='ink')return qaVar('--ink')||'#17141f';
  if(st.col==='custom')return st.hex||state.pal.a1;
  return state.pal.a1;
}
const stkInk=c=>qaLum(c)>.5?'#14161c':'#ffffff';

function renderStickers(){
  const host=$('stickers');
  if(!host)return;
  const F=FORMATS[state.format],u=F.w/1600;
  host.innerHTML=stkList().map(st=>{
    const c=stkColor(st),ink=stkInk(c);
    const tr=`translate(-50%,-50%) rotate(${st.rot||0}deg) scale(${(st.s||100)/100})`;
    const base=`left:${st.x}%;top:${st.y}%;transform:${tr};`;

    if(st.type==='qr'){
      const url=(st.url||'').trim();
      let svg='';
      if(url){try{svg=qrSvg(url,st.dark||'#0b0d16',st.light||'#ffffff');}catch(e){svg='';}}
      const w=Math.round(220*u);
      return `<div class="stk stk-qr" data-id="${st.id}" style="${base}width:${w}px">
        <div class="qrbox">${svg||'<div class="qrerr">URL mancante<br>o troppo lunga</div>'}</div>
        ${st.cap!==false?`<div class="qrcap" style="font-size:${Math.round(15*u)}px;color:${qaVar('--ink')||'#17141f'}">${esc(url)}</div>`:''}
      </div>`;
    }
    if(st.type==='arrow'){
      const w=Math.round(180*u),h=Math.round(60*u);
      return `<div class="stk stk-arrow" data-id="${st.id}" style="${base}width:${w}px;height:${h}px">
        <svg viewBox="0 0 180 60" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 30 H140" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M132 12 L172 30 L132 48 Z" fill="${c}"/>
        </svg></div>`;
    }
    if(st.type==='callout'){
      const fs=Math.round(22*u);
      return `<div class="stk stk-callout" data-id="${st.id}" style="${base}font-size:${fs}px;background:${c};color:${ink}">
        <span class="num" style="background:${ink};color:${c}">${esc(String(st.num||1))}</span>
        <span>${esc(st.text||'')}</span></div>`;
    }
    const fs=Math.round(20*u);
    return `<div class="stk stk-badge" data-id="${st.id}" style="${base}font-size:${fs}px;background:${c};color:${ink}">${esc(st.text||'')}</div>`;
  }).join('');

  if(stkSel&&!batchRunning&&!stkDrag){
    const el=host.querySelector('[data-id="'+stkSel+'"]');
    if(el){
      const ring=document.createElement('div');
      ring.className='stk-ui selring';
      ring.style.left=el.style.left;
      ring.style.top=el.style.top;
      ring.style.width=el.offsetWidth+'px';
      ring.style.height=el.offsetHeight+'px';
      ring.style.transform=el.style.transform;
      host.appendChild(ring);
    }
  }
}

function buildStkList(){
  const l=stkList(),names={badge:'Badge',callout:'Callout',arrow:'Freccia',qr:'QR'};
  $('stkList').innerHTML=l.length
    ?l.map(st=>{
      const label=names[st.type]+(st.type==='arrow'?'':' · '+esc((st.type==='qr'?(st.url||'QR'):st.text||'').slice(0,18)));
      return `<div class="stkrow${st.id===stkSel?' on':''}">
        <button class="btn ghost mini" data-sel="${st.id}">${label}</button>
        <button class="del" data-del="${st.id}">×</button></div>`;
    }).join('')
    :'<div class="hint">Nessuno sticker. Aggiungine uno, poi trascinalo sull’anteprima.</div>';
}

function syncStkUI(){
  const st=getStk(stkSel);
  $('stkEdit').hidden=!st;
  if(!st)return;
  $('stkText').value=st.text||'';
  $('stkTextWrap').hidden=(st.type==='arrow'||st.type==='qr');
  $('stkNumWrap').hidden=st.type!=='callout';
  $('stkNum').value=st.num||1;
  $('stkUrlWrap').hidden=st.type!=='qr';
  $('stkUrl').value=st.url||'';
  $('stkCapWrap').hidden=st.type!=='qr';
  $('stkCap').checked=st.cap!==false;
  $('stkQrCol').hidden=st.type!=='qr';
  $('stkDark').value=st.dark||'#0b0d16';
  $('stkLight').value=st.light||'#ffffff';
  $('stkColWrap').hidden=st.type==='qr';
  $('stkCol').value=st.col||'auto';
  $('stkHex').value=st.hex||state.pal.a1;
  $('stkHex').disabled=(st.col||'auto')!=='custom';
  $('stkX').value=st.x;$('stkXO').value=Math.round(st.x)+'%';
  $('stkY').value=st.y;$('stkYO').value=Math.round(st.y)+'%';
  $('stkS').value=st.s;$('stkSO').value=st.s+'%';
  $('stkR').value=st.rot;$('stkRO').value=st.rot+'°';
  if(st.type==='qr'){
    const r=qaRatio(st.dark||'#0b0d16',st.light||'#ffffff'),w=$('stkQrWarn');
    w.textContent=r<4?'contrasto '+r.toFixed(1)+':1 — troppo basso':'contrasto '+r.toFixed(1)+':1 ✓';
    w.className=r<4?'bad':'ok';
  }
}

function addStk(type){
  const st={
    id:'s'+(stkSeq++)+Date.now().toString(36),type,
    text:type==='badge'?'Local-first':type==='callout'?'Funzione chiave':'',
    num:stkList().filter(s=>s.type==='callout').length+1,
    x:50,y:50,s:100,rot:0,col:'auto',hex:state.pal.a1,
    url:(state.dev&&state.dev.url)||'',dark:'#0b0d16',light:'#ffffff',cap:true
  };
  if(type==='qr'){st.x=82;st.y=76;}
  if(type==='arrow'){st.x=62;st.y=52;}
  stkList().push(st);
  stkSel=st.id;
  buildStkList();syncStkUI();render();
  $('status').textContent='Sticker aggiunto ✓';
}

$('stkAddBadge').onclick=()=>addStk('badge');
$('stkAddCallout').onclick=()=>addStk('callout');
$('stkAddArrow').onclick=()=>addStk('arrow');
$('stkAddQr').onclick=()=>addStk('qr');

$('stkList').onclick=e=>{
  const s=e.target.dataset.sel,d=e.target.dataset.del;
  if(s!==undefined){stkSel=s;buildStkList();syncStkUI();render();}
  if(d!==undefined){
    state.stickers=stkList().filter(x=>x.id!==d);
    if(stkSel===d)stkSel=null;
    buildStkList();syncStkUI();render();
    $('status').textContent='Sticker eliminato.';
  }
};

const stkEdit=(fn)=>()=>{const st=getStk(stkSel);if(!st)return;fn(st);render();};
$('stkText').oninput=stkEdit(st=>{st.text=$('stkText').value;buildStkList();});
$('stkNum').oninput=stkEdit(st=>{st.num=$('stkNum').value.replace(/[^0-9]/g,'')||'1';});
$('stkUrl').oninput=stkEdit(st=>{st.url=$('stkUrl').value;buildStkList();});
$('stkCap').onchange=stkEdit(st=>{st.cap=$('stkCap').checked;});
$('stkDark').oninput=stkEdit(st=>{st.dark=$('stkDark').value;syncStkUI();});
$('stkLight').oninput=stkEdit(st=>{st.light=$('stkLight').value;syncStkUI();});
$('stkCol').onchange=stkEdit(st=>{st.col=$('stkCol').value;syncStkUI();});
$('stkHex').oninput=stkEdit(st=>{st.hex=$('stkHex').value;st.col='custom';syncStkUI();});
$('stkX').oninput=stkEdit(st=>{st.x=+$('stkX').value;$('stkXO').value=st.x+'%';});
$('stkY').oninput=stkEdit(st=>{st.y=+$('stkY').value;$('stkYO').value=st.y+'%';});
$('stkS').oninput=stkEdit(st=>{st.s=+$('stkS').value;$('stkSO').value=st.s+'%';});
$('stkR').oninput=stkEdit(st=>{st.rot=+$('stkR').value;$('stkRO').value=st.rot+'°';});

$('stkDup').onclick=()=>{
  const st=getStk(stkSel);
  if(!st)return;
  const cp={...st,id:'s'+(stkSeq++)+Date.now().toString(36),x:Math.min(100,st.x+6),y:Math.min(100,st.y+6)};
  stkList().push(cp);
  stkSel=cp.id;
  buildStkList();syncStkUI();render();
  $('status').textContent='Sticker duplicato ✓';
};

$('stkDel').onclick=()=>{
  if(!stkSel)return;
  state.stickers=stkList().filter(x=>x.id!==stkSel);
  stkSel=null;
  buildStkList();syncStkUI();render();
  $('status').textContent='Sticker eliminato.';
};

$('stkClear').onclick=()=>{
  state.stickers=[];stkSel=null;
  buildStkList();syncStkUI();render();
  $('status').textContent='Sticker rimossi.';
};

const stkHost=$('stickers');

stkHost.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.stk');
  if(!el)return;
  e.stopPropagation();
  e.preventDefault();
  const id=el.dataset.id,st=getStk(id);
  if(!st)return;
  stkSel=id;
  const ring=stkHost.querySelector('.selring');
  if(ring)ring.remove();
  buildStkList();syncStkUI();
  stkDrag={id,el,x:e.clientX,y:e.clientY,ox:st.x,oy:st.y};
  el.setPointerCapture(e.pointerId);
});

stkHost.addEventListener('pointermove',e=>{
  if(!stkDrag)return;
  const F=FORMATS[state.format],sc=curScale()||1,st=getStk(stkDrag.id);
  if(!st)return;
  st.x=Math.max(0,Math.min(100,stkDrag.ox+(e.clientX-stkDrag.x)/sc/F.w*100));
  st.y=Math.max(0,Math.min(100,stkDrag.oy+(e.clientY-stkDrag.y)/sc/F.h*100));
  stkDrag.el.style.left=st.x+'%';
  stkDrag.el.style.top=st.y+'%';
  $('stkX').value=st.x;$('stkXO').value=Math.round(st.x)+'%';
  $('stkY').value=st.y;$('stkYO').value=Math.round(st.y)+'%';
});

const stkEnd=()=>{if(!stkDrag)return;stkDrag=null;render();};
stkHost.addEventListener('pointerup',stkEnd);
stkHost.addEventListener('pointercancel',stkEnd);

buildStkList();
syncStkUI();

/* ============================================================
   COMPOSIZIONE LIBERA (DRAG / RESIZE / SNAP)
   ============================================================ */
const FREE_DEF={on:false,snap:true,guides:true,grid:false,snapPx:8,gridPx:40,maps:{}};
const FREE_OK={hero:true,square:true,feature:true,og:true,story:true,gallery:false,icon:false};
const FREE_KEYS=['brand','copy','phoneA','phoneB','store','foot'];
const FREE_NAME={brand:'Logo + nome',copy:'Blocco testi',phoneA:'Device A',phoneB:'Device B',
                 store:'Store badge',foot:'Footer'};
let freeSel=null,freeHover=null,freeDrag=null;

function freeCfg(){
  const f=state.free=state.free||{...FREE_DEF,maps:{}};
  if(!f.maps)f.maps={};
  return f;
}
function freeActive(){return !!freeCfg().on&&!!FREE_OK[state.format];}
function freeMap(){const f=freeCfg();return f.maps[state.format]=f.maps[state.format]||{};}

function freeEl(k){
  if(k==='brand')return document.querySelector('.brand');
  if(k==='copy')return document.querySelector('.copy');
  if(k==='store')return $('store');
  if(k==='foot')return $('foot');
  return $(k);
}

function freeAngle(el){
  const t=getComputedStyle(el).transform;
  if(!t||t==='none')return 0;
  const p=t.slice(t.indexOf('(')+1,t.lastIndexOf(')')).split(',').map(parseFloat);
  if(p.length<4||p.some(isNaN))return 0;
  return Math.round(Math.atan2(p[1],p[0])*180/Math.PI);
}

function freeCapture(k){
  const m=freeMap();
  if(m[k])return m[k];
  const el=freeEl(k),isPhone=(k==='phoneA'||k==='phoneB');
  const o={x:Math.round(el.offsetLeft),y:Math.round(el.offsetTop),
           w:Math.round(el.offsetWidth),h:isPhone?Math.round(el.offsetHeight):null,rot:freeAngle(el)};
  m[k]=o;
  return o;
}

function applyFreeOne(k){
  const el=freeEl(k),o=freeMap()[k];
  if(!el||!o)return;
  el.style.left=o.x+'px';
  el.style.top=o.y+'px';
  el.style.right='auto';
  el.style.bottom='auto';
  if(o.w!=null)el.style.width=o.w+'px';
  if(o.h!=null)el.style.height=o.h+'px';
  el.style.transform='rotate('+(o.rot||0)+'deg)';
  if(k==='phoneA'||k==='phoneB'){
    const bar=el.querySelector('.devbar');
    if(bar)bar.style.fontSize=Math.max(7,Math.round((o.w||el.offsetWidth)*.021))+'px';
  }
}

function applyFree(){
  const act=freeActive();
  stage.classList.toggle('free-on',act);
  ['brand','copy','store','foot'].forEach(k=>{
    const el=freeEl(k);
    if(!el)return;
    el.style.left=el.style.top=el.style.right=el.style.bottom=el.style.width=el.style.height=el.style.transform='';
  });
  if(!act)return;
  Object.keys(freeMap()).forEach(applyFreeOne);
}

function freeKeyFromTarget(t){
  if(!t||t.nodeType!==1)return null;
  for(const k of ['phoneA','phoneB']){
    const el=$(k);
    if(el&&el.offsetParent&&el.contains(t))return k;
  }
  for(const k of ['brand','copy','store','foot']){
    const el=freeEl(k);
    if(el&&el.offsetParent&&el.contains(t))return k;
  }
  return null;
}

function setFrame(node,el){
  node.style.left=el.offsetLeft+'px';
  node.style.top=el.offsetTop+'px';
  node.style.width=el.offsetWidth+'px';
  node.style.height=el.offsetHeight+'px';
  node.style.transform='rotate('+freeAngle(el)+'deg)';
}

function renderFreeUI(){
  applyDeviceMetrics();
  renderGround();
  const f=freeCfg(),act=freeActive()&&!batchRunning;
  const grid=$('freeGrid'),hov=$('freeHoverBox'),box=$('freeBox'),guides=$('freeGuides'),hint=$('freeHint');
  grid.style.display=act&&f.grid?'block':'none';
  grid.style.backgroundSize=f.gridPx+'px '+f.gridPx+'px';
  hint.style.display=act?'flex':'none';
  hint.style.fontSize=Math.max(10,Math.round(FORMATS[state.format].w/1600*13))+'px';

  if(!act){
    hov.style.display='none';
    box.style.display='none';
    guides.innerHTML='';
    return;
  }

  if(freeHover&&freeHover!==freeSel){
    const el=freeEl(freeHover);
    if(el&&el.offsetParent){setFrame(hov,el);hov.style.display='block';}
    else hov.style.display='none';
  }else hov.style.display='none';

  if(freeSel){
    const el=freeEl(freeSel);
    if(el&&el.offsetParent){
      setFrame(box,el);
      box.style.display='block';
      $('freeTag').textContent=FREE_NAME[freeSel];
      const w=el.offsetWidth,h=el.offsetHeight;
      const pos={nw:[0,0],ne:[w,0],sw:[0,h],se:[w,h],rot:[w/2,-34]};
      box.querySelectorAll('[data-h]').forEach(hd=>{
        const p=pos[hd.dataset.h];
        if(!p)return;
        hd.style.left=p[0]+'px';
        hd.style.top=p[1]+'px';
      });
    }else box.style.display='none';
  }else box.style.display='none';

  const list=(freeDrag&&freeDrag.guides)||[];
  guides.innerHTML=(f.guides===false?'':list.map(g=>g.axis==='x'
    ?`<div class="free-guide v" style="left:${g.at}px"></div>`
    :`<div class="free-guide h" style="top:${g.at}px"></div>`).join(''));
}

function freeSnap(nx,ny,w,h,key){
  const f=freeCfg(),F=FORMATS[state.format];
  if(f.snap===false)return{x:nx,y:ny,guides:[]};
  const thr=Math.max(2,(f.snapPx||8)/(curScale()||1));
  const xs=[0,F.w/3,F.w/2,F.w*2/3,F.w],ys=[0,F.h/3,F.h/2,F.h*2/3,F.h];
  FREE_KEYS.forEach(k=>{
    if(k===key)return;
    const el=freeEl(k);
    if(!el||!el.offsetParent)return;
    const x=el.offsetLeft,y=el.offsetTop,ww=el.offsetWidth,hh=el.offsetHeight;
    xs.push(x,x+ww/2,x+ww);
    ys.push(y,y+hh/2,y+hh);
  });
  let bx=null,bdx=thr,gx=null;
  [[nx,0],[nx+w/2,w/2],[nx+w,w]].forEach(([v,off])=>{
    xs.forEach(t=>{const d=Math.abs(v-t);if(d<bdx){bdx=d;bx=t-off;gx=t;}});
  });
  let by=null,bdy=thr,gy=null;
  [[ny,0],[ny+h/2,h/2],[ny+h,h]].forEach(([v,off])=>{
    ys.forEach(t=>{const d=Math.abs(v-t);if(d<bdy){bdy=d;by=t-off;gy=t;}});
  });
  const guides=[];
  if(gx!=null)guides.push({axis:'x',at:Math.round(gx)});
  if(gy!=null)guides.push({axis:'y',at:Math.round(gy)});
  return{x:bx!=null?bx:nx,y:by!=null?by:ny,guides};
}

function syncFreePos(){
  const el=freeSel?freeEl(freeSel):null;
  if(!el)return;
  $('freeX').value=Math.round(el.offsetLeft);
  $('freeY').value=Math.round(el.offsetTop);
  $('freeW').value=Math.round(el.offsetWidth);
  $('freeH').value=Math.round(el.offsetHeight);
}

function syncFreeUI(){
  const f=freeCfg(),act=freeActive();
  $('freeOn').checked=!!f.on;
  $('freeSnap').checked=f.snap!==false;
  $('freeSnapPx').value=f.snapPx||8;$('freeSnapPxO').value=(f.snapPx||8)+'px';
  $('freeGuidesOn').checked=f.guides!==false;
  $('freeGridOn').checked=!!f.grid;
  $('freeGridPx').value=f.gridPx||40;$('freeGridPxO').value=(f.gridPx||40)+'px';

  const info=$('freeInfo');
  if(!FREE_OK[state.format]){info.textContent='non disponibile in questo formato';info.className='';}
  else if(!f.on){info.textContent='disattivato · preset intatti';info.className='';}
  else{
    const n=Object.keys(freeMap()).length;
    info.textContent='attivo · '+n+(n===1?' blocco libero':' blocchi liberi');
    info.className='on';
  }

  const el=(freeSel&&act)?freeEl(freeSel):null;
  $('freeEdit').hidden=!el;
  if(el){
    $('freeSelName').textContent=FREE_NAME[freeSel];
    const isPhone=(freeSel==='phoneA'||freeSel==='phoneB');
    $('freeH').disabled=!isPhone;
    syncFreePos();
    const a=freeAngle(el);
    $('freeRotR').value=a;$('freeRotO').value=a+'°';
  }
}

stage.addEventListener('pointerdown',e=>{
  if(!freeActive()||e.button!==0)return;
  if(e.target.closest('.free-ui')||e.target.closest('.stk'))return;
  const key=freeKeyFromTarget(e.target);
  if(!key){
    if(freeSel){freeSel=null;renderFreeUI();syncFreeUI();}
    return;
  }
  e.stopPropagation();
  e.preventDefault();
  freeSel=key;
  const o=freeCapture(key),el=freeEl(key);
  freeDrag={mode:'move',key,x:e.clientX,y:e.clientY,ox:o.x,oy:o.y,
            w0:el.offsetWidth,h0:el.offsetHeight,guides:[]};
  stage.setPointerCapture(e.pointerId);
  renderFreeUI();syncFreeUI();
});

stage.addEventListener('pointermove',e=>{
  if(!freeActive())return;
  if(!freeDrag){
    const k=(e.target.closest('.free-ui')||e.target.closest('.stk'))?null:freeKeyFromTarget(e.target);
    if(k!==freeHover){freeHover=k;renderFreeUI();}
    return;
  }
  const sc=curScale()||1,o=freeMap()[freeDrag.key];
  if(!o)return;
  const dx=(e.clientX-freeDrag.x)/sc,dy=(e.clientY-freeDrag.y)/sc;

  if(freeDrag.mode==='move'){
    const r=freeSnap(freeDrag.ox+dx,freeDrag.oy+dy,freeDrag.w0,freeDrag.h0,freeDrag.key);
    o.x=Math.round(r.x);o.y=Math.round(r.y);
    freeDrag.guides=r.guides;
  }else if(freeDrag.mode==='resize'){
    const th=(freeDrag.rot0||0)*Math.PI/180,c=Math.cos(th),s=Math.sin(th);
    const rdx=dx*c+dy*s;
    const isPhone=(freeDrag.key==='phoneA'||freeDrag.key==='phoneB');
    const hd=freeDrag.handle;
    const nw=Math.max(isPhone?60:80,freeDrag.w0+(hd.indexOf('w')>=0?-rdx:rdx));
    const nh=isPhone?nw/freeDrag.asp:null;
    o.w=Math.round(nw);
    o.h=isPhone?Math.round(nh):null;
    o.x=Math.round(freeDrag.ox+(hd.indexOf('w')>=0?(freeDrag.w0-nw):0));
    o.y=Math.round(freeDrag.oy+(isPhone&&hd.indexOf('n')>=0?(freeDrag.h0-nh):0));
    freeDrag.guides=[];
  }else if(freeDrag.mode==='rot'){
    const F=FORMATS[state.format],rect=stage.getBoundingClientRect(),k=rect.width/F.w||1;
    const cx=rect.left+(freeDrag.ox+freeDrag.w0/2)*k,cy=rect.top+(freeDrag.oy+freeDrag.h0/2)*k;
    let a=Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI+90;
    if(e.shiftKey)a=Math.round(a/15)*15;
    o.rot=Math.round(a);
    $('freeRotR').value=o.rot;$('freeRotO').value=o.rot+'°';
    freeDrag.guides=[];
  }

  applyFreeOne(freeDrag.key);
  renderFreeUI();
  syncFreePos();
});

const freeEnd=()=>{
  if(!freeDrag)return;
  freeDrag=null;
  render();
  syncFreeUI();
};
stage.addEventListener('pointerup',freeEnd);
stage.addEventListener('pointercancel',freeEnd);
stage.addEventListener('pointerleave',()=>{
  if(freeDrag)return;
  if(freeHover){freeHover=null;renderFreeUI();}
});

$('freeLayer').addEventListener('pointerdown',e=>{
  const hd=e.target.closest('[data-h]');
  if(!hd||!freeSel||!freeActive())return;
  e.stopPropagation();
  e.preventDefault();
  const o=freeCapture(freeSel),el=freeEl(freeSel);
  freeDrag={
    mode:hd.dataset.h==='rot'?'rot':'resize',
    handle:hd.dataset.h,key:freeSel,
    x:e.clientX,y:e.clientY,ox:o.x,oy:o.y,
    w0:el.offsetWidth,h0:el.offsetHeight,
    asp:el.offsetWidth/Math.max(1,el.offsetHeight),
    rot0:o.rot||0,guides:[]
  };
  hd.setPointerCapture(e.pointerId);
});

$('freeOn').onchange=e=>{
  freeCfg().on=e.target.checked;
  if(!e.target.checked){freeSel=null;freeHover=null;}
  render();syncFreeUI();
  $('status').textContent=e.target.checked?'Layout libero attivo · trascina i blocchi ✓':'Layout libero disattivato · preset ripristinati';
};
$('freeSnap').onchange=e=>{freeCfg().snap=e.target.checked;renderFreeUI();};
$('freeSnapPx').oninput=e=>{freeCfg().snapPx=+e.target.value;$('freeSnapPxO').value=e.target.value+'px';};
$('freeGuidesOn').onchange=e=>{freeCfg().guides=e.target.checked;renderFreeUI();};
$('freeGridOn').onchange=e=>{freeCfg().grid=e.target.checked;renderFreeUI();};
$('freeGridPx').oninput=e=>{freeCfg().gridPx=+e.target.value;$('freeGridPxO').value=e.target.value+'px';renderFreeUI();};

[['freeX','x'],['freeY','y'],['freeW','w'],['freeH','h']].forEach(([id,k])=>{
  $(id).onchange=()=>{
    if(!freeSel)return;
    const v=parseFloat($(id).value);
    if(isNaN(v)){syncFreePos();return;}
    const o=freeCapture(freeSel);
    if(k==='w')o.w=Math.max(40,Math.round(v));
    else if(k==='h')o.h=Math.max(40,Math.round(v));
    else o[k]=Math.round(v);
    render();syncFreeUI();
  };
});

$('freeRotR').oninput=e=>{
  if(!freeSel)return;
  const o=freeCapture(freeSel);
  o.rot=+e.target.value;
  $('freeRotO').value=o.rot+'°';
  applyFreeOne(freeSel);
  renderFreeUI();
};
$('freeRotR').onchange=()=>{if(freeSel)render();};

document.querySelectorAll('[data-align]').forEach(b=>b.onclick=()=>{
  if(!freeSel)return;
  const o=freeCapture(freeSel),el=freeEl(freeSel),F=FORMATS[state.format];
  const w=el.offsetWidth,h=el.offsetHeight,m=b.dataset.align;
  if(m==='left')o.x=0;
  if(m==='hcenter')o.x=Math.round((F.w-w)/2);
  if(m==='right')o.x=F.w-w;
  if(m==='top')o.y=0;
  if(m==='vcenter')o.y=Math.round((F.h-h)/2);
  if(m==='bottom')o.y=F.h-h;
  render();syncFreeUI();
  $('status').textContent='Allineato ✓';
});

$('freeResetOne').onclick=()=>{
  if(!freeSel)return;
  delete freeMap()[freeSel];
  freeSel=null;
  render();syncFreeUI();
  $('status').textContent='Blocco tornato al preset.';
};

$('freeDeselect').onclick=()=>{freeSel=null;renderFreeUI();syncFreeUI();};

$('freeResetAll').onclick=()=>{
  freeCfg().maps[state.format]={};
  freeSel=null;freeHover=null;
  render();syncFreeUI();
  $('status').textContent='Layout del formato ripristinato ✓';
};

document.addEventListener('keydown',e=>{
  if(!freeActive()||!freeSel)return;
  const tag=(document.activeElement&&document.activeElement.tagName)||'';
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(tag))return;
  if(e.key==='Escape'){freeSel=null;renderFreeUI();syncFreeUI();return;}
  const step=e.shiftKey?10:1;
  let dx=0,dy=0;
  if(e.key==='ArrowLeft')dx=-step;
  else if(e.key==='ArrowRight')dx=step;
  else if(e.key==='ArrowUp')dy=-step;
  else if(e.key==='ArrowDown')dy=step;
  else return;
  e.preventDefault();
  const o=freeCapture(freeSel);
  o.x+=dx;o.y+=dy;
  applyFreeOne(freeSel);
  renderFreeUI();syncFreePos();
  scheduleCommit();
});

syncFreeUI();
syncSbarUI();

/* ============================================================
   PIPELINE · ordine di esecuzione dichiarato (sostituisce i wrapper)
   ============================================================ */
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

registerPass('restore','base',p=>{
  applyPalette();syncTextInputs();buildSelects();buildGalRows();render();
});
registerPass('restore','fit-ui',()=>syncFitUI());
registerPass('restore','dev-ui',()=>syncDevUI());
registerPass('restore','stickers',()=>{
  state.stickers=state.stickers||[];stkSel=null;buildStkList();syncStkUI();
});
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

/* ============================================================
   AVVIO
   ============================================================ */
buildSelects();
applyPalette();
syncTextInputs();
renderSaved();
syncShotUI();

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
