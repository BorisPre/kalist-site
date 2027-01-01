// The look of the website's athlete, applied to the app's own renderer: black studio, grey stone body, lime shorts,
// working muscles in red, a floor that reflects. Each change must be found exactly once, so an update of the app
// that moves these lines stops here instead of publishing a wrong picture.
const once=(text,from,to)=>{const n=text.split(from).length-1;if(n!==1)throw Error(`moteur 3D : ${n} fois au lieu d’une « ${from.slice(0,70)} »`);return text.replace(from,()=>to);};
const swap=(text,from,until,to)=>{const a=text.indexOf(from),b=text.indexOf(until,a);if(a<0||b<0||text.indexOf(from,a+1)>=0)throw Error(`moteur 3D : « ${from} » introuvable`);return text.slice(0,a)+to+text.slice(b);};
// Two studios, one for each design of the site: the black one (night) and the white one (day). Same athlete, same clothes; only the
// background, the floor and the amount of light around him change. paper = --paper of the site in that design.
export const STUDIOS={
  night:{paper:[7,7,12],front:1,rims:1,around:0,glow:'vec3(.085,.090,.100)',mirror:.86,steel:'vec3(.50,.505,.52)',board:'vec3(.40,.40,.43)',edge:.55,fill:1},
  day:{paper:[240,240,245],front:1.25,rims:.72,around:.055,glow:'vec3(.045,.045,.040)',mirror:.90,steel:'vec3(.46,.465,.49)',board:'vec3(.62,.62,.66)',edge:.20,fill:2.4}
};
// The light, measured on the picture of the home page: a soft one from above, two strong ones that draw both sides, almost
// nothing in front. It turns with the camera, so the athlete looks the same from every side.
const studioOf=({front,rims,around})=>`
float studio(vec3 n,vec3 v,float ao,float s,float cav){
 vec3 f=normalize(vec3(v.x,0.,v.z)+vec3(1e-5)),side=vec3(f.z,0.,-f.x),q=vec3(dot(n,side),n.y,dot(n,f));float e=1.-max(dot(n,v),0.),w=q.y*.5+.5;
 float front=.205*w*w+.135*pow(max(dot(q,vec3(.398,.597,.697)),0.),4.)+.018*max(q.z,0.);
 float edge=smoothstep(.24,.72,e)*smoothstep(-.95,-.15,q.y),rims=edge*(q.x>0.?.40*min(q.x*1.6,1.):.46*min(-q.x*1.6,1.))+edge*.30*max(q.y,0.)*(1.-min(abs(q.x)*1.2,1.));
 return (front*${front.toFixed(3)}*mix(.42,1.,s)+${around.toFixed(3)}*(.6+.4*w))*mix(.12,1.,ao)*(1.-.55*cav)+rims*${rims.toFixed(3)}*mix(.30,1.,ao*ao)*(1.-.35*cav);
}
// Where a point stands around the leg (or the hips): x to the outside, y to the front, z the distance; and where the hem runs there.
vec3 around(vec3 q){float ax=abs(q.x)-1.06-.05*clamp(-q.y,0.,2.8),z=q.z-.42,r=length(vec2(ax,z))+1e-4;vec3 a=vec3(ax/r,z/r,r);if(q.y>.4){float R=length(vec2(q.x*.8,q.z-.3))+1e-4,m=smoothstep(.4,1.,q.y);a=mix(a,vec3(abs(q.x)*.8/R,(q.z-.3)/R,R),m);}return a;}
float cutAt(vec3 a){return HEM_+.40*exp(-pow(abs(atan(a.y,a.x)-.10)/.34,2.5));}
vec4 print_(vec3 c,float a){c=c/pow(1.+pow(max(c,vec3(0)),vec3(4.)),vec3(.25));return vec4(pow(c,vec3(1./2.2)),a);}
float shadow_(vec3 n,vec3 v){return lit(W,normalize(N)*sign(dot(N,v)+1e-4));}
`;
const SKIN=`const SKIN_FS=HEAD+LIGHT+\`uniform sampler2D engraved,working;uniform float bare;STUDIO_
void main(){vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;vec4 t=texture(engraved,U),h=texture(working,U);
 vec2 g=(t.rg*255.-127.5)/127.5*.9;vec2 du=dFdx(U),dv=dFdy(U);float hx=dot(g,du),hy=dot(g,dv);vec3 sx=dFdx(W),sy=dFdy(W),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);n=normalize(abs(det)*n-sign(det)*(hx*r1+hy*r2)+1e-12);
 float leg=Q.y+8.18;if(leg<.80&&bare<.5)discard;if(abs(Q.x)<2.35&&Q.y<WAIST_-.10&&Q.y>cutAt(around(Q))+.08)discard;
 float heat=Q.x<0.?h.g:h.r,hh=smoothstep(0.,1.,heat)*(1.-smoothstep(.02,.98,h.a)),paint=exp((t.a*255.-128.)/50.),cav=t.b;
 float far=smoothstep(.10,.02,fwidth(Q.x)+fwidth(Q.y)+fwidth(Q.z));
 vec3 c=vec3(studio(n,v,open_(),shadow_(n,v),cav)*paint);
 c=(c+.010*hh)*mix(vec3(1),vec3(2.35,.13,.075),hh);
 float sock=(1.-smoothstep(1.27,1.29,leg))*(1.-bare),rib=.5+.5*sin(atan(Q.z-.1,abs(Q.x)-2.)*90.);c=mix(c,c/paint*(.05+.03*rib),sock);
 o=print_(c,1.);}\`;
`;
const SHORTS=`const SHORTS_FS=HEAD+LIGHT+\`uniform sampler2D cloth;STUDIO_
void main(){vec3 v=normalize(eye-W),n=normalize(N);bool inside=dot(n,v)<0.;if(inside)n=-n;
 vec3 A=around(Q);float outer=A.x,front=A.y,r=A.z;
 float wf=smoothstep(.10,.42,front),wb=smoothstep(.10,.42,-front),ws=max(0.,1.-wf-wb),y=(2.2-Q.y)/4.8*.5;
 float a=wf*texture(cloth,vec2((Q.x+2.4)/4.8*.5,y)).r+wb*texture(cloth,vec2((Q.x+2.4)/4.8*.5+.5,y)).r+ws*(outer>0.?texture(cloth,vec2((Q.z+1.5)/4.8*.5,y+.5)).r:.5);
 // The hem: rounded and open on the side, with its double seam.
 float turn=atan(front,outer)-.10,hem=cutAt(A),up=Q.y-hem,fw=max(fwidth(Q.y),.006);
 a-=.17*(1.-smoothstep(.0,fw+.010,abs(up-.115)))+.07*(1.-smoothstep(.0,fw+.008,abs(up-.15)))-.07*smoothstep(.10,.03,up);
 float seam=abs(turn)*r;a-=.13*(1.-smoothstep(0.,fw+.010,seam))*step(hem,Q.y)*step(Q.y,1.62);
 float paint=exp((a*255.-128.)/50.),heat=Q.x<0.?E.z:E.y;
 vec3 lime=vec3(.483,1.,.012),c=lime*(studio(n,v,open_(),shadow_(n,v),0.)*paint*1.42);
 c=mix(c,c.g*vec3(1.75,.16,.05),smoothstep(.12,.9,heat)*.42);if(inside)c*=.30;
o=print_(c,1.);float w=max(fwidth(Q.y),1e-4);o.a=clamp((min(Q.y-hem,WAIST_-Q.y))/w+.5,0.,1.);if(o.a<.02)discard;}\`;
`;
const EYE=`const EYE_FS=HEAD+LIGHT+\`uniform vec3 pupil[2];STUDIO_void main(){vec3 v=normalize(eye-W),n=normalize(N),e=normalize(Q-(Q.x>0.?pupil[0]:pupil[1]));float q=e.z,iris=smoothstep(.86,.90,q),hole=smoothstep(.950,.965,q);
 vec3 c=vec3(studio(n,v,.45,1.,0.)*mix(mix(.50,.13,iris),.02,hole))+vec3(.20)*smoothstep(.9985,.9995,dot(e,normalize(vec3(.10,.16,1.))));o=print_(c,1.);}\`;
`;
const OUTFIT=`const OUTFIT_FS=HEAD+LIGHT+\`STUDIO_
float line_(float d,float w,float p){return 1.-smoothstep(w-p,w+p,abs(d));}
void main(){vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.)n=-n;int kind=int(E.x*255./40.+.5);float u=E.y,s=abs(E.z-.5)*2.,gloss=.25,cav=0.;
 vec3 lime=vec3(.483,1.,.012)*1.25,black=vec3(.040,.042,.045),coal=vec3(.070,.072,.076),c=black;
 if(kind==0){float w=max(fwidth(s),.004)*1.2,x=max(fwidth(u),.002)*1.2,near=smoothstep(.030,.006,fwidth(u));
  vec2 k=vec2(u*46.,s*15.+.5*floor(u*46.));float holes=1.-smoothstep(.20,.34,length(fract(k)-.5));c=mix(coal*.62,mix(coal*.85,black*.25,holes),near);
  float lean=u+.30*s,side=smoothstep(.30-w,.30+w,s),frame=max(line_(lean-(.74+.10*s),.020+.028*s,x),line_(u-.42*(1.-s)-.02-.40*smoothstep(.55,1.,s)*0.,.016,x)*smoothstep(.34,.40,s))*side,low=smoothstep(.86-w,.86+w,s)*(1.-smoothstep(.50-x,.55+x,u)),stay=line_(s-.37,.014,w)*smoothstep(.45-x,.45+x,u)*(1.-smoothstep(.74-x,.74+x,u)),counter=(1.-smoothstep(.16-x,.16+x,u+.05*(1.-s)));
  c=mix(c,black*.9,counter);float toe=smoothstep(.80-x,.80+x,u+.12*s-.05);c=mix(c,coal*1.25,toe);gloss=mix(.18,.75,toe);cav=.5*line_(u+.12*s-.85,.008,x);
  c=mix(c,lime,clamp(max(max(frame*(1.-toe),low*(1.-toe)),stay),0.,1.));cav=max(cav,.35*smoothstep(.88,1.,s));}
 else if(kind==1){float w=fwidth(E.z)*1.2+.01,x=max(fwidth(u),.002)*1.5,rim=1.-smoothstep(.26-w,.26+w,E.z),wedge=smoothstep(.56-w,.56+w,E.z)*(1.-smoothstep(.40-x,.46+x,u)),under=1.-smoothstep(.02,.06,E.z),tread=smoothstep(-.2,.2,sin((Q.z+abs(abs(Q.x)-2.)*.8)*34.)*step(.05,abs(abs(Q.x)-2.)));
  c=mix(coal*1.05,lime,clamp(rim+wedge,0.,1.));c=mix(c,mix(black,coal,tread),under);gloss=.55;cav=.45*line_(E.z-.56,.03,w)*(1.-under);}
 else if(kind==2){c=black*1.1;gloss=.35;}
 else if(kind==3){c=black*.8;gloss=.12;}
 else{c=lime*.92*(.80+.40*vn(Q*46.))*(.90+.10*sin(E.y*120.));gloss=.05;cav=.35*line_(E.y-.5,.012,.01)*0.;}
 float ao=kind==4?.85:mix(.40,1.,smoothstep(-8.2,-7.8,Q.y)),sh=shadow_(n,v);vec3 up=vec3(0,1,0),side=normalize(cross(up,v));
 float shine=(ggx(n,normalize(v*.4+up*.9-side*.4),v,.42)*.55*sh+ggx(n,normalize(-v*.3+up*.6+side*.9),v,.40)*.5+ggx(n,normalize(-v*.3+up*.5-side*.9),v,.40)*.5)*gloss;
 o=print_(c*studio(n,v,ao,sh,cav)*1.55+shine*(1.-cav),1.);}\`;
`;
export function nightView(text,design='night',{waist=1.99,hem=-1.78}={}){
  const look=STUDIOS[design],paper=look.paper.map(v=>(v/255).toFixed(4));
  text=once(text,'export const PAPER=[.9373,.9333,.9176];',`export const PAPER=[${paper}];`);
  const cut=glsl=>glsl.replaceAll('STUDIO_',studioOf(look)).replaceAll('HEM_',hem.toFixed(3)).replaceAll('WAIST_',waist.toFixed(3));
  text=swap(text,'const SKIN_FS=','const SHORTS_FS=',cut(SKIN));
  text=swap(text,'const EYE_FS=','const THING_FS=',cut(EYE));
  text=swap(text,'const SHORTS_FS=','const HAIR_FS=',cut(SHORTS));
  // Light: a key from the front left, little fill, two strong lights behind that draw the outline.
  text=once(text,'vec3 c=alb*(vec3(1.95,1.86,1.74)*dk+amb*mix(.16,1.,ao*ao)*.86+vec3(.30,.31,.33)*fill*mix(.35,1.,ao))+wrap*mix(.5,1.,ao)*alb*1.6;',
    'vec3 c=alb*(vec3(1.50,1.50,1.48)*dk*mix(.45,1.,smoothstep(.0,.8,kd))+amb*mix(.05,1.,ao*ao)*'+(.2*look.fill).toFixed(3)+'+vec3(.13,.135,.14)*fill*mix(.2,1.,ao))+wrap*mix(.5,1.,ao)*alb*.9;');
  text=once(text,'c+=alb*rim*.42;','c+=(alb*.75+.10)*rim*1.05;float edge=pow(1.-nv,3.)*mix(.25,1.,ao)*(.35+.65*max(dot(n,back),max(dot(n,back2),0.)));c+=vec3(.92,.97,1.)*edge*'+look.edge.toFixed(3)+';');
  text=once(text,'c*=1.-.40*pow(1.-nv,3.2);','c=pow(c,vec3(1.14))*1.02;');
  // Shoes and wristband.
  text=once(text,'const HAIR_FS=',cut(OUTFIT)+'const HAIR_FS=');
  text=once(text,"['hair',BODY_VS,HAIR_FS],","['hair',BODY_VS,HAIR_FS],['outfit',BODY_VS,OUTFIT_FS],");
  text=once(text,'null,new Uint8Array(still.shorts.count*4),still.shorts.index);','null,new Uint8Array(still.shorts.count*4),still.shorts.index);this.outfit=keyed(still.outfit.count,still.outfit.rest,null,still.outfit.extra,still.outfit.index);');
  text=once(text,'for(const part of [this.skin,this.shorts]){part.keys=','for(const part of [this.skin,this.shorts,this.outfit]){part.keys=');
  text=once(text,'for(const p of [this.skin,this.shorts]){gl.deleteBuffer(p.keys);}','for(const p of [this.skin,this.shorts,this.outfit]){gl.deleteBuffer(p.keys);}');
  text=once(text,'key(k,{skin,shorts,head,focus}){','key(k,{skin,shorts,outfit,head,focus}){');
  text=once(text,'[[this.skin,skin],[this.shorts,shorts]]','[[this.skin,skin],[this.shorts,shorts],[this.outfit,outfit]]');
  text=once(text,'go(this.shorts,shares,this.shorts.index,this.shorts.size);','go(this.shorts,shares,this.shorts.index,this.shorts.size);if(!this.move.water)go(this.outfit,shares,this.outfit.index,this.outfit.size);');
  text=once(text,'go(this.shorts);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);',"go(this.shorts);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(!move.water){this.use('outfit',{...common,aoAt:none});go(this.outfit);}");
  // The cloth of the shorts, as drawn on the picture: front, back and side.
  text=once(text,'this.owner=put(images[4],gl.NEAREST);','this.owner=put(images[4],gl.NEAREST);this.cloth=put(images[5],gl.LINEAR);this.finish(this.cloth);');
  text=once(text,"this.use('shorts',{...common,","this.use('shorts',{...common,cloth:{unit:6,tex:this.cloth},");
  // In the pool he swims barefoot.
  text=once(text,'const common={VP,eye,','const common={bare:move.water?1:0,VP,eye,');
  // Boards, bands and bars, dark enough for the studio.
  text=once(text,'kind==7?lin(vec3(.86,.85,.835))',`kind==7?lin(${look.board})`);
  text=once(text,':lin(vec3(.36,.365,.38));',`:lin(${look.steel});`);
  // Bald, like the statue.
  text=once(text,"this.use('hair',{...common,aoAt:none,rigid:this.hair.solid});go(this.hair);",'');
  text=once(text,'if(head){gl.uniformMatrix4fv(at.head,false,head);go(this.hair,one,this.hair.index,this.hair.size,this.hair.solid);}','');
  // The floor: black, a pool of light, the shadow, and the athlete mirrored in it.
  text=once(text,'o=vec4(mix(vec3(${PAPER}),vec3(.30,.285,.28),s)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}',
    'float m=1.-smoothstep(.0,.5,length(g-.5));vec3 c=vec3(${PAPER})'+(design==='day'?'*(1.-.95*s*mix(.35,1.,m))+'+look.glow+'*m*m':'+'+look.glow+'*m*m*(1.-s*1.25)')+';float r=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c+r,mirror>0.?mix(1.,'+look.mirror+',smoothstep(0.,.3,m)):1.);}');
  text=once(text,'const FLOOR_FS=HEAD+`in vec2 g;out vec4 o;uniform sampler2D a;','const FLOOR_FS=HEAD+`in vec2 g;out vec4 o;uniform sampler2D a;uniform float mirror;');
  text=once(text,"if(move.floor){gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.empty);this.use('floor',{VP,field,a:{unit:0,tex:this.tops[0].tex}});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}\n","");
  text=once(text,"    this.use('skin',{...common,engraved:",`    if(move.floor){ // first the reflection, then the floor over it, slightly see-through
      const flip=new Float32Array(VP);for(let i=4;i<8;i++)flip[i]=-VP[i];const low={...common,VP:flip};
      this.use('skin',{...low,engraved:{unit:0,tex:this.engraved.tex},working:{unit:1,tex:this.working.tex},aoAt:{int:[keys[1],keys[2],0,0]}});go(this.skin,this.skin.rough,this.skin.roughSize);
      this.use('shorts',{...low,cloth:{unit:6,tex:this.cloth},aoAt:{int:[keys[1],keys[2],this.rows,0]}});go(this.shorts);this.use('outfit',{...low,aoAt:none});go(this.outfit);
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
  // Code and data change together: a browser never mixes a new renderer with an old body.
  text=once(text,"const r=await fetch(new URL(name,FILES),{signal})",`const r=await fetch(new URL(name+(name.includes('/')||!/^(body|slope-u|slope-v|hollow|tendon|owner|cloth)\\./.test(name)?'':'?v=${version}'),FILES),{signal})`);
  text=once(text,"new URL(`${name}.webp`,FILES).href","new URL(`${name}.webp?v="+version+"`,FILES).href");
  text=text.replace(/\.\/(worker|mesh|view|outfit)\.mjs(\?v=[\w.]+)?/g,(_,name)=>`./${name}.js?v=${version}`);
  text=once(text,"'tendon','owner']","'tendon','owner','cloth']");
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
