// What the website's athlete wears: running shoes and a wristband, modelled on the resting body and tied to its bones,
// so they follow every movement. The soles stay at the height of the bare feet: contact with the floor does not change.
// Units: 10 cm, y up. The left shoe is drawn, the right one is its mirror image.
const GROUND=-8.18,mix=(a,b,t)=>a+(b-a)*t,clip=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=(a,b,x)=>{const t=clip((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const along=(list,z)=>{if(z<=list[0][0])return list[0][1];for(let i=1;i<list.length;i++)if(z<=list[i][0]){const [a,p]=list[i-1],[b,q]=list[i],t=(z-a)/(b-a);return mix(p,q,t*t*(3-2*t));}return list.at(-1)[1];};
const HEEL=-.60,TOE=2.43;
const MIDDLE=[[-.6,1.96],[0,2.0],[.6,2.04],[1,2.05],[1.4,2.03],[1.75,2.0],[2.1,1.94],[2.43,1.89]];
const HALF=[[-.6,.37],[0,.41],[.6,.40],[1,.45],[1.4,.52],[1.75,.52],[2.1,.47],[2.43,.42]];
const TOP=[[-.6,.92],[-.2,.95],[.55,.98],[.8,.96],[1,.88],[1.2,.78],[1.4,.69],[1.7,.60],[2,.53],[2.43,.46]];
const SOLE=[[-.6,.36],[.3,.33],[1,.27],[1.6,.24],[2.43,.26]];
const ends=(z,heel,toe)=>Math.sqrt(Math.max(0,1-Math.max(0,(HEEL+heel-z)/heel,(z-TOE+toe)/toe)**2)); // rounded at both ends
const place=t=>mix(HEEL,TOE,(1-Math.cos(Math.PI*t))/2);
const spring=z=>.07*smooth(1.75,2.43,z)**2+.03*smooth(-.35,-.6,z); // the sole lifts a little under the toes and the heel
const upper=(z,f,lift=0)=>{ // one point of the upper: z along the foot, f from the inner edge of the sole over the top to the outer one
  const r=ends(z,.40,.62),base=along(SOLE,z),w=along(HALF,z)*r+lift,h=(along(TOP,z)-base)*Math.pow(r,.62)+lift,n=2/mix(3.5,2.35,smooth(.5,1.3,z)),a=Math.PI*f,c=Math.cos(a),s=Math.sin(a);
  return [along(MIDDLE,z)-Math.sign(c)*Math.abs(c)**n*w,GROUND+spring(z)+base-.02+s**n*h,z];
};
class Sheet{ // points in rows, joined into a surface
  constructor(){this.X=[];this.E=[];this.T=[];}
  rows(rows,closed=false){const k=this.X.length,m=rows[0].length;for(const r of rows)for(const [p,e] of r){this.X.push(p);this.E.push(e);}for(let i=0;i+1<rows.length;i++)for(let j=0;j<(closed?m:m-1);j++){const a=k+i*m+j,b=k+i*m+(j+1)%m;this.T.push([a,a+m,b],[b,a+m,b+m]);}return this;}
}
function tube(sheet,path,radius,sides,extra){
  const rows=path.map((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],d=[0,1,2].map(c=>b[c]-a[c]),l=Math.hypot(...d),t=d.map(x=>x/l),u0=Math.abs(t[1])<.9?[0,1,0]:[1,0,0],q=u0[0]*t[0]+u0[1]*t[1]+u0[2]*t[2],u=u0.map((x,c)=>x-q*t[c]),m=Math.hypot(...u),e=u.map(x=>x/m),f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];
    return Array.from({length:sides},(_,k)=>{const g=2*Math.PI*k/sides;return [p.map((x,c)=>x+radius*(Math.cos(g)*e[c]+Math.sin(g)*f[c])),extra];});});
  sheet.rows(rows,true);
}
// Distance of the skin from an axis, all around: what a ring needs to sit on it.
function girth(P,n,centre,axis,half,sides){
  const u0=Math.abs(axis[1])<.8?[0,1,0]:[0,0,1],q=u0.reduce((s,x,c)=>s+x*axis[c],0),u=u0.map((x,c)=>x-q*axis[c]),l=Math.hypot(...u),e=u.map(x=>x/l),f=[axis[1]*e[2]-axis[2]*e[1],axis[2]*e[0]-axis[0]*e[2],axis[0]*e[1]-axis[1]*e[0]],R=new Float32Array(sides);
  for(let i=0;i<n;i++){const d=[0,1,2].map(c=>P[i*3+c]-centre[c]),h=d[0]*axis[0]+d[1]*axis[1]+d[2]*axis[2];if(Math.abs(h)>half)continue;const x=d.reduce((s,v,c)=>s+v*e[c],0),y=d.reduce((s,v,c)=>s+v*f[c],0),r=Math.hypot(x,y);if(r>.9)continue;const k=Math.round((Math.atan2(y,x)/(2*Math.PI)+1)*sides)%sides;R[k]=Math.max(R[k],r);}
  for(let t=0;t<sides;t++)for(let k=0;k<sides;k++)if(!R[k])R[k]=Math.max(R[(k+1)%sides],R[(k+sides-1)%sides])*.999;
  let S=R;for(let t=0;t<3;t++)S=S.map((r,k)=>Math.max(R[k]*.97,(S[(k+sides-1)%sides]+2*r+S[(k+1)%sides])/4));return {R:S,e,f};
}
// A knitted band is an oval: the skin measured all around, without its small bumps.
const round=g=>{const n=g.R.length,w=[1,0,0,0,0];for(let i=0;i<n;i++){const t=2*Math.PI*i/n,r=g.R[i]/n;w[1]+=2*r*Math.cos(t);w[2]+=2*r*Math.sin(t);w[3]+=2*r*Math.cos(2*t);w[4]+=2*r*Math.sin(2*t);}w[0]=g.R.reduce((s,r)=>s+r,0)/n;const oval=g.R.map((_,i)=>{const t=2*Math.PI*i/n;return w[0]+w[1]*Math.cos(t)+w[2]*Math.sin(t)+w[3]*Math.cos(2*t)+w[4]*Math.sin(2*t);}),miss=[...g.R].map((r,i)=>r-oval[i]).sort((a,b)=>b-a)[2];return {...g,R:oval.map(r=>r+Math.max(0,Math.min(.05,miss)))};};
export function makeOutfit(body){
  const bone=Object.fromEntries(body.pack.bones.map((b,i)=>[b,i])),P=body.P,n=body.n,shoe=new Sheet(),N=40,V=26;
  // Extra: what it is (0 upper, 1 sole, 2 lace, 3 collar, 4 wristband), then two directions along the surface.
  shoe.rows(Array.from({length:N+1},(_,i)=>{const z=place(.006+.988*i/N);return Array.from({length:V+1},(_,j)=>[upper(z,j/V),[0,(z-HEEL)/(TOE-HEEL),j/V]]);}));
  const M=64,edge=(k,out)=>{const t=k/M,side=t<.5?1:-1,z=place(clip(t<.5?t*2:2-t*2,.0,1)),w=along(HALF,z)*ends(z,.38,.60)+out,push=t<.02||t>.98?-out:Math.abs(t-.5)<.02?out:0;return [along(MIDDLE,z)+side*w*(push?.35:1),z+push];};
  const ring=(out,h)=>Array.from({length:M},(_,k)=>{const [x,z]=edge(k,out),y=GROUND+spring(z)+h*along(SOLE,z);return [[x,y,z],[1,(z-HEEL)/(TOE-HEEL),h]];});
  shoe.rows([[ ...Array.from({length:M},(_,k)=>{const [x,z]=edge(k,-.02),c=along(MIDDLE,z);return [[c+(x-c)*.02,GROUND+spring(z),z],[1,.5,0]];})],ring(-.01,0),ring(.06,.10),ring(.085,.30),ring(.075,.62),ring(.05,.92),ring(-.01,1.06)],true);
  for(let i=0;i<6;i++)for(const s of [1,-1]){const z=.83+i*.125;tube(shoe,Array.from({length:9},(_,k)=>{const t=k/8;return upper(z+t*.125,.5+s*(t-.5)*.34,.012+.012*Math.sin(Math.PI*t));}),.021,6,[2,i/6,.5]);}
  // The padded collar around the ankle.
  const leg=girth(P,n,[2.0,GROUND+1.0,.12],[0,1,0],.09,36),sides=leg.R.length;
  tube(shoe,Array.from({length:sides+1},(_,k)=>{const a=2*Math.PI*(k%sides)/sides,r=leg.R[k%sides]+.035,x=Math.cos(a)*leg.e[0]+Math.sin(a)*leg.f[0],z=Math.cos(a)*leg.e[2]+Math.sin(a)*leg.f[2];return [2.0+x*r,GROUND+.905+.07*z*z*Math.sign(z)+.05*z*z,.12+z*r];}),.052,10,[3,.5,.5]);
  const X=[],E=[],T=[],W=[];
  for(const side of [1,-1]){
    const k=X.length,S=side>0?'L':'R';
    shoe.X.forEach((p,i)=>{X.push([p[0]*side,p[1],p[2]]);E.push(shoe.E[i]);const t=smooth(1.36,1.86,p[2]),c=shoe.E[i][0]===3?.3:0;W.push([[bone['foot.'+S],(1-t)*(1-c)],[bone['toe3-1.'+S],t*(1-c)],[bone['lowerleg01.'+S],c]].filter(w=>w[1]));});
    for(const [a,b,c] of shoe.T)T.push(side>0?[k+a,k+b,k+c]:[k+a,k+c,k+b]);
  }
  // The wristband, on the right wrist: each point takes the bones of the skin under it.
  const middle=name=>{const s=[0,0,0,0];let q=0;const {many,bone:of,weight}=body.pack.a;for(let i=0;i<n;i++)for(const end=q+many[i];q<end;q++)if(of[q]===bone[name]){const w=weight[q];for(let c=0;c<3;c++)s[c]+=w*P[i*3+c];s[3]+=w;}return s.slice(0,3).map(x=>x/s[3]);};
  const a=middle('lowerarm01.R'),b=middle('wrist.R'),d=[0,1,2].map(c=>b[c]-a[c]),l=Math.hypot(...d),axis=d.map(x=>x/l),fore=middle('lowerarm02.R'),reach=fore.reduce((s,x,c)=>s+(x-a[c])*axis[c],0),band=new Sheet(),B=36,rows=[];
  for(const [h,out] of [[-.36,.0],[-.37,.045],[-.33,.075],[-.2,.083],[0,.085],[.2,.083],[.33,.075],[.37,.045],[.36,.0]]){
    const c=axis.map((x,q)=>a[q]+x*(reach-.02+h)),g=round(girth(P,n,c,axis,.12,B));rows.push(Array.from({length:B},(_,k)=>{const t=2*Math.PI*k/B,r=g.R[k]+out;return [[0,1,2].map(q=>c[q]+r*(Math.cos(t)*g.e[q]+Math.sin(t)*g.f[q])),[4,h+.5,k/B]];}));
  }
  band.rows(rows,true);
  const {many,bone:of,weight}=body.pack.a,first=new Uint32Array(n+1);for(let i=0;i<n;i++)first[i+1]=first[i]+many[i];
  const k=X.length;band.X.forEach((p,i)=>{let best=[];for(let v=0;v<n;v++){if(P[v*3]>-4)continue;const q=(P[v*3]-p[0])**2+(P[v*3+1]-p[1])**2+(P[v*3+2]-p[2])**2;if(best.length<6||q<best[5][0]){best.push([q,v]);best.sort((x,y)=>x[0]-y[0]);best.length=Math.min(6,best.length);}}
    const w=new Map();for(const [,v] of best)for(let q=first[v];q<first[v+1];q++)w.set(of[q],(w.get(of[q])??0)+weight[q]);const all=[...w].sort((x,y)=>y[1]-x[1]).slice(0,4),s=all.reduce((x,y)=>x+y[1],0);X.push(p);E.push(band.E[i]);W.push(all.map(([o,v])=>[o,v/s]));});
  for(const [x,y,z] of band.T)T.push([k+x,k+y,k+z]);
  // Outward normals, from the faces around each point; points at the same place share theirs.
  const count=X.length,normal=Array.from({length:count},()=>[0,0,0]),same=new Map(),key=p=>p.map(x=>Math.round(x*2000)).join();X.forEach((p,i)=>{const q=key(p);same.has(q)?same.get(q).push(i):same.set(q,[i]);});
  for(const [x,y,z] of T){const u=X[y].map((v,c)=>v-X[x][c]),v=X[z].map((w,c)=>w-X[x][c]),m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [x,y,z])for(let c=0;c<3;c++)normal[i][c]+=m[c];}
  for(const list of same.values())if(list.length>1){const s=[0,1,2].map(c=>list.reduce((t,i)=>t+normal[i][c],0));for(const i of list)normal[i]=s;}
  const place3=new Float32Array(count*3),normal3=new Float32Array(count*3),extra=new Uint8Array(count*4),bones=new Uint8Array(count*4),shares=new Float32Array(count*4);
  for(let i=0;i<count;i++){const m=Math.hypot(...normal[i])||1;for(let c=0;c<3;c++){place3[i*3+c]=X[i][c];normal3[i*3+c]=normal[i][c]/m;}extra[i*4]=E[i][0]*40;extra[i*4+1]=clip(Math.round(E[i][1]*255),0,255);extra[i*4+2]=clip(Math.round(E[i][2]*255),0,255);W[i].forEach(([o,w],q)=>{bones[i*4+q]=o;shares[i*4+q]=w;});}
  const index=new Uint16Array(T.length*3);T.forEach((t,i)=>index.set(t,i*3));
  return {count,place:place3,normal:normal3,extra,bones,shares,index};
}
// The clothes at one key pose, in the same form as the skin: place in thousandths, folded normal.
export function poseOutfit(o,M,octa,PLACE){
  const out=new Int16Array(o.count*6),{place:P,normal:N,bones:B,shares:S}=o;
  for(let i=0;i<o.count;i++){
    const j=i*3,p=[0,0,0],v=[0,0,0];for(let q=i*4;q<i*4+4;q++){const w=S[q];if(!w)continue;const m=B[q]*12;for(let r=0;r<3;r++){const k=m+r*4;p[r]+=w*(M[k]*P[j]+M[k+1]*P[j+1]+M[k+2]*P[j+2]+M[k+3]);v[r]+=w*(M[k]*N[j]+M[k+1]*N[j+1]+M[k+2]*N[j+2]);}}
    out[i*6]=p[0]*PLACE;out[i*6+1]=p[1]*PLACE;out[i*6+2]=p[2]*PLACE;octa(v[0],v[1],v[2],out,i*6+3);
  }
  return out;
}
export function stillOutfit(o,PLACE){const rest=new Int16Array(o.count*4);for(let i=0;i<o.count;i++)for(let c=0;c<3;c++)rest[i*4+c]=o.place[i*3+c]*PLACE;return {count:o.count,rest,extra:o.extra.slice(),index:o.index.slice()};}
