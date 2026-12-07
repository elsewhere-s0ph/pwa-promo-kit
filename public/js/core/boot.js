/* PWA Promo Kit · DOM, stato, font embed, libreria export */

const $=id=>document.getElementById(id);
const stage=$('stage'),viewport=$('viewport');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

const state={
  lang:'it',format:'hero',style:'editorial',brand:'soundscript',shots:[],a:0,b:0,
  zoomA:112,zoomB:112,
  pal:{...PRESETS.soundscript},a3:'#10b981',logo:null,store:'pwa',
  txt:{it:emptyTxt(),en:emptyTxt()},
  h2auto:true,h2:'#4338ca',dotsAuto:true,dots:['#6366f1','#06b6d4','#10b981'],
  gallery:Array.from({length:8},()=>({l1:'',l2:'',bg:'',shot:-1})),
  fit:{on:true,min:55,wrap:true,word:true,gal:true},
  dev:{a:'phone',b:'phone',scale:100,tilt:0,url:'soundscript.pages.dev',layout:'auto',gap:28,
       look:'rich',tone:'graphite',bezel:32,glass:45,shadow:70,island:true,btns:true,ground:true},
  bg:{kind:'blob',int:70,scale:100,ang:135},
  sbar:{a:{...SBAR_DEF},b:{...SBAR_DEF}},
  stickers:[],
  free:{on:false,snap:true,guides:true,grid:false,snapPx:8,gridPx:40,maps:{}}
};

const FONT_LOCAL_CSS='/fonts/fonts.css';
const FONT_REMOTE_CSS='https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Charis+SIL:ital,wght@0,400;0,700;1,400&family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,600;1,9..144,700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap';
const FONT_NEED=['Archivo','JetBrains Mono'];

function abToB64(buf){
  const u=new Uint8Array(buf);
  let s='';
  const CH=0x8000;
  for(let i=0;i<u.length;i+=CH) s+=String.fromCharCode.apply(null,u.subarray(i,i+CH));
  return btoa(s);
}

async function buildFontEmbedFrom(cssUrl){
  const base=new URL(cssUrl,location.href).href;
  const cssRes=await fetch(base,{cache:'no-store'});
  if(!cssRes.ok) throw new Error('HTTP '+cssRes.status);
  const ct=(cssRes.headers.get('content-type')||'').toLowerCase();
  if(cssUrl.startsWith('/')&&!ct.includes('css')) throw new Error('MIME '+ct);
  const css=await cssRes.text();
  const faces=css.match(/@font-face\s*{[^}]*}/g)||[];
  const out=[];
  for(const f of faces){
    const ur=(f.match(/unicode-range:\s*([^;]+);/)||[])[1]||'';
    if(ur&&!/U\+0000-00FF/i.test(ur)) continue;
    const raw=(f.match(/url\(([^)]+)\)/)||[])[1];
    if(!raw) continue;
    const clean=raw.trim().replace(/^['"]|['"]$/g,'');
    const abs=new URL(clean,base).href;
    const fr=await fetch(abs);
    if(!fr.ok) throw new Error('HTTP '+fr.status+' su '+abs);
    const b64=abToB64(await fr.arrayBuffer());
    out.push(f.replace(/url\([^)]+\)/,`url(data:font/woff2;base64,${b64})`)
              .replace(/unicode-range:[^;]+;/g,''));
  }
  if(!out.length) throw new Error('nessun font latin in '+cssUrl);
  return out.join('\n');
}

const fontEmbedReady=(async()=>{
  let lastErr=null;
  for(const src of [FONT_LOCAL_CSS,FONT_REMOTE_CSS]){
    try{
      const cssOut=await buildFontEmbedFrom(src);
      const miss=FONT_NEED.filter(f=>!cssOut.includes(f));
      if(miss.length) throw new Error('famiglie mancanti: '+miss.join(', '));
      $('embFonts').textContent=cssOut;
      await document.fonts.ready;
      $('status').textContent='Font incorporati ✓';
      return cssOut;
    }catch(e){ lastErr=e; }
  }
  if(lastErr)console.warn('Embed font non riuscito (uso i <link> CSS):',lastErr.message);
  return null;
})();

const libReady=(()=>new Promise(res=>{
  const urls=['/vendor/html-to-image.js',
              'https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js',
              'https://unpkg.com/html-to-image@1.11.11/dist/html-to-image.js'];
  let i=0;
  const next=()=>{
    if(window.htmlToImage) return res(true);
    if(i>=urls.length) return res(false);
    const s=document.createElement('script');
    s.src=urls[i++];
    s.onload=()=>{ if(window.htmlToImage) res(true); else next(); };
    s.onerror=next;
    document.head.appendChild(s);
  };
  next();
}))();
