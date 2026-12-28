// npm run images — two pictures per movement for search engines and social networks, taken from the app's sharp Pro
// clip at its key position: assets/media/<id>-large.webp (up to 1200 px, shown on the exercise page and listed in the
// image sitemap) and assets/og/exercices/<id>.jpg (1200 × 630, no text, shared by the four languages).
// Needs the app next to the site (site.config.mjs › appPath). Only missing pictures are made; `-- --all` redoes them.
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,dirname,join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import config from '../site.config.mjs';
import {openChrome} from './chrome.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const CLIPS=join(resolve(ROOT,config.appPath),'dist/media/animations');
const MEDIA=join(ROOT,'assets/media'),SHARE=join(ROOT,'assets/og/exercices');
const movements=JSON.parse(await readFile(join(ROOT,'data/movements.json'),'utf8'))
  .filter(m=>process.argv.includes('--all')||!existsSync(join(MEDIA,`${m.id}-large.webp`))||!existsSync(join(SHARE,`${m.id}.jpg`)));
if(!movements.length){console.log('Toutes les grandes images existent déjà (--all pour les refaire).');process.exit(0);}
const logo=await readFile(join(ROOT,'assets/img/icon.svg'),'utf8');
const TYPES={'.mp4':'video/mp4','.ttf':'font/ttf'};
const server=createServer(async(req,res)=>{
  const path=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(path==='/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(`<!doctype html><meta charset="utf-8"><title>images</title><style>
@font-face{font-family:Barlow;src:url('/barlow.ttf');font-weight:600 900}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative}
#shot{position:absolute;left:0;top:0;width:1200px;height:630px;object-fit:contain}
.brand{position:absolute;display:flex;align-items:center;gap:14px;font:900 30px/1 Barlow,sans-serif;letter-spacing:.14em;color:#151815}
.brand svg{width:52px;height:52px;border-radius:13px}</style><img id="shot"><div class="brand">${logo}<span>KALIST</span></div>`);return;}
  try{const body=await readFile(path==='/barlow.ttf'?join(ROOT,'assets/fonts/barlow.ttf'):join(CLIPS,path));res.writeHead(200,{'content-type':TYPES[extname(path)]??'application/octet-stream'});res.end(body);}catch{res.writeHead(404);res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
await mkdir(SHARE,{recursive:true});
const chrome=await openChrome({width:1200,height:630});
try{
  await chrome.load(`http://127.0.0.1:${server.address().port}/`);
  await chrome.evaluate('document.fonts.load("900 30px Barlow").then(()=>1)');
  for(const m of movements){
    const meta=JSON.parse(await readFile(join(CLIPS,`${m.id}-pro.json`),'utf8'));
    // Key position: middle of the hold, or middle of the end position for repetitions (same rule as npm run sync).
    const [t0=0,t1=0,t2=0]=meta.timing??[];
    const at=m.hold?t0+t1/2:t0+t1+t2/2;
    const data=await chrome.evaluate(`(async()=>{
      const blob=await (await fetch('/${m.id}-pro.mp4')).blob();
      const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(blob);
      await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=()=>no(Error('video ${m.id}'));});
      v.currentTime=Math.min(${at},v.duration-0.05);await new Promise(ok=>v.onseeked=ok);
      const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(v,0,0);
      URL.revokeObjectURL(v.src);
      // Paper colour of the drawing, so the share picture has no visible edge around it.
      const px=g.getImageData(4,Math.round(c.height*.3),4,40).data;let s=[0,0,0];for(let i=0;i<px.length;i+=4)for(let k=0;k<3;k++)s[k]+=px[i+k];
      document.body.style.background='rgb('+s.map(x=>Math.round(x/(px.length/4)))+')';
      const img=document.getElementById('shot');img.src=c.toDataURL('image/png');await img.decode();
      // The logo goes to the emptiest corner, so it never touches the drawing.
      const k=Math.min(1200/c.width,630/c.height),t=document.createElement('canvas');t.width=1200;t.height=630;const h=t.getContext('2d',{willReadFrequently:true});
      h.fillStyle=document.body.style.background;h.fillRect(0,0,1200,630);h.drawImage(c,(1200-c.width*k)/2,(630-c.height*k)/2,c.width*k,c.height*k);
      const paper=h.getImageData(2,2,1,1).data,W=190,H=76,brand=document.querySelector('.brand');
      const ink=(x,y)=>{const d=h.getImageData(x,y,W,H).data;let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-paper[0])+Math.abs(d[i+1]-paper[1])+Math.abs(d[i+2]-paper[2])>40)n++;return n;};
      const corners=[[32,526],[32,28],[978,526],[978,28]].map(([x,y])=>({x,y,n:ink(x,y)}));
      const best=corners.find(q=>q.n<20)??corners.reduce((a,b)=>b.n<a.n?b:a);
      brand.style.left=best.x+12+'px';brand.style.top=best.y+12+'px';
      await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
      return c.toDataURL('image/webp',0.84).split(',')[1];
    })()`);
    await writeFile(join(MEDIA,`${m.id}-large.webp`),Buffer.from(data,'base64'));
    await writeFile(join(SHARE,`${m.id}.jpg`),await chrome.screenshot('jpeg',84));
  }
  console.log(`${movements.length} mouvements : grandes images dans assets/media/ et images de partage dans assets/og/exercices/`);
}finally{await chrome.close();server.close();}
