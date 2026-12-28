import {rng} from './util.js';
import {feature} from 'topojson-client';
import land from 'world-atlas/land-110m.json';
export const N=124000, PEOPLE=31000, GX=248, GY=125;
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// amostra pontos dentro do que foi pintado de branco
function sample(c,n,r){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,ok=[];
  for(let i=0;i<w*h;i++)if(d[i*4]>127)ok.push(i);const o=new Float32Array(n*2);
  for(let k=0;k<n;k++){const i=ok[(r()*ok.length)|0];o[k*2]=i%w+r();o[k*2+1]=((i/w)|0)+r()}return o}
// Folha de cannabis paramétrica: 7 folíolos lanceolados e serrilhados
export function leaf(n,r){
  const L=[[0,1,.118],[.50,.90,.105],[-.50,.90,.105],[1.02,.68,.088],[-1.02,.68,.088],[1.72,.36,.062],[-1.72,.36,.062]];
  const area=L.map(l=>l[1]*l[2]),tot=area.reduce((a,b)=>a+b);const o=new Float32Array(n*4);
  for(let k=0;k<n;k++){
    let x,y,z,v;
    if(r()<.035){const s=r();x=.05*Math.sin(s*2.2)+(r()-.5)*.018;y=-s*.62;z=-.12*s*s;v=.85}
    else{let u=r()*tot,j=0;while(u>area[j]&&j<6){u-=area[j];j++}
      const [th,len,wd]=L[j];let s,q,g=0;
      const prof=s=>Math.pow(Math.sin(Math.PI*Math.pow(s,.74)),1.15);
      do{s=r();q=r()*2-1}while(r()>prof(s)*1.02+.02);
      const teeth=15,f=(s*teeth)%1,ser=1-.24*f;           // serrilha apontando para a ponta
      const side=q<0?-1:1;let aq=Math.abs(q);v=.12+.10*r();
      const pick=r();
      if(pick<.13){aq=r()*.035;v=1}                         // nervura central
      else if(pick<.40){const k0=Math.floor(s*teeth);aq=r();s=(k0+.12+aq*.86)/teeth;v=.62;if(s>=1)s=.99} // nervuras laterais
      else if(pick<.56){aq=.93+.07*r();v=.85}               // contorno
      const hw=wd*prof(Math.min(s,.999))*(pick>=.13&&pick<.40?.92:ser);
      const lx=side*aq*hw,ly=.03+s*len;
      const droop=-.16*s*s*(1+Math.abs(th)*.35),fold=.35*Math.abs(lx);
      x=lx*Math.cos(th)+ly*Math.sin(th);y=-lx*Math.sin(th)+ly*Math.cos(th);z=droop+fold;}
    o.set([x*5.6,(y-.30)*5.6,z*5.6,v],k*4)}
  return o}
function globe(n,r){
  const w=1440,h=720,c=cv(w,h),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';
  const g=feature(land,land.objects.land);const polys=[];
  (g.features||[g]).forEach(f=>{const G=f.geometry;(G.type==='Polygon'?[G.coordinates]:G.coordinates).forEach(p=>polys.push(p))});
  // desenrola a longitude para polígonos que cruzam o antimeridiano
  for(const p of polys)for(const off of [-360,0,360]){x.beginPath();for(const ring of p){let prev=null,add=0;ring.forEach(([lo,la],i)=>{if(prev!==null&&Math.abs(la)<89){if(lo-prev>180)add-=360;else if(lo-prev<-180)add+=360}prev=lo;const X=(lo+add+off+180)*4,Y=(90-la)*4;i?x.lineTo(X,Y):x.moveTo(X,Y)})}x.fill('evenodd')}
  const d=x.getImageData(0,0,w,h).data;const o=new Float32Array(n*4);
  for(let k=0;k<n;){const z=r()*2-1,lo=r()*Math.PI*2-Math.PI,la=Math.asin(z);
    const X=Math.min(w-1,((lo*180/Math.PI+180)*4)|0),Y=Math.min(h-1,((90-la*180/Math.PI)*4)|0);const L=d[(Y*w+X)*4]>127;
    if(!L&&r()>.16)continue;const R=3.9*(L?1.006:1);
    o.set([R*Math.cos(la)*Math.sin(lo),R*z,R*Math.cos(la)*Math.cos(lo),L?1:0],k*4);k++}
  return o}
function ship(){ // galeão visto de lado, desenhado em silhueta
  const c=cv(900,760),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,900,760);x.fillStyle='#fff';x.strokeStyle='#fff';
  x.beginPath();x.moveTo(90,520);x.lineTo(120,560);x.quadraticCurveTo(150,660,240,672);x.lineTo(660,672);x.quadraticCurveTo(760,655,800,540);x.lineTo(812,455);x.lineTo(700,470);x.lineTo(690,540);x.quadraticCurveTo(450,585,230,552);x.lineTo(225,520);x.closePath();x.fill();
  x.lineWidth=7;for(const [mx,top] of [[285,150],[465,70],[640,170]]){x.beginPath();x.moveTo(mx,560);x.lineTo(mx,top);x.stroke()}
  const sail=(mx,y,w,h)=>{x.beginPath();x.moveTo(mx-w/2,y);x.lineTo(mx+w/2,y);x.quadraticCurveTo(mx+w/2-16,y+h*.6,mx+w/2+12,y+h);x.quadraticCurveTo(mx-10,y+h-26,mx-w/2-12,y+h);x.quadraticCurveTo(mx-w/2-30,y+h*.5,mx-w/2,y);x.fill()};
  sail(285,190,96,92);sail(285,296,132,170);sail(465,112,104,96);sail(465,222,150,128);sail(465,364,166,140);sail(640,208,88,86);sail(640,306,118,160);
  x.lineWidth=4;x.beginPath();x.moveTo(95,525);x.lineTo(5,440);x.moveTo(20,452);x.lineTo(285,160);x.moveTo(285,160);x.lineTo(465,80);x.lineTo(640,175);x.lineTo(805,460);x.stroke();
  return c}
export function build(titleCanvas,numCanvas){
  const r=rng(1830);const lf=leaf(N,rng(7)),gl=globe(N,rng(61));
  const ts=sample(titleCanvas,N,rng(5)),title=new Float32Array(N*4);
  for(let i=0;i<N;i++){title[i*4]=(ts[i*2]-960)/100;title[i*4+1]=(540-ts[i*2+1])/100}
  const ns=17000,ss=sample(ship(),ns,rng(9)),sh=new Float32Array(N*4);
  const grid=new Float32Array(N*4),rnd=new Float32Array(N*4);
  const nd=numCanvas.getContext('2d').getImageData(0,0,1920,1080).data;
  // ordem embaralhada: cada um dos 31.000 pontos da grade usa um índice qualquer
  const idx=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=(r()*(i+1))|0;[idx[i],idx[j]]=[idx[j],idx[i]]}
  for(let k=0;k<N;k++){const i=idx[k];const q=k%PEOPLE,gx=q%GX,gy=(q/GX)|0;
    const X=(gx+.5)*1920/GX,Y=(gy+.5)*1080/GY;const on=nd[((Y|0)*1920+(X|0))*4]>127;
    grid.set([(X-960)/100,(540-Y)/100,k<PEOPLE?1:0,on?1:0],i*4)}
  for(let i=0;i<N;i++){rnd.set([r(),r(),r(),r()],i*4);if(i<ns)sh.set([(ss[i*2]-450)/145,(660-ss[i*2+1])/145,1,0],i*4)}
  return {aLeaf:lf,aGlobe:gl,aTitle:title,aShip:sh,aGrid:grid,aRnd:rnd}}
