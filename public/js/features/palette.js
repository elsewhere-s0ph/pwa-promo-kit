/* PWA Promo Kit · palette + estrazione colori da immagine */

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

/* ----- estrazione palette da immagine ----- */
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
