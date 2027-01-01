// Draws the athlete live (WebGL2): the same light and the same engraved muscles as the films, from any side.
// The key poses sit in the graphics memory; the graphics chip blends the four nearest ones, so a frame costs almost nothing.
import {between,equipment,shapes,placing,PLACE} from './mesh.js?v=c1a29145';
export const PAPER=[0.9412,0.9412,0.9608];
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;precision highp sampler3D;precision highp sampler2DArray;
`;
const MOVE=`uniform vec4 mixing;uniform float half_;uniform mat4 head;uniform float rigid;
layout(location=0) in vec3 p0;layout(location=1) in vec3 p1;layout(location=2) in vec3 p2;layout(location=3) in vec3 p3;layout(location=4) in vec2 n1;layout(location=5) in vec2 n2;
vec3 unfold(vec2 e){vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
vec3 place(){if(rigid>0.)return (head*vec4(p1*rigid,1.)).xyz;return (p0*mixing.x+p1*mixing.y+p2*mixing.z+p3*mixing.w)*${1/PLACE};}
vec3 facing(){return rigid>0.?normalize(mat3(head)*unfold(n1)):normalize(mix(unfold(n1),unfold(n2),half_));}
`;
const BODY_VS=HEAD+MOVE+`layout(location=6) in vec3 rest;layout(location=7) in vec2 uv;layout(location=8) in vec4 extra;
uniform mat4 VP;uniform vec3 eye;uniform sampler2DArray aoMap;uniform ivec4 aoAt;uniform float grow;
out vec3 W;out vec3 N;out vec3 Q;out vec2 U;out vec4 E;out float O;
void main(){W=place();N=facing();Q=rest*${1/PLACE};U=uv;E=extra;O=1.;
 if(aoAt.x>=0){ivec2 c=ivec2(gl_VertexID%2048,gl_VertexID/2048+aoAt.z);O=mix(texelFetch(aoMap,ivec3(c,aoAt.x),0).r,texelFetch(aoMap,ivec3(c,aoAt.y),0).r,half_);}
 if(rigid>0.)Q=p1*rigid;vec4 g=VP*vec4(W,1.);if(grow>0.)g=VP*vec4(W+N*grow*g.w,1.);gl_Position=g;}`;
const INK_FS=HEAD+`out vec4 o;void main(){o=vec4(.58,.55,.54,1.);}`;
const DEPTH_VS=HEAD+MOVE+`uniform mat4 VP;void main(){gl_Position=VP*vec4(place(),1.);}`;
const DEPTH_FS=HEAD+`void main(){}`;
const LIGHT=`in vec3 W;in vec3 N;in vec3 Q;in vec2 U;in vec4 E;in float O;out vec4 o;
uniform vec3 eye,L;uniform mat4 LVP;uniform sampler2DShadow shadow;uniform sampler3D grain;uniform float veil;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float vn(vec3 p){return texture(grain,p/32.).r;}
const vec2 T[12]=vec2[](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598));
float lit(vec3 P,vec3 n){vec3 q=(LVP*vec4(P+n*.08,1.)).xyz*.5+.5;float s=0.;for(int i=0;i<12;i++)s+=texture(shadow,vec3(q.xy+T[i]*.0042,q.z-.0028));return s/12.;}
float ggx(vec3 n,vec3 l,vec3 v,float r){vec3 h=normalize(l+v);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)/8.;float D=a2/(3.1416*d*d),G=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k)),F=.04+.96*pow(1.-max(dot(h,v),0.),5.);return D*G*F/(4.*nl*nv+.02)*nl;}
vec4 shade(vec3 n,vec3 alb,vec3 sss,float ro,float sp,float cav,float ao){
 vec3 v=normalize(eye-W),up=vec3(0,1,0),side=normalize(cross(up,v)),back=normalize(-v*.75+up*.55+side*.8),back2=normalize(-v*.8+up*.1-side*.9);float nv=max(dot(n,v),0.),kd=dot(n,L),s=kd>-.35?lit(W,normalize(N)*sign(dot(N,v)+1e-4)):0.,dk=max(kd,0.)*s;
 vec3 wrap=vec3(max((kd+.35)/1.35,0.))*sss*2.6*mix(.45,1.,s);float hemi=.5+.5*n.y;vec3 amb=mix(vec3(.50,.485,.47),vec3(.98,.99,1.),hemi)*.50;float fill=pow(max(dot(n,normalize(v+side*.55+up*.15))*.5+.5,0.),2.);
 vec3 c=alb*(vec3(1.50,1.50,1.48)*dk*mix(.45,1.,smoothstep(.0,.8,kd))+amb*mix(.05,1.,ao*ao)*0.480+vec3(.13,.135,.14)*fill*mix(.2,1.,ao))+wrap*mix(.5,1.,ao)*alb*.9;
 float rim=(pow(max(dot(n,back),0.),1.5)+.6*pow(max(dot(n,back2),0.),1.5))*mix(.3,1.,ao);c+=(alb*.75+.10)*rim*1.05;float edge=pow(1.-nv,3.)*mix(.25,1.,ao)*(.35+.65*max(dot(n,back),max(dot(n,back2),0.)));c+=vec3(.92,.97,1.)*edge*0.200;float oc=mix(.25,1.,ao)*(1.-.75*cav);
 c+=(ggx(n,L,v,ro)*2.1*s+ggx(n,normalize(v+side*.9+up*.5),v,ro+.06)*.55+ggx(n,back,v,ro)*.35)*sp*oc;c=pow(c,vec3(1.14))*1.02;
 c*=.66;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
float open_(){return clamp((O-.10)/.62,0.,1.);}
`;
const SKIN_FS=HEAD+LIGHT+`uniform sampler2D engraved,working;uniform float bare;
float studio(vec3 n,vec3 v,float ao,float s,float cav){
 vec3 f=normalize(vec3(v.x,0.,v.z)+vec3(1e-5)),side=vec3(f.z,0.,-f.x),q=vec3(dot(n,side),n.y,dot(n,f));float e=1.-max(dot(n,v),0.),w=q.y*.5+.5;
 float front=.205*w*w+.135*pow(max(dot(q,vec3(.398,.597,.697)),0.),4.)+.018*max(q.z,0.);
 float edge=smoothstep(.24,.72,e)*smoothstep(-.95,-.15,q.y),rims=edge*(q.x>0.?.40*min(q.x*1.6,1.):.46*min(-q.x*1.6,1.))+edge*.30*max(q.y,0.)*(1.-min(abs(q.x)*1.2,1.));
 return (front*1.250*mix(.42,1.,s)+0.055*(.6+.4*w))*mix(.12,1.,ao)*(1.-.55*cav)+rims*0.720*mix(.30,1.,ao*ao)*(1.-.35*cav);
}
// Where a point stands around the leg (or the hips): x to the outside, y to the front, z the distance; and where the hem runs there.
vec3 around(vec3 q){float ax=abs(q.x)-1.06-.05*clamp(-q.y,0.,2.8),z=q.z-.42,r=length(vec2(ax,z))+1e-4;vec3 a=vec3(ax/r,z/r,r);if(q.y>.4){float R=length(vec2(q.x*.8,q.z-.3))+1e-4,m=smoothstep(.4,1.,q.y);a=mix(a,vec3(abs(q.x)*.8/R,(q.z-.3)/R,R),m);}return a;}
float cutAt(vec3 a){return -1.780+.40*exp(-pow(abs(atan(a.y,a.x)-.10)/.34,2.5));}
vec4 print_(vec3 c,float a){c=c/pow(1.+pow(max(c,vec3(0)),vec3(4.)),vec3(.25));return vec4(pow(c,vec3(1./2.2)),a);}
float shadow_(vec3 n,vec3 v){return lit(W,normalize(N)*sign(dot(N,v)+1e-4));}

void main(){vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;vec4 t=texture(engraved,U),h=texture(working,U);
 vec2 g=(t.rg*255.-127.5)/127.5*.9;vec2 du=dFdx(U),dv=dFdy(U);float hx=dot(g,du),hy=dot(g,dv);vec3 sx=dFdx(W),sy=dFdy(W),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);n=normalize(abs(det)*n-sign(det)*(hx*r1+hy*r2)+1e-12);
 float leg=Q.y+8.18;if(leg<.80&&bare<.5)discard;if(abs(Q.x)<2.35&&Q.y<1.990-.10&&Q.y>cutAt(around(Q))+.08)discard;
 float heat=Q.x<0.?h.g:h.r,hh=smoothstep(0.,1.,heat)*(1.-smoothstep(.02,.98,h.a)),paint=exp((t.a*255.-128.)/50.),cav=t.b;
 float far=smoothstep(.10,.02,fwidth(Q.x)+fwidth(Q.y)+fwidth(Q.z));
 vec3 c=vec3(studio(n,v,open_(),shadow_(n,v),cav)*paint);
 c=(c+.010*hh)*mix(vec3(1),vec3(2.35,.13,.075),hh);
 float sock=(1.-smoothstep(1.27,1.29,leg))*(1.-bare),rib=.5+.5*sin(atan(Q.z-.1,abs(Q.x)-2.)*90.);c=mix(c,c/paint*(.05+.03*rib),sock);
 o=print_(c,1.);}`;
const SHORTS_FS=HEAD+LIGHT+`uniform sampler2D cloth;
float studio(vec3 n,vec3 v,float ao,float s,float cav){
 vec3 f=normalize(vec3(v.x,0.,v.z)+vec3(1e-5)),side=vec3(f.z,0.,-f.x),q=vec3(dot(n,side),n.y,dot(n,f));float e=1.-max(dot(n,v),0.),w=q.y*.5+.5;
 float front=.205*w*w+.135*pow(max(dot(q,vec3(.398,.597,.697)),0.),4.)+.018*max(q.z,0.);
 float edge=smoothstep(.24,.72,e)*smoothstep(-.95,-.15,q.y),rims=edge*(q.x>0.?.40*min(q.x*1.6,1.):.46*min(-q.x*1.6,1.))+edge*.30*max(q.y,0.)*(1.-min(abs(q.x)*1.2,1.));
 return (front*1.250*mix(.42,1.,s)+0.055*(.6+.4*w))*mix(.12,1.,ao)*(1.-.55*cav)+rims*0.720*mix(.30,1.,ao*ao)*(1.-.35*cav);
}
// Where a point stands around the leg (or the hips): x to the outside, y to the front, z the distance; and where the hem runs there.
vec3 around(vec3 q){float ax=abs(q.x)-1.06-.05*clamp(-q.y,0.,2.8),z=q.z-.42,r=length(vec2(ax,z))+1e-4;vec3 a=vec3(ax/r,z/r,r);if(q.y>.4){float R=length(vec2(q.x*.8,q.z-.3))+1e-4,m=smoothstep(.4,1.,q.y);a=mix(a,vec3(abs(q.x)*.8/R,(q.z-.3)/R,R),m);}return a;}
float cutAt(vec3 a){return -1.780+.40*exp(-pow(abs(atan(a.y,a.x)-.10)/.34,2.5));}
vec4 print_(vec3 c,float a){c=c/pow(1.+pow(max(c,vec3(0)),vec3(4.)),vec3(.25));return vec4(pow(c,vec3(1./2.2)),a);}
float shadow_(vec3 n,vec3 v){return lit(W,normalize(N)*sign(dot(N,v)+1e-4));}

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
o=print_(c,1.);float w=max(fwidth(Q.y),1e-4);o.a=clamp((min(Q.y-hem,1.990-Q.y))/w+.5,0.,1.);if(o.a<.02)discard;}`;
const OUTFIT_FS=HEAD+LIGHT+`
float studio(vec3 n,vec3 v,float ao,float s,float cav){
 vec3 f=normalize(vec3(v.x,0.,v.z)+vec3(1e-5)),side=vec3(f.z,0.,-f.x),q=vec3(dot(n,side),n.y,dot(n,f));float e=1.-max(dot(n,v),0.),w=q.y*.5+.5;
 float front=.205*w*w+.135*pow(max(dot(q,vec3(.398,.597,.697)),0.),4.)+.018*max(q.z,0.);
 float edge=smoothstep(.24,.72,e)*smoothstep(-.95,-.15,q.y),rims=edge*(q.x>0.?.40*min(q.x*1.6,1.):.46*min(-q.x*1.6,1.))+edge*.30*max(q.y,0.)*(1.-min(abs(q.x)*1.2,1.));
 return (front*1.250*mix(.42,1.,s)+0.055*(.6+.4*w))*mix(.12,1.,ao)*(1.-.55*cav)+rims*0.720*mix(.30,1.,ao*ao)*(1.-.35*cav);
}
// Where a point stands around the leg (or the hips): x to the outside, y to the front, z the distance; and where the hem runs there.
vec3 around(vec3 q){float ax=abs(q.x)-1.06-.05*clamp(-q.y,0.,2.8),z=q.z-.42,r=length(vec2(ax,z))+1e-4;vec3 a=vec3(ax/r,z/r,r);if(q.y>.4){float R=length(vec2(q.x*.8,q.z-.3))+1e-4,m=smoothstep(.4,1.,q.y);a=mix(a,vec3(abs(q.x)*.8/R,(q.z-.3)/R,R),m);}return a;}
float cutAt(vec3 a){return -1.780+.40*exp(-pow(abs(atan(a.y,a.x)-.10)/.34,2.5));}
vec4 print_(vec3 c,float a){c=c/pow(1.+pow(max(c,vec3(0)),vec3(4.)),vec3(.25));return vec4(pow(c,vec3(1./2.2)),a);}
float shadow_(vec3 n,vec3 v){return lit(W,normalize(N)*sign(dot(N,v)+1e-4));}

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
 o=print_(c*studio(n,v,ao,sh,cav)*1.55+shine*(1.-cav),1.);}`;
const HAIR_FS=HEAD+LIGHT+`void main(){vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.)n=-n;vec3 alb=lin(vec3(.36,.265,.205))*(.10+.34*E.y);alb*=1.-.72*E.x;o=shade(n,alb,vec3(0),.46,.75*E.y,E.x,.62);}`;
const EYE_FS=HEAD+LIGHT+`uniform vec3 pupil[2];
float studio(vec3 n,vec3 v,float ao,float s,float cav){
 vec3 f=normalize(vec3(v.x,0.,v.z)+vec3(1e-5)),side=vec3(f.z,0.,-f.x),q=vec3(dot(n,side),n.y,dot(n,f));float e=1.-max(dot(n,v),0.),w=q.y*.5+.5;
 float front=.205*w*w+.135*pow(max(dot(q,vec3(.398,.597,.697)),0.),4.)+.018*max(q.z,0.);
 float edge=smoothstep(.24,.72,e)*smoothstep(-.95,-.15,q.y),rims=edge*(q.x>0.?.40*min(q.x*1.6,1.):.46*min(-q.x*1.6,1.))+edge*.30*max(q.y,0.)*(1.-min(abs(q.x)*1.2,1.));
 return (front*1.250*mix(.42,1.,s)+0.055*(.6+.4*w))*mix(.12,1.,ao)*(1.-.55*cav)+rims*0.720*mix(.30,1.,ao*ao)*(1.-.35*cav);
}
// Where a point stands around the leg (or the hips): x to the outside, y to the front, z the distance; and where the hem runs there.
vec3 around(vec3 q){float ax=abs(q.x)-1.06-.05*clamp(-q.y,0.,2.8),z=q.z-.42,r=length(vec2(ax,z))+1e-4;vec3 a=vec3(ax/r,z/r,r);if(q.y>.4){float R=length(vec2(q.x*.8,q.z-.3))+1e-4,m=smoothstep(.4,1.,q.y);a=mix(a,vec3(abs(q.x)*.8/R,(q.z-.3)/R,R),m);}return a;}
float cutAt(vec3 a){return -1.780+.40*exp(-pow(abs(atan(a.y,a.x)-.10)/.34,2.5));}
vec4 print_(vec3 c,float a){c=c/pow(1.+pow(max(c,vec3(0)),vec3(4.)),vec3(.25));return vec4(pow(c,vec3(1./2.2)),a);}
float shadow_(vec3 n,vec3 v){return lit(W,normalize(N)*sign(dot(N,v)+1e-4));}
void main(){vec3 v=normalize(eye-W),n=normalize(N),e=normalize(Q-(Q.x>0.?pupil[0]:pupil[1]));float q=e.z,iris=smoothstep(.86,.90,q),hole=smoothstep(.950,.965,q);
 vec3 c=vec3(studio(n,v,.45,1.,0.)*mix(mix(.50,.13,iris),.02,hole))+vec3(.20)*smoothstep(.9985,.9995,dot(e,normalize(vec3(.10,.16,1.))));o=print_(c,1.);}`;
const THING_FS=HEAD+LIGHT+`uniform int kind;void main(){vec3 v=normalize(eye-W),n=normalize(N);if(dot(n,v)<0.)n=-n;float sat=max(E.x,max(E.y,E.z))-min(E.x,min(E.y,E.z));vec3 alb=kind==9?lin(E.rgb):kind==7?lin(vec3(.62,.62,.66)):kind==8?lin(vec3(.60,.34,.86)):lin(vec3(.46,.465,.49));
 o=shade(n,alb,vec3(0),kind==9?.46:kind==7?.8:kind==8?.5:.34,kind==9?(sat>.12?.8:1.3):kind==7?.4:kind==8?1.:2.2,0.,1.);o.a=veil;}`;
// Under the athlete: height above the floor, spread softly.
const TOP_VS=HEAD+MOVE+`uniform vec4 field;out float h;void main(){vec3 p=place();h=p.y;gl_Position=vec4((p.xz-field.xy)/field.zw*2.-1.,clamp(h/40.,-1.,1.),1.);}`;
const TOP_FS=HEAD+`in float h;out vec4 o;void main(){o=vec4(exp(-max(h,0.)*1.1),exp(-max(h,0.)*.16),0.,1.);}`;
const QUAD_VS=HEAD+`out vec2 uv;void main(){uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const SOFT_FS=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D a;uniform vec2 d;void main(){vec2 s=vec2(0);float w=0.;for(int i=-9;i<=9;i++){float x=float(i)*1.5,k=exp(-x*x/80.);s+=vec2(texture(a,uv+d*x*.55).r,texture(a,uv+d*x*1.9).g)*k;w+=k;}o=vec4(s/w,0.,1.);}`;
const FLOOR_VS=HEAD+`uniform mat4 VP;uniform vec4 field;out vec2 g;void main(){g=vec2(gl_VertexID&1,gl_VertexID>>1)*5.-2.;gl_Position=VP*vec4(field.x+g.x*field.z,0.,field.y+g.y*field.w,1.);}`;
const FLOOR_FS=HEAD+`in vec2 g;out vec4 o;uniform sampler2D a;uniform float mirror;void main(){vec2 e=smoothstep(vec2(0),vec2(.08),g)*smoothstep(vec2(0),vec2(.08),1.-g),t=texture(a,g).rg;float s=clamp(t.r*.42+t.g*.42,0.,.70)*e.x*e.y;float m=1.-smoothstep(.0,.5,length(g-.5));vec3 c=vec3(${PAPER})*(1.-.95*s*mix(.35,1.,m))+vec3(.045,.045,.040)*m*m;float r=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c+r,mirror>0.?mix(1.,0.9,smoothstep(0.,.3,m)):1.);}`;
// The surface of a pool: clear, with slow light ripples, fading before its edge.
const WATER_VS=HEAD+`uniform mat4 VP;uniform vec4 field;uniform float level;out vec2 g;out vec2 p;void main(){g=vec2(gl_VertexID&1,gl_VertexID>>1);p=field.xy+g*field.zw;gl_Position=VP*vec4(p.x,level,p.y,1.);}`;
const WATER_FS=HEAD+`in vec2 g;in vec2 p;out vec4 o;uniform float wave;void main(){vec2 e=smoothstep(vec2(0),vec2(.22),g)*smoothstep(vec2(0),vec2(.22),1.-g);float t=wave*6.2831853,a=sin(p.x*1.1+sin(p.y*.7+t)*1.3)+sin(p.y*1.3-sin(p.x*.6-t)*1.4),c=smoothstep(.9,1.9,a);o=vec4(mix(vec3(.36,.66,.84),vec3(.93,.98,1.),c*.55),(.44+.12*c)*e.x*e.y);}`;
// How much sky each point of the skin sees, counted once per key pose from many directions.
const SKY_VS=HEAD+MOVE+`uniform sampler2DShadow shadow;uniform vec3 dirs[SKY_N];uniform vec4 ball;uniform float rows,first,ground;out float sky;
void main(){vec3 n=facing(),p=place()+n*.07,q=(p-ball.xyz)/ball.w;float seen=0.,all=0.;
 for(int i=0;i<SKY_N;i++){vec3 d=dirs[i];float c=dot(n,d);if(c<=0.)continue;vec3 s=normalize(cross(-d,abs(d.y)>.95?vec3(1,0,0):vec3(0,1,0))),u=cross(s,-d);
  vec2 at=(vec2(float(i%8),float(i/8))+.5+vec2(dot(s,q),dot(u,q))*.5)/vec2(8.,4.);float v=texture(shadow,vec3(at,(1.-dot(d,q))/2.-.0025));if(ground>0.&&d.y<0.)v*=.30+.55*smoothstep(0.,7.,p.y);seen+=c*v;all+=c;}
 sky=seen/max(all,.01);float k=float(gl_VertexID);gl_Position=vec4((mod(k,2048.)+.5)/1024.-1.,(floor(k/2048.)+first+.5)/rows*2.-1.,0.,1.);gl_PointSize=1.;}`.replaceAll('SKY_N','32');
const SKY_FS=HEAD+`in float sky;out vec4 o;void main(){o=vec4(sky,0.,0.,1.);}`;
const PACK_FS=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D a,b,c,d;void main(){o=vec4(texture(a,uv).r,texture(b,uv).r,texture(c,uv).r,texture(d,uv).r);}`;
const WORK_FS=HEAD+`in vec2 uv;out vec4 o;uniform sampler2D a,b;void main(){vec4 t=texelFetch(a,ivec2(gl_FragCoord.xy),0);int k=int(t.r*85.+.5);vec2 w=texelFetch(b,ivec2(k,0),0).rg;o=vec4(w,t.g,t.b);}`;

// ---------------------------------------------------------------- small matrices, written by columns
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const times=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};
const look=(e,c,up=[0,1,0])=>{const f=norm(c.map((x,i)=>x-e[i])),s=norm(cross(f,up)),u=cross(s,f);return new Float32Array([s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,e),-dot(u,e),dot(f,e),1]);};
const lens=(fov,ratio,n,f)=>{const t=1/Math.tan(fov*Math.PI/360);return new Float32Array([t/ratio,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);};
const flat=(r,n,f)=>new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);

// Where the camera stands so that the whole movement fits, seen from this side.
export function framing(view,{az,el,fov=15,pad=1,ratio}){
  const a=az*Math.PI/180,e=el*Math.PI/180,v=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],r=norm(cross([0,1,0],v)),u=cross(v,r),t=Math.tan(fov*Math.PI/360),n=view.length/4,at=[0,0,0];let D=60;
  for(let i=0;i<3;i++){let lo=1e9,hi=-1e9;for(let k=0;k<n;k++){lo=Math.min(lo,view[k*4+i]);hi=Math.max(hi,view[k*4+i]);}at[i]=(lo+hi)/2;}
  for(let step=0;step<12;step++){
    let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
    for(let k=0;k<n;k++){const q=[view[k*4]-at[0],view[k*4+1]-at[1],view[k*4+2]-at[2]],R=view[k*4+3],z=D-dot(q,v),x=dot(q,r),y=dot(q,u);a0=Math.min(a0,(x-R)/z);a1=Math.max(a1,(x+R)/z);b0=Math.min(b0,(y-R)/z);b1=Math.max(b1,(y+R)/z);}
    for(let i=0;i<3;i++)at[i]+=r[i]*(a0+a1)/2*D+u[i]*(b0+b1)/2*D;D*=Math.max((a1-a0)/2/(t*ratio),(b1-b0)/2/t)/(.935*pad);
  }
  return {at,D,v,eye:at.map((x,i)=>x+v[i]*D)};
}

export class View{
  constructor(canvas=document.createElement('canvas')){
    this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:true,stencil:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true});if(!gl)throw Error('webgl2');
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);this.programs={};
    for(const [name,v,f] of [['skin',BODY_VS,SKIN_FS],['shorts',BODY_VS,SHORTS_FS],['hair',BODY_VS,HAIR_FS],['outfit',BODY_VS,OUTFIT_FS],['eye',BODY_VS,EYE_FS],['thing',BODY_VS,THING_FS],['ink',BODY_VS,INK_FS],['depth',DEPTH_VS,DEPTH_FS],['top',TOP_VS,TOP_FS],['soft',QUAD_VS,SOFT_FS],['floor',FLOOR_VS,FLOOR_FS],['water',WATER_VS,WATER_FS],['sky',SKY_VS,SKY_FS],['pack',QUAD_VS,PACK_FS],['work',QUAD_VS,WORK_FS]])this.programs[name]=this.program(v,f);
    this.empty=gl.createVertexArray();const phone=Math.min(globalThis.screen?.width??999,globalThis.screen?.height??999)<700;this.shadowSize=phone?1280:2048;
    this.shadow=this.depth(this.shadowSize);this.sky=this.depth(2048,1024);this.tops=[0,1].map(()=>this.target(256,256,gl.RG8));this.topDepth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.topDepth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,256,256);gl.bindFramebuffer(gl.FRAMEBUFFER,this.tops[0].frame);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.topDepth);
    let seed=7;const g=new Uint8Array(32768).map(()=>(seed=(seed*16807)%2147483647)>>8&255);this.grain=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,this.grain);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,32,32,32,0,gl.RED,gl.UNSIGNED_BYTE,g);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    // Directions spread evenly over the sphere.
    this.dirs=Array.from({length:32},(_,i)=>{const y=1-2*(i+.5)/32,r=Math.sqrt(1-y*y),t=i*2.399963;return [Math.cos(t)*r,y,Math.sin(t)*r];});this.dirList=new Float32Array(this.dirs.flat());
    this.lost=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onlost?.();});
  }
  program(vs,fs){
    const gl=this.gl,p=gl.createProgram();for(const [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(p,s);gl.deleteShader(s);}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(`shader ${gl.getProgramInfoLog(p)||''}${gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('\n')}`);
    const at={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const u=gl.getActiveUniform(p,i),name=u.name.replace('[0]','');at[name]=gl.getUniformLocation(p,u.name);}
    return {p,at};
  }
  texture(w,h,format,data=null,filter='LINEAR'){
    const gl=this.gl,t=gl.createTexture(),kind={[gl.RG8]:gl.RG,[gl.RGBA8]:gl.RGBA,[gl.R8]:gl.RED}[format];gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,format,w,h,0,kind,gl.UNSIGNED_BYTE,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl[filter]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl[filter]);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;
  }
  target(w,h,format,filter){const gl=this.gl,tex=this.texture(w,h,format,null,filter),frame=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);return {tex,frame,w,h};}
  depth(size,tall=size){
    const gl=this.gl,tex=gl.createTexture(),frame=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,tall);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return {tex,frame,size};
  }
  buffer(data,kind=this.gl.ARRAY_BUFFER){const gl=this.gl,b=gl.createBuffer();gl.bindBuffer(kind,b);gl.bufferData(kind,data,gl.STATIC_DRAW);return b;}
  use(name,values){
    const gl=this.gl,{p,at}=this.programs[name];gl.useProgram(p);
    for(const [k,v] of Object.entries(values)){const u=at[k];if(u===undefined)continue;
      if(typeof v==='number')gl.uniform1f(u,v);else if(v.length===16)gl.uniformMatrix4fv(u,false,v);else if(v.int)gl[`uniform${v.int.length}iv`](u,v.int);else if(v.unit!==undefined){gl.activeTexture(gl.TEXTURE0+v.unit);gl.bindTexture(v.deep?gl.TEXTURE_3D:v.list?gl.TEXTURE_2D_ARRAY:gl.TEXTURE_2D,v.tex);gl.uniform1i(u,v.unit);}
      else if(v.length>4)gl.uniform3fv(u,v);else gl[`uniform${v.length}fv`](u,v);}
    return at;
  }
  // The athlete, once: points that never change and the engraved skin.
  body(still,images){
    const gl=this.gl,E=gl.ELEMENT_ARRAY_BUFFER;this.still=still;
    const keyed=(count,rest,uv,extra,index,rough)=>({count,rest:this.buffer(rest),uv:uv&&this.buffer(uv),extra:extra&&this.buffer(extra),index:this.buffer(index,E),size:index.length,rough:rough&&this.buffer(rough,E),roughSize:rough?.length});
    this.skin=keyed(still.count,still.rest,still.uv,null,still.index,still.rough);this.shorts=keyed(still.shorts.count,still.shorts.rest,null,new Uint8Array(still.shorts.count*4),still.shorts.index);this.outfit=keyed(still.outfit.count,still.outfit.rest,null,still.outfit.extra,still.outfit.index);
    const h=still.hair,e=still.eyes,n=h.place.length/3,solid=(place,normal,extra,index)=>({fixed:true,solid:1/10000,place:this.buffer(place),normal:this.buffer(normal),extra:this.buffer(extra),index:this.buffer(index,E),size:index.length,count:place.length/3});
    const shade=new Uint8Array(n*4);for(let i=0;i<n;i++){shade[i*4]=h.shade[i*2];shade[i*4+1]=h.shade[i*2+1];}const folded=new Int16Array(n*2);for(let i=0;i<n*2;i++)folded[i]=h.normal[i]*258;this.hair=solid(h.place,folded,shade,h.index);
    const m=e.place.length/3,mid=[0,0,0,0,0,0],many=[0,0];for(let i=0;i<m;i++){const k=e.place[i*3]>0?0:1;many[k]++;for(let c=0;c<3;c++)mid[k*3+c]+=e.place[i*3+c]/10000;}for(let i=0;i<6;i++)mid[i]/=many[i<3?0:1];this.pupil=new Float32Array(mid);
    const en=new Int16Array(m*2);for(let i=0;i<m;i++){const k=e.place[i*3]>0?0:3;let x=e.place[i*3]/10000-mid[k],y=e.place[i*3+1]/10000-mid[k+1],z=e.place[i*3+2]/10000-mid[k+2];const s=1/(Math.abs(x)+Math.abs(y)+Math.abs(z)||1);x*=s;y*=s;if(z<0){const t=x;x=(1-Math.abs(y))*(t>=0?1:-1);y=(1-Math.abs(t))*(y>=0?1:-1);}en[i*2]=x*32767;en[i*2+1]=y*32767;}
    this.eyes=solid(e.place,en,new Uint8Array(m*4),e.index);
    // Four grey pictures become one texture; the map of the muscles stays exact.
    const size=this.size=images[0].width,put=(image,filter)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,image);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,filter);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t;};
    const grey=images.slice(0,4).map(i=>put(i,gl.NEAREST));this.owner=put(images[4],gl.NEAREST);this.cloth=put(images[5],gl.LINEAR);this.finish(this.cloth);this.engraved=this.target(size,size,gl.RGBA8);this.working=this.target(size,size,gl.RGBA8);
    gl.viewport(0,0,size,size);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(this.empty);gl.bindFramebuffer(gl.FRAMEBUFFER,this.engraved.frame);this.use('pack',{a:{unit:0,tex:grey[0]},b:{unit:1,tex:grey[1]},c:{unit:2,tex:grey[2]},d:{unit:3,tex:grey[3]}});gl.drawArrays(gl.TRIANGLES,0,3);grey.forEach(t=>gl.deleteTexture(t));images.forEach(i=>i.close?.());this.finish(this.engraved.tex);
  }
  finish(tex){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,tex);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));}
  // One movement: room for its key poses, its equipment, its working muscles.
  movement(move){
    const gl=this.gl,K=move.keys,A=gl.ARRAY_BUFFER,E=gl.ELEMENT_ARRAY_BUFFER;this.clear();this.move=move;this.heads=[];this.focus=[];this.done=0;
    for(const part of [this.skin,this.shorts,this.outfit]){part.keys=gl.createBuffer();gl.bindBuffer(A,part.keys);gl.bufferData(A,part.count*12*K,gl.STATIC_DRAW);}
    const w=new Uint8Array(256*2),half=move.a.work.length/2;for(let i=0;i<half;i++){w[(i+1)*2]=move.a.work[i];w[(i+1)*2+1]=move.a.work[half+i];}const list=this.texture(256,1,gl.RG8,w,'NEAREST');
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.working.frame);gl.viewport(0,0,this.size,this.size);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(this.empty);this.use('work',{a:{unit:0,tex:this.owner},b:{unit:1,tex:list}});gl.drawArrays(gl.TRIANGLES,0,3);gl.deleteTexture(list);this.finish(this.working.tex);
    const s=this.still.shorts,x=new Uint8Array(s.count*4);for(let i=0;i<s.count;i++){x[i*4]=s.shade[i];for(let k=0;k<s.of.length;k++){const g=s.glow[k*s.count+i];if(move.a.glow[s.of[k]])x[i*4+1]=Math.max(x[i*4+1],g);if(move.a.glow[half+s.of[k]])x[i*4+2]=Math.max(x[i*4+2],g);}}gl.bindBuffer(A,this.shorts.extra);gl.bufferData(A,x,gl.STATIC_DRAW);
    // A tall board can stand between the camera and the athlete: each one is drawn on its own, so it can fade.
    this.things=[];const add=(kind,prims,tall)=>{const g=equipment(prims);this.things.push({kind,count:g.count,fixed:true,points:this.buffer(g.points),index:this.buffer(g.index,E),size:g.index.length,tall});};
    for(const [kind,prims] of move.props){const board=q=>q[0]==='b'&&q[4]-q[3]>10,rest=prims.filter(q=>!board(q));if(rest.length)add(kind,rest);for(const q of prims.filter(board))add(kind,[q],[(q[1]+q[2])/2,(q[3]+q[4])/2,(q[5]+q[6])/2,q[2]-q[1]<q[6]-q[5]?0:2]);}
    for(const [kind,list_] of move.moving??[]){const g=list_.map(equipment),all=new Int16Array(g[0].count*6*K);g.forEach((q,k)=>all.set(q.points,k*q.points.length));this.things.push({kind,count:g[0].count,keys:this.buffer(all),index:this.buffer(g[0].index,E),size:g[0].index.length});}
    // Objects of the gym: one drawing for each kind of object, one matrix for each place it has.
    this.gears=(move.gears??[]).map(g=>({solid:1,fixed:true,place:this.buffer(g.place),wide:true,normal:this.buffer(g.normal),extra:this.buffer(g.extra),index:this.buffer(g.index,E),size:g.index.length,of:g}));
    (move.a.setOf??[]).forEach((n,i)=>{const geo=this.gears[n],m=placing(move.a.set,i*12,geo.of),box=[0,1,2].map(r=>{const o=i*12+r*4,S=move.a.set,g=geo.of,c=[0,1,2].map(k=>[S[o+k]*g.low[k],S[o+k]*g.high[k]]);return [S[o+3]+c.reduce((s,q)=>s+Math.min(...q),0),S[o+3]+c.reduce((s,q)=>s+Math.max(...q),0)];}),w=box.map(([a,b])=>b-a),thin=w[0]<w[2]?0:2;
      this.things.push({kind:9,geo,matrix:m,tall:w[1]>12&&w[thin]<3.2&&w[2-thin]>9&&geo.of.index.length<900?[...box.map(([a,b])=>(a+b)/2),thin]:undefined});});
    (move.a.driveOf??[]).forEach((n,i,all)=>{const geo=this.gears[n],m=Array.from({length:K},(_,k)=>placing(move.a.drive,(i*K+k)*12,geo.of));this.things.push({kind:9,geo,drive:m,matrix:new Float32Array(16)});});
    if(move.shapes?.length){const g=shapes(move);this.things.push({kind:9,count:g.count,keys:this.buffer(g.points),extra:this.buffer(g.extra),index:this.buffer(g.index,E),size:g.index.length});}
    this.rows=Math.ceil(this.skin.count/2048);this.rowsKey=this.rows+Math.ceil(this.shorts.count/2048);this.ao=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.ao);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.R8,2048,this.rowsKey,K);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,gl.NEAREST);this.aoFrame??=gl.createFramebuffer();
    const {low,high}=move;this.centre=low.map((q,i)=>(q+high[i])/2);this.radius=Math.hypot(...low.map((q,i)=>high[i]-q))/2+1.5;
  }
  clear(){const gl=this.gl;if(!this.move)return;for(const t of [...this.things,...this.gears??[]]){for(const k of ['points','keys','index','place','normal','extra'])if(t[k])gl.deleteBuffer(t[k]);if(t.vao)gl.deleteVertexArray(t.vao);}this.gears=[];for(const p of [this.skin,this.shorts,this.outfit]){gl.deleteBuffer(p.keys);}gl.deleteTexture(this.ao);this.move=null;}
  key(k,{skin,shorts,outfit,head,focus}){
    const gl=this.gl,A=gl.ARRAY_BUFFER;for(const [part,data] of [[this.skin,skin],[this.shorts,shorts],[this.outfit,outfit]]){gl.bindBuffer(A,part.keys);gl.bufferSubData(A,part.count*12*k,data);}
    this.heads[k]=head;this.focus[k]=focus;this.done++;this.seeSky(k);
  }
  bind(part,keys,index=part.index){ // points of four keys at once
    const gl=this.gl,A=gl.ARRAY_BUFFER;part.vao??=gl.createVertexArray();gl.bindVertexArray(part.vao);
    if(part.solid){
      if(!part.set){gl.bindBuffer(A,part.place);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,part.wide?gl.UNSIGNED_SHORT:gl.SHORT,false,0,0);gl.bindBuffer(A,part.normal);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.SHORT,true,0,0);gl.bindBuffer(A,part.extra);gl.enableVertexAttribArray(8);gl.vertexAttribPointer(8,4,gl.UNSIGNED_BYTE,true,0,0);part.set=true;}
    }else if(part.fixed){
      if(!part.set){gl.bindBuffer(A,part.points);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.SHORT,false,12,0);for(const l of [4,5]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.SHORT,true,12,6);}part.set=true;}
    }else{
      const size=part.count*12;gl.bindBuffer(A,part.keys);
      for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.SHORT,false,12,keys[i]*size);}for(let i=0;i<2;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,2,gl.SHORT,true,12,keys[1+i]*size+6);}
      if(!part.set){if(part.rest){gl.bindBuffer(A,part.rest);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,3,gl.SHORT,false,8,0);}if(part.uv){gl.bindBuffer(A,part.uv);gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,2,gl.UNSIGNED_SHORT,true,0,0);}if(part.extra){gl.bindBuffer(A,part.extra);gl.enableVertexAttribArray(8);gl.vertexAttribPointer(8,4,gl.UNSIGNED_BYTE,true,0,0);}part.set=true;}
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
  }
  at(t,keys,shares){ // where a moving object is between its keys: blended like the hands that hold it
    if(t.drive){t.matrix.fill(0);keys.forEach((k,i)=>{const m=t.drive[k],w=shares[i];if(w)for(let j=0;j<16;j++)t.matrix[j]+=m[j]*w;});}
    return t.matrix;
  }
  casters(at,shares,keys,{head=null,boards=true,each=draw=>draw()}={}){ // everything that stops light
    const gl=this.gl,one=[0,1,0,0],go=(part,mixing,index,size,rigid=0)=>{this.bind(part,keys,index);gl.uniform4fv(at.mixing,mixing);gl.uniform1f(at.rigid,rigid);each(()=>gl.drawElements(gl.TRIANGLES,size,gl.UNSIGNED_SHORT,0));};
    go(this.skin,shares,this.skin.rough,this.skin.roughSize);go(this.shorts,shares,this.shorts.index,this.shorts.size);if(!this.move.water)go(this.outfit,shares,this.outfit.index,this.outfit.size);
    
    for(const t of this.things)if(boards||!t.tall&&t.kind!==7){if(t.geo){gl.uniformMatrix4fv(at.head,false,this.at(t,keys,shares));go(t.geo,one,t.geo.index,t.geo.size,1);}else go(t,t.fixed?one:shares,t.index,t.size);}
  }
  // All directions share one depth picture, eight by four: only two changes of target for a key pose.
  seeSky(k){
    const gl=this.gl,keys=[k,k,k,k],one=[0,1,0,0],r=this.radius,c=this.centre;gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clearDepth(1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.sky.frame);gl.viewport(0,0,2048,1024);gl.clear(gl.DEPTH_BUFFER_BIT);const at=this.use('depth',{VP:flat(1,0,1)}),shot=flat(r,r,r*3);
    this.views=this.dirs.map(d=>times(shot,look(c.map((x,i)=>x+d[i]*r*2),c,Math.abs(d[1])>.95?[1,0,0]:[0,1,0])));
    this.casters(at,one,keys,{each:draw=>this.views.forEach((VP,i)=>{gl.viewport(i%8*256,(i>>3)*256,256,256);gl.uniformMatrix4fv(at.VP,false,VP);draw();})});
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.aoFrame);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,this.ao,0,k);gl.viewport(0,0,2048,this.rowsKey);gl.disable(gl.DEPTH_TEST);
    const to=this.use('sky',{dirs:this.dirList,ball:[...c,r],shadow:{unit:0,tex:this.sky.tex},rows:this.rowsKey,ground:this.move.floor?1:0,mixing:one,half_:0,rigid:0});
    for(const [part,first] of [[this.skin,0],[this.shorts,this.rows]]){this.bind(part,keys);gl.uniform1f(to.first,first);gl.drawArrays(gl.POINTS,0,part.count);}
  }
  resize(w,h){if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}}
  // One picture. x: place on the path; camera: {az,el,zoom}
  draw(x,camera){
    const gl=this.gl,move=this.move,{keys,shares}=between(move,x),W=this.canvas.width,H=this.canvas.height,ratio=W/H,cam=framing(move.a.view,{az:camera.az,el:camera.el,fov:move.fov,pad:move.pad,ratio}),near=camera.close??0;let zoom=camera.zoom??1;
    if(near>0){ // closer: the working muscles come to the middle and fill the picture
      const q=new Float32Array(12);keys.forEach((k,i)=>this.focus[k].forEach((x,j)=>{q[j]+=x*shares[i];}));
      const [l,r]=[q[4],q[10]],legs=(q[5]+q[11])/(l+r||1);let t=r/(l+r||1);
      // Legs: the nearer one, not the space between them.
      if(l&&r&&legs>.5){const d=(q[6]-q[0])*cam.v[0]+(q[7]-q[1])*cam.v[1]+(q[8]-q[2])*cam.v[2];t=1/(1+Math.exp(-d*2.2-.4));}
      if(l+r>0){
        const f=[0,1,2].map(i=>q[i]*(1-t)+q[6+i]*t),gap=Math.hypot(q[6]-q[0],q[7]-q[1],q[8]-q[2])*Math.sqrt(t*(1-t)),wide=Math.hypot(q[3]*(1-t)+q[9]*t,gap),half=cam.D*Math.tan(move.fov*Math.PI/360)*Math.min(1,ratio);
        zoom*=1+(Math.min(legs>.5?1.9:3.2,Math.max(1.35,half/(wide*1.55+.9)))-1)*near;for(let i=0;i<3;i++){const d=(f[i]-cam.at[i])*near;cam.at[i]+=d;cam.eye[i]+=d;}
      }else zoom*=1+.35*near;
    }
    const eye=cam.eye;
    const f=Math.min(1,Math.max(0,shares[2]+shares[3]*.5)),VP=times(lens(2*Math.atan(Math.tan(move.fov*Math.PI/360)/zoom)*180/Math.PI,ratio,5,400),look(eye,cam.at));
    const head=new Float32Array(16);keys.forEach((k,i)=>{for(let j=0;j<16;j++)head[j]+=this.heads[k][j]*shares[i];});
    // The key light turns with the camera: always from the front left, above.
    const c=this.centre,v=norm([eye[0]-c[0],0,eye[2]-c[2]]),r=cross([0,1,0],v),L=norm([v[0]*.45-r[0]*.45,.8,v[2]*.45-r[2]*.45]),R=this.radius,LVP=times(flat(R,1,R*4),look(c.map((q,i)=>q+L[i]*R*2),c,[0,1,.01]));
    gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.clearDepth(1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadow.frame);gl.viewport(0,0,this.shadowSize,this.shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);const hidden=this.things.filter(t=>t.tall&&this.fade(t,cam)<.6);const things=this.things;this.things=things.filter(t=>!hidden.includes(t));this.casters(this.use('depth',{VP:LVP}),shares,keys,{head});this.things=things;
    const field=[c[0]-R*1.25,c[2]-R*1.25,R*2.5,R*2.5];
    if(move.floor){
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.tops[0].frame);gl.viewport(0,0,256,256);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);this.casters(this.use('top',{field}),shares,keys,{boards:false});gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.empty);
      for(const [a,b,d] of [[0,1,[1/256,0]],[1,0,[0,1/256]]]){gl.bindFramebuffer(gl.FRAMEBUFFER,this.tops[b].frame);this.use('soft',{a:{unit:0,tex:this.tops[a].tex},d});gl.drawArrays(gl.TRIANGLES,0,3);}
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(...PAPER,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);const common={bare:move.water?1:0,VP,eye,L,LVP,head,half_:f,grow:0,veil:1,rigid:0,mixing:shares,shadow:{unit:4,tex:this.shadow.tex},grain:{unit:5,tex:this.grain,deep:true},aoMap:{unit:3,tex:this.ao,list:true}},none={int:[-1,0,0,0]},one=[0,1,0,0];
    const go=(part,index=part.index,size=part.size)=>{this.bind(part,keys,index);gl.drawElements(gl.TRIANGLES,size,gl.UNSIGNED_SHORT,0);};
    if(move.floor){ // first the reflection, then the floor over it, slightly see-through
      const flip=new Float32Array(VP);for(let i=4;i<8;i++)flip[i]=-VP[i];const low={...common,VP:flip};
      this.use('skin',{...low,engraved:{unit:0,tex:this.engraved.tex},working:{unit:1,tex:this.working.tex},aoAt:{int:[keys[1],keys[2],0,0]}});go(this.skin,this.skin.rough,this.skin.roughSize);
      this.use('shorts',{...low,cloth:{unit:6,tex:this.cloth},aoAt:{int:[keys[1],keys[2],this.rows,0]}});go(this.shorts);this.use('outfit',{...low,aoAt:none});go(this.outfit);
      for(const t of this.things)if(!t.tall&&t.kind!==7){const at=this.use('thing',{...low,...(t.geo?{aoAt:none,mixing:one,half_:0,rigid:1,head:this.at(t,keys,shares)}:{aoAt:none,mixing:t.fixed?one:shares,half_:t.fixed?0:f})});gl.uniform1i(at.kind,t.kind);go(t.geo??t);}
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.bindVertexArray(this.empty);this.use('floor',{VP,field,mirror:1,a:{unit:0,tex:this.tops[0].tex}});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
    }
    this.use('skin',{...common,engraved:{unit:0,tex:this.engraved.tex},working:{unit:1,tex:this.working.tex},aoAt:{int:[keys[1],keys[2],0,0]}});go(this.skin);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);this.use('shorts',{...common,cloth:{unit:6,tex:this.cloth},aoAt:{int:[keys[1],keys[2],this.rows,0]}});go(this.shorts);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(!move.water){this.use('outfit',{...common,aoAt:none});go(this.outfit);}
    this.use('eye',{...common,aoAt:none,rigid:this.eyes.solid,pupil:this.pupil});go(this.eyes);
    const set=t=>t.geo?{aoAt:none,mixing:one,half_:0,rigid:1,head:this.at(t,keys,shares)}:{aoAt:none,mixing:t.fixed?one:shares,half_:t.fixed?0:f};
    const boards=[];for(const t of this.things){const veil=t.tall?this.fade(t,cam):1;if(veil<1){boards.push([t,veil]);continue;}const at=this.use('thing',{...common,...set(t)});gl.uniform1i(at.kind,t.kind);go(t.geo??t);}
    // A thin dark edge: the back of the shape, slightly larger, seen around it.
    // Each point of the picture is darkened once, whatever lies behind it.
    const px=camera.line??1.2,thin=px/H*2*Math.tan(move.fov*Math.PI/360)/zoom;gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.NOTEQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.depthMask(false);
    this.use('ink',{...common,aoAt:none,grow:thin});go(this.skin);
    for(const t of this.things)if(!t.tall){this.use('ink',{...common,...set(t),grow:thin});go(t.geo??t);}gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.CULL_FACE);
    if(boards.length){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.depthMask(false);for(const [t,veil] of boards){const at=this.use('thing',{...common,...set(t),veil});gl.uniform1i(at.kind,t.kind);go(t.geo??t);}gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);}
    if(move.water){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);gl.bindVertexArray(this.empty);const w=R*1.5;this.use('water',{VP,field:[c[0]-w,c[2]-w,w*2,w*2],level:move.water,wave:x/move.span});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);gl.disable(gl.BLEND);}
  }
  // A board in front of the athlete lets him through.
  fade(t,cam){const [x,y,z,axis]=t.tall,c=this.centre,d=axis===0?(x-c[0])*cam.v[0]:(z-c[2])*cam.v[2];return d>.4?Math.max(.14,1-(d-.4)*1.1):1;}
}
