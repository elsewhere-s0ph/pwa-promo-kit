/* PWA Promo Kit · badge store, formato output, export singolo, grana export-safe */

const PLAY=`<span class="sbadge"><svg class="sic" viewBox="0 0 24 24"><path fill="#00D7FE" d="M3 1.5v21L13.5 12z"/><path fill="#00F076" d="M3 1.5l10.5 10.5 3.2-3.2z"/><path fill="#FF3A44" d="M3 22.5l10.5-10.5 3.2 3.2z"/><path fill="#FFCE00" d="M13.5 12l3.2-3.2 3.9 2.1c1.1.6 1.1 1.6 0 2.2l-3.9 2.1z"/></svg><span class="st"><small>GET IT ON</small><b>Google Play</b></span></span>`;

const GH=`<span class="sbadge"><svg class="sic" viewBox="0 0 24 24"><path fill="#fff" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg><span class="st"><small>GET IT FROM</small><b>GitHub</b></span></span>`;

const OUT_MIME={png:'image/png',webp:'image/webp',jpeg:'image/jpeg'};
const OUT_EXT={png:'png',webp:'webp',jpeg:'jpg'};

function outCfg(){
  state.out=state.out||{fmt:'png',q:.92};
  return state.out;
}

function syncOutUI(){
  if(!$('outFmt')) return;
  const c=outCfg();
  $('outFmt').value=c.fmt;
  $('outQ').value=Math.round(c.q*100);
  $('outQO').value=Math.round(c.q*100)+'%';
  $('outQRow').hidden=(c.fmt==='png');
  $('export').textContent={png:'Esporta PNG',webp:'Esporta WebP',jpeg:'Esporta JPEG'}[c.fmt]||'Esporta PNG';
}

const keepNode=n=>!(n.tagName==='IMG'&&!n.getAttribute('src'))
  &&!(n.classList&&(n.classList.contains('stk-ui')||n.classList.contains('free-ui')||n.classList.contains('safe-ui')));

/* Rasterizza lo stage nel formato scelto; ritorna il formato REALMENTE prodotto. */
async function rasterBlob(opts){
  const c=outCfg();
  let fmt=c.fmt;
  const mime=OUT_MIME[fmt]||OUT_MIME.png;
  const q=(fmt==='png')?undefined:c.q;
  let blob=null;
  try{
    if(htmlToImage.toCanvas){
      const cv=await htmlToImage.toCanvas(stage,opts);
      blob=await new Promise(res=>cv.toBlob(res,mime,q));
    }else{
      blob=await htmlToImage.toBlob(stage,{...opts,type:mime,quality:q});
    }
  }catch(e){ blob=null; }
  if(!blob&&fmt!=='png'){
    fmt='png';
    blob=await htmlToImage.toBlob(stage,opts).catch(()=>null);
  }
  return {blob,fmt};
}

$('export').onclick=async()=>{
  const btn=$('export');
  btn.disabled=true;
  const want=outCfg().fmt;
  try{
    $('status').textContent='Carico libreria…';
    if(!await libReady)throw new Error('libreria export non raggiungibile (serve internet al primo avvio)');
    $('status').textContent='Preparo font…';
    const fcss=await fontEmbedReady;
    const embCss=(fcss||'')+bfEmbedCSS();
    await document.fonts.ready;
    try{
      await Promise.all([
        document.fonts.load('600 100px Fraunces'),
        document.fonts.load('italic 600 100px Fraunces'),
        document.fonts.load('800 100px Fraunces'),
        document.fonts.load('800 100px Inter'),
        document.fonts.load('400 100px "Charis SIL"'),
        document.fonts.load('italic 400 100px "Charis SIL"'),
        document.fonts.load('800 100px Archivo'),
        document.fonts.load('700 100px "JetBrains Mono"'),
        document.fonts.load('400 100px BrandCustom')
      ]);
    }catch{}

    const f=FORMATS[state.format],pr=+$('pxRatio').value||1;
    const opts={width:f.w,height:f.h,pixelRatio:pr,...(embCss?{fontEmbedCSS:embCss}:{}),filter:keepNode};

    $('status').textContent='Rendering…';
    try{await htmlToImage.toPng(stage,{...opts,pixelRatio:.1});}catch{}
    await new Promise(r=>setTimeout(r,60));

    const res=await rasterBlob(opts);
    let url,rev=false;
    if(res.blob){
      url=URL.createObjectURL(res.blob);rev=true;
    }else{
      url=await htmlToImage.toPng(stage,opts);
      res.fmt='png';
    }

    const ext=OUT_EXT[res.fmt]||'png';
    const slug=(($('w1').value+$('w2').value).toLowerCase().replace(/[^a-z0-9]+/g,''))||'app';
    const a=document.createElement('a');
    a.download=slug+'-'+state.format+'-'+state.lang+(pr>1?'@'+pr+'x':'')+'.'+ext;
    a.href=url;
    document.body.appendChild(a);a.click();a.remove();
    if(rev)setTimeout(()=>URL.revokeObjectURL(url),5000);
    $('status').textContent=(res.fmt!==want?res.fmt.toUpperCase()+' (fallback) ':res.fmt.toUpperCase())
      +' salvato ✓ ('+(f.w*pr)+'×'+(f.h*pr)+')';
  }catch(err){
    console.error(err);
    $('status').textContent='Errore export: '+(err&&err.message?err.message:err);
  }
  btn.disabled=false;
};

if($('outFmt')){
  $('outFmt').onchange=e=>{ outCfg().fmt=e.target.value; syncOutUI(); };
  $('outQ').oninput=e=>{ outCfg().q=(+e.target.value)/100; $('outQO').value=e.target.value+'%'; };
  $('btnResetAll').addEventListener('click',()=>{ state.out={fmt:'png',q:.92}; syncOutUI(); });
}
registerPass('restore','out',()=>syncOutUI());
syncOutUI();

/* grana: tile PNG invece di SVG con filtro (export-safe) */
(()=>{
  const c=document.createElement('canvas');
  c.width=c.height=180;
  const x=c.getContext('2d'),d=x.createImageData(180,180);
  let s=42;
  const rnd=()=>((s=(s*1664525+1013904223)>>>0)/4294967296);
  for(let i=0;i<d.data.length;i+=4){
    const v=(rnd()*256)|0;
    d.data[i]=d.data[i+1]=d.data[i+2]=v;
    d.data[i+3]=13;
  }
  x.putImageData(d,0,0);
  document.querySelector('.grain').style.backgroundImage='url('+c.toDataURL('image/png')+')';
})();
