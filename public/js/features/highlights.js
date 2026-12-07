/* PWA Promo Kit · evidenziatore sul titolo (per lingua, export-safe) */

const HL_DEF={on:false,line:2,frag:'',mode:'auto',color:'auto',hex:'#22d3ee',weight:40};
const STYLE_HL={terminal:'underline',swiss:'box',riso:'marker',noir:'underline',blueprint:'underline',tech:'underline'};

function hlCfg(){
  state.hl=state.hl||{it:{...HL_DEF},en:{...HL_DEF}};
  state.hl[state.lang]=state.hl[state.lang]||{...HL_DEF};
  return state.hl[state.lang];
}

function hlEffMode(c){
  return c.mode==='auto' ? (STYLE_HL[state.style]||'marker') : c.mode;
}

function hlCol(c){
  if(c.color==='manual') return c.hex||'#22d3ee';
  const m=hlEffMode(c);
  if(m==='ink'||m==='grad') return qaVar('--a1')||state.pal.a1;
  return qaVar('--a2')||state.pal.a2;
}

function hlStyleFor(c){
  const m=hlEffMode(c),col=hlCol(c),t=(c.weight==null?40:c.weight)/100;
  if(m==='marker')    return 'background:'+rgba(col,.42)+';padding:0 .10em;';
  if(m==='underline') return 'box-shadow:inset 0 -'+(0.06+t*0.22).toFixed(3)+'em 0 0 '+col+';';
  if(m==='box')       return 'border:'+(0.03+t*0.06).toFixed(3)+'em solid '+col+';padding:0 .12em;';
  if(m==='ink')       return 'color:'+col+';';
  return 'background:linear-gradient(92deg,'+col+','+(qaVar('--a2')||state.pal.a2)+');'
       + '-webkit-background-clip:text;background-clip:text;color:transparent;';
}

function hlWrap(text,line){
  const c=hlCfg();
  const safe=esc(text);
  if(!c.on||+c.line!==line||!c.frag) return safe;
  const f=esc(c.frag);
  if(!f) return safe;
  const i=safe.toLowerCase().indexOf(f.toLowerCase());
  if(i<0) return safe;
  return safe.slice(0,i)
       + '<span class="hl" style="'+hlStyleFor(c)+'">'
       + safe.slice(i,i+f.length)
       + '</span>'
       + safe.slice(i+f.length);
}

function hlContrastRow(){
  const c=hlCfg();
  if(!c.on||!c.frag) return null;
  const el=document.querySelector('#h1a .hl')||document.querySelector('#h1b .hl');
  if(!el) return null;
  const m=hlEffMode(c),col=hlCol(c),bg=qaVar('--bg');
  if(!bg) return null;
  let fg=qaVar('--head'),back=bg;
  if(m==='marker') back=mixHex(bg,col,.42);
  else if(m==='ink'||m==='grad') fg=col;
  if(!fg||!back) return null;
  const r=qaRatio(fg,back),need=3;
  const sev=r>=need?'ok':r>=need*.7?'warn':'fail';
  return {kind:'c',label:'Testo evidenziato',value:r.toFixed(2)+':1 · richiesto '+need+':1',sev,
          hint:sev==='ok'?'':'Cambia colore all’evidenziazione o allontana lo sfondo.'};
}

function syncHlUI(){
  if(!$('hlOn')) return;
  const c=hlCfg();
  $('hlOn').checked=!!c.on;
  $('hlLine').value=String(c.line==null?2:c.line);
  $('hlMode').value=c.mode||'auto';
  $('hlFrag').value=c.frag||'';
  $('hlWeight').value=c.weight==null?40:c.weight;
  $('hlWeightO').value=(c.weight==null?40:c.weight);
  $('hlColor').value=c.color||'auto';
  $('hlHex').value=c.hex||'#22d3ee';
  $('hlHex').disabled=(c.color||'auto')!=='manual';
  const dis=(state.format==='gallery'||state.format==='icon');
  ['hlOn','hlLine','hlMode','hlFrag','hlWeight','hlColor','hlHex'].forEach(id=>{
    const el=$(id); if(el) el.disabled=dis;
  });
}

if($('hlOn')){
  const hlSet=(fn)=>()=>{fn(hlCfg());syncHlUI();render();};
  $('hlOn').onchange=hlSet(c=>{c.on=$('hlOn').checked;});
  $('hlLine').onchange=hlSet(c=>{c.line=+$('hlLine').value;});
  $('hlMode').onchange=hlSet(c=>{c.mode=$('hlMode').value;});
  $('hlFrag').oninput=hlSet(c=>{c.frag=$('hlFrag').value;});
  $('hlWeight').oninput=hlSet(c=>{c.weight=+$('hlWeight').value;});
  $('hlColor').onchange=hlSet(c=>{c.color=$('hlColor').value;});
  $('hlHex').oninput=hlSet(c=>{c.hex=$('hlHex').value;c.color='manual';});
}
