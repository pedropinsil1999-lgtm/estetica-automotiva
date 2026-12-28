export const fsV=`out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const noise=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
// Campo de fumaça em baixa resolução: r fumaça, g tinta estática, ba fluxo
export const fieldF=`precision highp float;in vec2 vUv;out vec4 o;uniform float uT,uSeed;${noise}
void main(){vec2 p=vUv*vec2(1.7778,1.)*2.2;
 vec2 q=vec2(fbm(p+vec2(0.,-uT*.11)),fbm(p+vec2(5.2,1.3-uT*.07)));
 vec2 r=vec2(fbm(p+2.6*q+vec2(1.7,9.2-uT*.13)),fbm(p+2.6*q+vec2(8.3,2.8+uT*.05)));
 float s=fbm(p+2.4*r);
 vec2 k=vUv*vec2(1.7778,1.)*3.1+uSeed;
 float n=fbm(k+1.5*vec2(vn(k*1.3),vn(k*1.3+4.)));
 o=vec4(s,n,r-.5);}`;
export const compF=`precision highp float;in vec2 vUv;out vec4 o;
uniform sampler2D tA,tB,tS,tN,tP;uniform vec3 pA[4],pB[4];uniform vec4 fxA,fxB;uniform sampler2D tG;uniform float gA,gB;uniform float ordA,ordB,uP,uT,uEdge;uniform int uTr;uniform vec4 uC;uniform vec2 uDir;
${noise}
vec3 sceneCol(vec4 s,vec3 p[4]){float a=max(s.a,1e-4);return mix(mix(p[2],p[1],clamp(s.b/a,0.,1.)),p[3],clamp(s.g/a,0.,1.));}
vec3 world(sampler2D tt,vec3 p[4],vec4 fx,float gl,float ord,vec2 uv,vec4 n){
 vec3 c=p[0];
 c=mix(c,p[1],fx.x*smoothstep(.35,.85,n.r)*.34);
 float pn=texture(tP,uv*vec2(1920.,1080.)/512.).r;
 c*=1.-fx.y*(.10*(1.-pn)+.10*smoothstep(.45,.75,n.g));
 vec2 d=n.ba*fx.w;
 vec4 ty=texture(tt,uv+d*vec2(.42,.62)+vec2(0.,-fx.w*.10));
 float th=smoothstep(fx.w*1.25-.18,fx.w*1.25+.02,n.g+.12);
 ty*=mix(1.,th,step(.001,fx.w));
 // desgaste sutil de impressão
 ty*=1.-fx.z*smoothstep(.62,.95,1.-pn)*.55;
 vec4 s=texture(tS,uv);vec3 sc=sceneCol(s,p);
 if(ord>.5){c=c*(1.-ty.a)+ty.rgb;c=mix(c,sc,s.a);}else{c=mix(c,sc,s.a);c=c*(1.-ty.a)+ty.rgb;}
 if(gl>0.){vec4 g=texture(tG,uv);c+=sceneCol(g,p)*g.a*gl*(1.-ty.a*.8);}
 return c;}
void main(){
 vec2 uv=vUv,px=vec2(uv.x*1920.,(1.-uv.y)*1080.);
 vec4 n=texture(tN,uv);
 if(uTr==0){o=vec4(world(tA,pA,fxA,gA,ordA,uv,n),1.);return;}
 float m=0.,rim=0.,sh=0.;vec2 ua=uv,ub=uv;
 if(uTr==1){ // tinta
  float g=dot(uv-.5,uDir)+.5;float f=uP*2.12-.17-g*.95-n.g*1.0+(vn(px*.055)-.5)*.035+(vn(px*.2)-.5)*.012;
  m=smoothstep(0.,.012,f);rim=smoothstep(.10,.0,f)*m;sh=smoothstep(-.16,0.,f)*(1.-m);ub+=n.ba*.05*rim;ua+=n.ba*.10*sh;
 }else if(uTr==2){ // lente / círculo
  float r=distance(px,uC.xy);m=smoothstep(uC.z+1.2,uC.z-1.2,r);
  float k=r/max(uC.z,1.);vec2 dd=(px-uC.xy);float b=uEdge*pow(k,5.)*m;
  vec2 q=uC.xy+dd*(1.-uEdge*.22)*(1.+b*.45);
  ub=mix(uv,vec2(q.x/1920.,1.-q.y/1080.),step(.001,uEdge));
  rim=uEdge*m*smoothstep(.93,1.,k);sh=uEdge*(1.-m)*exp(-(r-uC.z)/46.)*.45;
 }else if(uTr==3){ // fumaça
  float f=uP*1.7-n.r*1.15-.12;m=smoothstep(0.,.42,f);
  ua+=n.ba*uP*.5;ub+=n.ba*(1.-uP)*.35;
 }else if(uTr==4){ // retícula
  vec2 q=mat2(.927,-.375,.375,.927)*px/38.;vec2 c=(floor(q)+.5)*38.;c=mat2(.927,.375,-.375,.927)*c;
  float g=clamp(uP*2.1-dot(c/vec2(1920.,1080.),vec2(.62,.38))*1.1,0.,1.);
  float d=length(fract(q)-.5);m=smoothstep(.03,-.03,d-g*.76);
 }else if(uTr==5){ // grades
  float id=floor(px.x/137.142857);float f=abs(fract(px.x/137.142857)-.5)*2.;
  float w=mix(uC.x,1.02,clamp(uP*1.5-abs(id-6.5)/6.5*.5,0.,1.));m=smoothstep(w+.012,w-.012,f);
  sh=(1.-m)*smoothstep(w+.35,w,f)*.35*smoothstep(0.,.3,uP);
 }else if(uTr==6){ // lâminas verticais
  float id=floor(px.x/137.142857);float q=clamp(uP*1.7-h21(vec2(id,3.7))*.7,0.,1.);q=q<.5?16.*q*q*q*q*q:1.-pow(-2.*q+2.,5.)/2.;
  float y=mod(id,2.)<.5?uv.y:1.-uv.y;m=step(y,q);sh=(1.-m)*smoothstep(q+.12,q,y)*.3;
 }
 vec3 a=world(tA,pA,fxA,gA,ordA,ua,n),b=world(tB,pB,fxB,gB,ordB,ub,n);
 a*=1.-sh*.75;
 if(uTr==1)b=mix(b,b*.72,rim*.8);
 if(uTr==2)b=mix(b,b*1.25+.12,rim*.8);
 o=vec4(mix(a,b,m),1.);}`;
export const blurF=`precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D t;uniform vec2 d;
void main(){vec4 s=vec4(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)/22.);s+=texture(t,vUv+d*float(i))*k;w+=k;}o=s/w;}`;
export const postF=`precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D t;uniform float uZoom,uChr,uGrain,uT,uVig,uFade,uShX,uShY;uniform vec2 uZc;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 uv=vUv+vec2(uShX,uShY);vec2 d=uv-uZc;vec3 c;
 if(uZoom>.002){c=vec3(0.);float j=h(gl_FragCoord.xy+uT*61.);for(int i=0;i<14;i++){float k=(float(i)+j)/14.;vec2 q=uv-d*uZoom*k;c+=vec3(texture(t,q+d*uChr*.01).r,texture(t,q).g,texture(t,q-d*uChr*.01).b);}c/=14.;}
 else if(uChr>.01){c=vec3(texture(t,uv+d*uChr*.01).r,texture(t,uv).g,texture(t,uv-d*uChr*.01).b);}
 else c=texture(t,uv).rgb;
 vec2 e=vUv-.5;c*=1.-uVig*smoothstep(.35,.95,length(e*vec2(1.1,1.)));
 float g=h(gl_FragCoord.xy+fract(uT*7.13)*913.)-.5;c+=g*uGrain;
 o=vec4(clamp(c,0.,1.)*uFade,1.);}`;
// Partículas: uma única população que se reorganiza em cada forma
export const ptV=`
in vec4 aLeaf,aGlobe,aGrid,aTitle,aShip,aRnd;
uniform int uFrom,uTo;uniform float uMix,uStag,uCurl,uT,uSize,uDof,uFocus,uAlpha,uHi,uPx,uAccF,uAccT,uGrow,uShipA;
uniform mat4 uMF,uMT;
out float vA,vAcc,vLum,vSoft;
float gV,gAcc,gS;
vec3 flow(vec3 p,float t){vec3 q=p;for(int i=0;i<3;i++){q+=.55*vec3(sin(q.y*1.35+t)+cos(q.z*1.1-t*.6),sin(q.z*1.25-t*.8)+cos(q.x*1.45+t*.5),sin(q.x*1.15+t*.7)+cos(q.y*1.6))/float(i+1);}return q-p;}
vec3 shape(int id,mat4 M){gV=1.;gAcc=0.;gS=1.;vec3 p;
 if(id==0){float r=.10*pow(aRnd.x,.33)*(1.+.12*sin(uT*2.5));float a=aRnd.y*6.2832,z=aRnd.z*2.-1.;float s=sqrt(1.-z*z);p=r*vec3(s*cos(a),s*sin(a),z);gV=.5;return (M*vec4(p,1.)).xyz;}
 if(id==1){float k=clamp(uGrow*1.5-.05,0.,1.);k=1.-pow(1.-k,3.);{float an=atan(aLeaf.x,aLeaf.y+1.68);float rr=length(vec2(aLeaf.x,aLeaf.y+1.68));float st=step(-1.70,aLeaf.y);float a2=an*mix(1.,smoothstep(0.,1.,uGrow*1.15),st);vec2 q=vec2(sin(a2),cos(a2))*rr*k-vec2(0.,1.68);p=vec3(mix(aLeaf.xy,q,st),aLeaf.z*k);if(st<.5)p.y=-1.68+(aLeaf.y+1.68)*smoothstep(0.,.4,uGrow);}p.z+=.10*sin(p.x*1.2+uT*1.1)*length(p.xy)*.35;gV=.46+.54*aLeaf.w;gS=.85+.45*aLeaf.w;return (M*vec4(p,1.)).xyz;}
 if(id==2){p=vec3(aTitle.xy,(aRnd.z-.5)*.12);return (M*vec4(p,1.)).xyz;}
 if(id==3){
  if(aShip.z>.5){p=vec3(aShip.xy,0.);float b=sin(uT*.8)*.035;p.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*p.xy;p*=.62;p+=vec3(2.6+uT*.12,-1.50+.08*sin(uT*.9),-1.5);gV=uShipA;gS=.95;return (M*vec4(p,1.)).xyz;}
  float z=15.5-46.*pow(aRnd.x,1.25);z=floor(z*5.)/5.;float w=4.+(17.13-z)*.72;float x=(aRnd.y*2.-1.)*w;
  float h=.30*sin(x*.55+uT*.9+z*.35)+.18*sin(x*1.1-uT*1.25+z*.9)+.22*sin(z*.75+uT*1.05)+.05*sin(x*3.1+uT*2.3);
  p=vec3(x,-2.15+h,z);gV=(.22+.9*smoothstep(-.1,.6,h))*smoothstep(-31.,-8.,z);return (M*vec4(p,1.)).xyz;}
 if(id==4){p=aGlobe.xyz;vec3 n=normalize(mat3(M)*p);float f=smoothstep(-.12,.35,n.z);gV=(aGlobe.w>.5?1.:.20)*mix(.05,1.,f);gS=aGlobe.w>.5?1.:.7;return (M*vec4(p,1.)).xyz;}
 if(id==5){p=vec3(aGrid.xy,0.);gV=aGrid.z>.5?mix(1.,mix(.50,1.,aGrid.w),uHi):0.;gAcc=aGrid.w*uHi;gS=mix(1.,mix(.66,1.42,aGrid.w),uHi);return (M*vec4(p,1.)).xyz;}
 p=vec3((aRnd.x*2.-1.)*15.,(aRnd.y*2.-1.)*9.,-14.+aRnd.z*26.)+.5*vec3(sin(uT*.3+aRnd.w*40.),cos(uT*.23+aRnd.x*50.),0.);gV=step(.93,aRnd.w)*.7;return (M*vec4(p,1.)).xyz;}
void main(){
 float m=clamp(uMix*(1.+uStag)-aRnd.w*uStag,0.,1.);m=m*m*m*(m*(m*6.-15.)+10.);
 vec3 a=shape(uFrom,uMF);float va=gV,ca=max(gAcc,uAccF),sa=gS;vec3 p=a;float v=va,c=ca,s=sa;
 if(uMix>0.){vec3 b=shape(uTo,uMT);p=mix(a,b,m);v=mix(va,gV,m);c=mix(ca,max(gAcc,uAccT),m);s=mix(sa,gS,m);}
 float k=sin(3.14159*m)*step(.0001,uMix);
 p+=flow(p*.42,uT*.5+aRnd.x*.5)*k*uCurl;
 vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 float d=-mv.z;float sz=uSize*s*(uFrom==5?mix(1.,.6+.8*aRnd.y,m):(.6+.8*aRnd.y))*17.13/max(d,.2)*uPx;
 float coc=abs(d-uFocus)*uDof*uPx;float tot=sz+coc;
 vA=uAlpha*v*pow(sz/tot,1.35)*smoothstep(.4,1.6,d);vSoft=coc/tot;
 gl_PointSize=min(tot,900.);if(vA<.004){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;}
 vAcc=c;vLum=1.;}`;
export const ptF=`precision highp float;in float vA,vAcc,vLum,vSoft;out vec4 o;
void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float w=fwidth(r);float a=vA*(1.-smoothstep(1.-max(w*1.2,vSoft*.5),1.,r));if(a<.003)discard;o=vec4(a,vAcc*a,vLum*a,a);}`;
