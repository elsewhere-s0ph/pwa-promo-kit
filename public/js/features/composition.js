/* PWA Promo Kit · scene di composizione pronte, scritte sul layout libero */

const COMP_NAMES={split:'Split default',center:'Centrato',fan:'Ventaglio',column:'Colonna',proto:'Protagonista'};

function compFam(f){ return f==='story'?'tall':(f==='square'?'square':'wide'); }
function compPhoneW(F,fam){ return fam==='tall'?F.w*.34:F.h*.34; }
function compLowY(fam){ return fam==='wide'?.92:(fam==='square'?.94:.955); }

function syncCompUI(){
  const info=$('compInfo');
  if(!info) return;
  const f=state.format;
  if(!FREE_OK[f]){ info.textContent='non disponibile in questo formato'; return; }
  const maps=(state.free&&state.free.maps)||{};
  const empty=!Object.keys(maps[f]||{}).length;
  const n=(state.free&&state.free.comp)||'';
  info.textContent=(empty||!n||n==='split')?'nessuna scena · layout preset':('scena: '+COMP_NAMES[n]);
}

function compApply(name){
  const f=state.format;
  if(!FREE_OK[f]){ syncCompUI(); return; }
  const F=FORMATS[f],fam=compFam(f);
  state.free=state.free||{...FREE_DEF,maps:{}};
  if(!state.free.maps)state.free.maps={};
  const map=state.free.maps[f]={};
  state.free.comp=name;

  if(name==='split'){
    state.free.on=false;
    render(); syncFreeUI(); syncCompUI();
    $('status').textContent='Layout default ripristinato ✓';
    return;
  }

  state.free.on=true;
  const pw=compPhoneW(F,fam), low=compLowY(fam);

  const put=(k,cx,cy,w)=>{
    const el=freeEl(k);
    if(!el) return;
    if(w!=null) el.style.width=w+'px';
    const bw=el.offsetWidth,bh=el.offsetHeight;
    map[k]={x:Math.round(cx*F.w-bw/2),y:Math.round(cy*F.h-bh/2),w:Math.round(bw),h:Math.round(bh),rot:0};
  };
  const putPhone=(k,cx,cy,w,rot)=>{
    const kind=(k==='phoneA'?state.dev.a:state.dev.b)||'phone';
    const h=w/(DEV_ASP[kind]||.462);
    map[k]={x:Math.round(cx*F.w-w/2),y:Math.round(cy*F.h-h/2),w:Math.round(w),h:Math.round(h),rot:rot||0};
  };

  if(name==='center'){
    put('brand',.5,.05); put('copy',.5,.19,F.w*.78);
    putPhone('phoneA',.35,.64,pw); putPhone('phoneB',.66,.66,pw*.9,4);
    put('store',.5,low); put('foot',.86,low+.015);
  }else if(name==='fan'){
    put('brand',.24,.07); put('copy',.26,.34,F.w*.44);
    putPhone('phoneA',.63,.52,pw,-8); putPhone('phoneB',.82,.56,pw*.92,6);
    put('store',.24,low); put('foot',.86,low+.01);
  }else if(name==='column'){
    put('brand',.14,.06); put('copy',.15,.36,F.w*.30);
    putPhone('phoneA',.62,.52,pw*1.18); putPhone('phoneB',.88,.60,pw*.78,5);
    put('store',.14,low); put('foot',.88,low+.015);
  }else{
    put('brand',.5,.045); put('copy',.5,.14,F.w*.62);
    putPhone('phoneA',.5,.58,pw*1.3); putPhone('phoneB',.86,.66,pw*.7,6);
    put('store',.5,low); put('foot',.12,low+.01);
  }

  render(); syncFreeUI(); syncCompUI();
  $('status').textContent='Scena "'+COMP_NAMES[name]+'" applicata · modificabile col layout libero';
}

document.querySelectorAll('[data-comp]').forEach(b=>{
  b.onclick=()=>compApply(b.dataset.comp);
});
