import {E,clamp,lerp,seg,kf,rng} from './util.js';
import {T,justified,year,width,setFont} from './type.js';
export const DUR=122.5, BEAT=.625;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const C={ink:'#0a0908',night:'#07090a',bone:'#efe9dc',red:'#d8281c',green:'#58b947',sea:'#05171d',seaF:'#a9d6d8',
  rag:'#bfccd0',iron:'#231713',blood:'#b0201a',white:'#eef0ec',pulp:'#f6bf1c',pulpI:'#140d06',leaf:'#36ad4b',forest:'#05200e'};
// paleta por mundo: fundo, frente (partículas/papel), tinta, acento
const P=(...a)=>a.map(hex);
const rise=(c,s,x,y,o)=>T(c,s,x,y,{mode:'rise',...o});
const drift=(c,t,a,b,k=.03)=>{const s=1+k*(t-a)/(b-a);c.translate(960,540);c.scale(s,s);c.translate(-960,-540)};
const circle=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()};
const small=(c,t,s,x,y,o)=>T(c,s,x,y,{mode:'fade',size:34,w:100,k:500,stag:.006,dur:.6,t,...o});

/* ---------- 0  abertura + título ---------- */
export const TITLE={s:'PROIBIDA',x:110,y:700,W:1700,size:440};
export function drawTitleStatic(c,col='#fff'){justified(c,TITLE.s,TITLE.x,TITLE.y,TITLE.W,TITLE.size,{wf:()=>78,color:col})}
function s0(c,t){
  const o={t,size:158,w:74,color:C.bone,track:-.012};
  rise(c,'A planta',120,560,{...o,in:3.3,out:5.9});
  rise(c,'nunca mudou.',120,708,{...o,in:3.5,out:5.95});
  rise(c,'Mudou quem',120,486,{...o,in:6.45,out:9.1});
  rise(c,'a lei queria',120,634,{...o,in:6.6,out:9.15});
  rise(c,'alcançar.',120,782,{...o,in:6.75,out:9.2,color:C.red});
  if(t>10.8){
    c.save();drift(c,t,10,16,.05);
    const a=E.outCubic(seg(t,10.9,11.7))*(1-E.inCubic(seg(t,14.2,14.9))),wv=E.io(seg(t,11.5,12.3))*(1-E.io(seg(t,13.7,14.4)));
    c.globalAlpha=a;
    justified(c,TITLE.s,TITLE.x,TITLE.y,TITLE.W,TITLE.size,{color:C.bone,wf:i=>lerp(78,62+60*Math.exp(-Math.pow((i-((t-11.4)*3.6-1))/1.35,2)),wv)});
    c.globalAlpha=1;
    small(c,t,'A história da maconha e de quem a lei escolheu punir',960,806,{size:46,in:11.6,out:14.0,align:'c',color:C.bone});
    c.restore();
  }
}
/* ---------- 1  atlântico ---------- */
function s1(c,t){
  c.save();drift(c,t,15,26);
  const o={t,size:122,w:76,color:C.bone,track:-.01};
  rise(c,'Cruzou o Atlântico',120,246,{...o,in:16.2,out:20.1});
  rise(c,'com africanos escravizados.',120,370,{...o,in:16.45,out:20.15});
  const W=[['DIAMBA',20.5],['LIAMBA',21.55],['MACONHA',22.6]];
  W.forEach(([w,a],i)=>{const b=i<2?W[i+1][1]:26.5;if(t<a-.05||t>b+.35)return;
    const e=E.outExpo(seg(t,a,a+.8)),q=E.inCubic(seg(t,b-.12,b+.2));c.save();c.beginPath();c.rect(0,90,1920,372);c.clip();c.globalAlpha=1-q*(i<2?1:0);
    justified(c,w,120,440+(1-e)*380-q*(i<2?330:0),1680,430,{color:i===2?C.seaF:C.bone,wf:k=>lerp(62,95,.5+.5*Math.sin((t-a)*2.6-k*.9)*e)});c.restore()});
  small(c,t,'A planta e os nomes dela vieram juntos, do quimbundo de Angola.',120,532,{size:40,in:20.9,color:C.seaF});
  c.restore();
}
/* ---------- 2  Rio, 1830 ---------- */
function bigYear(c,t,a,from,to,color,shrinkAt,label,label2){
  const e=E.ioQuint(seg(t,shrinkAt,shrinkAt+.95));
  const S=lerp(1,.155,e),x=lerp(96,120,e),y=lerp(812,176,e);
  c.save();c.translate(x,y);c.scale(S,S);year(c,from,to,0,0,960,t,a,{color,spin:1,enter:1});c.restore();
  if(label)small(c,t,label,lerp(120,410,e),lerp(924,132,e),{size:lerp(52,36,e),in:a+.7,color,k:700});
  if(label2)small(c,t,label2,lerp(120,410,e),lerp(980,176,e),{size:lerp(44,32,e),in:a+.85,color});
}
function s2(c,t){
  const L=E.outCubic(seg(t,27.6,29)),rot=E.ioQuint(seg(t,35.5,36.5));
  // pautas do papel que giram e viram grades
  const n=14,cell=1920/14;c.save();c.translate(960,540);c.rotate(rot*Math.PI/2);
  for(let i=0;i<n;i++){const y0=lerp(-300+i*85,-960+(i+.5)*cell,rot),len=lerp(1680,1500,rot)*E.outExpo(seg(t,27.6+i*.035,28.9+i*.035));
    const w=lerp(1.6,15,E.inCubic(rot));c.globalAlpha=lerp(.33,1,rot);c.fillStyle=rot>.02?C.ink:C.iron;c.fillRect(-lerp(840,750,rot),y0-w/2,len,w)}
  c.restore();
  c.save();c.globalAlpha=1-E.inCubic(seg(t,35.4,35.95));drift(c,t,25,37,.025);
  bigYear(c,t,25.2,1530,1830,C.iron,27.5,'Rio de Janeiro','Câmara Municipal, 4 de outubro');
  const f={t,fam:'Fell',mode:'ink',dur:.45,stag:.032,size:150,color:C.iron,ease:E.outCubic,stagO:.004,durO:.35};
  T(c,'Fica proibido vender',120,480,{...f,in:28.2,out:32.4});
  const w=T(c,'e usar o ',120,650,{...f,in:28.85,out:32.4})||width(c,'e usar o ',f);
  const w0=width(c,'e usar o ',f),w1=width(c,'pito do pango.',f);
  T(c,'pito do pango.',120+w0,650,{...f,in:29.1,out:32.4});
  // círculo a pena
  const k=E.io(seg(t,30.0,30.9)),ko=1-seg(t,32.3,32.6);
  if(k>0&&ko>0){c.save();c.globalAlpha*=ko;c.strokeStyle=C.blood;c.lineWidth=6;c.lineCap='round';c.beginPath();const cx=120+w0+w1/2,cy=612;
    for(let i=0;i<=120*k;i++){const a=-2.5+i/120*7.0,rr=1+.035*Math.sin(a*2.3)+i*.0004;const X=cx+Math.cos(a)*(w1/2+62)*rr,Y=cy+Math.sin(a)*112*rr;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke();c.restore()}
  T(c,'a maconha',120+w0+w1/2,828,{t,fam:'Fell',it:1,mode:'ink',size:92,dur:.4,stag:.03,align:'c',color:C.blood,in:30.7,out:32.4,durO:.35,ease:E.outCubic});
  // duas penas
  const g=E.ioQuint(seg(t,34.0,34.9));
  c.save();c.globalAlpha*=lerp(1,.28,g);
  small(c,t,'Quem vendia',120,430,{size:52,k:700,in:32.8,color:C.iron});
  rise(c,'20 mil-réis',120,640,{t,size:210,w:62,color:C.iron,in:32.9});
  small(c,t,'de multa',120,716,{size:52,in:33.2,color:C.iron});c.restore();
  const X=1010;
  small(c,t,'Escravizados e outros que fumavam',X,430,{size:50,w:92,k:700,in:33.5,color:C.blood});
  rise(c,'3 dias',X,lerp(640,700,g),{t,size:lerp(210,330,g),w:lerp(62,70,g),color:C.blood,in:33.6});
  rise(c,'de cadeia',X,lerp(810,930,g),{t,size:lerp(150,214,g),w:lerp(62,66,g),color:C.blood,in:33.8});
  c.restore();
}
/* ---------- 3  grades ---------- */
function s3(c,t){c.save();drift(c,t,36.5,41,.04);
  const o={t,size:178,w:74,color:C.bone,track:-.012,align:'c'};
  rise(c,'A lei já sabia',960,520,{...o,in:37.05});rise(c,'quem prender.',960,694,{...o,in:37.3,color:C.red});c.restore()}
/* ---------- 4  Washington, 1915 / página CIÊNCIA ---------- */
function wall(c,t,word,col,a){
  const h=172;for(let r=0;r<7;r++){const e=E.outExpo(seg(t,a+r*.05,a+r*.05+.8));if(e<=0)continue;
    const dir=r%2?1:-1,y=154+r*h,cw=600;let x=-900+dir*((t-46)*26)+(r%3)*130;
    c.save();c.beginPath();c.rect(0,y-h+20,1920,h);c.clip();
    for(let k=0;k<6;k++)justified(c,word,x+k*(cw+36),y+(1-e)*h,cw,186,{color:col,wf:()=>78});c.restore()}
}
function s4(c,t){
  c.save();drift(c,t,40,47,.03);
  const k=1-E.inCubic(seg(t,46.0,46.4));c.globalAlpha=k;
  if(k>0)bigYear(c,t,40.6,1830,1915,C.ink,42.9,'Washington','2º Congresso Científico Pan-Americano');
  c.globalAlpha=1;
  const o={t,size:70,w:92,k:500,color:C.ink,stag:.008,out:45.9,stagO:.002};
  rise(c,'O médico Rodrigues Dória culpa a “raça preta”,',120,400,{...o,in:43.35});
  rise(c,'que chama de',120,492,{...o,in:43.55});
  const q={t,fam:'OldS',it:1,mode:'rise',size:290,color:C.ink,stag:.016,out:45.95,stagO:.004,top:1.0,bot:1.4};
  T(c,'selvagem',104,744,{...q,in:43.9});T(c,'e ignorante',104,984,{...q,in:44.1});
  c.restore();
  if(t>46.1)wall(c,t,'CIÊNCIA',C.ink,46.15);
}
export const lens=t=>{ // trajetória da lente
  const x=kf(t,[[46.9,1500],[48.1,560,E.ioSine],[49.2,1180,E.ioSine],[49.7,960,E.ioSine]]),y=kf(t,[[46.9,330],[48.1,470,E.ioSine],[49.2,690,E.ioSine],[49.7,540,E.ioSine]]);
  const R=kf(t,[[46.9,0],[47.6,265,E.outBack],[49.35,285,E.ioSine],[50.35,1240,E.ioQuint]]);return [x,y,R]};
function s5(c,t){
  if(t<51){c.save();c.globalAlpha=1-E.inCubic(seg(t,50.1,50.5));wall(c,t,'RACISMO',C.bone,46.15);c.restore()}
  if(t<50.3)return;
  c.save();drift(c,t,50,54,.03);
  [[1932,120,50.45,'entra na lista federal','de entorpecentes'],[1938,990,50.95,'é proibida','em todo o Brasil']].forEach(([y,x,a,l1,l2],i)=>{
    c.save();year(c,i?1932:1915,y,x-8,600,458,t,a,{color:i?C.ink:C.bone,enter:1});c.restore();
    rise(c,l1,x,706,{t,size:76,w:84,k:700,color:i?C.ink:C.bone,in:a+.45,stag:.01});rise(c,l2,x,790,{t,size:76,w:84,k:700,color:i?C.ink:C.bone,in:a+.55,stag:.01})});
  c.restore();
}
/* ---------- 6  EUA, 1937 ---------- */
const HL=[['MEDO',58.75],['CRIME',60],['LOUCURA',61.25]];
export const STAMP=[960,540,430];
function s6(c,t){
  c.save();drift(c,t,52.5,68,.03);
  if(t<55.4){c.save();c.globalAlpha=1-E.inCubic(seg(t,54.75,55.1));bigYear(c,t,52.9,1915,1937,C.pulpI,60,'Enquanto isso, nos Estados Unidos');c.restore()}
  // CANNABIS -> MARIHUANA
  if(t>55&&t<59){
    small(c,t,'Nas farmácias, o nome era',120,330,{size:62,k:700,in:55.15,out:56.35,stagO:.002,durO:.3,color:C.pulpI});
    small(c,t,'Na campanha do medo, virou',120,330,{size:62,k:700,in:56.95,out:58.05,stagO:.002,durO:.3,color:C.pulpI});
    const A='CANNABIS ',B='MARIHUANA',f=i=>seg(t,56.55+i*.055,57.05+i*.055);
    const e=E.outExpo(seg(t,55.2,56)),ex=E.inCubic(seg(t,58.35,58.7));
    c.save();c.beginPath();c.rect(0,360,1920,420);c.clip();
    // as duas palavras têm larguras diferentes: interpola posição e largura de cada letra
    const wv=i=>lerp(70,92,.5+.5*Math.sin(t*2.4-i*.8)),g=E.io(seg(t,56.55,57.5)),yy=730+(1-e)*420-ex*420;
    const la=justified(c,'CANNABIS',120,0,1680,440,{wf:wv,dry:1}),lb=justified(c,B,120,0,1680,440,{wf:wv,dry:1});la.push({x:1800,a:0});
    for(let i=0;i<9;i++){const k=f(i),ch=k<.5?A[i]:B[i];if(ch===' ')continue;const x=lerp(la[i].x,lb[i].x,g),a=lerp(la[i].a,lb[i].a,g),q=Math.abs(Math.cos(k*Math.PI));if(a<2)continue;
      const kx=setFont(c,{size:440,w:wv(i),k:900}),m=c.measureText(ch).width*kx;
      c.save();c.fillStyle=k<.5?C.pulpI:C.red;c.translate(x+a/2,yy-150*(1-q));c.scale(kx*a/m,Math.max(.02,q));c.textAlign='center';c.fillText(ch,0,0);c.restore()}
    c.restore();
  }
  c.restore();
  HL.forEach(([w,a],i)=>{const b=a+1.25;if(t<a||t>b+.05)return;const e=E.outExpo(seg(t,a,a+.55)),q=E.inExpo(seg(t,b-.3,b));
    c.save();c.translate(960,540);const s=lerp(1.9,1,e)*(1+.05*(t-a))+q*2.5;c.scale(s,s);c.globalAlpha=clamp(e*2)*(1-q);
    const W=1560;justified(c,w,-W/2,165,W,i===0?560:480,{color:i%2?C.red:C.pulpI,wf:()=>80});c.restore()});
  if(t>62.2&&t<66.6){c.save();drift(c,t,62,67,.03);
    const o={t,fam:'OldS',mode:'rise',size:128,color:C.pulpI,stag:.011,out:65.25,stagO:.002,durO:.4,bot:1.35};
    T(c,'“um dos nossos degenerados',120,420,{...o,in:62.55});T(c,'moradores de língua',120,590,{...o,in:62.75});T(c,'espanhola”',120,760,{...o,in:62.95});
    small(c,t,'Carta do editor de um jornal do Colorado, levada pelo governo',120,898,{size:42,k:700,in:63.4,out:65.2,color:C.pulpI,stagO:.001,durO:.35});
    small(c,t,'às audiências do Congresso, em 1937.',120,950,{size:42,k:700,in:63.5,out:65.2,color:C.pulpI,stagO:.001,durO:.35});c.restore()}
  // carimbo
  if(t>65.75){const e=E.inQuint(seg(t,65.75,66.25)),s=lerp(3.4,1,e)*(t>66.25?1+.03*Math.exp(-(t-66.25)*9)*Math.sin((t-66.25)*50):1);const [x,y,R]=STAMP;
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.14);c.globalAlpha=seg(t,65.9,66.1);
    circle(c,0,0,R,C.red);c.globalAlpha*=1-E.ioSine(seg(t,66.72,66.95));c.strokeStyle=C.pulp;c.lineWidth=7;c.beginPath();c.arc(0,0,R-26,0,7);c.stroke();
    c.beginPath();c.rect(-R,-92,2*R,184);c.save();c.clip();justified(c,'PROIBIDA',-R+62,76,2*R-124,212,{color:C.pulp,wf:()=>70});c.restore();
    c.fillStyle=C.pulp;c.fillRect(-R+62,-104,2*R-124,6);c.fillRect(-R+62,98,2*R-124,6);
    T(c,'Marihuana',0,-190,{t,mode:'none',size:66,w:90,k:700,align:'c',color:C.pulp});T(c,'Tax Act',0,-126,{t,mode:'none',size:66,w:90,k:700,align:'c',color:C.pulp});
    T(c,'1937',0,196,{t,mode:'none',size:104,w:80,align:'c',color:C.pulp});c.restore()}
}
/* ---------- 7  ONU 1961 / guerra 1971 ---------- */
export const QZ={x:0,y:0};
function s7(c,t){
  c.save();drift(c,t,67,73,.03);
  if(t<71.2){c.save();c.globalAlpha=1-E.inCubic(seg(t,70.7,71.05));
    year(c,1937,1961,104,560,560,t,67.6,{color:C.ink,enter:1});
    const o={t,size:88,w:82,k:700,color:C.bone,stag:.012};
    rise(c,'A proibição vira',120,690,{...o,in:68.5});rise(c,'tratado da ONU.',120,786,{...o,in:68.65});c.restore()}
  if(t>70.9&&t<73.5){c.save();c.globalAlpha=1-E.inCubic(seg(t,73.1,73.35));
    year(c,1961,1971,104,560,560,t,71.05,{color:C.ink,enter:1});
    const o={t,size:88,w:82,k:700,color:C.bone,stag:.012};
    rise(c,'Nixon chama o abuso de drogas de',120,690,{...o,in:71.6});rise(c,'“inimigo público número um”.',120,786,{...o,in:71.75});c.restore()}
  c.restore();
  if(t>73.3){
    const z=E.inExpo(seg(t,76.3,77.7)),Z=Math.exp(z*Math.log(60));
    // centro do olho do Q na segunda linha
    const qy=930-150;const pos=justified(c,'A QUEM?',110,930,1700,430,{wf:()=>74,color:C.bone,dry:1})[2];
    const qx=pos.x+pos.a*.488;QZ.x=qx;QZ.y=qy;
    c.save();c.translate(lerp(qx,960,E.io(seg(t,76.3,77.5))),lerp(qy,540,E.io(seg(t,76.3,77.5))));c.scale(Z,Z);c.translate(-qx,-qy);
    const pulse=i=>1+.025*Math.exp(-((t-73.75)%BEAT)*7);
    const e=E.outExpo(seg(t,73.6,74.3));c.save();c.beginPath();c.rect(0,120,1920,400);c.clip();
    justified(c,'GUERRA',110,480+(1-e)*430,1700,470,{color:C.ink,wf:i=>lerp(118,80,e),fx:()=>({sy:pulse()})});c.restore();
    const e2=E.outExpo(seg(t,73.95,74.6)),q=E.inCubic(seg(t,75.0,75.25));
    c.save();c.beginPath();c.rect(0,560,1920,460);c.clip();
    if(q<1)justified(c,'ÀS DROGAS',110,930+(1-e2)*470-q*470,1700,430,{color:C.ink,wf:()=>74});
    const e3=E.outExpo(seg(t,75.15,75.85));
    if(e3>0){justified(c,'A QUEM?',110,930+(1-e3)*470,1700,430,{color:C.bone,wf:()=>74})}
    c.restore();c.restore();
  }
}
/* ---------- 8  dados ---------- */
export const DOT=[470,540,190];
function s8(c,t){
  if(t<84.4){
    c.save();drift(c,t,77.5,84,.02);
    const o={t,size:118,w:78,color:C.bone,track:-.01,out:82.9,stagO:.004};
    rise(c,'O uso é parecido.',120,222,{...o,in:78.0});rise(c,'A prisão, não.',120,342,{...o,in:78.9,color:C.red});
    const R=92,g=208;const row=(y,n,a,col)=>{for(let i=0;i<Math.ceil(n);i++){const e=E.outBack(seg(t,a+i*.13,a+i*.13+.6))*(1-E.inCubic(seg(t,82.75+i*.04,83.15+i*.04)));if(e<=0)continue;
        c.save();const f=Math.min(1,n-i);c.beginPath();c.rect(212-R+i*g-(f<1?0:20),y-R-20,2*R*f+(f<1?0:40),2*R+40);c.clip();circle(c,212+i*g,y,R*e,col);c.restore()}};
    row(520,1,79.4,C.bone);row(748,3.64,80.1,C.red);
    small(c,t,'pessoas brancas',340,534,{size:46,k:700,in:79.6,out:82.8,color:C.bone});
    rise(c,'3,6×',1010,784,{t,size:260,w:70,color:C.red,in:80.4,out:82.85});
    small(c,t,'a chance de prisão de uma pessoa branca,',1016,896,{size:39,k:700,in:80.9,out:82.8,color:C.red});small(c,t,'por posse de maconha',1016,944,{size:39,k:700,in:80.95,out:82.8,color:C.red});
    small(c,t,'pessoas negras',120,896,{size:46,k:700,in:80.5,out:82.8,color:C.red});
    small(c,t,'Estados Unidos, 2010 a 2018. Fonte: ACLU, 2020.',120,992,{size:32,in:80.9,out:82.8,color:'#a9a498'});
    c.restore();
  }
  if(t>83.4&&t<89.4){
    const o={t,size:98,w:80,k:700,color:C.bone,stag:.012,out:88.05,stagO:.003};
    rise(c,'Uma pessoa negra',800,404,{...o,k:900,in:83.9});
    rise(c,'tratada como traficante',800,518,{...o,in:84.6,color:C.red});
    rise(c,'onde uma branca seria',800,632,{...o,in:85.5});rise(c,'tratada como usuária.',800,746,{...o,in:85.65});
  }
  if(t>91.6){const e=E.outExpo(seg(t,91.7,92.4))*(1-E.inCubic(seg(t,94.5,94.9)));c.fillStyle=C.night;c.fillRect(0,1080-150*e,1920,150);
    c.save();c.beginPath();c.rect(0,1080-150*e,1920,150);c.clip();c.translate(0,150*(1-e));
    T(c,'Cada ponto é uma dessas 31 mil pessoas.',120,1006,{t,mode:'none',size:50,w:92,k:700,color:C.bone});
    T(c,'São Paulo, 2010 a 2020. Estimativa do Insper.',1800,1006,{t,mode:'none',size:34,w:100,k:500,align:'r',color:'#a9a498'});c.restore()}
}
export function drawNum(c){justified(c,'31 MIL',150,715,1620,520,{color:'#fff',wf:()=>76})}
/* ---------- 9  hoje ---------- */
const LIST=[['Uruguai','2013','O primeiro país a legalizar',96.3],['Canadá','2018','Legaliza o uso adulto em todo o país',97.7],['ONU','2020','Tira a planta da lista das mais perigosas',99.1],['Alemanha','2024','Libera a posse e o cultivo para uso próprio',100.5]];
function s9(c,t){
  if(t<102.6){
    const pos=kf(t,[[97.4,0],[98.1,1,E.ioQuint],[98.8,1],[99.5,2,E.ioQuint],[100.2,2],[100.9,3,E.ioQuint]]),ex=E.inCubic(seg(t,101.9,102.4));
    c.save();c.globalAlpha=1-ex;
    LIST.forEach(([n,y,d,a],i)=>{const k=i-pos,f=clamp(1-Math.abs(k)),en=E.outExpo(seg(t,96.0+i*.07,96.9+i*.07));if(Math.abs(k)>2.6)return;
      const yy=600+Math.sign(k)*(Math.min(1,Math.abs(k))*(k<0?285:250)+Math.max(0,Math.abs(k)-1)*165)+(1-en)*300;const s=lerp(.52,1,E.io(f));
      c.save();c.globalAlpha*=en*lerp(.38,1,f)*clamp(2.6-Math.abs(k));c.translate(120,yy);c.scale(s,s);
      T(c,y,0,-172,{t,mode:'none',size:64,w:100,k:700,color:C.forest});T(c,n,-6,0,{t,mode:'none',size:230,w:lerp(62,76,f),color:f>.5?C.bone:C.forest});
      c.globalAlpha*=clamp(f*3-2);T(c,d,0,98,{t,mode:'none',size:46,w:92,k:700,color:C.forest});c.restore()});
    c.restore();
  }
  if(t>102.2&&t<105.6){c.save();drift(c,t,102,106,.03);const o={t,out:104.95,stagO:.004,durO:.4};
    rise(c,'40 g',90,740,{...o,size:620,w:66,color:C.bone,in:102.35,stag:.05});
    small(c,t,'Brasil, STF, 2024',120,220,{...o,size:52,k:700,in:102.4,color:C.forest});
    rise(c,'Portar até isso',1110,464,{...o,size:96,w:82,k:700,color:C.forest,in:102.75,stag:.008});rise(c,'para uso pessoal',1110,572,{...o,size:96,w:82,k:700,color:C.forest,in:102.85,stag:.008});
    rise(c,'deixa de ser crime.',1110,680,{...o,size:96,w:82,k:700,color:C.forest,in:102.9,stag:.008});c.restore()}
  if(t>104.9){c.save();drift(c,t,105,108.5,.03);
    small(c,t,'Brasil, Anvisa, 2026',120,330,{size:52,k:700,in:105.15,color:C.forest});
    const o={t,size:150,w:76,color:C.bone,track:-.01};
    rise(c,'O cultivo medicinal',120,520,{...o,in:105.2});rise(c,'passa a ter regra.',120,672,{...o,in:105.35});
    small(c,t,'Vender e plantar por conta própria seguem proibidos.',120,782,{size:46,k:700,in:105.7,color:C.forest});c.restore()}
}
/* ---------- 10  fim ---------- */
function s10(c,t){
  const o={t,size:158,w:74,color:C.bone,track:-.012};
  rise(c,'A planta',120,560,{...o,in:110.0,out:112.1});rise(c,'nunca mudou.',120,708,{...o,in:110.15,out:112.15});
  rise(c,'A lei começou',120,560,{...o,in:112.6,out:114.7});rise(c,'a mudar.',120,708,{...o,in:112.75,out:114.75});
  rise(c,'Falta reparar',120,560,{...o,in:115.2});rise(c,'quem ela puniu.',120,708,{...o,in:115.35,color:C.green});
  const S=['Fontes: Código de Posturas do Rio de Janeiro (1830); R. Dória, “Os fumadores de maconha” (1915);','Decreto 20.930/1932; Decreto-Lei 891/1938; audiências do Marihuana Tax Act (1937); ACLU (2020);','Insper; UNODC (2020); STF, RE 635.659 (2024); Anvisa, RDC 1.013/2026.'];
  S.forEach((s,i)=>small(c,t,s,120,900+i*38,{size:27,in:117.0+i*.08,stag:.001,color:'#8f8b80'}));
}
const WORLD=(a,b,draw,pal,fx,glow=0)=>({a,b,draw,pal,fx,glow});
// fx: fumaça, papel, desgaste
export const SC=[
  WORLD(0,16.4,s0,P(C.night,'#efe9dc','#000000',C.green),[.55,0,0],.28),
  WORLD(14.4,26.4,s1,P(C.sea,C.seaF,'#000000',C.green),[.9,0,0],.7),
  WORLD(24.4,37.6,s2,P(C.rag,C.iron,C.iron,C.blood),[0,1,.8]),
  WORLD(36.5,40.9,s3,P(C.ink,C.bone,'#000000',C.red),[.25,0,0]),
  WORLD(39.8,50.4,s4,P(C.white,C.ink,C.ink,C.red),[0,.45,.35]),
  WORLD(46.8,53.4,s5,P(C.red,C.bone,C.ink,C.ink),[0,.35,.2]),
  WORLD(52.2,67.9,s6,P(C.pulp,'#fdf2cf',C.pulpI,C.red),[0,.8,.7]),
  WORLD(67.1,78.1,s7,P(C.red,C.ink,C.ink,C.bone),[0,.35,.2]),
  WORLD(76.5,96.2,s8,P(C.night,C.bone,'#000000',C.red),[.12,0,0],.35),
  WORLD(94.6,108.3,s9,P(C.leaf,C.forest,C.forest,C.bone),[0,.3,.15]),
  WORLD(107.0,DUR,s10,P(C.night,'#efe9dc','#000000',C.green),[.55,0,0],.28),
];
// transição i: do mundo i para o i+1
export const TR=[
  {a:14.4,b:16.4,k:3,ez:E.ioSine},
  {a:24.4,b:26.4,k:1,ez:E.ioSine,dir:[0.15,-1]},
  {a:36.5,b:37.35,k:5,ez:E.io,w0:.109},
  {a:39.8,b:40.9,k:6,ez:E.lin},
  {a:46.9,b:50.35,k:2,circ:lens,edge:t=>1-seg(t,49.6,50.2)},
  {a:52.2,b:53.3,k:4,ez:E.ioSine},
  {a:66.95,b:67.8,k:2,circ:t=>[STAMP[0],STAMP[1],t<66.95?0:kf(t,[[66.95,STAMP[2]],[67.8,1250,E.ioQuint]])],edge:()=>0},
  {a:76.5,b:77.72,k:2,circ:t=>{const z=Math.exp(E.inExpo(seg(t,76.3,77.7))*Math.log(60));const m=E.io(seg(t,76.3,77.5));return [lerp(QZ.x,960,m),lerp(QZ.y,540,m),kf(t,[[76.5,0],[77.05,34,E.outCubic],[77.6,34]])*z]},edge:()=>0},
  {a:94.6,b:96.1,k:1,ez:E.ioSine,dir:[.2,1]},
  {a:107.0,b:108.25,k:7,ez:E.lin},
];
