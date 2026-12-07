/* PWA Promo Kit · sticker, callout, frecce, QR */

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
