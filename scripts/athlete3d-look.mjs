// The look of the website's athlete, applied to the app's own renderer: black studio, grey marble body, lime shorts,
// working muscles in red, a floor that reflects. Each change must be found exactly once, so an update of the app
// that moves these lines stops here instead of publishing a wrong picture.
const once=(text,from,to)=>{const n=text.split(from).length-1;if(n!==1)throw Error(`moteur 3D : ${n} fois au lieu d’une « ${from.slice(0,70)} »`);return text.replace(from,()=>to);};
export const PAPER=[7,7,12]; // --bg of the site
export function nightView(text){
  const paper=PAPER.map(v=>(v/255).toFixed(4));
  text=once(text,'export const PAPER=[.9373,.9333,.9176];',`export const PAPER=[${paper}];`);
  // Light: a key from the front left, little fill, two strong lights behind that draw the outline.
  text=once(text,'vec3 c=alb*(vec3(1.95,1.86,1.74)*dk+amb*mix(.16,1.,ao*ao)*.86+vec3(.30,.31,.33)*fill*mix(.35,1.,ao))+wrap*mix(.5,1.,ao)*alb*1.6;',
    'vec3 c=alb*(vec3(1.50,1.50,1.48)*dk*mix(.45,1.,smoothstep(.0,.8,kd))+amb*mix(.05,1.,ao*ao)*.20+vec3(.13,.135,.14)*fill*mix(.2,1.,ao))+wrap*mix(.5,1.,ao)*alb*.9;');
  text=once(text,'c+=alb*rim*.42;','c+=(alb*.75+.10)*rim*1.05;float edge=pow(1.-nv,3.)*mix(.25,1.,ao)*(.35+.65*max(dot(n,back),max(dot(n,back2),0.)));c+=vec3(.92,.97,1.)*edge*.55;');
  text=once(text,'c*=1.-.40*pow(1.-nv,3.2);','c=pow(c,vec3(1.14))*1.02;');
  // Body: grey stone with fine veins; the muscles at work keep the app's red.
  text=once(text,'flesh=lin(vec3(.625,.548,.530)),tend=lin(vec3(.855,.810,.750)),skin=lin(vec3(.80,.655,.575))','flesh=lin(vec3(.530,.530,.535)),tend=lin(vec3(.740,.740,.740)),skin=lin(vec3(.620,.620,.620))');
  text=once(text,'mix(lin(vec3(.835,.205,.135)),lin(vec3(.945,.715,.625)),ten*.9)','mix(lin(vec3(.905,.150,.095)),lin(vec3(.985,.600,.500)),ten*.95)');
  text=once(text,'skin=mix(skin,lin(vec3(.72,.44,.40)),ten*.75);','skin=mix(skin,lin(vec3(.50,.50,.50)),ten*.25);');
  text=once(text,'skin*mix(vec3(1.03,.97,.96),vec3(.98,1.01,1.0),bl)','skin*mix(.9,1.08,bl)');
  text=once(text,'alb*=mix(vec3(1),mix(mix(vec3(.34,.27,.26),vec3(.36,.11,.09),hh),vec3(.55,.36,.30),skn),cav*.9);',
    'vec3 bend=vec3(vn(Q*2.1),vn(Q*2.1+5.3),vn(Q*2.1+9.7))*1.5;float far=smoothstep(.10,.02,fwidth(Q.x)+fwidth(Q.y)+fwidth(Q.z)),one_=abs(vn(Q*1.15+bend)-.5),two_=abs(vn(Q*2.4+bend*1.3+4.)-.5),veins=smoothstep(.017,.002,one_)*smoothstep(.40,.60,vn(Q*.9+2.))+.7*smoothstep(.022,.004,two_)*smoothstep(.45,.62,vn(Q*1.3+7.));alb*=1.-.25*min(veins,1.)*far*(1.-hh*.6);alb*=mix(.74,1.14,vn(Q*2.7)*.35+vn(Q*6.3)*.35+vn(Q*15.)*.30);alb*=mix(vec3(1),mix(vec3(.26),vec3(.36,.09,.07),hh),cav*.9);');
  text=once(text,'sss=mix(mix(vec3(.10,.050,.040),vec3(.28,.030,.012),hh),vec3(.16,.060,.034),skn);','sss=mix(vec3(.030),vec3(.30,.030,.012),hh);');
  text=once(text,'alb=mix(alb,lin(vec3(.13,.105,.095)),h.b);','alb=mix(alb,lin(vec3(.20)),h.b*.35);');
  text=once(text,'(t.rg*255.-127.5)/127.5*.9;','(t.rg*255.-127.5)/127.5*.34;');
  text=once(text,'ten=t.a,cav=clamp(t.b,0.,1.),','ten=t.a*.22,cav=clamp(t.b,0.,1.)*.5,');
  text=once(text,'float heat=Q.x<0.?h.g:h.r,','n=normalize(n+.16*(vec3(vn(Q*7.),vn(Q*7.+7.),vn(Q*7.+13.))-.5)+.10*(vec3(vn(Q*19.),vn(Q*19.+7.),vn(Q*19.+13.))-.5));float heat=Q.x<0.?h.g:h.r,');
  // Black socks above the shoes; the bare foot inside them is not drawn.
  text=once(text,'o=shade(n,alb,sss,mix(mix(.43,.36,ten),.52,skn),mix(1.1,.8,skn),cav,open_());}',`float leg=Q.y+8.18;if(leg<.80&&bare<.5)discard;float sock=(1.-smoothstep(1.27,1.29,leg))*(1.-bare),rib=.5+.5*sin(atan(Q.z-.1,abs(Q.x)-2.)*90.);alb=mix(alb,lin(vec3(.105+.03*rib)),sock);sss*=1.-sock;
 o=shade(n,alb,sss,mix(mix(.46,.52,skn),.85,sock),mix(mix(1.05,.8,skn),.35,sock),cav*(1.-sock),open_());}`);
  // Shorts: lime cloth, dark side line.
  text=once(text,'vec3 alb=lin(vec3(.225,.228,.240));','vec3 alb=lin(vec3(.560,.820,.120));');
  text=once(text,'alb=mix(alb,lin(vec3(.88,.36,.26)),st*step','alb=mix(alb,lin(vec3(.10,.12,.08)),st*step');
  text=once(text,'alb=mix(alb,lin(vec3(.70,.20,.14)),smoothstep(.12,.9,heat)*.50);','alb=mix(alb,lin(vec3(.90,.22,.10)),smoothstep(.12,.9,heat)*.42);');
  text=once(text,'mix(lin(vec3(.93,.92,.91)),mix(lin(vec3(.42,.28,.17))','mix(lin(vec3(.80,.80,.80)),mix(lin(vec3(.34,.36,.36))');
  // The drawstring: a small dark bow on the waistband.
  text=once(text,'alb*=1.-.6*cav;alb*=1.+.08*sin(Q.x*190.)','if(Q.z>.4){vec2 k=vec2(abs(Q.x)-.0,Q.y-1.74);float w=max(fwidth(Q.x),.004),a=abs(length((k-vec2(.17,.02))*vec2(1.,1.7))-.13),b=abs(k.x-.05-.10*smoothstep(.0,-.42,k.y))+max(0.,-.42-k.y)*9.+max(0.,k.y)*9.,d=min(min(a,b),length(k)-.03);alb=mix(alb,lin(vec3(.07,.09,.05)),1.-smoothstep(.024-w,.024+w,d));}alb*=1.-.6*cav;alb*=1.+.08*sin(Q.x*190.)');
  // Shoes and wristband.
  text=once(text,'const HAIR_FS=',`const OUTFIT_FS=HEAD+LIGHT+\`void main(){vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.)n=-n;int kind=int(E.x*255./40.+.5);float u=E.y,s=abs(E.z-.5)*2.,ro=.72,sp=.45,cav=0.;
 vec3 lime=lin(vec3(.560,.820,.120)),black=lin(vec3(.115,.12,.125)),alb=black;
 if(kind==0){float w=max(fwidth(s),.004)*1.2,x=max(fwidth(u),.002)*1.2,knit=.5+.5*sin(u*420.)*sin(s*150.);alb=black*(.75+.6*knit*smoothstep(.02,.004,fwidth(u)));
  float lean=u+.34*s,band=smoothstep(.70-x,.70+x,lean)*(1.-smoothstep(.79-x,.79+x,lean))*smoothstep(.44-w,.44+w,s),two=smoothstep(.81-x,.81+x,lean)*(1.-smoothstep(.825-x,.825+x,lean))*smoothstep(.44-w,.44+w,s),heel=(1.-smoothstep(.13-x,.13+x,u+.10*(1.-s)))*smoothstep(.40-w,.40+w,s)+(1.-smoothstep(.035-x,.035+x,u))*(1.-step(.40,s)),eye_=(1.-smoothstep(.016-w,.016+w,abs(s-.40)))*smoothstep(.46-x,.46+x,u)*(1.-smoothstep(.75-x,.75+x,u));
  float toe=smoothstep(.86-x,.86+x,u+.10*s);alb=mix(alb,lin(vec3(.17,.175,.18)),toe*.8);alb=mix(alb,lime,clamp(band+two+heel+eye_,0.,1.));ro=mix(.75,.5,band);cav=.35*smoothstep(.86,1.,s);}
 else if(kind==1){float w=fwidth(E.z)*1.2+.01,low_=1.-smoothstep(.40-w,.40+w,E.z),under=1.-smoothstep(.03,.09,E.z),tread=smoothstep(-.2,.2,sin((Q.z*1.+abs(abs(Q.x)-2.)*.8)*34.)*step(.05,abs(abs(Q.x)-2.)));alb=mix(lin(vec3(.16,.165,.17)),lime,low_);alb=mix(alb,mix(lin(vec3(.10,.105,.11)),lin(vec3(.25,.26,.26)),tread),under);ro=.6;sp=.5;}
 else if(kind==2){alb=lin(vec3(.30,.31,.31));ro=.8;}
 else if(kind==3){alb=black*.9;ro=.9;sp=.25;}
 else{alb=lin(vec3(.440,.760,.120))*(.86+.28*vn(Q*40.));alb*=.92+.08*sin(E.y*110.);ro=.95;sp=.2;}
 o=shade(n,alb,vec3(0),ro,sp,cav,mix(.40,1.,smoothstep(-8.2,-7.8,Q.y)));}\`;
const HAIR_FS=`);
  text=once(text,"['hair',BODY_VS,HAIR_FS],","['hair',BODY_VS,HAIR_FS],['outfit',BODY_VS,OUTFIT_FS],");
  text=once(text,'null,new Uint8Array(still.shorts.count*4),still.shorts.index);','null,new Uint8Array(still.shorts.count*4),still.shorts.index);this.outfit=keyed(still.outfit.count,still.outfit.rest,null,still.outfit.extra,still.outfit.index);');
  text=once(text,'for(const part of [this.skin,this.shorts]){part.keys=','for(const part of [this.skin,this.shorts,this.outfit]){part.keys=');
  text=once(text,'for(const p of [this.skin,this.shorts]){gl.deleteBuffer(p.keys);}','for(const p of [this.skin,this.shorts,this.outfit]){gl.deleteBuffer(p.keys);}');
  text=once(text,'key(k,{skin,shorts,head,focus}){','key(k,{skin,shorts,outfit,head,focus}){');
  text=once(text,'[[this.skin,skin],[this.shorts,shorts]]','[[this.skin,skin],[this.shorts,shorts],[this.outfit,outfit]]');
  text=once(text,'go(this.shorts,shares,this.shorts.index,this.shorts.size);','go(this.shorts,shares,this.shorts.index,this.shorts.size);if(!this.move.water)go(this.outfit,shares,this.outfit.index,this.outfit.size);');
  text=once(text,'go(this.shorts);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);',"go(this.shorts);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(!move.water){this.use('outfit',{...common,aoAt:none});go(this.outfit);}");
  // In the pool he swims barefoot.
  text=once(text,'uniform sampler2D engraved,working;','uniform sampler2D engraved,working;uniform float bare;');
  text=once(text,'const common={VP,eye,','const common={bare:move.water?1:0,VP,eye,');
  // Boards, bands and bars, dark enough for the studio.
  text=once(text,'kind==7?lin(vec3(.86,.85,.835))','kind==7?lin(vec3(.40,.40,.43))');
  text=once(text,':lin(vec3(.36,.365,.38));',':lin(vec3(.50,.505,.52));');
  // Bald, like the statue.
  text=once(text,"this.use('hair',{...common,aoAt:none,rigid:this.hair.solid});go(this.hair);",'');
  text=once(text,'if(head){gl.uniformMatrix4fv(at.head,false,head);go(this.hair,one,this.hair.index,this.hair.size,this.hair.solid);}','');
  // The floor: black, a pool of light, the shadow, and the athlete mirrored in it.
  text=once(text,'o=vec4(mix(vec3(${PAPER}),vec3(.30,.285,.28),s)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}',
    'float m=1.-smoothstep(.0,.5,length(g-.5));vec3 c=vec3(${PAPER})+vec3(.085,.090,.100)*m*m*(1.-s*1.25);float r=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c+r,mirror>0.?mix(1.,.86,smoothstep(0.,.3,m)):1.);}');
  text=once(text,'const FLOOR_FS=HEAD+`in vec2 g;out vec4 o;uniform sampler2D a;','const FLOOR_FS=HEAD+`in vec2 g;out vec4 o;uniform sampler2D a;uniform float mirror;');
  text=once(text,"if(move.floor){gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.empty);this.use('floor',{VP,field,a:{unit:0,tex:this.tops[0].tex}});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}\n","");
  text=once(text,"    this.use('skin',{...common,engraved:",`    if(move.floor){ // first the reflection, then the floor over it, slightly see-through
      const flip=new Float32Array(VP);for(let i=4;i<8;i++)flip[i]=-VP[i];const low={...common,VP:flip};
      this.use('skin',{...low,engraved:{unit:0,tex:this.engraved.tex},working:{unit:1,tex:this.working.tex},aoAt:{int:[keys[1],keys[2],0,0]}});go(this.skin,this.skin.rough,this.skin.roughSize);
      this.use('shorts',{...low,aoAt:{int:[keys[1],keys[2],this.rows,0]}});go(this.shorts);this.use('outfit',{...low,aoAt:none});go(this.outfit);
      for(const t of this.things)if(!t.tall&&t.kind!==7){const at=this.use('thing',{...low,...(t.geo?{aoAt:none,mixing:one,half_:0,rigid:1,head:this.at(t,keys,shares)}:{aoAt:none,mixing:t.fixed?one:shares,half_:t.fixed?0:f})});gl.uniform1i(at.kind,t.kind);go(t.geo??t);}
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.bindVertexArray(this.empty);this.use('floor',{VP,field,mirror:1,a:{unit:0,tex:this.tops[0].tex}});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    }
    this.use('skin',{...common,engraved:`);
  // The floor reaches past the picture, so no reflection can stick out of it.
  text=once(text,'void main(){g=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=VP*vec4(field.x+g.x*field.z,0.,field.y+g.y*field.w,1.);}','void main(){g=vec2(gl_VertexID&1,gl_VertexID>>1)*5.-2.;gl_Position=VP*vec4(field.x+g.x*field.z,0.,field.y+g.y*field.w,1.);}');
  return text;
}
// The body: the same, dressed (athlete3d-outfit.mjs).
export function nightMesh(text){
  text=once(text,'const TYPES=',"import {makeOutfit,poseOutfit,stillOutfit} from './outfit.mjs';\nconst TYPES=");
  text=once(text,'  stretch(X){','  dress(){return this.clothes??=makeOutfit(this);}\n  stretch(X){');
  text=once(text,'shorts:pour(XS,NS,new Int16Array(m*6)),','shorts:pour(XS,NS,new Int16Array(m*6)),outfit:poseOutfit(this.dress(),M,octa,PLACE),');
  text=once(text,'      hair:{place:','      outfit:stillOutfit(this.dress(),PLACE),hair:{place:');
  return text;
}
// On the site these files end in .js, which every host serves as a script.
// The player: the same as in the app, turned with a finger or the mouse. The named angles and the magnifier stay in the app.
export function siteLive(text,version){
  text=once(text,"import {local} from '../../i18n.mjs';","const LANG=['en','fr','es','de'].indexOf(document.documentElement.lang),local=texts=>texts[Math.max(0,LANG)];");
  text=once(text,"new URL('../../media/athlete/',import.meta.url)","new URL('./data/',import.meta.url)");
  text=text.replace(/\.\/(worker|mesh|view|outfit)\.mjs(\?v=[\w.]+)?/g,(_,name)=>`./${name}.js?v=${version}`);
  // Finer than the screen: on black, a bright outline shows every step. A slow computer goes back down by itself (pace).
  text=once(text,'dpr=Math.min(globalThis.devicePixelRatio||1,3)','dpr=Math.min(Math.max(2,(globalThis.devicePixelRatio||1)*1.5),3)');
  // A browser that saves the battery draws thirty pictures a second whatever the page does: its own pace is measured while
  // the athlete loads, so that only a computer too slow for the 3D gets fewer pixels.
  text=once(text,'this.job=0;this.sharp=1;','this.job=0;this.sharp=1;this.beat=0;{const gaps=[];let last=0;const tick=t=>{if(last)gaps.push(t-last);last=t;if(gaps.length<21)requestAnimationFrame(tick);else this.beat=gaps.sort((a,b)=>a-b)[10];};requestAnimationFrame(tick);}');
  text=once(text,'if(mean>24&&','if(mean>Math.max(24,engine.beat*1.35)&&');
  text=once(text,'if(!this.glass){this.panel();this.lens();}this.stage.append(this.glass);this.listen();','this.listen();');
  return text;
}
export const versioned=(text,version)=>text.replace(/(['"])\.\/(worker|mesh|view|outfit)\.mjs\1/g,(_,q,name)=>`${q}./${name}.js?v=${version}${q}`);
