/* PWA Promo Kit · viewport fit/zoom/pan + handler UI generali */

const view={mode:'fit',zoom:1,pan:{x:0,y:0}};

function fit(){
  const f=FORMATS[state.format],box=$('preview');
  const base=Math.min((box.clientWidth-24)/f.w,(box.clientHeight-24)/f.h,1);
  const sc=view.mode==='fit'?base:view.zoom;
  if(view.mode==='fit'){view.pan.x=0;view.pan.y=0;}
  viewport.style.transform='translate('+view.pan.x+'px,'+view.pan.y+'px) scale('+sc+')';
  viewport.style.width=f.w+'px';
  viewport.style.height=f.h+'px';
  const zp=$('zoomPct');
  if(zp)zp.textContent=Math.round(sc*100)+'%';
}

function curScale(){
  const f=FORMATS[state.format],box=$('preview');
  return view.mode==='fit'?Math.min((box.clientWidth-24)/f.w,(box.clientHeight-24)/f.h,1):view.zoom;
}

function setZoom(z){
  view.zoom=Math.min(4,Math.max(.1,z));
  view.mode='manual';
  fit();
}

$('langIt').onclick=()=>{
  state.lang='it';
  $('langIt').classList.add('on');$('langEn').classList.remove('on');
  syncTextInputs();buildGalRows();render();
};
$('langEn').onclick=()=>{
  state.lang='en';
  $('langEn').classList.add('on');$('langIt').classList.remove('on');
  syncTextInputs();buildGalRows();render();
};

$('format').onchange=e=>{state.format=e.target.value;render();};
$('styleSel').onchange=e=>{state.style=e.target.value;render();};
$('storeSel').onchange=e=>{state.store=e.target.value;render();};
$('selA').onchange=e=>{state.a=+e.target.value;render();};
$('selB').onchange=e=>{state.b=+e.target.value;render();};

['cropA','cropB','w1','w2'].forEach(id=>$(id).oninput=()=>{
  if(id==='cropA')$('cropAO').value=(+$('cropA').value)+'%';
  if(id==='cropB')$('cropBO').value=(+$('cropB').value)+'%';
  render();
});
$('cropZoomA').oninput=e=>{state.zoomA=+e.target.value;$('cropZoomAO').value=state.zoomA+'%';render();};
$('cropZoomB').oninput=e=>{state.zoomB=+e.target.value;$('cropZoomBO').value=state.zoomB+'%';render();};

$('showB').onchange=$('showLogo').onchange=()=>render();

[['tL1','l1'],['tL2','l2'],['tSub','sub'],['tPills','pills'],['tBadge','badge']].forEach(([id,k])=>
  $(id).oninput=e=>{state.txt[state.lang][k]=e.target.value;render();});

$('toggle').onclick=()=>{document.body.classList.toggle('closed');setTimeout(fit,270);};
$('side').addEventListener('transitionend',fit);
window.onresize=fit;

$('files').onchange=e=>{
  const files=[...e.target.files];
  let n=0;
  files.forEach(f=>{
    const r=new FileReader();
    r.onload=()=>{
      state.shots.push({name:f.name,url:r.result});
      if(++n===files.length){
        state.a=state.shots.length-1;
        state.b=Math.max(0,state.shots.length-2);
        sbCache.clear();
        buildSelects();render();
        $('status').textContent=state.shots.length+' screenshot caricati ✓';
      }
    };
    r.readAsDataURL(f);
  });
};

$('logoFile').onchange=e=>{
  const f=e.target.files[0];
  if(!f)return;
  const r=new FileReader();
  r.onload=()=>{state.logo=r.result;render();$('status').textContent='Logo caricato ✓';};
  r.readAsDataURL(f);
};

$('btnLogoReset').onclick=()=>{
  state.logo=BRANDS[state.brand].logo?svgUrl(BRANDS[state.brand].logo):null;
  render();
  $('status').textContent='Logo del brand ripristinato.';
};

$('zoomIn').onclick=()=>setZoom(curScale()*1.25);
$('zoomOut').onclick=()=>setZoom(curScale()/1.25);
$('zoomFit').onclick=()=>{view.mode='fit';fit();};
$('zoom100').onclick=()=>setZoom(1);

$('preview').addEventListener('wheel',e=>{
  if(!e.ctrlKey)return;
  e.preventDefault();
  setZoom(curScale()*(e.deltaY<0?1.1:0.9));
},{passive:false});

$('preview').addEventListener('dblclick',()=>{view.mode='fit';fit();});

let drag=null;
const pv=$('preview');
pv.style.cursor='grab';
pv.style.userSelect='none';

pv.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(view.mode==='fit'){view.zoom=curScale();view.mode='manual';}
  drag={x:e.clientX,y:e.clientY,px:view.pan.x,py:view.pan.y};
  pv.setPointerCapture(e.pointerId);
  pv.style.cursor='grabbing';
});

pv.addEventListener('pointermove',e=>{
  if(!drag)return;
  view.pan.x=drag.px+(e.clientX-drag.x);
  view.pan.y=drag.py+(e.clientY-drag.y);
  fit();
});

pv.addEventListener('pointerup',()=>{drag=null;pv.style.cursor='grab';});
