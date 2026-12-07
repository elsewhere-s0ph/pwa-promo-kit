/* PWA Promo Kit · fondi, layout device, resa, metriche, ombre */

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
