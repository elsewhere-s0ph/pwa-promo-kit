/* PWA Promo Kit · export batch multi-formato multi-lingua (IT/EN), formato output condiviso */

let batchCancel=false,batchRunning=false;

function blog(msg,cls){
  const l=$('batchLog'),d=document.createElement('div');
  if(cls)d.className=cls;
  d.textContent=msg;
  l.appendChild(d);
  l.scrollTop=l.scrollHeight;
}

function bprog(a,b){$('batchFill').style.width=(b?Math.round(a/b*100):0)+'%';}

async function waitImgs(){
  const imgs=[...stage.querySelectorAll('img')].filter(i=>i.getAttribute('src'));
  await Promise.all(imgs.map(i=>i.complete?Promise.resolve():new Promise(r=>{i.onload=i.onerror=r;})));
  await new Promise(r=>setTimeout(r,70));
}

async function batchExport(){
  if(batchRunning)return;
  const fmts=[...document.querySelectorAll('#batchFormats input:checked')].map(i=>i.dataset.bf);
  const langs=[];
  if($('batchIt').checked)langs.push('it');
  if($('batchEn').checked)langs.push('en');
  $('batchLog').innerHTML='';
  if(!fmts.length||!langs.length){blog('Seleziona almeno un formato e una lingua.','err');return;}

  batchRunning=true;batchCancel=false;
  $('batchRun').disabled=true;
  $('batchStop').disabled=false;
  $('export').disabled=true;
  bprog(0,1);

  const pr=+$('batchPx').value||1,mode=$('batchMode').value,keep={format:state.format,lang:state.lang};
  const out=outCfg();
  const files=[];
  let ok=0,fail=0,fallback=0;

  try{
    blog('Carico libreria e font…');
    if(!await libReady)throw new Error('libreria export non raggiungibile');
    const fcss=await fontEmbedReady;
    const embCss=(fcss||'')+bfEmbedCSS();
    await document.fonts.ready;
    try{
      await Promise.all([
        document.fonts.load('600 100px Fraunces'),
        document.fonts.load('italic 600 100px Fraunces'),
        document.fonts.load('800 100px Inter'),
        document.fonts.load('400 100px "Charis SIL"'),
        document.fonts.load('800 100px Archivo'),
        document.fonts.load('700 100px "JetBrains Mono"'),
        document.fonts.load('400 100px BrandCustom')
      ]);
    }catch{}

    const jobs=[];
    langs.forEach(l=>fmts.forEach(f=>jobs.push({l,f})));
    const slug=(($('w1').value+$('w2').value).toLowerCase().replace(/[^a-z0-9]+/g,''))||'app';
    restoring=true;

    try{await htmlToImage.toPng(stage,{width:FORMATS[state.format].w,height:FORMATS[state.format].h,pixelRatio:.1});}catch{}

    for(let i=0;i<jobs.length;i++){
      if(batchCancel){blog('Annullato dall’utente.','err');break;}
      const {l,f}=jobs[i],D=FORMATS[f];
      state.lang=l;state.format=f;
      $('format').value=f;
      $('langIt').classList.toggle('on',l==='it');
      $('langEn').classList.toggle('on',l==='en');
      syncTextInputs();buildGalRows();render();
      await waitImgs();

      const opts={width:D.w,height:D.h,pixelRatio:pr,...(embCss?{fontEmbedCSS:embCss}:{}),filter:keepNode};
      const res=await rasterBlob(opts);
      if(res.fmt!==out.fmt)fallback++;
      const ext=OUT_EXT[res.fmt]||'png';
      const name=slug+'-'+f+'-'+l+(pr>1?'@'+pr+'x':'')+'.'+ext;

      try{
        let blob=res.blob;
        if(!blob){
          const u=await htmlToImage.toPng(stage,opts);
          blob=await (await fetch(u)).blob();
        }
        if(mode==='zip'){
          files.push({name,data:new Uint8Array(await blob.arrayBuffer())});
        }else{
          const a=document.createElement('a');
          a.href=URL.createObjectURL(blob);
          a.download=name;
          a.click();
          setTimeout(()=>URL.revokeObjectURL(a.href),8000);
          await new Promise(r=>setTimeout(r,260));
        }
        ok++;blog('✓ '+name,'ok');
      }catch(e){
        fail++;blog('✕ '+name+' — '+(e&&e.message?e.message:e),'err');
      }
      bprog(i+1,jobs.length);
      $('status').textContent='Batch '+(i+1)+'/'+jobs.length+'…';
    }

    if(mode==='zip'&&files.length){
      const names=files.map(f=>f.name);
      files.push({name:'manifest.json',data:new TextEncoder().encode(JSON.stringify({
        app:'pwa-promo-kit',kind:'batch',name:$('w1').value+$('w2').value,brand:state.brand,style:state.style,
        palette:state.pal,langs,formats:fmts,pixelRatio:pr,deviceLook:state.dev.look,bezel:state.dev.bezel,
        statusBar:{a:state.sbar.a,b:state.sbar.b},brandFont:!!(state.font&&state.font.css),
        output:{fmt:out.fmt,quality:out.q},
        generatedAt:new Date().toISOString(),files:names
      },null,2))});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(zipStore(files));
      a.download=slug+'-promo-batch.zip';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      blog('✓ '+slug+'-promo-batch.zip ('+files.length+' file)','ok');
    }
    if(fallback)blog('⚠ '+fallback+' file convertiti in PNG: codec '+out.fmt+' non disponibile in questo browser','err');
  }catch(e){
    blog('Errore: '+(e&&e.message?e.message:e),'err');
  }finally{
    state.format=keep.format;state.lang=keep.lang;
    $('format').value=keep.format;
    $('langIt').classList.toggle('on',keep.lang==='it');
    $('langEn').classList.toggle('on',keep.lang==='en');
    syncTextInputs();buildGalRows();render();
    restoring=false;batchRunning=false;
    $('batchRun').disabled=false;
    $('batchStop').disabled=true;
    $('export').disabled=false;
    $('status').textContent='Batch: '+ok+' file'+(fail?' · '+fail+' errori':'')+(batchCancel?' (annullato)':' ✓');
  }
}

$('batchRun').onclick=batchExport;
$('batchStop').onclick=()=>{batchCancel=true;};
$('bfAll').onclick=()=>document.querySelectorAll('#batchFormats input').forEach(i=>i.checked=true);
$('bfNone').onclick=()=>document.querySelectorAll('#batchFormats input').forEach(i=>i.checked=false);
