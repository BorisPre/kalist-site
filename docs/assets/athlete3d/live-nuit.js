// The Pro demonstration: the athlete in real 3D, moving, turned with a finger or with the angle buttons.
// One drawing surface serves every player on the page; it follows the one being watched.
import {readPack,pathAt,gear} from './mesh.js?v=c1a29145';
import {View} from './view-nuit.js?v=c1a29145';
const LANG=['en','fr','es','de'].indexOf(document.documentElement.lang),local=texts=>texts[Math.max(0,LANG)];
const FILES=new URL('./data/',import.meta.url),LAYERS=['slope-u','slope-v','hollow','tendon','owner','cloth'];
const read=async(name,signal)=>{const r=await fetch(new URL(name+(name.includes('/')||!/^(body|slope-u|slope-v|hollow|tendon|owner|cloth)\./.test(name)?'':'?v=c1a29145'),FILES),{signal});if(!r.ok)throw Error(name);return r.arrayBuffer();};
const picture=async name=>{ // unpacked away from the page, once, exactly as stored
  if(globalThis.createImageBitmap)try{return await createImageBitmap(new Blob([await read(`${name}.webp`)],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});}catch{/* the older way */}
  const i=new Image();i.src=new URL(`${name}.webp?v=c1a29145`,FILES).href;await i.decode();return i;
};
// Equipment is shared by many movements: the last ones stay at hand.
const objects=new Map();
const object=name=>{
  let o=objects.get(name);if(!o){o=read(`gear/${name}.bin`).then(gear);o.catch(()=>{if(objects.get(name)===o)objects.delete(name);});}
  objects.delete(name);objects.set(name,o);if(objects.size>24)objects.delete(objects.keys().next().value);return o;
};
let engine=null;
class Engine{
  constructor(){this.view=new View();this.view.canvas.className='demo-live';this.view.onlost=()=>{const o=this.owner;engine=null;this.close();o?.lost();};this.job=0;this.sharp=1;this.beat=0;{const gaps=[];let last=0;const tick=t=>{if(last)gaps.push(t-last);last=t;if(gaps.length<21)requestAnimationFrame(tick);else this.beat=gaps.sort((a,b)=>a-b)[10];};requestAnimationFrame(tick);}this.ready=this.open().catch(e=>{if(engine===this)engine=null;this.close();throw e;});}
  async open(){
    const pictures=Promise.all(LAYERS.map(picture)),buffer=await read('body.bin');
    try{
      this.worker=new Worker(new URL('./worker.js?v=c1a29145',import.meta.url),{type:'module'});
      const still=new Promise((ok,no)=>{this.worker.onerror=e=>{e.preventDefault?.();no(Error('worker'));};this.worker.onmessage=({data})=>data.still?ok(data.still):no(Error(data.error));});
      this.worker.postMessage({body:buffer});this.view.body(await still,await pictures);
      this.worker.onerror=()=>this.fail?.(Error('worker'));this.worker.onmessage=({data})=>{if(data.job===this.job)data.error?this.fail?.(Error(data.error)):this.take(data.key,data.pose);};
    }catch{ // no module worker here: the same work, in small steps on the page
      this.worker?.terminate();this.worker=null;const {Body}=await import('./mesh.js?v=c1a29145');this.body=new Body(buffer);this.view.body(this.body.still(),await pictures);
    }
  }
  take(key,pose){this.view.key(key,pose);if(this.view.done===this.view.move.keys)this.full?.();}
  // Give the surface to a player and prepare its movement.
  async lend(demo){
    await this.ready;if(demo.gone)throw Error('disposed');clearTimeout(this.sleep);
    if(this.owner&&this.owner!==demo)this.owner.leave();
    this.owner=demo;const job=++this.job;this.fail?.(Error('replaced'));this.view.movement(demo.move);
    const order=Array.from({length:demo.move.keys},(_,i)=>i),all=new Promise((ok,no)=>{this.full=ok;this.fail=no;});
    if(this.worker)this.worker.postMessage({move:demo.buffer.slice(0),order,job});
    else (async()=>{for(const k of order){await new Promise(next=>setTimeout(next));if(job!==this.job)return;this.take(k,this.body.pose(demo.move,k));}})().catch(e=>this.fail?.(e));
    await all;this.fail=null;
  }
  // Nobody watches any more: after a while the memory goes back to the phone.
  rest(){clearTimeout(this.sleep);this.sleep=setTimeout(()=>{if(this.owner||engine!==this)return;engine=null;this.view.onlost=null;this.close();this.view.gl.getExtension('WEBGL_lose_context')?.loseContext();},40000);}
  close(){this.worker?.terminate();this.worker=null;this.fail?.(Error('lost'));}
}
const start=()=>engine??=new Engine();
export const canLive=()=>{ // asked once: a phone without WebGL2, or with a graphics chip that is not used, keeps the filmed clip
  if(canLive.known===undefined)try{canLive.known=Boolean(globalThis.WebGL2RenderingContext&&document.createElement('canvas').getContext('webgl2',{failIfMajorPerformanceCaveat:true}));}catch{canLive.known=false;}
  return canLive.known;
};
const turnTo=(from,to)=>from+((to-from+540)%360+360)%360-180;
// The named sides of a movement; the first one is the side its film was made from.
export function sides(move){
  const right=Math.sin(move.az*Math.PI/180)>=0?1:-1;
  return [
    {id:'best',az:move.az,el:move.el,name:local(['Best','Idéal','Ideal','Ideal','最佳'])},
    {id:'front',az:0,el:6,name:local(['Front','Face','Frente','Vorne','正面'])},
    {id:'side',az:90*right,el:5,name:local(['Side','Profil','Perfil','Seite','侧面'])},
    {id:'back',az:180,el:8,name:local(['Back','Dos','Espalda','Hinten','背面'])},
    {id:'top',az:move.az,el:62,name:local(['Above','Dessus','Arriba','Oben','俯视'])}
  ];
}
export class LiveDemo{
  constructor(stage,id,{poster=null,tools=null,free=true}={}){
    Object.assign(this,{stage,id,tools,free,phase:0,playing:false,seconds:0});
    if(poster){const i=new Image();i.className='demo-poster';i.alt='';i.decoding='async';i.src=poster;stage.append(i);this.poster=i;}
    this.control=new AbortController();this.ready=this.load();
  }
  async load(){
    const [buffer]=await Promise.all([read(`${this.id}.bin`,this.control.signal),start().ready]);if(this.gone)throw Error('disposed');
    this.buffer=buffer;const move=readPack(buffer);move.gears=await Promise.all((move.gear??[]).map(object));if(this.gone)throw Error('disposed');this.move=move;this.seconds=this.move.seconds;this.side='best';this.camera={az:this.move.az,el:this.move.el,zoom:1,close:0};
    await engine.lend(this);if(this.gone)throw Error('disposed');this.enter();
  }
  enter(){
    this.still?.remove();this.still=null;this.canvas=engine.view.canvas;this.stage.append(this.canvas);if(this.free){this.listen();}else{this.canvas.removeAttribute('tabindex');this.canvas.setAttribute('role','presentation');}
    this.size=new ResizeObserver(()=>{this.fit();this.paint();});this.size.observe(this.stage);this.fit();this.paint();if(this.poster){this.poster.remove();this.poster=null;}
  }
  fit(){
    const r=this.stage.getBoundingClientRect(),w=r.width||this.stage.clientWidth;if(!w)return;const h=r.height||w,dpr=Math.min(Math.max(2,(globalThis.devicePixelRatio||1)*1.5),3),scale=Math.min(dpr,Math.sqrt(1.5e6/(w*h)))*engine.sharp;
    this.line=Math.max(1,scale*.55);engine.view.resize(Math.round(w*scale),Math.round(h*scale));
  }
  panel(){ // one button for each named side, in the row the player keeps for them
    if(!this.tools)return;this.tools.replaceChildren();
    for(const s of sides(this.move)){const b=document.createElement('button');b.type='button';b.textContent=s.name;b.dataset.side=s.id;b.addEventListener('click',()=>this.go(s));this.tools.append(b);}
    this.marks();
  }
  // The magnifier: from the whole body to the muscles at work.
  lens(){
    const b=this.glass=document.createElement('button');b.type='button';b.className='demo-zoom';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>';
    b.setAttribute('aria-label',local(['Zoom on the working muscles','Zoomer sur les muscles qui travaillent','Acercar a los músculos que trabajan','Auf die arbeitenden Muskeln zoomen','放大正在发力的肌肉']));b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{this.near=!this.near;b.setAttribute('aria-pressed',String(this.near));this.goal={...(this.goal??this.camera),zoom:1,close:this.near?1:0};if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.camera={...this.goal};this.goal=null;}this.borrow();});return b;
  }
  marks(){for(const b of this.tools?.children??[])b.setAttribute('aria-pressed',String(b.dataset.side===this.side));}
  go(s){this.side=s.id;this.marks();this.spin=0;this.goal={...this.camera,az:turnTo(this.camera.az,s.az),el:s.el,zoom:1,close:this.near?1:0};if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.camera={...this.goal};this.goal=null;}this.borrow();}
  listen(){
    if(this.hands)return;this.hands=new AbortController();const c=this.canvas,o={signal:this.hands.signal};let last=null;const fingers=new Map(),apart=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1;};let pinch=null;
    c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label',local(['3D athlete: drag to turn','Athlète en 3D : faites glisser pour tourner','Atleta en 3D: desliza para girar','3D-Athlet: zum Drehen ziehen','3D 运动员：拖动以旋转']));
    c.addEventListener('pointerdown',e=>{if(e.button)return;fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(fingers.size===2){pinch={from:apart(),zoom:this.camera.zoom};last=null;this.spin=0;return;}if(fingers.size>2)return;last={x:e.clientX,y:e.clientY,t:e.timeStamp};this.held=true;this.spin=0;if(this.goal){this.camera.close=this.goal.close;this.goal=null;}try{c.setPointerCapture(e.pointerId);}catch{}},o);
    c.addEventListener('pointermove',e=>{
      if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&fingers.size===2){this.camera.zoom=Math.min(3.5,Math.max(1,pinch.zoom*apart()/pinch.from));this.wake();return;}
      if(!last)return;const w=c.clientWidth||300,dx=(e.clientX-last.x)/w*200,dy=e.pointerType==='mouse'?(e.clientY-last.y)/w*120:0;if(!dx&&!dy)return;
      const dt=Math.max(1,e.timeStamp-last.t);this.spin=-dx/dt;last={x:e.clientX,y:e.clientY,t:e.timeStamp};this.camera.az-=dx;this.camera.el=Math.min(75,Math.max(-8,this.camera.el+dy));if(this.side){this.side=null;this.marks();}this.wake();
    },o);
    const end=e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;if(!fingers.size)this.held=false;if(!last)return;if(e.timeStamp-last.t>60)this.spin=0;last=null;this.wake();};
    c.addEventListener('pointerup',end,o);c.addEventListener('pointercancel',end,o);
    c.addEventListener('keydown',e=>{const d={ArrowLeft:[15,0],ArrowRight:[-15,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];if(!d)return;e.preventDefault();const g=this.goal??this.camera;this.side=null;this.marks();this.goal={...g,az:g.az+d[0],el:Math.min(75,Math.max(-8,g.el+d[1]))};this.wake();},o);
  }
  wake(){this.frame??=requestAnimationFrame(t=>this.step(t));}
  step(now){
    this.frame=null;if(this.gone||engine?.owner!==this)return;
    if(now-this.now<11){this.wake();return;} // sixty pictures a second are enough, also on a 120 Hz screen
    const gap=now-(this.now??now),dt=Math.min(100,gap);this.now=now;
    if(this.playing)this.phase=(this.phase+dt/1000/this.seconds)%1;
    if(this.goal){const k=1-Math.exp(-dt/130);let far=0;for(const n of ['az','el','zoom','close']){const d=this.goal[n]-this.camera[n];far+=Math.abs(d)*(n==='az'||n==='el'?1:40);this.camera[n]+=d*k;}if(far<.05){this.camera={...this.goal};this.goal=null;}}
    else if(this.spin&&!this.held){this.camera.az+=this.spin*dt;this.spin*=Math.exp(-dt/260);if(Math.abs(this.spin)<.004)this.spin=0;}
    this.paint();this.pace(gap);
    if(this.playing||this.goal||this.spin&&!this.held)this.wake();else this.now=undefined;
  }
  // A slower phone gets fewer pixels, never a jerky movement.
  pace(gap){
    if(!this.playing||!gap||gap>400)return;const p=this.beat??={n:0,sum:0};p.sum+=gap;if(++p.n<45)return;const mean=p.sum/p.n;this.beat=null;
    if(mean>Math.max(24,engine.beat*1.35)&&engine.sharp>.5){engine.sharp=Math.max(.5,engine.sharp*.82);this.fit();}
  }
  paint(){if(engine?.owner===this&&engine.view.done===this.move.keys)engine.view.draw(pathAt(this.move,this.phase),{...this.camera,line:this.line});}
  getPhase(){return this.phase;}
  setPhase(phase){this.phase=phase;this.paint();}
  play(){
    if(this.gone||this.playing)return;this.playing=true;
    // The first time, the camera comes round to the best side: the eye understands at once that this is not a film.
    if(this.free&&!this.greeted&&!this.goal&&this.side==='best'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){this.goal={...this.camera};this.camera={...this.camera,az:this.camera.az+42};}
    this.greeted=true;
    this.borrow();
  }
  // Draw again, after taking the surface back from another player if needed.
  borrow(){
    if(this.gone)return;if(engine?.owner===this&&!this.back){this.wake();return;}
    this.back??=start().lend(this).then(()=>{if(!this.gone){this.enter();this.wake();}}).catch(()=>{}).finally(()=>{this.back=null;});
  }
  pause(){this.playing=false;this.now=undefined;}
  // Another player takes the surface: keep the last picture in its place.
  leave(){
    this.quit();if(!this.canvas)return;this.paint();const c=Object.assign(document.createElement('canvas'),{width:this.canvas.width,height:this.canvas.height,className:'demo-live'});c.getContext('2d').drawImage(this.canvas,0,0);this.still=c;this.canvas.replaceWith(c);
  }
  quit(){cancelAnimationFrame(this.frame);this.frame=null;this.now=undefined;this.hands?.abort();this.hands=null;this.size?.disconnect();}
  lost(){this.quit();this.onlost?.();}
  destroy(){if(this.gone)return;this.gone=true;this.playing=false;this.control.abort();this.quit();if(engine?.owner===this){engine.fail?.(Error('disposed'));engine.fail=null;engine.job++;engine.owner=null;engine.view.clear();engine.rest();}this.canvas?.parentNode===this.stage&&this.canvas.remove();}
}
