/* PWA Promo Kit · status bar fittizia per device */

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
