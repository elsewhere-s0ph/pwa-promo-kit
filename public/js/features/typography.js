/* PWA Promo Kit · auto-fit tipografia */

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
    :({hero:905,square:600,feature:600,og:680,story:1080,portrait:1080,icon:512,gallery:2160}[state.format]||600);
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
