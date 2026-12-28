import * as THREE from 'three';
import {E,clamp,lerp,seg,kf,rng} from './util.js';
import {loadFonts,justified,T,setFont} from './type.js';
import {fsV,fieldF,compF,blurF,postF,ptV,ptF} from './shaders.js';
import {build,N,GX,GY} from './shapes.js';
import {SC,TR,DUR,BEAT,drawTitleStatic,drawNum,DOT,STAMP} from './scenes.js';
const W=1920,H=1080;
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
export const G={mark:null};window.__G=G;
export async function init(canvas,{fonts,scale=1}){
  await loadFonts(fonts);
  const R=new THREE.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  R.setPixelRatio(1);R.setSize(W*scale,H*scale,false);R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;
  const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(Math.round(w),Math.round(h),{depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,...o});
  const rtN=rt(480,270,{type:THREE.HalfFloatType}),rtS=rt(W*scale,H*scale,{depthBuffer:true}),rtC=rt(W*scale,H*scale),b1=rt(W/4,H/4),b2=rt(W/4,H/4);
  const cA=mk(),cB=mk(),xA=cA.getContext('2d'),xB=cB.getContext('2d');
  const tx=c=>{const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.premultiplyAlpha=true;t.colorSpace=THREE.NoColorSpace;return t};
  const tA=tx(cA),tB=tx(cB);
  // granulado de papel, ladrilhável
  const pc=document.createElement('canvas');pc.width=pc.height=512;{const x=pc.getContext('2d'),r=rng(3);x.fillStyle='#ddd';x.fillRect(0,0,512,512);
    for(let i=0;i<5200;i++){const g=(120+r()*135)|0;x.strokeStyle=`rgba(${g},${g},${g},.22)`;x.lineWidth=.6+r();const a=r()*512,b=r()*512,an=r()*6.28,l=4+r()*16;for(const ox of [0,-512,512])for(const oy of [0,-512,512]){if((ox||oy)&&(a>24&&a<488&&b>24&&b<488))continue;x.beginPath();x.moveTo(a+ox,b+oy);x.lineTo(a+ox+Math.cos(an)*l,b+oy+Math.sin(an)*l);x.stroke()}}
    for(let i=0;i<9000;i++){const g=(r()*255)|0;x.fillStyle=`rgba(${g},${g},${g},.16)`;x.fillRect(r()*512,r()*512,1.4,1.4)}}
  const tP=new THREE.CanvasTexture(pc);tP.wrapS=tP.wrapT=THREE.RepeatWrapping;tP.colorSpace=THREE.NoColorSpace;
  const quad=(fs,u)=>{const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:fsV,fragmentShader:fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false});
    const s=new THREE.Scene();const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);return{s,u:m.uniforms}};
  const cam0=new THREE.Camera(),v3=()=>[0,0,0,0].map(()=>new THREE.Vector3());
  const field=quad(fieldF,{uT:0,uSeed:0});
  const comp=quad(compF,{tA,tB,tS:rtS.texture,tN:rtN.texture,tP,pA:v3(),pB:v3(),tG:b1.texture,gA:0,gB:0,fxA:new THREE.Vector4(),fxB:new THREE.Vector4(),ordA:0,ordB:0,uP:0,uT:0,uTr:0,uEdge:0,uC:new THREE.Vector4(),uDir:new THREE.Vector2()});
  const blur=quad(blurF,{t:null,d:new THREE.Vector2()});
  const post=quad(postF,{t:rtC.texture,uZoom:0,uChr:0,uGrain:.05,uT:0,uVig:.3,uFade:1,uShX:0,uShY:0,uZc:new THREE.Vector2(.5,.5)});
  const pass=(q,t)=>{R.setRenderTarget(t);R.render(q.s,cam0)};
  // formas
  const c1=mk(),c2=mk();for(const c of [c1,c2]){const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H)}
  drawTitleStatic(c1.getContext('2d'));drawNum(c2.getContext('2d'));
  const sh=build(c1,c2);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
  for(const k in sh)geo.setAttribute(k,new THREE.BufferAttribute(sh[k],4));
  const pu={uFrom:0,uTo:0,uMix:0,uStag:.8,uCurl:1,uT:0,uSize:2,uDof:0,uFocus:17.13,uAlpha:1,uHi:0,uPx:scale,uAccF:0,uAccT:0,uGrow:0,uShipA:0,uMF:new THREE.Matrix4(),uMT:new THREE.Matrix4()};
  const pm=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:ptV,fragmentShader:ptF,uniforms:Object.fromEntries(Object.entries(pu).map(([k,v])=>[k,{value:v}])),transparent:true,depthTest:false,depthWrite:false,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  const pts=new THREE.Points(geo,pm);pts.frustumCulled=false;const pS=new THREE.Scene();pS.add(pts);
  const cam=new THREE.PerspectiveCamera(35,16/9,.1,200);const Z0=5.4/Math.tan(17.5*Math.PI/180);
  const papers=makePapers();
  const M=(x,y,z,s=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'XYZ')),new THREE.Vector3(s,s,s));
  // ponto protagonista da grade
  const hc=60,hr=62,hx=((hc+.5)*W/GX-960)/100,hy=(540-(hr+.5)*H/GY)/100;
  const gridM=t=>{const z=kf(t,[[83.2,1],[88.2,1.02,E.lin],[91.3,0,E.ioQuint]]);const S=Math.exp(z*Math.log(300)),K=Math.exp(z*Math.log(81));const tx=lerp(hx,(DOT[0]-960)/100,clamp(z)),ty=lerp(hy,(540-DOT[1])/100,clamp(z));
    return{m:new THREE.Matrix4().makeTranslation(tx,ty,0).multiply(new THREE.Matrix4().makeScale(S,S,S)).multiply(new THREE.Matrix4().makeTranslation(-hx,-hy,0)),S:K}};
  const CT=[[-56,-33],[-100,56],[16,48],[10,51]];
  function globeRot(t){ // gira de país em país
    const p=kf(t,[[97.4,0],[98.1,1,E.ioQuint],[98.8,1],[99.5,2,E.ioQuint],[100.2,2],[100.9,3,E.ioQuint]]),i=Math.min(2,Math.floor(p)),f=p-i;
    const sp=(1-E.outCubic(seg(t,94.8,97)))*2.4;return[lerp(CT[i][1],CT[i+1][1],f)*Math.PI/180,-lerp(CT[i][0],CT[i+1][0],f)*Math.PI/180-sp-.30+ (t-98)*.012,sp]}
  function particles(t){
    const o={from:6,to:6,mix:0,stag:.8,curl:1.6,size:2.2,dof:0,focus:Z0,alpha:0,hi:0,accF:0,accT:0,grow:0,ship:0,MF:M(0,0,0),MT:M(0,0,0)};
    const leafM=(t0,x=4.9)=>M(x,.15,0,1.28,-.28+.10*Math.sin(t*.5),-.75+(t-t0)*(t0>50?.075:.105),.10+.05*Math.sin(t*.4));
    const title=M(0,0,0);
    if(t<9.3){o.from=0;o.to=1;o.mix=seg(t,1.9,2.9);o.stag=.6;o.curl=.5;o.grow=E.ioSine(seg(t,1.9,5.0));o.MF=M(5.05,-1.95,0,1+.25*Math.sin(t*2.5)*.3);o.MT=leafM(2);o.accF=o.accT=1;o.size=kf(t,[[0,1.8],[3,2.7]]);o.alpha=kf(t,[[.4,0],[1.6,1],[9.3,.9]]);o.dof=kf(t,[[1.9,2],[4.2,1.3,E.outCubic]]);o.curl=.35}
    else if(t<14.0){o.from=1;o.to=2;o.mix=seg(t,9.2,11.4);o.stag=.9;o.curl=3.2;o.grow=1;o.MF=leafM(2);o.MT=title;o.accF=1;o.accT=0;o.size=2.5;o.alpha=kf(t,[[11,.95],[11.8,.0]]);o.dof=kf(t,[[9.3,1.6],[10.2,7],[11.3,0]])}
    else if(t<24){o.from=2;o.to=3;o.mix=seg(t,14.0,16.6);o.stag=1.1;o.curl=2.2;o.MF=title;o.size=kf(t,[[14,2.4],[16.6,2.9]]);o.alpha=kf(t,[[14,0],[14.5,.95]]);o.ship=kf(t,[[14,0],[16.4,1]]);o.dof=kf(t,[[14,0],[15.4,4],[16.8,.55]]);o.focus=20.6}
    else if(t<27){o.from=3;o.to=6;o.mix=seg(t,24.2,26.6);o.stag=.6;o.curl=3;o.size=2.9;o.alpha=kf(t,[[24,.95],[26.2,0]]);o.ship=1;o.dof=.55;o.focus=20.6}
    else if(t<67)o.alpha=0;
    else if(t<75.4){const g=E.outExpo(seg(t,67.15,68.6)),j=E.ioQuint(seg(t,67.4,68.7));o.from=4;o.to=6;o.mix=seg(t,73.45,75.0);o.stag=.5;o.curl=4;
      o.MF=M(lerp(0,5.55,j),0,lerp(0,0,j),lerp(.35,1.02,g),.30,-1.2+(t-67)*.32+(1-g)*-3,0.1);o.MT=M(0,0,0,1.1);o.size=3.0;o.alpha=kf(t,[[67.15,0],[67.5,1],[73.5,1],[74.6,.5],[75.4,0]]);o.dof=.3;o.focus=14}
    else if(t<83.05)o.alpha=0;
    else if(t<94.6){const g=gridM(t);o.from=o.to=5;o.MF=g.m;const pop=E.outBack(seg(t,83.1,83.75));o.size=4.7*g.S*pop;o.alpha=1;o.hi=E.io(seg(t,91.4,92.2));}
    else if(t<107.3){const [rx,ry,sp]=globeRot(t);o.from=5;o.to=4;o.mix=seg(t,94.6,96.4);o.stag=.9;o.curl=2.6;o.MF=gridM(94.6).m;const s=E.io(seg(t,102.0,103.0));o.MT=M(5.35,lerp(0,-.4,s),0,1.0,rx,ry,0);o.size=lerp(4.7,3.1,E.io(seg(t,94.6,95.6)));o.hi=1-seg(t,94.6,95.4);o.alpha=1;o.dof=.25;o.focus=13.4;
      if(t>101.9){o.from=4;o.to=6;o.mix=seg(t,101.9,103.3);o.MF=o.MT;o.MT=M(0,0,0);o.curl=3.4;o.stag=.6;o.alpha=kf(t,[[102,1],[103.4,.5],[107.0,.4]]);o.dof=.6}
      G.mark=t>96.3&&t<102?new THREE.Vector3(...sph(CT,t)).applyMatrix4(M(5.35,0,0,1.0,rx,ry,0)).project(cam):null}
    else{o.from=0;o.to=1;o.mix=seg(t,108.5,109.5);o.stag=.6;o.curl=.35;o.grow=E.ioSine(seg(t,108.5,111.8));o.MF=M(5.05,-1.95,0);o.MT=leafM(108.5);o.accF=o.accT=1;o.size=2.7;o.alpha=kf(t,[[108.24,0],[108.27,1]]);o.dof=kf(t,[[108.5,2],[110.6,1.3,E.outCubic]])}
    return o}
  function sph(C,t){const i=t<97.75?0:t<99.15?1:t<100.55?2:3;const lo=C[i][0]*Math.PI/180,la=C[i][1]*Math.PI/180,r=3.92;return[r*Math.cos(la)*Math.sin(lo),r*Math.sin(la),r*Math.cos(la)*Math.cos(lo)]}
  const setP=(u,p)=>p.forEach((c,i)=>u.value[i].set(...c));
  function frame(t){
    t=clamp(t,0,DUR-.001);
    // mundos ativos
    let i=0;while(i<TR.length&&t>=TR[i].b)i++;const tr=i<TR.length&&t>=TR[i].a?TR[i]:null;
    let A=SC[i],B=tr?SC[i+1]:null;if(tr&&tr.k===7)[A,B]=[B,A];
    const o=particles(t);
    const draw=(x,tex,s)=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,W,H);s.draw(x,t);if(G.mark&&s===SC[9])ring(x,t);tex.needsUpdate=true};
    draw(xA,tA,A);if(B)draw(xB,tB,B);
    field.u.uT.value=t;field.u.uSeed.value=i*7.31;pass(field,rtN);
    // camada 3D
    R.setRenderTarget(rtS);R.setClearColor(0,0);R.clear();cam.position.set(0,0,Z0);cam.rotation.set(0,0,0);cam.updateMatrixWorld();
    if(o.alpha>0){const u=pm.uniforms;u.uFrom.value=o.from;u.uTo.value=o.to;u.uMix.value=o.mix;u.uStag.value=o.stag;u.uCurl.value=o.curl;u.uT.value=t;u.uSize.value=o.size;u.uDof.value=o.dof;u.uFocus.value=o.focus;u.uAlpha.value=o.alpha;u.uHi.value=o.hi;u.uAccF.value=o.accF;u.uAccT.value=o.accT;u.uGrow.value=o.grow;u.uShipA.value=o.ship;u.uMF.value.copy(o.MF);u.uMT.value.copy(o.MT);R.render(pS,cam)}
    if(t>58.35&&t<63.2){papers.update(t);R.render(papers.scene,cam)}
    if(o.alpha>0&&(A.glow||(B&&B.glow))){blur.u.t.value=rtS.texture;blur.u.d.value.set(1.7/480,0);pass(blur,b2);blur.u.t.value=b2.texture;blur.u.d.value.set(0,1.7/270);pass(blur,b1);comp.u.gA.value=A.glow||0;comp.u.gB.value=B?B.glow||0:0}else comp.u.gA.value=comp.u.gB.value=0;
    // composição
    const c=comp.u;setP(c.pA,A.pal);c.fxA.value.set(...A.fx,0);c.ordA.value=0;
    if(A===SC[0])c.fxA.value.w=E.inCubic(seg(t,14.0,15.8))*.9;
    if(A===SC[0]&&t>9.2&&t<11.6)c.ordA.value=1;
    if(B){setP(c.pB,B.pal);c.fxB.value.set(...B.fx,0);c.ordB.value=0}
    if(tr){c.uTr.value=tr.k===7?2:tr.k;const p=seg(t,tr.a,tr.b);c.uP.value=(tr.ez||E.lin)(p);c.uEdge.value=0;
      if(tr.k===2){c.uC.value.set(...tr.circ(t),0);c.uEdge.value=tr.edge(t)}
      if(tr.k===5)c.uC.value.set(tr.w0,0,0,0);if(tr.k===1)c.uDir.value.set(...tr.dir);
      if(tr.k===7){const e=E.ioQuint(p);c.uC.value.set(lerp(960,1465,E.io(p)),lerp(540,735,E.io(p)),lerp(1180,10,e)*(p>.96?1-seg(p,.96,1):1),0)}
    }else c.uTr.value=0;
    c.uT.value=t;pass(comp,rtC);
    // brilho: só nos mundos escuros
    const dark=kf(t,[[0,.9],[24.4,.9],[25.6,0],[36.8,0],[37.4,.25],[39.8,.25],[40.4,0],[77,0],[77.6,.35],[94.6,.35],[95.4,0],[107.2,0],[108.2,.9]]);
    const p=post.u;p.uT.value=t;p.uFade.value=E.io(seg(t,0,.8))*(1-E.io(seg(t,DUR-1.3,DUR-.1)));
    p.uZoom.value=kf(t,[[9.3,0],[10.1,.16],[11.1,0]])+kf(t,[[49.5,0],[49.95,.12],[50.4,0]])+HLz(t)+kf(t,[[65.75,0],[66.2,.10,E.inCubic],[66.5,0]])+kf(t,[[76.6,0],[77.35,.35],[77.8,0]])+kf(t,[[88.4,0],[89.7,.22],[91.1,0]]);
    p.uZc.value.set(.5,.5);if(t>88&&t<92)p.uZc.value.set(lerp(DOT[0]/W,.5,.3),.5);
    p.uChr.value=.10+kf(t,[[9.3,0],[10.2,.9],[11.2,0]])+shock(t)*1.2+kf(t,[[76.6,0],[77.3,1],[77.8,0]]);
    const s=shock(t);p.uShX.value=s*.010*Math.sin(t*83);p.uShY.value=s*.014*Math.cos(t*71);
    p.uGrain.value=.055;p.uVig.value=lerp(.16,.42,dark/.9);pass(post,null);
  }
  const HLz=t=>{let z=0;for(const a of [58.75,60,61.25])z+=t>=a-.25&&t<a+.5?.14*Math.exp(-Math.abs(t-a)*7):0;return z};
  const shock=t=>{let s=0;for(const [a,k] of [[66.25,1],[73.75,.7],[74.05,.5],[75.25,.7]])if(t>=a)s+=k*Math.exp(-(t-a)*7);return s};
  function ring(x,t){const m=G.mark,X=(m.x*.5+.5)*W,Y=(.5-m.y*.5)*H;const a=[96.3,97.75,99.15,100.55].filter(v=>v<=t).pop();const u=t-a;const al=1-E.inCubic(seg(t,101.6,101.9));
    x.save();x.globalAlpha=al;x.strokeStyle='#efe9dc';x.fillStyle='#efe9dc';for(const d of [0,.35]){const e=E.outCubic(clamp((u-d)/1.1));if(e<=0)continue;x.globalAlpha=al*(1-e);x.lineWidth=5;x.beginPath();x.arc(X,Y,20+e*120,0,7);x.stroke()}
    x.globalAlpha=al;x.beginPath();x.arc(X,Y,17*E.outBack(clamp(u/.4)),0,7);x.fill();x.restore()}
  function makePapers(){
    const words=['MEDO','CRIME','LOUCURA','AMEAÇA','PÂNICO','VENENO'],r=rng(1937);
    const tex=words.map((w,i)=>{const c=document.createElement('canvas');c.width=768;c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,768,1024);
      T(x,'O MEDO DIÁRIO',384,92,{t:0,mode:'none',fam:'OldS',size:72,align:'c',color:'#000'});x.fillStyle='#000';x.fillRect(40,112,688,4);x.fillRect(40,122,688,2);
      const red=i%3===1;if(red){x.fillStyle='#f00';x.fillRect(40,140,688,300)}
      justified(x,w,56,404,656,320,{color:red?'#fff':'#000',wf:()=>66});
      x.fillStyle='#000';const line=(X,Y,L)=>{for(let k=X;k<X+L-8;){const l=8+r()*34;x.fillRect(k,Y,Math.min(l,X+L-k),6);k+=l+7}};
      const pic=i%2;for(let cl=0;cl<4;cl++)for(let y=470;y<990;y+=15){if(pic&&cl>1&&y<760)continue;line(40+cl*176,y,160)}
      if(pic){for(let a=0;a<344;a+=8)for(let b=0;b<280;b+=8){const d=Math.hypot(a-172,b-140)/200+.12*Math.sin(a*.05+i)+.1*Math.cos(b*.07);const q=clamp(1-d)*4.6;x.beginPath();x.arc(392+a+(b/8%2)*4,470+b,q,0,7);x.fill()}}
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;return t});
    const g=new THREE.PlaneGeometry(4.2,5.6,24,2),scene=new THREE.Scene(),items=[];
    for(let i=0;i<54;i++){const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{t:{value:tex[i%6]},b:{value:0},f:{value:1}},
      vertexShader:`uniform float b;out vec2 v;out float s;void main(){v=uv;vec3 p=position;float a=p.x*.5;p.z+=sin(a*1.6+b)*.55+cos(p.y*.7+b*1.3)*.22;s=.80+.26*cos(a*1.6+b);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`precision highp float;in vec2 v;in float s;out vec4 o;uniform sampler2D t;uniform float f;void main(){vec2 u=gl_FrontFacing?v:vec2(1.-v.x,v.y);vec3 c=texture(t,u).rgb;float acc=clamp(c.r-c.g,0.,1.);float l=clamp(c.g*s*mix(.45,1.,f),0.,1.);o=vec4(1.,acc,max(l,0.),1.);}`});
      const q=new THREE.Mesh(g,m);const a=i*2.399,rad=5.2+r()*3.2;q.userData={a,rad,z:-i*2.1,sp:r()*2-1,ph:r()*6};scene.add(q);items.push(q)}
    return{scene,update(t){const e=t-58.4;const fly=e*15-48*(1-E.outCubic(seg(t,58.35,59.3)))+E.inCubic(seg(t,61.2,62.8))*60;for(const q of items){const u=q.userData;const z=u.z+fly-12;q.visible=z<15.5&&z>-70;
      const ang=u.a+t*.35;q.position.set(Math.cos(ang)*u.rad*1.25,Math.sin(ang)*u.rad*.82,z);q.rotation.set(-Math.sin(ang)*.55+Math.sin(t*1.2+u.ph)*.12,Math.cos(ang)*-.75+u.sp*.2,u.sp*.45+t*u.sp*.25);
      q.material.uniforms.b.value=t*2.2+u.ph;q.material.uniforms.f.value=clamp(1+(z+10)/45)}}}
  }
  return{frame,DUR};
}
