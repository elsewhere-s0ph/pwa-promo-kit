/* PWA Promo Kit · screenshot, select, sincronizzazione testi */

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
