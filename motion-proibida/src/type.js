import {E,clamp,seg,lerp} from './util.js';
// Archivo é variável em peso e largura. O canvas só aceita larguras por palavra-chave,
// então registramos uma família por passo de largura e corrigimos o resto com scaleX.
const STEP=3,W0=62,W1=125,WG=[500,700,900];
export async function loadFonts(src){
  const buf=await (await fetch(src.archivo)).arrayBuffer();
  const css=[];const url=URL.createObjectURL(new Blob([buf],{type:'font/woff2'}));
  for(const g of WG)for(let w=W0;w<=W1;w+=STEP)
    css.push(`@font-face{font-family:"A${w}_${g}";src:url(${url});font-variation-settings:"wdth" ${w},"wght" ${g};}`);
  css.push(`@font-face{font-family:Fell;src:url(${src.fell})}`,`@font-face{font-family:Fell;font-style:italic;src:url(${src.felli})}`,
           `@font-face{font-family:OldS;src:url(${src.olds})}`,`@font-face{font-family:OldS;font-style:italic;src:url(${src.oldsi})}`);
  const st=document.createElement('style');st.textContent=css.join('\n');document.head.appendChild(st);
  const jobs=[];
  for(const g of WG)for(let w=W0;w<=W1;w+=STEP)jobs.push(document.fonts.load(`40px "A${w}_${g}"`,'Aç'));
  for(const f of ['40px Fell','italic 40px Fell','40px OldS','italic 40px OldS'])jobs.push(document.fonts.load(f,'Aç'));
  await Promise.all(jobs);
}
export function setFont(c,o){
  if(o.fam){c.font=`${o.it?'italic ':''}${o.size}px ${o.fam}`;return 1}
  const w=clamp(o.w??100,W0,W1),q=W0+Math.round((w-W0)/STEP)*STEP,g=o.k??900;
  c.font=`${o.size}px "A${q}_${g}"`;return w/q;
}
const mc=new Map();
function layout(c,s,o){
  const key=c.font+'|'+s+'|'+(o.track||0);let L=mc.get(key);if(L)return L;
  const xs=[];const tr=(o.track||0)*o.size;
  for(let i=0;i<=s.length;i++)xs.push(c.measureText(s.slice(0,i)).width+tr*i);
  L={xs,w:xs[s.length]-tr};if(mc.size>4000)mc.clear();mc.set(key,L);return L;
}
export function width(c,s,o){const k=setFont(c,o);return layout(c,s,o).w*k}
// Texto cinético por glifo. in/out são tempos absolutos.
export function T(c,s,x,y,o){
  const t=o.t,tin=o.in??-9,tout=o.out??1e9,d=o.dur??.9,dO=o.durO??.5,st=o.stag??.022,sO=o.stagO??.01;
  if(t<tin||t>tout+dO+sO*s.length)return 0;
  c.save();
  const kx=setFont(c,o),L=layout(c,s,o),W=L.w*kx;
  const al=o.align||'l',x0=al==='c'?x-W/2:al==='r'?x-W:x;
  c.fillStyle=o.color||'#fff';c.textBaseline='alphabetic';
  const mode=o.mode||'rise';
  if(mode==='rise'){c.beginPath();c.rect(x0-o.size*.3,y-o.size*(o.top??.98),W+o.size*.6,o.size*(o.bot??1.24));c.clip()}
  const ga=c.globalAlpha*(o.alpha??1);
  for(let i=0;i<s.length;i++){
    if(s[i]===' ')continue;
    const j=o.rev?s.length-1-i:i;
    const e=(o.ease||E.outExpo)(seg(t,tin+j*st,tin+j*st+d)),q=(o.easeO||E.inCubic)(seg(t,tout+j*sO,tout+j*sO+dO));
    if(e<=0&&mode!=='none')continue;if(q>=1)continue;
    const gx=x0+L.xs[i]*kx,gw=(L.xs[i+1]-L.xs[i])*kx;
    let dy=0,dx=0,a=1,rot=0,sx=1,sy=1;
    if(mode==='rise'){dy=(1-e)*o.size*1.15-q*o.size*1.1;rot=(1-e)*.12}
    else if(mode==='fade'){a=e*(1-q);dy=(1-e)*o.size*.12}
    else if(mode==='ink'){a=clamp(e*1.3)*(1-q)}
    else if(mode==='slam'){a=clamp(e*3)*(1-q);sx=sy=1+(1-e)*1.4}
    if(o.fx){const r=o.fx(i,s.length,t)||{};dx+=r.dx||0;dy+=r.dy||0;sx*=r.sx??1;sy*=r.sy??1;rot+=r.rot||0;a*=r.a??1}
    c.save();c.globalAlpha=ga*a;
    c.translate(gx+gw/2+dx,y+dy);c.rotate(rot);c.scale(sx*kx,sy);
    c.fillText(s[i],-gw/2/kx,0);c.restore();
  }
  c.restore();return W;
}
// Linha justificada numa largura fixa, com o eixo wdth variando letra a letra
export function justified(c,s,x,y,W,size,o){
  const ws=[...s].map((_,i)=>o.wf(i));let tot=0;
  const base=[...s].map((ch,i)=>{const k=setFont(c,{size,w:ws[i],k:o.k??900});const a=c.measureText(ch).width*k;tot+=a;return a});
  const f=W/tot;let cx=x;const out=[];
  [...s].forEach((ch,i)=>{const a=base[i]*f;out.push({ch,x:cx,a,w:ws[i]});
    if(!o.dry){const k=setFont(c,{size,w:ws[i],k:o.k??900});c.save();c.fillStyle=o.color;
      const r=o.fx?o.fx(i):{};c.globalAlpha*=(r.a??1);c.translate(cx+a/2,y+(r.dy||0));c.scale(k*f*(r.sx??1),r.sy??1);c.textAlign='center';c.fillText(r.ch||ch,0,0);c.restore()}
    cx+=a});
  return out;
}
// Odômetro: os dígitos rolam do ano anterior para o novo
export function year(c,from,to,x,y,size,t,t0,o={}){
  const a=String(from),b=String(to),w=o.w??62;c.save();
  const k=setFont(c,{size,w,k:900});c.fillStyle=o.color;c.textBaseline='alphabetic';
  let adv=0;for(const d of '0123456789')adv=Math.max(adv,c.measureText(d).width*k);adv*=.985;
  const cap=size*.70,gap=size*.86;
  c.beginPath();c.rect(x-size,y-cap-size*.035,adv*4+size*2,cap+size*.07);c.clip();
  for(let i=0;i<4;i++){
    const da=+a[i],db=+b[i];let n=(db-da+10)%10;if(o.spin)n+=10*(i>1?1:0);
    const e=E.ioQuint(seg(t,t0+i*.07,t0+1.25+i*.12)),v=e*n;
    const enter=o.enter?E.outExpo(seg(t,t0-.1+i*.05,t0+.9+i*.05)):1,ex=o.out?E.inCubic(seg(t,o.out+i*.04,o.out+.5+i*.04)):0;
    for(let m=Math.floor(v)-1;m<=Math.ceil(v)+1;m++){
      if(m<0||m>n)continue;const dy=(m-v)*gap+(1-enter)*gap-ex*gap;if(Math.abs(dy)>gap)continue;
      c.save();c.translate(x+adv*(i+.5),y+dy);c.scale(k,1);c.textAlign='center';c.fillText(String((da+m)%10),0,0);c.restore();
    }
  }
  c.restore();return adv*4;
}
