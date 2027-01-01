// The 3D athlete of the website, made with the app's own renderer in the site's look (athlete3d-look.mjs).
//   npm run 3d:sync                    the live player: renderer and movements copied into assets/athlete3d/
//   npm run 3d:films [-- 0 1 [ids]]    the 130 calisthenics movements: assets/media/<id>.mp4, -peak.webp, -large.webp and the share picture
//   npm run 3d:steps [-- 0 1 [ids]]    the collection: assets/media/collection/<id>-start/-peak/-card.webp and the share picture
// "0 2" makes the first half only, "1 2" the second. One run at a time: two of them slow each other down on the graphics chip.
// STILLS=1 redoes the pictures of the 130 without their films.
// RESUME=1 keeps what is newer than the look (athlete3d-look.mjs) and makes the rest.
// The site has two designs, each with its own pictures and films: the white one in assets/media/ (made by default), the black one
// in assets/media/nuit/ (NIGHT=1, which also makes the share pictures: they stay black). Same names in both folders.
// Needs the app next to the site (site.config.mjs › appPath), Chrome, and for the films FFMPEG=<path of ffmpeg>.
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,readdir,copyFile,rm,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {resolve,dirname,join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import config from '../site.config.mjs';
import {openChrome} from './chrome.mjs';
import {nightView,nightMesh,siteLive,versioned,STUDIOS} from './athlete3d-look.mjs';

const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..'),DIST=join(resolve(ROOT,config.appPath),'dist'),TO=join(ROOT,'assets/athlete3d');
// The athlete himself belongs to the site: body, clothes and skin made from the picture of the home page (athlete3d-body/).
// Two movements are there too, corrected for this body: the elastic of the glute bridge around the thighs, the hand flat on the wall.
const OWN=join(ROOT,'scripts/athlete3d-body'),own=new Set(await readdir(OWN));
const NIGHT=Boolean(process.env.NIGHT),DESIGN=NIGHT?'night':'day',MEDIA=join(ROOT,'assets/media',NIGHT?'nuit':'');
const [mode,part='0',parts='1',only='']=process.argv.slice(2);
const json=async file=>JSON.parse(await readFile(join(ROOT,file),'utf8'));
const age=file=>stat(file).then(s=>s.mtimeMs,()=>0),look=await age(join(ROOT,'scripts/athlete3d-look.mjs')),kept=async file=>Boolean(process.env.RESUME)&&await age(file)>look;
const mine=list=>(only?list.filter(m=>only.split(',').includes(m.id)):list).filter((_,i)=>i%Number(parts)===Number(part));

if(mode==='sync'){
  const code=Object.fromEntries(await Promise.all(['mesh','view','worker','live'].map(async n=>[n,await readFile(join(DIST,'game/athlete3d',n+'.mjs'),'utf8')])));
  code['view-nuit']=nightView(code.view,'night');code.view=nightView(code.view,'day');code.mesh=nightMesh(code.mesh);code.outfit=await readFile(join(ROOT,'scripts/athlete3d-outfit.mjs'),'utf8');const hash=createHash('sha256').update(Object.values(code).join(''));for(const f of [...own].sort())hash.update(await readFile(join(OWN,f)));const version=hash.digest('hex').slice(0,8);
  await mkdir(join(TO,'data/gear'),{recursive:true});
  for(const n of ['mesh','view','view-nuit','worker','outfit'])await writeFile(join(TO,n+'.js'),versioned(code[n],version));
  const live=siteLive(code.live,version);await writeFile(join(TO,'live.js'),live);await writeFile(join(TO,'live-nuit.js'),live.replaceAll('./view.js?','./view-nuit.js?'));
  // Only what the pages use: the body, its textures, one file per movement, the gym equipment.
  const ids=[...(await json('data/movements.json')),...(await json('data/collection.json'))].map(m=>m.id),from=join(DIST,'media/athlete');
  const gear=(await readdir(join(from,'gear'))).map(f=>'gear/'+f),files=[...own,...ids.map(id=>id+'.bin'),...gear],keep=new Set(files);
  for(const f of files)await copyFile(join(own.has(f)?OWN:from,f),join(TO,'data',f));
  for(const f of [...(await readdir(join(TO,'data'))).filter(f=>f!=='gear'),...(await readdir(join(TO,'data/gear'))).map(f=>'gear/'+f)])if(!keep.has(f))await rm(join(TO,'data',f));
  console.log(`${ids.length} mouvements en 3D et ${gear.length} objets copiés dans assets/athlete3d/`);process.exit(0);
}
if(!['films','steps','try'].includes(mode)){console.error('sync, films ou steps');process.exit(1);}

const TYPES={'.mjs':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.html':'text/html; charset=utf-8'},uploads=new Map();
const server=createServer(async(req,res)=>{
  const path=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(req.method==='POST'){const chunks=[];for await(const c of req)chunks.push(c);uploads.set(path,Buffer.concat(chunks));return res.end();}
  if(path==='/'){res.setHeader('content-type',TYPES['.html']);return res.end('<!doctype html><title>athlete</title>');}
  try{
    let body=await readFile(path==='/logo.svg'?join(ROOT,'assets/img/logo.svg'):path==='/game/athlete3d/outfit.mjs'?join(ROOT,'scripts/athlete3d-outfit.mjs'):own.has(path.split('/').pop())?join(OWN,path.split('/').pop()):join(DIST,path));
    if(path==='/game/athlete3d/view.mjs')body=nightView(body.toString(),DESIGN);if(path==='/game/athlete3d/mesh.mjs')body=nightMesh(body.toString());
    res.setHeader('content-type',TYPES[extname(path)]??'application/octet-stream');res.end(body);
  }catch{res.statusCode=404;res.end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const chrome=await openChrome({width:1000,height:1000,gpu:true}),call=(name,...args)=>chrome.evaluate(`${name}(${args.map(a=>JSON.stringify(a)).join(',')})`),bytes=url=>Buffer.from(url.split(',')[1],'base64');
await chrome.load(`http://127.0.0.1:${server.address().port}/`);
await chrome.evaluate(`(${setup})(${JSON.stringify(STUDIOS[DESIGN].paper)})`);

// Everything below runs in the page.
async function setup(paper){
  const {Body,readPack,pathAt,gear}=await import('/game/athlete3d/mesh.mjs'),{View}=await import('/game/athlete3d/view.mjs'),bin=async u=>{const r=await fetch('/media/athlete/'+u);if(!r.ok)throw Error(u);return r.arrayBuffer();};
  const body=new Body(await bin('body.bin')),view=new View(),images=await Promise.all(['slope-u','slope-v','hollow','tendon','owner','cloth'].map(async n=>createImageBitmap(new Blob([await bin(n+'.webp')],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'})));
  view.body(body.still(),images);const store=new Map(),object=n=>{if(!store.has(n))store.set(n,bin(`gear/${n}.bin`).then(gear));return store.get(n);};
  const logo=new Image();logo.src='/logo.svg';await logo.decode();
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};let move;
  const open=async id=>{if(move?.id===id)return;const m=readPack(await bin(id+'.bin'));m.gears=await Promise.all((m.gear??[]).map(object));view.movement(m);for(let k=0;k<m.keys;k++)view.key(k,body.pose(m,k));m.id=id;move=m;};
  // Drawn larger, then reduced, for clean edges.
  const shot=(phase,w,h,over=2,zoom=1)=>{view.resize(Math.round(w*over),Math.round(h*over));view.draw(pathAt(move,phase),{az:move.az,el:move.el,zoom,close:0,line:over});return view.canvas;};
  const plain=(phase,w,h,over=2)=>{const c=canvas(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(shot(phase,w,h,over),0,0,w,h);return c;};
  // The moment farthest from the start.
  const peak=()=>{const l=move.a.load;let k=0;for(let i=1;i<l.length;i++)if(l[i]>l[k])k=i;if(move.wrap)return move.a.keyAt[k]/move.span;const w=[...move.a.when],off=x=>Math.abs(x/100-move.a.keyAt[k]),least=Math.min(...w.map(off)),on=w.flatMap((x,i)=>off(x)<=least+.02?[i]:[]);return on[on.length>>1]/w.length;};
  // A figure held inside a loop: the middle of the longest moment without movement, not the way in.
  const held=()=>{
    if(!(move.wrap&&move.kind==='hold'))return peak();
    const {turn,shift,keyAt}=move.a,K=move.keys,n=shift.length/K/3,next=k=>k+1<K?keyAt[k+1]:move.span,size=o=>Math.hypot(turn[o],turn[o+1],turn[o+2],turn[o+3]);
    const pace=Array.from(keyAt,(at,k)=>{const j=(k+1)%K;let sum=0;for(let b=0;b<n;b++){const o=(k*n+b)*4,q=(j*n+b)*4,u=(k*n+b)*3,v=(j*n+b)*3;sum+=2*Math.acos(Math.min(1,Math.abs(turn[o]*turn[q]+turn[o+1]*turn[q+1]+turn[o+2]*turn[q+2]+turn[o+3]*turn[q+3])/size(o)/size(q)));for(let c=0;c<3;c++)sum+=Math.abs(shift[u+c]-shift[v+c])/600;}return sum/(next(k)-at);}),slow=Math.max(...pace)*.12;
    let from=-1,best=[0,0];for(let k=1;k<K;k++){if(pace[k]>=slow){from=-1;continue;}if(from<0)from=keyAt[k];if(k<K-1&&next(k)-from>best[1]-best[0])best=[from,next(k)];}
    return best[1]?(best[0]+best[1])/2/move.span:peak();
  };
  // What the body covers in the picture, without floor nor water: the ground is then one flat colour.
  const extent=(phase,size=480)=>{
    const c=canvas(size,size),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(shot(phase,size,size,1,.56),0,0);const d=g.getImageData(0,0,size,size).data,b=[size,size,-1,-1];
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4;if(Math.abs(d[i]-paper[0])+Math.abs(d[i+1]-paper[1])+Math.abs(d[i+2]-paper[2])>20){b[0]=Math.min(b[0],x);b[2]=Math.max(b[2],x);b[1]=Math.min(b[1],y);b[3]=Math.max(b[3],y);}}return b.map(v=>v/size);
  };
  const wanted=phase=>{
    const {things}=view,{floor,water}=move;move.floor=0;move.water=0;view.things=[];const a=extent(phase);view.things=things;const all=extent(phase);move.floor=floor;move.water=water;const reach=Math.max(a[2]-a[0],a[3]-a[1])*.2;
    return [Math.max(all[0],a[0]-reach),Math.max(all[1],a[1]-reach),Math.min(all[2],a[2]+reach),Math.min(all[3],a[3]+reach)];
  };
  // Square pictures of several moments in one frame, so the eye sees what moves.
  const squares=(phases,size,room=.075)=>{
    const all=phases.map(wanted),b=[0,1,2,3].map(i=>(i<2?Math.min:Math.max)(...all.map(q=>q[i]))),side=Math.max(b[2]-b[0],b[3]-b[1])*(1+2*room),x=(b[0]+b[2]-side)/2,y=(b[1]+b[3]-side)/2,big=Math.min(4000,Math.round(size*2/side));
    return phases.map(p=>{const c=canvas(size,size),g=c.getContext('2d');g.fillStyle=`rgb(${paper})`;g.fillRect(0,0,size,size);g.imageSmoothingQuality='high';g.drawImage(shot(p,big,big,1,.56),x*big,y*big,side*big,side*big,0,0,size,size);return c;});
  };
  const webp=(c,q)=>c.toDataURL('image/webp',q),jpeg=(c,q)=>c.toDataURL('image/jpeg',q);
  // The logo goes to the emptiest corner, so it never touches the athlete.
  const sign=(c,corners)=>{const g=c.getContext('2d',{willReadFrequently:true}),W=198,H=44,ink=([x,y])=>{const d=g.getImageData(x-14,y-14,W+28,H+28).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]>120)n++;return n;},all=corners.map(p=>[ink(p),p]),[,[x,y]]=all.find(q=>q[0]<20)??all.sort((a,b)=>a[0]-b[0])[0];g.drawImage(logo,x,y,W,H);return c;};
  window.film=async(id,size,fps)=>{
    await open(id);const n=Math.round(move.seconds*fps),c=canvas(size,size),g=c.getContext('2d',{alpha:false}),parts=[];g.imageSmoothingQuality='high';let bad=null;
    const enc=new VideoEncoder({output:chunk=>{const b=new Uint8Array(chunk.byteLength);chunk.copyTo(b);parts.push(b);},error:e=>{bad=e;}});
    enc.configure({codec:'avc1.640033',width:size,height:size,framerate:fps,bitrate:70e6,avc:{format:'annexb'},latencyMode:'quality'});
    for(let i=0;i<n;i++){if(bad)throw bad;g.drawImage(shot(i/n,size,size,1.5),0,0,size,size);const f=new VideoFrame(c,{timestamp:Math.round(i*1e6/fps)});enc.encode(f,{keyFrame:i%60===0});f.close();while(enc.encodeQueueSize>6)await new Promise(ok=>setTimeout(ok,2));}
    await enc.flush();enc.close();await fetch('/film/'+id,{method:'POST',body:new Blob(parts)});
  };
  window.stills=async(id,small,large)=>{await open(id);const p=held(),n=Math.round(move.seconds*60);return [Math.round(p*n)/60,webp(plain(p,small,small),.84),webp(plain(p,large,large,1.6),.86),jpeg(sign(plain(p,1200,630),[[40,40],[962,40],[40,546],[962,546]]),.86)];};
  window.steps=async(id,size)=>{
    await open(id);const p=peak(),[a,b]=squares([0,p],size),[tight]=squares([p],360),og=canvas(1200,630),g=og.getContext('2d');g.fillStyle=`rgb(${paper})`;g.fillRect(0,0,1200,630);g.imageSmoothingQuality='high';g.drawImage(a,0,15,600,600);g.drawImage(b,600,15,600,600);
    return [webp(a,.84),webp(b,.84),webp(tight,.82),jpeg(sign(og,[[501,40],[501,546],[40,40],[962,40],[40,546],[962,546]]),.84)];
  };
}

await mkdir(join(MEDIA,'collection'),{recursive:true});const failed=[];let done=0;
try{
  if(mode==='films'){
    const FFMPEG=process.env.FFMPEG??'ffmpeg',SIZE=960,share=join(ROOT,'assets/og/exercices'),all=await json('data/movements.json'),wide=async()=>writeFile(join(ROOT,'data/movements.json'),JSON.stringify(all,null,1)+'\n');await mkdir(share,{recursive:true});
    const encode=(raw,to)=>new Promise((ok,no)=>{const p=spawn(FFMPEG,['-y','-loglevel','error','-f','h264','-framerate','60','-i','pipe:0','-an','-c:v','libx264','-threads','4','-preset','slow','-crf','23','-tune','animation','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-g','120','-movflags','+faststart',to],{stdio:['pipe','inherit','inherit']});p.on('error',no);p.on('exit',code=>code?no(Error('ffmpeg '+code)):ok());p.stdin.on('error',()=>{});p.stdin.end(raw);});
    let last=Promise.resolve();
    for(const m of mine(all))if(!await kept(join(MEDIA,m.id+'-large.webp')))try{
      if(!process.env.STILLS){await call('film',m.id,SIZE,60);const raw=uploads.get('/film/'+m.id);uploads.delete('/film/'+m.id);await last;last=encode(raw,join(MEDIA,m.id+'.mp4')).catch(e=>failed.push(m.id+' '+e.message));}
      const [at,small,large,og]=await call('stills',m.id,720,1200);
      await writeFile(join(MEDIA,m.id+'-peak.webp'),bytes(small));await writeFile(join(MEDIA,m.id+'-large.webp'),bytes(large));if(NIGHT)await writeFile(join(share,m.id+'.jpg'),bytes(og));
      m.media={peak:`${m.id}-peak.webp`,video:`${m.id}.mp4`,width:720,height:720,peakTime:Math.round(at*100)/100};await wide();done++;
    }catch(e){failed.push(m.id+' '+e.message);}
    await last;
  }
  if(mode==='steps'){
    const to=join(MEDIA,'collection'),share=join(ROOT,'assets/og/collection');await mkdir(to,{recursive:true});await mkdir(share,{recursive:true});
    for(const m of mine(await json('data/collection.json')))if(!await kept(join(to,m.id+'-card.webp')))try{const p=await call('steps',m.id,800);for(const [i,k] of ['start','peak','card'].entries())await writeFile(join(to,`${m.id}-${k}.webp`),bytes(p[i]));if(NIGHT)await writeFile(join(share,m.id+'.jpg'),bytes(p[3]));done++;}catch(e){failed.push(m.id+' '+e.message);}
  }
}finally{await chrome.close();server.close();}
console.log(`${done} mouvements faits${failed.length?`, ${failed.length} en erreur :\n${failed.join('\n')}`:''}`);process.exit(failed.length?1:0);
