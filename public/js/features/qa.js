/* PWA Promo Kit · guardia qualità WCAG + risoluzione + safe-area */

const QA_FONT={
  hero:{sub:28,pill:16,badge:17,foot:16},
  square:{sub:22,pill:14,badge:15,foot:14},
  feature:{sub:17,pill:12,badge:13,foot:0},
  gallery:{sub:0,pill:0,badge:0,foot:0},
  og:{sub:20,pill:14,badge:14,foot:13},
  story:{sub:26,pill:17,badge:17,foot:16},
  icon:{sub:0,pill:0,badge:0,foot:0}
};

function qaVar(n){
  const v=getComputedStyle(stage).getPropertyValue(n).trim();
  return /^#[0-9a-f]{6}$/i.test(v)?v:null;
}

function qaSev(r,need){return r>=need?'ok':r>=need*.7?'warn':'fail';}

function qaContrast(){
  if(state.format==='icon')return[];
  const rows=[],F=QA_FONT[state.format]||QA_FONT.hero;
  const add=(label,fg,bg,need,hint)=>{
    const a=qaVar(fg),b=qaVar(bg);
    if(!a||!b)return;
    const r=qaRatio(a,b);
    rows.push({kind:'c',label,value:r.toFixed(2)+':1 · richiesto '+need+':1',sev:qaSev(r,need),hint:r>=need?'':hint});
  };
  if(state.format==='gallery'){
    state.gallery.forEach((g,i)=>{
      const bg=panelBg(i),c=panelColors(bg);
      const r=Math.min(qaRatio(c.l1,bg),qaRatio(c.l2,bg));
      rows.push({kind:'c',label:'Pannello gallery '+(i+1),value:r.toFixed(2)+':1 · richiesto 3:1',sev:qaSev(r,3),
        hint:r>=3?'':'Cambia lo sfondo del pannello '+(i+1)+' nella sezione Gallery.'});
    });
  }else{
    add('Titolo','--head','--bg',3,'Allontana la luminosità dello sfondo da quella dell’Accento 1.');
    add('Riga corsivo','--head2','--bg',3,state.h2auto?'Cambia Accento 1 o sfondo.':'Togli la spunta "auto" e scegli un colore corsivo più contrastato.');
    if(F.sub)add('Sottotitolo','--sub','--bg',F.sub>=24?3:4.5,'Scurisci lo sfondo (o schiariscilo) per staccare il testo.');
    if(F.pill)add('Testo pills','--pilltext','--pillbg',4.5,'Il testo pills deriva dallo sfondo: prova un’altra palette.');
    if(F.badge&&state.store==='pwa')add('Badge PWA','--badgetext','--badgebg',4.5,'Il fondo del badge deriva dall’Accento 1: cambialo.');
    if(F.foot)add('Footer','--foot','--bg',4.5,'Avvicina lo sfondo a un tono medio.');
    add('Wordmark','--a1','--bg',3,'Accento 1 troppo vicino allo sfondo.');
    const hl=(typeof hlContrastRow==='function')?hlContrastRow():null;
    if(hl)rows.push(hl);
  }
  return rows;
}

function qaBox(el){
  if(!el)return null;
  const cs=getComputedStyle(el);
  const w=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const h=el.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  return w>0&&h>0?{w,h}:null;
}

function qaResolution(){
  const rows=[],r=+$('pxRatio').value||1;
  const push=(label,img,box)=>{
    if(!img||!img.naturalWidth||!box)return;
    const nw=Math.ceil(box.w*r),nh=Math.ceil(box.h*r);
    const pct=Math.min(img.naturalWidth/nw,img.naturalHeight/nh);
    rows.push({kind:'r',label,value:img.naturalWidth+'×'+img.naturalHeight+' px · richiesti '+nw+'×'+nh+' px ('+r+'×)',
      sev:pct>=1?'ok':pct>=.75?'warn':'fail',hint:pct>=1?'':'Carica uno screenshot più grande oppure esporta a 1×.'});
  };
  if(state.format==='gallery'){
    const box=qaBox(document.querySelector('#galleryGrid .pphone')),seen=new Set();
    document.querySelectorAll('#galleryGrid .pphone img').forEach((im,i)=>{
      const src=im.getAttribute('src');
      if(!src||seen.has(src))return;
      seen.add(src);
      const idx=state.shots.findIndex(s=>s.url===src);
      push('Screenshot '+(idx>=0?idx+1:i+1),im,box);
    });
  }else{
    const dA=(state.dev&&state.dev.a)||'phone',dB=(state.dev&&state.dev.b)||'phone';
    const nm={phone:'Telefono',tablet:'Tablet',browser:'Browser',laptop:'Laptop'};
    if(state.shots[state.a])push(nm[dA]+' A',$('imgA'),qaBox($('phoneA').querySelector('.screen')));
    if($('showB').checked&&state.shots[state.b])push(nm[dB]+' B',$('imgB'),qaBox($('phoneB').querySelector('.screen')));
  }
  return rows;
}

let qaTimer=null,qaRetry=0,qaLast={rows:[],sev:'ok'};

function renderQAPop(){
  const {rows,sev}=qaLast,bad=rows.filter(r=>r.sev!=='ok').length;
  const grp=(t,list)=>list.length
    ?`<div class="qagroup">${t}</div>`+list.map(r=>
      `<div class="qarow ${r.sev}"><b>${r.label}</b><small>${r.value}</small>${r.hint?`<em>${r.hint}</em>`:''}</div>`).join('')
    :'';
  $('qaBody').innerHTML=rows.length
    ?grp('Contrasto testo · WCAG AA',rows.filter(r=>r.kind==='c'))
     +grp('Risoluzione screenshot',rows.filter(r=>r.kind==='r'))
     +grp('Safe-area store',rows.filter(r=>r.kind==='s'))
    :'<div class="qarow ok"><b>Nessun controllo attivo</b><small>Carica uno screenshot o cambia formato.</small></div>';
  $('qaSummary').textContent=rows.length+' controlli · '+(bad?bad+(bad===1?' avviso':' avvisi'):'tutto ok ✓');
  $('qaFix').hidden=qaLast.sev==='ok';
  $('qaProposal').textContent=qaLast.sev==='ok'?'':'Correzione proposta: '+qaProposalTxt();
}

function runQA(){
  const imgs=[...document.querySelectorAll('#galleryGrid img'),$('imgA'),$('imgB')];
  if(imgs.some(i=>i&&i.getAttribute('src')&&!i.complete)&&qaRetry<3){qaRetry++;setTimeout(runQA,350);return;}
  qaRetry=0;
  const safe=(typeof safeIssues==='function')?safeIssues():[];
  const rows=[...qaContrast(),...qaResolution(),...safe],bad=rows.filter(r=>r.sev!=='ok');
  const sev=bad.some(r=>r.sev==='fail')?'fail':bad.length?'warn':'ok';
  qaLast={rows,sev};
  $('qaChip').dataset.sev=sev;
  $('qaDot').className='qadot '+sev;
  $('qaChipTxt').textContent=bad.length?bad.length+(bad.length===1?' avviso':' avvisi'):'Qualità OK';
  renderQAPop();
}

function scheduleQA(){clearTimeout(qaTimer);qaRetry=0;qaTimer=setTimeout(runQA,260);}

$('qaChip').onclick=e=>{
  e.stopPropagation();
  const p=$('qaPop');
  p.hidden=!p.hidden;
  if(!p.hidden)renderQAPop();
};
$('qaClose').onclick=()=>$('qaPop').hidden=true;
$('qaRecheck').onclick=()=>{qaRetry=0;runQA();};

function qaProposalTxt(){
  const rows=qaLast.rows.filter(r=>r.sev!=='ok');
  if(!rows.length)return'';
  const p=[];
  if(rows.some(r=>/Titolo|Sottotitolo|Footer/.test(r.label)))p.push('luminosità sfondo');
  if(rows.some(r=>r.label==='Wordmark'))p.push('luminosità Accento 1');
  if(rows.some(r=>r.label==='Riga corsivo'))p.push('colore corsivo manuale');
  if(rows.some(r=>/^Pannello gallery/.test(r.label)))p.push('sfondi pannelli gallery');
  if(rows.some(r=>r.kind==='r'))p.push(+$('pxRatio').value>1?'export a 1×':'serve uno screenshot più grande (non automatico)');
  if(rows.some(r=>r.kind==='s'))p.push('riposiziona i blocchi dentro la safe-area (non automatico)');
  return p.join(' · ');
}

function qaEnsure(fg,bg,need){
  const c=hexToHsl(fg),up=qaLum(fg)>=qaLum(bg);
  for(let i=0;i<60;i++){
    if(qaRatio(hslToHex(c.h,c.s,c.l),bg)>=need)break;
    c.l=Math.min(1,Math.max(0,c.l+(up?.02:-.02)));
  }
  return hslToHex(c.h,c.s,c.l);
}

function qaNudge(key,dir){
  const c=hexToHsl(state.pal[key]);
  c.l=Math.min(.98,Math.max(.02,c.l+dir*.02));
  state.pal[key]=hslToHex(c.h,c.s,c.l);
}

function qaFailingPairs(){
  const F=QA_FONT[state.format]||QA_FONT.hero,out=[];
  const pair=(fg,bg,need,lever)=>{
    const a=qaVar(fg),b=qaVar(bg);
    if(!a||!b)return;
    if(qaRatio(a,b)<need)out.push({lever,dir:qaLum(a)>qaLum(b)?(lever==='bg'?-1:1):(lever==='bg'?1:-1)});
  };
  pair('--head','--bg',3,'bg');
  if(F.sub)pair('--sub','--bg',F.sub>=24?3:4.5,'bg');
  if(F.foot)pair('--foot','--bg',4.5,'bg');
  pair('--a1','--bg',3,'a1');
  return out;
}

function qaFixPanel(i){
  const cur=panelBg(i),c=hexToHsl(cur);
  const test=L=>{
    const hex=hslToHex(c.h,c.s,L),pc=panelColors(hex);
    return Math.min(qaRatio(pc.l1,hex),qaRatio(pc.l2,hex));
  };
  if(test(c.l)>=3)return false;
  for(const dir of[1,-1])for(let s=1;s<=48;s++){
    const L=Math.min(1,Math.max(0,c.l+dir*s*.02));
    if(test(L)>=3){state.gallery[i].bg=hslToHex(c.h,c.s,L);return true;}
  }
  return false;
}

function qaFix(){
  const done=[];
  if(state.format==='gallery')state.gallery.forEach((g,i)=>{
    const bg=panelBg(i),pc=panelColors(bg);
    if(Math.min(qaRatio(pc.l1,bg),qaRatio(pc.l2,bg))<3&&qaFixPanel(i))done.push('pannello '+(i+1));
  });
  const bgv=qaVar('--bg'),h2v=qaVar('--head2');
  if(bgv&&h2v&&qaRatio(h2v,bgv)<3){
    state.h2=qaEnsure(h2v,bgv,3);
    state.h2auto=false;
    $('h2auto').checked=false;
    done.push('corsivo');
  }
  for(let it=0;it<80;it++){
    const m=new Map();
    qaFailingPairs().forEach(f=>{if(!m.has(f.lever))m.set(f.lever,f.dir);});
    if(!m.size)break;
    m.forEach((d,k)=>{
      qaNudge(k,d);
      const n=k==='bg'?'sfondo':'accento 1';
      if(!done.includes(n))done.push(n);
    });
    applyPalette();
  }
  if(qaResolution().some(r=>r.sev!=='ok')&&(+$('pxRatio').value)>1){$('pxRatio').value='1';done.push('export 1×');}
  applyPalette();buildGalRows();render();runQA();
  const left=qaLast.rows.filter(r=>r.sev!=='ok');
  $('status').textContent=done.length&&!left.length
    ?'Correzione applicata ✓ ('+done.join(', ')+') · Ctrl+Z per annullare'
    :done.length?'Correzione parziale ✓ · '+left.length+' avvisi non automatici'
    :'Nessuna correzione automatica disponibile.';
}
$('qaFix').onclick=qaFix;

document.addEventListener('click',e=>{
  const p=$('qaPop');
  if(!p.hidden&&!p.contains(e.target)&&!$('qaChip').contains(e.target))p.hidden=true;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('qaPop').hidden=true;});
$('pxRatio').onchange=scheduleQA;
$('galRows').addEventListener('input',scheduleQA);
