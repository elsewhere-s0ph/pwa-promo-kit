/* PWA Promo Kit · guide safe-area per store e social.
   Solo anteprima: il layer ha classe safe-ui, esclusa dall'export. */

const SAFE_RULES={
  hero:{type:'frame',m:.05,label:'Title-safe 5% · margini universali'},
  square:{type:'bands',axis:'y',a:.24,label:'Crop 1.91:1 (condivisioni link): fasce alto/basso a rischio'},
  feature:{type:'frame',m:.10,label:'Play feature graphic: contenuti chiave dentro l’80% centrale'},
  og:{type:'bands',axis:'x',a:.2375,label:'Anteprime quadrate (Slack/Discord): bande laterali a rischio'},
  story:{type:'bands',axis:'y',a:.13,b:.12,label:'UI Instagram/Facebook: fascia alta 13% e bassa 12% coperte'},
  icon:{type:'circle',d:.80,label:'Maschere launcher: resta dentro il cerchio 80%'},
  gallery:null
};

function safeCfg(){
  state.safe=state.safe||{on:false};
  return state.safe;
}

function safeZones(f){
  const r=SAFE_RULES[f];
  if(!r)return null;
  const F=FORMATS[f];
  if(r.type==='frame'){
    const mx=r.m*F.w,my=r.m*F.h;
    return {label:r.label,safe:{x:mx,y:my,w:F.w-2*mx,h:F.h-2*my},
      dangers:[{x:0,y:0,w:F.w,h:my},{x:0,y:F.h-my,w:F.w,h:my},
               {x:0,y:my,w:mx,h:F.h-2*my},{x:F.w-mx,y:my,w:mx,h:F.h-2*my}]};
  }
  if(r.type==='bands'){
    if(r.axis==='y'){
      const t=r.a*F.h,b=(r.b==null?r.a:r.b)*F.h;
      return {label:r.label,safe:{x:0,y:t,w:F.w,h:F.h-t-b},
        dangers:[{x:0,y:0,w:F.w,h:t},{x:0,y:F.h-b,w:F.w,h:b}]};
    }
    const t=r.a*F.w,b=(r.b==null?r.a:r.b)*F.w;
    return {label:r.label,safe:{x:t,y:0,w:F.w-t-b,h:F.h},
      dangers:[{x:0,y:0,w:t,h:F.h},{x:F.w-b,y:0,w:b,h:F.h}]};
  }
  const d=r.d*Math.min(F.w,F.h),x=(F.w-d)/2,y=(F.h-d)/2;
  return {label:r.label,circle:true,safe:{x,y,w:d,h:d},
    dangers:[{x:0,y:0,w:F.w,h:y},{x:0,y:y+d,w:F.w,h:F.h-y-d},
             {x:0,y:y,w:x,h:d},{x:x+d,y:y,w:F.w-x-d,h:d}]};
}

function renderSafeUI(){
  const host=$('safeLayer');
  if(!host)return;
  const on=!!safeCfg().on&&!!SAFE_RULES[state.format];
  host.style.display=on?'block':'none';
  if(!on){host.innerHTML='';return;}
  const z=safeZones(state.format),s=z.safe;
  let html='';
  z.dangers.forEach(d=>{
    html+=`<div class="safe-band" style="left:${d.x}px;top:${d.y}px;width:${d.w}px;height:${d.h}px"></div>`;
  });
  html+=z.circle
    ?`<div class="safe-circle" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px"></div>`
    :`<div class="safe-rect" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px"></div>`;
  html+=`<div class="safe-chip" style="left:${s.x+10}px;top:${s.y+10}px">${esc(z.label)}</div>`;
  host.innerHTML=html;
}

function safeIssues(){
  if(!safeCfg().on)return[];
  const z=safeZones(state.format);
  if(!z)return[];
  const rows=[],tol=4;
  ['brand','copy','store','foot','phoneA','phoneB'].forEach(k=>{
    const el=freeEl(k);
    if(!el||!el.offsetParent)return;
    if(k==='phoneB'&&!$('showB').checked)return;
    const bx=el.offsetLeft,by=el.offsetTop,bw=el.offsetWidth,bh=el.offsetHeight;
    const inside=bx>=z.safe.x-tol&&by>=z.safe.y-tol&&
                 bx+bw<=z.safe.x+z.safe.w+tol&&by+bh<=z.safe.y+z.safe.h+tol;
    if(!inside)rows.push({kind:'s',label:'Safe-area · '+FREE_NAME[k],value:z.label,sev:'warn',
      hint:'Sposta o ridimensiona il blocco dentro la zona tratteggiata (layout libero o scene).'});
  });
  return rows;
}

function syncSafeUI(){
  if(!$('safeOn'))return;
  $('safeOn').checked=!!safeCfg().on;
  const z=safeZones(state.format);
  $('safeInfo').textContent=!safeCfg().on
    ?'nessuna guida attiva'
    :(z?z.label:'non disponibile per questo formato');
}

if($('safeOn')){
  $('safeOn').onchange=e=>{ safeCfg().on=e.target.checked; syncSafeUI(); render(); };
}
