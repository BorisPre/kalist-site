// The athlete's body worked out on the device: bones move a light skin, the skin is smoothed and refined, muscles swell when they shorten.
// Same steps as mobile/animation/athlete/pose.py, which made the data. No drawing here: it runs in a worker and in the tests.
import {makeOutfit,poseOutfit,stillOutfit} from './outfit.js?v=c1a29145';
const TYPES={b:Int8Array,B:Uint8Array,h:Int16Array,H:Uint16Array,I:Uint32Array,f:Float32Array};
export const PLACE=1000; // skin places are kept in thousandths of 10 cm
export function readPack(buffer){
  const size=new DataView(buffer).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size))),a={};
  for(const [name,[type,length,offset]] of Object.entries(head.arrays))a[name]=new TYPES[type](buffer,4+size+offset,length);
  return {...head,a};
}
const float=(source,scale)=>{const out=new Float32Array(source.length);for(let i=0;i<out.length;i++)out[i]=source[i]/scale;return out;};

// Normals of a mesh of four-sided faces, larger faces count more.
function normals(X,F,N){
  N.fill(0);
  for(let i=0;i<F.length;i+=4){
    const a=F[i]*3,b=F[i+1]*3,c=F[i+2]*3,d=F[i+3]*3,ax=X[a],ay=X[a+1],az=X[a+2],cx=X[c]-ax,cy=X[c+1]-ay,cz=X[c+2]-az;
    let ux=X[b]-ax,uy=X[b+1]-ay,uz=X[b+2]-az;const px=uy*cz-uz*cy,py=uz*cx-ux*cz,pz=ux*cy-uy*cx;
    ux=X[d]-ax;uy=X[d+1]-ay;uz=X[d+2]-az;const qx=cy*uz-cz*uy,qy=cz*ux-cx*uz,qz=cx*uy-cy*ux;
    N[a]+=px+qx;N[a+1]+=py+qy;N[a+2]+=pz+qz;N[c]+=px+qx;N[c+1]+=py+qy;N[c+2]+=pz+qz;N[b]+=px;N[b+1]+=py;N[b+2]+=pz;N[d]+=qx;N[d+1]+=qy;N[d+2]+=qz;
  }
  for(let i=0;i<N.length;i+=3){const l=1/(Math.sqrt(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2])||1);N[i]*=l;N[i+1]*=l;N[i+2]*=l;}
  return N;
}
// Every edge once, in order (small corner, then large one), and the edge that starts at each corner of a face.
function edgesOf(F){
  let top=0;for(let i=0;i<F.length;i++)if(F[i]>top)top=F[i];
  const at=new Uint32Array(top+2),low=new Uint32Array(F.length),high=new Uint32Array(F.length);
  for(let i=0;i<F.length;i++){const a=F[i],b=F[(i&~3)+((i+1)&3)];if(a<b){low[i]=a;high[i]=b;}else{low[i]=b;high[i]=a;}at[low[i]+1]++;}
  for(let i=0;i<=top;i++)at[i+1]+=at[i];
  const list=new Uint32Array(F.length),used=new Uint32Array(top+1),start=new Uint32Array(top+1),of=new Uint32Array(F.length);
  for(let i=0;i<F.length;i++){
    const v=low[i],b=high[i],s=at[v];let k=s+used[v];while(k>s&&list[k-1]>b)k--;if(k>s&&list[k-1]===b)continue;
    for(let q=s+used[v];q>k;q--)list[q]=list[q-1];list[k]=b;used[v]++;
  }
  let n=0;for(let v=0;v<=top;v++){start[v]=n;n+=used[v];}
  const a=new Uint32Array(n),b=new Uint32Array(n);for(let v=0;v<=top;v++)for(let k=0;k<used[v];k++){a[start[v]+k]=v;b[start[v]+k]=list[at[v]+k];}
  for(let i=0;i<F.length;i++){let k=start[low[i]];while(b[k]!==high[i])k++;of[i]=k;}
  return {n,of,a,b};
}
// One Catmull-Clark step as a table of shares: corners first, then edges, then middles.
function refine(F,n){
  const m=F.length/4,E=edgesOf(F),faces=new Uint8Array(E.n),val=new Uint16Array(n),ne=new Uint16Array(n),total=n+E.n+m;
  // Shares are written one after the other, then sorted by row: plain tables, a phone does it in a blink.
  const most=F.length*9+E.n*6+n,row=new Uint32Array(most),of=new Uint32Array(most),part=new Float64Array(most);let z=0;
  const add=(r,v,w)=>{row[z]=r;of[z]=v;part[z++]=w;};
  for(let i=0;i<F.length;i++){faces[E.of[i]]++;val[F[i]]++;}
  for(let e=0;e<E.n;e++){ne[E.a[e]]++;ne[E.b[e]]++;}
  const border=new Uint8Array(n);for(let e=0;e<E.n;e++)if(faces[e]!==2)border[E.a[e]]=border[E.b[e]]=1;
  for(let f=0;f<m;f++)for(let c=0;c<4;c++)add(n+E.n+f,F[f*4+c],.25);
  for(let e=0;e<E.n;e++){const w=faces[e]===2?.25:.5;add(n+e,E.a[e],w);add(n+e,E.b[e],w);}
  for(let i=0;i<F.length;i++)if(faces[E.of[i]]===2)for(let c=0;c<4;c++)add(n+E.of[i],F[(i&~3)+c],.0625);
  for(let i=0;i<F.length;i++){const v=F[i];if(!border[v])for(let c=0;c<4;c++)add(v,F[(i&~3)+c],.25/(val[v]*val[v]));}
  for(let e=0;e<E.n;e++)for(let side=0;side<2;side++){
    const v=side?E.b[e]:E.a[e],o=side?E.a[e]:E.b[e];
    if(!border[v]){const w=1/(val[v]*Math.max(ne[v],1));add(v,v,w);add(v,o,w);}else if(faces[e]!==2)add(v,o,.125);
  }
  for(let v=0;v<n;v++)add(v,v,border[v]?.75:val[v]?(val[v]-3)/val[v]:1);
  const first=new Uint32Array(total+1);for(let i=0;i<z;i++)first[row[i]+1]++;for(let i=0;i<total;i++)first[i+1]+=first[i];
  const next=first.slice(),line=new Uint32Array(z);for(let i=0;i<z;i++)line[next[row[i]]++]=i;
  const at=new Uint32Array(total+1),from=new Uint32Array(z),share=new Float32Array(z),sum=new Float64Array(z);let k=0;
  for(let r=0;r<total;r++){
    const s=k;let e=k;for(let i=first[r];i<first[r+1];i++){const v=of[line[i]],w=part[line[i]];let q=s;while(q<e&&from[q]!==v)q++;if(q===e){from[e]=v;sum[e++]=w;}else sum[q]+=w;}
    for(let q=s;q<e;q++)if(Math.abs(sum[q])>1e-9){from[k]=from[q];share[k++]=sum[q];}at[r+1]=k;
  }
  const quads=new Uint32Array(m*16);
  for(let c=0;c<4;c++)for(let f=0;f<m;f++){const o=(c*m+f)*4;quads[o]=F[f*4+c];quads[o+1]=n+E.of[f*4+c];quads[o+2]=n+E.n+f;quads[o+3]=n+E.of[f*4+((c+3)&3)];}
  return {n:total,quads,at,from:from.slice(0,k),share:share.slice(0,k)};
}
function apply({at,from,share,n},X,out){
  for(let i=0;i<n;i++){let x=0,y=0,z=0;for(let k=at[i];k<at[i+1];k++){const v=from[k]*3,w=share[k];x+=X[v]*w;y+=X[v+1]*w;z+=X[v+2]*w;}out[i*3]=x;out[i*3+1]=y;out[i*3+2]=z;}
  return out;
}
// Half of each point, half of its neighbours.
function neighbours(F,n){
  const E=edgesOf(F),count=new Uint32Array(n+1);for(let e=0;e<E.n;e++){count[E.a[e]+1]++;count[E.b[e]+1]++;}
  for(let i=0;i<n;i++)count[i+1]+=count[i];const fill=count.slice(),list=new Uint32Array(E.n*2);
  for(let e=0;e<E.n;e++){list[fill[E.a[e]]++]=E.b[e];list[fill[E.b[e]]++]=E.a[e];}
  return {at:count,list,n};
}
function calm({at,list,n},X,times){
  let a=X,b=new Float32Array(X.length);
  for(let t=0;t<times;t++){
    for(let i=0;i<n;i++){let x=0,y=0,z=0;const s=at[i],e=at[i+1],w=.5/(e-s||1);for(let k=s;k<e;k++){const v=list[k]*3;x+=a[v];y+=a[v+1];z+=a[v+2];}const j=i*3;b[j]=a[j]*.5+x*w;b[j+1]=a[j+1]*.5+y*w;b[j+2]=a[j+2]*.5+z*w;}
    [a,b]=[b,a===X?new Float32Array(X.length):a];
  }
  return a;
}
// A small frame on every point (normal, direction of one edge, their cross product): details measured in it follow the posed skin.
function firstEdge(F,n){const first=new Uint32Array(n);for(let c=0;c<4;c++)for(let f=0;f<F.length;f+=4)first[F[f+c]]=F[f+((c+1)&3)];return first;}
function frames(X,F,first,N,use){
  normals(X,F,N);
  for(let i=0;i<first.length;i++){
    const j=i*3,o=first[i]*3,nx=N[j],ny=N[j+1],nz=N[j+2];let x=X[o]-X[j],y=X[o+1]-X[j+1],z=X[o+2]-X[j+2];const d=x*nx+y*ny+z*nz;x-=d*nx;y-=d*ny;z-=d*nz;
    const l=1/(Math.sqrt(x*x+y*y+z*z)||1);x*=l;y*=l;z*=l;use(j,nx,ny,nz,x,y,z,ny*z-nz*y,nz*x-nx*z,nx*y-ny*x);
  }
}
const measure=(X,base,F,first)=>{const out=new Float32Array(X.length);frames(base,F,first,new Float32Array(X.length),(j,a,b,c,d,e,f,g,h,i)=>{const x=X[j]-base[j],y=X[j+1]-base[j+1],z=X[j+2]-base[j+2];out[j]=a*x+b*y+c*z;out[j+1]=d*x+e*y+f*z;out[j+2]=g*x+h*y+i*z;});return out;};
const rebuild=(base,detail,F,first,N)=>{const out=new Float32Array(base.length);frames(base,F,first,N,(j,a,b,c,d,e,f,g,h,i)=>{const x=detail[j],y=detail[j+1],z=detail[j+2];out[j]=base[j]+a*x+d*y+g*z;out[j+1]=base[j+1]+b*x+e*y+h*z;out[j+2]=base[j+2]+c*x+f*y+i*z;});return out;};
const triangles=(quads,skip)=>{const out=new Uint16Array(quads.length*1.5);let k=0;for(let f=0;f<quads.length/4;f++){if(skip?.(f))continue;const o=f*4;out[k++]=quads[o];out[k++]=quads[o+1];out[k++]=quads[o+2];out[k++]=quads[o];out[k++]=quads[o+2];out[k++]=quads[o+3];}return out.slice(0,k);};
export const octa=(x,y,z,out,o)=>{const s=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1);x*=s;y*=s;if(z<0){const t=x;x=(1-Math.abs(y))*(t>=0?1:-1);y=(1-Math.abs(t))*(y>=0?1:-1);}out[o]=Math.round(x*32767);out[o+1]=Math.round(y*32767);};
function pour(X,N,out,from=null){ // six numbers a point: place, folded normal, one spare
  const n=out.length/6;for(let i=0;i<n;i++){const j=(from?from[i]:i)*3,o=i*6;out[o]=X[j]*PLACE;out[o+1]=X[j+1]*PLACE;out[o+2]=X[j+2]*PLACE;octa(N[j],N[j+1],N[j+2],out,o+3);}
  return out;
}

export class Body{
  constructor(buffer){
    const p=this.pack=readPack(buffer),a=p.a,n=this.n=a.many.length;
    this.F=Uint32Array.from(a.quads);this.P=float(a.place,2000);this.first=firstEdge(this.F,n);this.near=neighbours(this.F,n);
    const rest=calm(this.near,this.P,6);this.detail=measure(this.P,rest,this.F,this.first);
    this.fine=refine(this.F,n);const m=this.fine.n;this.rest=apply(this.fine,this.P,new Float32Array(m*3));
    this.relief=float(a.relief,30000);this.belly=float(a.belly,1200);this.line0=this.stretch(this.rest);
    // Texture places: one per corner of a face. A point on a seam is drawn twice, the copies come last.
    const f=this.F.length/4,q=this.fine.quads,u=new Float64Array(f*4),v=new Float64Array(f*4);for(let i=0;i<f*4;i++){u[i]=a.uv[a.corner[i]*2];v[i]=a.uv[a.corner[i]*2+1];}
    const U=new Float64Array(f*16),V=new Float64Array(f*16);
    for(let c=0;c<4;c++)for(let i=0;i<f;i++){
      const o=(c*f+i)*4,k=i*4,d=(c+3)&3,e=(c+1)&3;
      for(const [s,t] of [[u,U],[v,V]]){t[o]=s[k+c];t[o+1]=(s[k+c]+s[k+e])/2;t[o+2]=(s[k]+s[k+1]+s[k+2]+s[k+3])/4;t[o+3]=(s[k+c]+s[k+d])/2;}
    }
    const uv=new Float32Array((m+6000)*2).fill(-1),copies=[],places=[],last=new Int32Array(m).fill(-1),before=[],index=Uint32Array.from(q);
    for(let i=0;i<q.length;i++){
      const p0=q[i],x=U[i],y=V[i];
      if(uv[p0*2]<0){uv[p0*2]=x;uv[p0*2+1]=y;continue;}
      if(Math.abs(uv[p0*2]-x)<.01&&Math.abs(uv[p0*2+1]-y)<.01)continue;
      let k=last[p0];while(k>=0&&(places[k*2]!==x||places[k*2+1]!==y))k=before[k];
      if(k<0){k=copies.length;copies.push(p0);places.push(x,y);before.push(last[p0]);last[p0]=k;uv[(m+k)*2]=x;uv[(m+k)*2+1]=y;}
      index[i]=m+k;
    }
    this.count=m+copies.length;this.from=new Uint32Array(this.count);for(let i=0;i<this.count;i++)this.from[i]=i<m?i:copies[i-m];
    this.uv=new Uint16Array(this.count*2);for(let i=0;i<this.uv.length;i++)this.uv[i]=Math.round(uv[i]);
    this.index=triangles(index,face=>a.hidden[face>>3]>>(face&7)&1);this.rough=triangles(this.F);this.shown=new Uint8Array(m);for(let f=0;f<q.length/4;f++)if(!(a.hidden[f>>3]>>(f&7)&1))for(let c=0;c<4;c++)this.shown[q[f*4+c]]=1;
    // The shorts: a loose copy of the skin under them, refined twice.
    const s=this.short={F:Uint32Array.from(a.shortQuads),from:a.shortFrom};s.n=s.from.length;const under=new Float32Array(s.n*3);for(let i=0;i<s.n;i++)for(let c=0;c<3;c++)under[i*3+c]=this.P[s.from[i]*3+c];
    s.first=firstEdge(s.F,s.n);s.near=neighbours(s.F,s.n);s.detail=measure(float(a.cloth,2000),under,s.F,s.first);s.one=refine(s.F,s.n);s.two=refine(s.one.quads,s.one.n);s.fold=float(a.fold,30000);s.index=triangles(s.two.quads);
    const cloth=float(a.cloth,2000),k2=calm(s.near,cloth,2);for(let i=0;i<cloth.length;i++)cloth[i]=cloth[i]*.4+k2[i]*.6;s.rest=apply(s.two,apply(s.one,cloth,new Float32Array(s.one.n*3)),new Float32Array(s.two.n*3));
  }
  dress(){return this.clothes??=makeOutfit(this);}
  stretch(X){
    const {line,lineAt}=this.pack.a,out=new Float32Array(lineAt.length-1);
    for(let l=0;l<out.length;l++){let s=0;for(let i=lineAt[l]+1;i<lineAt[l+1];i++){const a=line[i-1]*3,b=line[i]*3;s+=Math.hypot(X[a]-X[b],X[a+1]-X[b+1],X[a+2]-X[b+2]);}out[l]=s;}
    return out;
  }
  // Turn and shift of every bone at one key pose.
  bones(move,key){
    const n=this.pack.bones.length,M=new Float32Array(n*12),{turn,shift}=move.a;
    for(let b=0;b<n;b++){
      const o=(key*n+b)*4;let x=turn[o],y=turn[o+1],z=turn[o+2],w=turn[o+3];const l=1/Math.hypot(x,y,z,w);x*=l;y*=l;z*=l;w*=l;const m=b*12,t=(key*n+b)*3;
      M[m]=1-2*(y*y+z*z);M[m+1]=2*(x*y-z*w);M[m+2]=2*(x*z+y*w);M[m+3]=shift[t]/600;M[m+4]=2*(x*y+z*w);M[m+5]=1-2*(x*x+z*z);M[m+6]=2*(y*z-x*w);M[m+7]=shift[t+1]/600;M[m+8]=2*(x*z-y*w);M[m+9]=2*(y*z+x*w);M[m+10]=1-2*(x*x+y*y);M[m+11]=shift[t+2]/600;
    }
    return M;
  }
  // The skin and the shorts at one key pose, ready for the graphics memory.
  pose(move,key){
    const {many,bone,weight,owner}=this.pack.a,M=this.bones(move,key),P=this.P,Z=new Float32Array(this.n*3);
    for(let i=0,k=0;i<this.n;i++){
      const j=i*3,px=P[j],py=P[j+1],pz=P[j+2];let x=0,y=0,z=0;
      for(const end=k+many[i];k<end;k++){const m=bone[k]*12,w=weight[k]/255;x+=w*(M[m]*px+M[m+1]*py+M[m+2]*pz+M[m+3]);y+=w*(M[m+4]*px+M[m+5]*py+M[m+6]*pz+M[m+7]);z+=w*(M[m+8]*px+M[m+9]*py+M[m+10]*pz+M[m+11]);}
      Z[j]=x;Z[j+1]=y;Z[j+2]=z;
    }
    const base=rebuild(calm(this.near,Z,6),this.detail,this.F,this.first,new Float32Array(Z.length)),n=this.fine.n,X=apply(this.fine,base,new Float32Array(n*3)),N=normals(X,this.fine.quads,new Float32Array(n*3));
    // A muscle that shortens swells, a stretched one flattens; the working ones are hard.
    const now=this.stretch(X),half=now.length/2,load=move.a.load[key]/255,swell=new Float32Array((half+1)*2),clip=(x,a,b)=>Math.min(b,Math.max(a,x));
    for(let l=0;l<now.length;l++)swell[l+1+(l>=half?1:0)]=clip(1+1.5*(clip(this.line0[l]/Math.max(now[l],.001),.6,1.7)-1),.45,2.1)+.22*move.a.work[l]/255*load-1;
    for(let i=0;i<n;i++){const j=i*3,d=this.relief[i]+this.belly[i]*swell[owner[i]+(this.rest[j]>=0?0:half+1)];X[j]+=N[j]*d;X[j+1]+=N[j+1]*d;X[j+2]+=N[j+2]*d;}
    normals(X,this.fine.quads,N);
    // Where the working muscles show, left and right (place, spread, weight, share on the legs): what to look at from close.
    const {work}=move.a,focus=new Float32Array(12);
    for(let i=0;i<n;i++){
      const side=this.rest[i*3]>=0?0:1,w=owner[i]&&this.shown[i]?work[owner[i]-1+side*half]:0;if(w<90)continue;
      const j=i*3,o=side*6,x=X[j],y=X[j+1],z=X[j+2];focus[o]+=w*x;focus[o+1]+=w*y;focus[o+2]+=w*z;focus[o+3]+=w*(x*x+y*y+z*z);focus[o+4]+=w;if(this.rest[j+1]<-1)focus[o+5]+=w;
    }
    for(const o of [0,6]){const w=focus[o+4];if(!w)continue;for(let c=0;c<3;c++)focus[o+c]/=w;focus[o+3]=Math.sqrt(Math.max(0,focus[o+3]/w-focus[o]**2-focus[o+1]**2-focus[o+2]**2));}
    const s=this.short,Y=new Float32Array(s.n*3);for(let i=0;i<s.n;i++){const o=s.from[i]*3;Y[i*3]=base[o];Y[i*3+1]=base[o+1];Y[i*3+2]=base[o+2];}
    const C=rebuild(Y,s.detail,s.F,s.first,new Float32Array(Y.length)),K=calm(s.near,C,2);for(let i=0;i<C.length;i++)C[i]=C[i]*.4+K[i]*.6;
    const m=s.two.n,XS=apply(s.two,apply(s.one,C,new Float32Array(s.one.n*3)),new Float32Array(m*3)),NS=normals(XS,s.two.quads,new Float32Array(m*3));
    for(let i=0;i<m;i++){const j=i*3,d=s.fold[i];XS[j]+=NS[j]*d;XS[j+1]+=NS[j+1]*d;XS[j+2]+=NS[j+2]*d;}normals(XS,s.two.quads,NS);
    // Hair and eyes are fixed to the head: one matrix (columns), moved to the joint they were measured from.
    const h=this.pack.head*12,J=this.pack.joint,head=new Float32Array(16);for(let r=0;r<3;r++){for(let c=0;c<3;c++)head[c*4+r]=M[h+r*4+c];head[12+r]=M[h+r*4]*J[0]+M[h+r*4+1]*J[1]+M[h+r*4+2]*J[2]+M[h+r*4+3];}head[15]=1;
    return {skin:pour(X,N,new Int16Array(this.count*6),this.from),shorts:pour(XS,NS,new Int16Array(m*6)),outfit:poseOutfit(this.dress(),M,octa,PLACE),head,focus};
  }
  // What never changes, for the graphics memory.
  still(){
    const a=this.pack.a,s=this.short,restOf=(X,n,from)=>{const out=new Int16Array(n*4);for(let i=0;i<n;i++){const j=(from?from[i]:i)*3;out[i*4]=X[j]*PLACE;out[i*4+1]=X[j+1]*PLACE;out[i*4+2]=X[j+2]*PLACE;}return out;};
    return {count:this.count,uv:this.uv,index:this.index,rough:this.rough,rest:restOf(this.rest,this.count,this.from),muscles:this.pack.muscles,
      shorts:{count:s.two.n,index:s.index,rest:restOf(s.rest,s.two.n),shade:a.shade.slice(),glow:a.glow.slice(),of:this.pack.glow},
      outfit:stillOutfit(this.dress(),PLACE),hair:{place:a.hairPlace.slice(),normal:a.hairNormal.slice(),shade:a.hairShade.slice(),index:a.hairT.slice()},eyes:{place:a.eyePlace.slice(),shade:a.eyeShade.slice(),index:a.eyeT.slice()}};
  }
}

// The four keys around a moment and the share of each: a smooth curve through poses reached at uneven moments.
export function between(move,x){
  const t=move.a.keyAt,K=t.length,n=move.span;let i=K-1;if(move.wrap)x=((x%n)+n)%n;else x=Math.min(n,Math.max(0,x));
  while(i>0&&t[i]>x)i--;if(!move.wrap)i=Math.min(i,K-2);
  const at=j=>move.wrap?t[((j%K)+K)%K]+n*Math.floor(j/K):t[Math.min(K-1,Math.max(0,j))],id=j=>move.wrap?((j%K)+K)%K:Math.min(K-1,Math.max(0,j));
  const h0=at(i)-at(i-1),h1=at(i+1)-at(i),h2=at(i+2)-at(i+1),f=(x-at(i))/h1,q=(a,b)=>b>0?a/b:0,a0=q(h1*h1,h0*(h0+h1)),a1=h0?q(h0,h0+h1):0,b0=h2?q(h2,h1+h2):0,b1=q(h1*h1,h2*(h1+h2));
  const A=2*f**3-3*f*f+1,B=f**3-2*f*f+f,C=3*f*f-2*f**3,D=f**3-f*f;
  return {keys:[id(i-1),id(i),id(i+1),id(i+2)],shares:[-B*a0,A+B*(a0-a1)-D*b0,C+B*a1+D*(b0-b1),D*b1]};
}
// Place on the path, in pictures, at a moment of the loop (0 to 1).
export function pathAt(move,phase){
  const p=((phase%1)+1)%1;if(move.wrap)return p*move.span;
  const w=move.a.when,x=p*w.length,i=Math.floor(x),f=x-i;return (w[i%w.length]*(1-f)+w[(i+1)%w.length]*f)/100;
}

// ---------------------------------------------------------------- equipment, drawn again from its recipe (props.py)
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function tube(a,b,r,n){
  const X=[],N=[],T=[],d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),v=cross(d,u),c=[];for(let i=0;i<n;i++){const t=2*Math.PI*i/n;c.push(u.map((x,k)=>x*Math.cos(t)+v[k]*Math.sin(t)));}
  for(const p of [a,b])for(const e of c){X.push(...p.map((x,k)=>x+e[k]*r));N.push(...e);}
  for(let i=0;i<n;i++){const j=(i+1)%n;T.push(i,j,i+n,j,j+n,i+n);}
  for(const [p,s] of [[a,-1],[b,1]]){const k=X.length/3;for(const e of c){X.push(...p.map((x,q)=>x+e[q]*r));N.push(...d.map(x=>x*s));}X.push(...p);N.push(...d.map(x=>x*s));for(let i=0;i<n;i++){const j=(i+1)%n;s<0?T.push(k+j,k+i,k+n):T.push(k+i,k+j,k+n);}}
  return {X,N,T};
}
function path(P,r,n,flat=1,bend=0){
  for(let b=0;b<bend;b++){const Q=[P[0]];for(let i=0;i+1<P.length;i++){Q.push(P[i].map((x,k)=>x*.75+P[i+1][k]*.25),P[i].map((x,k)=>x*.25+P[i+1][k]*.75));}Q.push(P.at(-1));P=Q;}
  const X=[],N=[],T=[];let u=null;
  P.forEach((p,i)=>{
    const d=unit(sub(P[Math.min(i+1,P.length-1)],P[Math.max(i-1,0)]));u=u?unit(u.map((x,k)=>x-d[k]*dot(u,d))):unit(cross(d,Math.abs(d[2])<.9?[0,0,1]:[1,0,0]));const v=cross(d,u);
    for(let k=0;k<n;k++){const t=2*Math.PI*k/n,a=Math.cos(t),b=Math.sin(t);X.push(...p.map((x,q)=>x+(a*u[q]*flat+b*v[q])*r));N.push(...unit(u.map((x,q)=>a*x+b*v[q]*flat)));}
    if(i)for(let k=0;k<n;k++){const a=(i-1)*n+k,b=(i-1)*n+(k+1)%n;T.push(a,b,a+n,b,b+n,a+n);}
  });
  return {X,N,T};
}
function box(x0,x1,y0,y1,z0,z1,b){
  const X=[],N=[],T=[],lo=[x0,y0,z0],hi=[x1,y1,z1],clip=(x,a,c)=>Math.min(c,Math.max(a,x));
  for(let ax=0;ax<3;ax++)for(const s of [0,1]){
    const [u,v]=[0,1,2].filter(i=>i!==ax),steps=l=>[0,b*.3,b,l/2,l-b,l-b*.3,l],A=steps(hi[u]-lo[u]),B=steps(hi[v]-lo[v]),k=X.length/3;
    for(const p of A)for(const q of B){const w=[];w[u]=lo[u]+p;w[v]=lo[v]+q;w[ax]=(s?hi:lo)[ax];const c=w.map((x,i)=>clip(x,lo[i]+b,hi[i]-b)),m=unit(sub(w,c));X.push(...c.map((x,i)=>x+m[i]*b));N.push(...m);}
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){const a=i*7+j+k;T.push(a,a+7,a+1,a+1,a+7,a+8);}
  }
  return {X,N,T};
}
// Every triangle turns the same way round, seen from outside: the edge line is drawn on the sides that look away.
function outward({X,N,T}){
  for(let i=0;i<T.length;i+=3){
    const [a,b,c]=[T[i]*3,T[i+1]*3,T[i+2]*3],e=[0,1,2].map(q=>X[b+q]-X[a+q]),f=[0,1,2].map(q=>X[c+q]-X[a+q]);
    if([0,1,2].reduce((s,q)=>s+(e[(q+1)%3]*f[(q+2)%3]-e[(q+2)%3]*f[(q+1)%3])*(N[a+q]+N[b+q]+N[c+q]),0)<0){const t=T[i+1];T[i+1]=T[i+2];T[i+2]=t;}
  }
}
export function equipment(prims){
  const X=[],N=[],T=[];
  for(const [kind,...v] of prims){
    let g;
    if(kind==='t')g=tube(v.slice(0,3),v.slice(3,6),v[6],v[7]);
    else if(kind==='b')g=box(...v);
    else if(kind==='r'){const c=v.slice(0,3),k=v.slice(3,6),e=v.slice(6,9),[R,r]=v.slice(9);g=path(Array.from({length:49},(_,i)=>{const t=2*Math.PI*i/48;return c.map((x,q)=>x+R*(Math.cos(t)*e[q]+Math.sin(t)*k[q]));}),r,20);}
    else{const n=v[0],P=Array.from({length:n},(_,i)=>v.slice(1+i*3,4+i*3)),[r,sides,flat,bend]=v.slice(1+n*3);g=path(P,r,sides,flat,bend);}
    const k=X.length/3;for(const x of g.X)X.push(x);for(const x of g.N)N.push(x);for(const t of g.T)T.push(t+k);
  }
  outward({X,N,T});
  const n=X.length/3,out=new Int16Array(n*6);for(let i=0;i<n;i++){const j=i*3,o=i*6;out[o]=X[j]*PLACE;out[o+1]=X[j+1]*PLACE;out[o+2]=X[j+2]*PLACE;octa(N[j],N[j+1],N[j+2],out,o+3);}
  return {count:n,points:out,index:Uint16Array.from(T)};
}

// ---------------------------------------------------------------- weights, benches and machines, stored once and shared by the movements (gear.py)
// Every place is a step from the one before, every corner a distance from the newest point: a few additions give the object back.
export function gear(buffer){
  const {points:n,step,low,colours,a}=readPack(buffer),wide=(b,count)=>{const o=new Uint16Array(count);for(let i=0;i<count;i++)o[i]=b[i]|b[count+i]<<8;return o;};
  const z=wide(a.place,n*3),place=new Uint16Array(n*3),normal=new Int16Array(n*2),extra=new Uint8Array(n*4);
  for(let c=0;c<3;c++){let at=0;for(let i=0;i<n;i++){const v=z[c*n+i];at+=v>>>1^-(v&1);place[i*3+c]=at;}}
  for(let i=0;i<n;i++){normal[i*2]=a.normal[i]*258;normal[i*2+1]=a.normal[n+i]*258;const c=colours[a.colour[i]];extra[i*4]=c>>16;extra[i*4+1]=c>>8&255;extra[i*4+2]=c&255;}
  const back=wide(a.index,a.index.length/2),index=new Uint16Array(back.length);let top=-1;for(let i=0;i<back.length;i++){index[i]=top+1-back[i];if(index[i]>top)top=index[i];}
  let high=[0,0,0];for(let i=0;i<place.length;i++)if(place[i]>high[i%3])high[i%3]=place[i];
  return {count:n,place,normal,extra,index,step,low,high:high.map((x,i)=>low[i]+x*step)};
}
// The matrix (columns) that puts a stored object in its place: twelve numbers, row by row, then the object's own scale.
export function placing(m,o,g,out=new Float32Array(16)){
  for(let r=0;r<3;r++){for(let c=0;c<3;c++)out[c*4+r]=m[o+r*4+c]*g.step;out[12+r]=m[o+r*4]*g.low[0]+m[o+r*4+1]*g.low[1]+m[o+r*4+2]*g.low[2]+m[o+r*4+3];}
  out[15]=1;return out;
}
// Straps, cables, ropes, water toys: a tube, a box or a ball stretched between two ends, for every key pose.
const FORMS=[()=>tube([0,-.5,0],[0,.5,0],.5,10),()=>box(-.5,.5,-.5,.5,-.5,.5,.04),()=>{
  const X=[],N=[],T=[];for(let i=0;i<9;i++)for(let j=0;j<17;j++){const a=Math.PI*i/8,b=2*Math.PI*j/16,n=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];X.push(...n.map(x=>x/2));N.push(...n);}
  for(let i=0;i<8;i++)for(let j=0;j<16;j++){const q=i*17+j;T.push(q,q+1,q+17,q+1,q+18,q+17);}return {X,N,T};}];
export function shapes(move){
  const forms=FORMS.map(f=>{const g=f();outward(g);return g;}),list=move.shapes,K=move.keys,E=move.a.ends,n=list.reduce((s,q)=>s+forms[q[0]].X.length/3,0),points=new Int16Array(n*6*K),extra=new Uint8Array(n*4),index=[];
  let first=0;list.forEach(([form,w,d,colour],j)=>{
    const g=forms[form],m=g.X.length/3;for(const t of g.T)index.push(first+t);for(let i=0;i<m;i++){const o=(first+i)*4;extra[o]=colour>>16;extra[o+1]=colour>>8&255;extra[o+2]=colour&255;}
    for(let k=0;k<K;k++){
      const e=(k*list.length+j)*6,a=[E[e]/600,E[e+1]/600,E[e+2]/600],b=[E[e+3]/600,E[e+4]/600,E[e+5]/600],v=sub(b,a),l=Math.hypot(...v)||1e-4,y=v.map(x=>x/l);
      // The shortest turn that brings "up" along the shape.
      const c=y[1],s=c>-.9999?1/(1+c):0,x=c>-.9999?[1-y[0]*y[0]*s,-y[0],-y[0]*y[2]*s]:[1,0,0],z=c>-.9999?[-y[0]*y[2]*s,-y[2],1-y[2]*y[2]*s]:[0,0,-1];
      for(let i=0;i<m;i++){
        const q=i*3,o=((k*n)+first+i)*6,X=g.X,N=g.N;for(let r=0;r<3;r++)points[o+r]=Math.max(-32767,Math.min(32767,((a[r]+b[r])/2+x[r]*X[q]*w+y[r]*X[q+1]*l+z[r]*X[q+2]*d)*PLACE));
        const f=unit([0,1,2].map(r=>x[r]*N[q]/w+y[r]*N[q+1]/l+z[r]*N[q+2]/d));octa(f[0],f[1],f[2],points,o+3);
      }
    }
    first+=m;});
  return {count:n,points,extra,index:Uint16Array.from(index)};
}
