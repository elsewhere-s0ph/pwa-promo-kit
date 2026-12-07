/* PWA Promo Kit · scene di composizione pronte, scritte sul layout libero.
   Testi ancorati al margine superiore, telefoni centrati con tetto di
   altezza, ogni blocco clampato dentro il canvas. */

const COMP_NAMES={split:'Split default',center:'Centrato',fan:'Ventaglio',column:'Colonna',proto:'Protagonista'};

/* op = [blocco, allineamento x ('l'|'c'|'r'), frazione x, frazione y,
         moltiplicatore larghezza (null = naturale), rotazione]
   Per i telefoni: frazione y = centro verticale, moltiplicatore = scala su pw base. */
const COMP_OPS={
  center:{
    wide:[
      ['brand','c',.5,.045],
      ['copy','c',.5,.15,.72],
      ['phoneA','c',.36,.55,1,0],
      ['phoneB','c',.64,.58,.88,4],
      ['store','c',.5,.93],
      ['foot','r',.955,.94]
    ],
    compact:[
      ['brand','l',.06,.045],
      ['store','r',.94,.045],
      ['copy','l',.06,.13,.60],
      ['phoneA','c',.62,.68,1,0],
      ['phoneB','c',.84,.72,.85,4],
      ['foot','r',.94,.955]
    ]
  },
  fan:{
    wide:[
      ['brand','l',.055,.05],
      ['copy','l',.055,.20,.40],
      ['phoneA','c',.62,.52,1,-8],
      ['phoneB','c',.80,.57,.9,6],
      ['store','l',.055,.90],
      ['foot','r',.945,.93]
    ],
    compact:[
      ['brand','l',.06,.045],
      ['store','r',.94,.045],
      ['copy','l',.06,.14,.46],
      ['phoneA','c',.60,.66,1,-8],
      ['phoneB','c',.82,.71,.88,6],
      ['foot','r',.94,.955]
    ]
  },
  column:{
    wide:[
      ['brand','l',.05,.05],
      ['copy','l',.05,.18,.30],
      ['phoneA','c',.60,.50,1.1,0],
      ['phoneB','c',.86,.58,.72,5],
      ['store','l',.05,.90],
      ['foot','r',.95,.93]
    ],
    compact:[
      ['brand','l',.06,.045],
      ['store','r',.94,.045],
      ['copy','l',.06,.15,.34],
      ['phoneA','c',.62,.66,1.05,0],
      ['phoneB','c',.87,.72,.7,5],
      ['foot','r',.94,.955]
    ]
  },
  proto:{
    wide:[
      ['brand','l',.05,.04],
      ['copy','l',.05,.10,.34],
      ['phoneA','c',.62,.55,1.25,0],
      ['phoneB','c',.90,.62,.6,6],
      ['store','l',.05,.90],
      ['foot','r',.95,.93]
    ],
    compact:[
      ['brand','l',.06,.04],
      ['store','r',.94,.04],
      ['copy','l',.06,.11,.38],
      ['phoneA','c',.64,.66,1.15,0],
      ['phoneB','c',.91,.72,.55,6],
      ['foot','r',.94,.955]
    ]
  }
};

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
  const F=FORMATS[f];
  const fam=(f==='hero'||f==='og'||f==='feature')?'wide':'compact';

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
  const ops=COMP_OPS[name][fam];
  const pwBase=fam==='wide'?F.h*.34:F.h*.24;
  const hCap=fam==='wide'?F.h*.84:F.h*.50;

  const aspOf=k=>{
    const kind=(k==='phoneA'?state.dev.a:state.dev.b)||'phone';
    return DEV_ASP[kind]||.462;
  };

  ops.forEach(op=>{
    const k=op[0],align=op[1],ax=op[2],ay=op[3],mult=op[4],rot=op[5]||0;
    const el=freeEl(k);
    if(!el) return;

    if(k==='phoneA'||k==='phoneB'){
      const asp=aspOf(k);
      let w=pwBase*(mult==null?1:mult);
      let h=w/asp;
      if(h>hCap){ h=hCap; w=h*asp; }
      let x=align==='c'?ax*F.w-w/2 : align==='r'?ax*F.w-w : ax*F.w;
      let y=ay*F.h-h/2;
      x=clampN(x,8,Math.max(8,F.w-8-w));
      y=clampN(y,8,Math.max(8,F.h-8-h));
      map[k]={x:Math.round(x),y:Math.round(y),w:Math.round(w),h:Math.round(h),rot};
    }else{
      if(mult!=null) el.style.width=Math.round(mult*F.w)+'px'; else el.style.width='';
      const bw=el.offsetWidth,bh=el.offsetHeight;
      let x=align==='c'?ax*F.w-bw/2 : align==='r'?ax*F.w-bw : ax*F.w;
      let y=ay*F.h;
      x=clampN(x,8,Math.max(8,F.w-8-bw));
      y=clampN(y,8,Math.max(8,F.h-8-bh));
      map[k]={x:Math.round(x),y:Math.round(y),w:Math.round(bw),h:Math.round(bh),rot};
    }
  });

  render(); syncFreeUI(); syncCompUI();
  $('status').textContent='Scena "'+COMP_NAMES[name]+'" applicata · modificabile col layout libero';
}

document.querySelectorAll('[data-comp]').forEach(b=>{
  b.onclick=()=>compApply(b.dataset.comp);
});
