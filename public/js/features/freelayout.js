/* PWA Promo Kit · composizione libera: drag, resize, rotazione, snap */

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
