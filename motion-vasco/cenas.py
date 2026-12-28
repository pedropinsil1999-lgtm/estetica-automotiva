from motor import *
import json
D=json.load(open(f'{ROOT}/tempos.json')); SEG=D['seg']; DUR=D['dur']
S=lambda k:SEG[k]['a']; E=lambda k:SEG[k]['b']
def Wd(k,pref,n=0):
    """instante em que o narrador comeca a palavra"""
    c=[w for w in SEG[k]['w'] if w[0].lower().strip('.,:').startswith(pref)]; return c[min(n,len(c)-1)][1] if c else S(k)
rng=np.random.default_rng(12)
DOTS=[((i%3-1)*270+rng.uniform(-16,16),(i//3-1.5)*262-160+rng.uniform(-14,14),rng.uniform(80,97)) for i in range(12)]
def blob(c,x,y,r,sx=1.,sy=1.,paint=None,seed=0):
    p=skia.Path(); n=22
    for i in range(n+1):
        a=2*math.pi*i/n; q=r*(1+.045*math.sin(3*a+seed*1.7)+.03*math.sin(5*a+seed*2.9)); X,Y=x+math.cos(a)*q*sx,y+math.sin(a)*q*sy
        p.moveTo(X,Y) if i==0 else p.lineTo(X,Y)
    c.drawPath(p,paint or P())
def redline(c,pts,w,a=1.):
    """giz de cera: tres passadas quase juntas, pontas gastas"""
    if len(pts)<2: return
    for o,k,e in((0,.78,0),(-.26,.42,1.7),(.27,.36,3.1)):
        p=skia.Path()
        for i,(x,y) in enumerate(pts):
            d=o*w*(1+.35*math.sin(i*.31+e)); j=min(i+1,len(pts)-1); h=max(0,j-1); tx,ty=pts[j][0]-pts[h][0],pts[j][1]-pts[h][1]; q=math.hypot(tx,ty)+1e-6
            X,Y=x-ty/q*d,y+tx/q*d; p.moveTo(X,Y) if i==0 else p.lineTo(X,Y)
        c.drawPath(p,P(a,w*k))
FO=dict(np.load(f'{ROOT}/fotos.npz')); FI={n:np.load(f'{ROOT}/f_{n}.npy',mmap_mode='r') for n in('bonde','rua','praca')}
def filme(n,q,z=1.,cx=.5,cy=.5,dx=0.,dy=0.):
    """quadro do filme de 1921 cobrindo a tela, em densidade de tinta"""
    v=FI[n]; im=1-v[int(clamp(q*16,0,len(v)-1))].astype(np.float32)/255; im=np.clip((im-.18)/.62,0,1); k=H/480*z; M=np.float32([[k,0,W/2-cx*640*k+dx],[0,k,H/2-cy*480*k+dy]]); return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def placa(n,cx,cy,larg,cam,rev=1.,fx=.05,fy=.10):
    """foto impressa no mundo da camera; revela do preto para o claro, bordas comidas pelo papel"""
    im=FO[n]; h,w=im.shape; k=larg/w; X,Y,z,ro=cam; c,s_=math.cos(ro)*z,math.sin(ro)*z; ox,oy=cx-larg/2-X,cy-h*k/2-Y
    M=np.float32([[c*k,-s_*k,c*ox-s_*oy+W/2],[s_*k,c*k,s_*ox+c*oy+H/2]]); d=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=0)
    u=np.linspace(0,1,w)[None]; v=np.linspace(0,1,h)[:,None]; b=cv2.resize(BLEED,(w,h)); e=np.clip((np.minimum(np.minimum(u,1-u)/fx,np.minimum(v,1-v)/fy)-b*1.1+.12)/.30,0,1).astype(np.float32)
    e=cv2.warpAffine(e,M,(W,H),flags=cv2.INTER_LINEAR,borderValue=0); d=np.clip(d,0,1); return d*np.clip((rev*1.75-(1-d)*.85-BLEED*.45)/.35,0,1)*e
def camAB(t):
    """uma camera so da primeira a segunda cena: sai do DOZE, corre pela linha e chega nos rostos"""
    a=S('03')+.45; b=E('03')-.75; u=easeio(a-.5,b,t,1.7); px=lerp(-395,330,u); pz=lerp(2.55,2.35,u); f=easeio(b-.10,E('03')+.05,t,2.6); return 2600+lerp(px,0,f),lerp(-75,60,f),lerp(pz,1.,f)
def fit(txt,face,wid): return 100*wid/tw(txt,face,100)
def res(**k): return k
def mancha(a,b,k):
    return np.maximum(a*(1-np.clip((k*1.5-BLEED)/.22,0,1)),b*np.clip((k*1.5-.32-BLEED)/.22,0,1))
def shake(t,t0,amp,d=9.):
    x=t-t0
    return (0,0) if x<0 or x>.7 else (amp*math.exp(-d*x)*math.sin(61*x),amp*math.exp(-d*x)*math.cos(47*x))
# ---------------------------------------------------------------- A  doze gotas -> DOZE -> riscado
DZ=fit('DOZE',GOT,930)
def red_doze(c,p,x1=470):
    n=46; pts=[(-500+ (x1+500)*i/n, 95-150*i/n+5*math.sin(i*.19)) for i in range(int(n*p)+1)]
    if len(pts)>1: redline(c,pts,30)
def A(t):
    tr=Wd('02','ri'); a0=S('01')+.02; tm=Wd('02','em')-.10; tv=Wd('02','vasco')-.22; td=tr-.46
    z=1+.05*ss(0,tr,t)+.10*ease(tr,tr+.5,t); go=easeio(E('02')-.12,S('03')+.45,t,3.0)
    kx,ky=shake(t,tr+.16,13); bx,by,bz=camAB(t); cam=(bx*go+kx,lerp(-60,by,go)+ky,lerp(z,bz,go)*(1-.25*math.sin(math.pi*go)),-.035*math.sin(t*.8)*(1-go))
    def T_(w,cm=cam):
        L=Layer(cm); q=fit(w,GOT,930); L.c.save(); L.c.translate(0,-60); L.c.scale(1,DZ/q*(1. if w!='VASCO' else .97)); text(L.c,w,0,q*.36,GOT,q,align=.5); L.c.restore(); return L.get()
    a=Layer(cam)
    if t<a0+.7:
        for i,(x,y,r) in enumerate(DOTS):
            q=spring(-.34+i*.06,t,2.6,9)
            if q>0: blob(a.c,x,y,r*q,1+.25*math.exp(-14*max(0,t+.24-i*.06)),seed=i)
    if t<tm+.7: ink=morph(a.get(),T_('DOZE'),clamp((t-a0)/.65),36)
    else: ink=T_('DOZE')
    if tm<t<td+.55:                              # a cidade entra pelo papel; as letras viram o papel
        f1=np.clip(filme('bonde',4.6+(t-tm)*.95,1.0+.03*(t-tm),.30,.5)*.72+.26,0,1) if t<tv+.6 else 0
        f2=np.clip(filme('rua',5.9+(t-tv)*.75,1.05,.52,.5)*.72+.26,0,1) if t>tv else 0
        kv=clamp((t-tv)/.55); fm=f1 if t<=tv else (f2 if kv>=1 else np.where(BLEED<kv*1.15-.05,f2,f1)); w1=T_('1924',(0,-60,1.02,0)); lt=w1 if t<=tv else morph(w1,T_('VASCO',(0,-60,1.02,0)),kv,30)
        x=fm*(1-lt); en=np.clip((ss(tm,tm+.75,t)*1.35-radial(W/2,H/2,1250))/.16,0,1); sa=np.clip((ss(td,td+.5,t)*1.35-radial(W/2,H/2,1250))/.16,0,1); m=en*(1-sa); ink=ink*(1-m)+x*m
    R_=Layer(cam); p=ease(tr,tr+.26,t,2.2)
    if p>0: red_doze(R_.c,p,470)
    if t>E('02')-.25: q=easeio(E('02')-.25,S('03')+.40,t,2.4); redline(R_.c,LINHA[:max(2,int(len(LINHA)*q))],30)
    if go>.35: ink=np.maximum(ink,B_foto(t,cam))
    return res(ink=ink,red=R_.get(),cam=cam)
LINHA=[(470+2620*i/70,-55+375*ss(0,.52,i/70)+4*math.sin(i*.17)) for i in range(71)]
NOMES=['Nicolino, Torterolli, Leitão, Cecy, Bolão, Negrito,','Arlindo, Arthur, Mingote, Paschoal e Nelson.']
def B_foto(t,cam): return placa('time',2600,-20,1070,cam,ss(S('03')-.25,S('03')+1.0,t),.03,.09)
# ---------------------------------------------------------------- B  1923 + cartaz de profissoes -> tudo vira preto
OF=['OPERÁRIO','FAXINEIRO','CHOFER','PINTOR']; OW=['oper','faxi','chof','pint']
SZ=[fit(o,GOT,930) for o in OF]; HH=[s*.725 for s in SZ]; YY=[]; _y=760
for h in HH: _y+=h; YY.append(_y); _y+=34
FT=None
if os.path.exists(f'{B}/fotos/vasco1923.jpg'): FT=loadgray('vasco1923.jpg')
def B_(t):
    T_=[Wd('04',w) for w in OW]; sub=Wd('04','quase'); ne=Wd('04','negros'); bx,by,bz=camAB(t); cy=by
    for i in range(4): cy=lerp(cy,YY[i]-HH[i]/2,easeio(T_[i]-.30,T_[i]+.12,t,3))
    zoomout=easeio(sub-.1,ne-.05,t,2.4); mid=(YY[0]-HH[0]+YY[3])/2+75; cy=lerp(cy,mid,zoomout); z=lerp(bz,.80,zoomout)
    kx=ky=0
    for x in T_: a,b=shake(t,x+.05,16); kx+=a; ky+=b
    cam=(bx+kx,cy+ky,z,.014*math.sin(t*.9)*ss(E('03')-.3,E('03')+.6,t)*(1-zoomout)); L=Layer(cam); c=L.c
    s=fit('1923',GOT,640); g=ease(E('03')-1.0,E('03')-.2,t,3); c.save(); c.translate(2600,-315-60*(1-g)); text(c,'1923',0,0,GOT,s,ss(0,.4,g),align=.5); c.restore()
    n0=E('03')-.55; nn=int(max(0,(t-n0)/.011)); f=36
    for li,l in enumerate(NOMES): text(c,l[:max(0,nn-sum(len(x) for x in NOMES[:li]))],2600-tw(l,TYP,f)/2,372+li*52,TYP,f)
    M_=Layer(cam)
    for i,o in enumerate(OF):
        q=clamp((t-T_[i]+.09)/.14)
        if q>0:
            for cc in(c,M_.c): cc.save(); cc.translate(2600,YY[i]); k=1+(1-q)**2*.9; cc.scale(k,k); cc.rotate((1-q)*(-5 if i%2 else 4)); text(cc,o,0,0,GOT,SZ[i],align=.5,a=q**.5); cc.restore()
    ink=L.get()
    if t>T_[0]-.1:                             # dentro das letras, gente do Rio de 1921
        jan=M_.get(); wf=ss(T_[3]+.25,sub+.25,t); fm=np.clip(.50+.62*filme('rua',(t-T_[3])*.8,1.,.5,.5),0,1); ink=ink*(1-jan*wf*(1-fm))
    if t<T_[1]+.3: ink=np.maximum(ink,B_foto(t,cam))
    R_=Layer(cam); redline(R_.c,LINHA,30)
    f=ss(ne-.75,ne+.12,t)
    if f>0:
        sp=blur(np.maximum(ink,M_.get()),8+90*f); fl=np.clip((sp*(1+9*f)+f*f*1.75-BLEED*.95-.30)/.14,0,1)*ss(0,.12,f); ink=np.maximum(ink,fl)
        k=Layer(); fs=fit('NEGROS',GOT,960); q=ease(ne-.05,ne+.6,t,3); k.c.translate(W/2,H/2-60); k.c.scale(1.10-.10*q,1.10-.10*q); text(k.c,'NEGROS',0,fs*.36,GOT,fs,align=.5)
        ink=ink*(1-k.get()*bleed(ss(ne-.10,ne+.30,t),.25))
    return res(ink=ink,red=R_.get()*(1-f),cam=cam)
# ---------------------------------------------------------------- C  rede: a bola chega e a rede cede
def C(t):
    hit=Wd('05','perder')+.05; x=t-hit; g=clamp((t-(hit-1.05))/1.05)**3.4; r=14+250*g+(26*math.exp(-3*x)*math.cos(11*x) if x>0 else 0)
    xp=clamp((t-S('06')+.86)/.46)**2.6; r+=1500*xp; bx=lerp(210,0,g**.7); by=lerp(-560,-90,g**.8)+(30*ss(0,1.2,x) if x>0 else 0); cam=(0,0,1+.03*(t-S('05')),0); L=Layer(cam); c=L.c
    c.drawPaint(P()); pu=(1.25*(1-math.exp(-26*x))*(1+.42*math.exp(-3.6*x)*math.cos(13*x)) if x>0 else 0)
    if t>hit-1.05:
        e=erase(); c.drawCircle(bx,by,r,e); k=P(1,max(1.5,r*.035)); a0=2.2*(1-g)*3
        for j in range(3):                    # bola de couro da epoca: gomos retos
            c.save(); c.translate(bx,by); c.rotate(math.degrees(a0)+(0 if j else 0)); c.clipPath(skia.Path().addCircle(0,0,r),True); (c.drawLine(-r,-r*.34,r,-r*.34,k),c.drawLine(-r,r*.34,r,r*.34,k)) if j==0 else c.drawLine(-r*.0,-r*.34,-r*.0,r*.34,k) if j==1 else None; c.restore()
    grid=88; xs=np.arange(-8,9)*grid; ys=np.arange(-13,14)*grid; ball=(L.get()<.5)
    N=Layer(cam); wn=erase() if False else P(1,5.5)
    def d(px,py):
        w=9*math.sin(px*.006+t*1.1)+7*math.sin(py*.005-t*.9); dx,dy=px-bx,py-by; q=math.hypot(dx,dy)+1e-6; m=pu*math.exp(-(q/430)**2)*150*(q/(q+120)); rip=(16*math.exp(-2.2*x)*math.sin(q*.022-x*21) if x>0 else 0)
        return px+dx/q*(m+rip)+w,py+dy/q*(m+rip)+w*.6
    for a in xs:
        p=skia.Path(); 
        for i,b in enumerate(np.linspace(-1160,1160,70)): q=d(a,b); p.moveTo(*q) if i==0 else p.lineTo(*q)
        N.c.drawPath(p,wn)
    for b in ys:
        p=skia.Path()
        for i,a in enumerate(np.linspace(-720,720,50)): q=d(a,b); p.moveTo(*q) if i==0 else p.lineTo(*q)
        N.c.drawPath(p,wn)
    n=N.get(); base=L.get(); return res(ink=np.abs(base-n*.92*(1-ss(0,.35,xp))),cam=cam)
# ---------------------------------------------------------------- D  outra liga: a barreira
def D_(t):
    ta=Wd('06','grandes')-.05; tv=Wd('06','podia')-.15; tb=Wd('06','doze')-.02; no=Wd('06','não'); kx,ky=shake(t,tb,30); cam=(kx,ky,1+.05*ss(S('06'),tb,t),0)
    L=Layer(cam); c=L.c; s=fit('AMEA',GOT,930); q=ease(ta,ta+.5,t,4)
    c.save(); c.translate(0,-370-(1-q)*900); text(c,'AMEA',0,0,GOT,s*.98,align=.5); c.restore()
    v=easeio(tv,tv+.75,t,3); sv=fit('VASCO',GOT,430); y=lerp(1300,-215,v); text(c,'VASCO',0,y+sv*.36-10,GOT,sv,align=.5)
    R_=Layer(cam); lb=ease(tb-.10,tb+.02,t,2); yl=-25.; bend=0.
    for i in range(12):
        gx=(i-5.5)*78; g0=335.; e=ease(S('06')-.2+i*.03,S('06')+.5+i*.03,t); y=lerp(1000,g0,e); sq=0
        if t>tb-.05:                        # doze tentam subir, batem na linha e voltam
            u=(t-tb-.10-i*.045); per=.62
            if u>0:
                n=int(u//per); f=(u%per)/per; am=[1,.62,.34,.15,.05,0][min(n,5)]; y=g0-am*(g0-yl-52)*4*f*(1-f); 
                if n==0: sq=math.exp(-((f-.5)/.07)**2); bend+=sq*.8
        r=34; blob(c,gx,y,r,1+.45*sq,1-.38*sq,seed=i)
    if lb>0:
        pts=[(lerp(-620,620,j/40*lb),yl-26*bend*math.exp(-((j/40-.5)/.3)**2)*.5+3*math.sin(j*.4)) for j in range(41)]; redline(R_.c,pts,34)
    return res(ink=L.get(),red=R_.get(),cam=cam)
# ---------------------------------------------------------------- E  a camera e o carro da maquina de escrever
PAR=['Exmo. Snr. Dr. Arnaldo Guinle,','M. D. Presidente da Associação Metropolitana de Esportes Athleticos.','As resoluções divulgadas hoje pela Imprensa, tomadas em reunião de hontem pelos altos poderes da Associação a que V. Exa. tão dignamente preside, collocam o Club de Regatas Vasco da Gama numa tal situação de inferioridade, que absolutamente não pode ser justificada, nem pelas defficiencias do nosso campo, nem pela simplicidade da nossa séde, nem pela condição modesta de grande numero dos nossos associados.','Os previlegios concedidos aos cinco clubs fundadores da A.M.E.A., e a forma porque será exercido o direito de discussão a voto, e feitas as futuras classificações, obrigam-nos a lavrar o nosso protesto contra as citadas resoluções.','Quanto á condição de eliminarmos doze dos nossos jogadores das nossas equipes, resolveu por unanimidade a Directoria do C.R. Vasco da Gama não a dever acceitar, por não se conformar com o processo porque foi feita a investigação das posições sociaes desses nossos consocios, investigação levada a um tribunal onde não tiveram nem representação nem defesa.','Estamos certos que V. Exa. será o primeiro a reconhecer que seria um acto pouco digno da nossa parte, sacrificar ao desejo de fazer parte da A.M.E.A., alguns dos que luctaram para que tivessemos entre outras victorias, a do Campeonato de Foot-Ball da Cidade do Rio de Janeiro de 1923.','São esses doze jogadores, jovens, quasi todos brasileiros, no começo de sua carreira, e o acto publico que os pode macular, nunca será praticado com a solidariedade dos que dirigem a casa que os acolheu, nem sob o pavilhão que elles com tanta galhardia cobriram de glorias.','Nestes termos, sentimos ter que comunicar a V. Exa. que desistimos de fazer parte da A.M.E.A.','Queira V. Exa. acceitar os protestos da maior consideração estima de quem tem a honra de subscrever','De V. Exa. Atto Vnr., Obrigado.']
FS=40; CW=tw('o',TYP,FS)*.98; LH=60; COLS=70; LIN=[' '*18+'Rio de Janeiro, 7 de Abril de 1924.',' '*28+'Officio No 261','']
for p_ in PAR:
    l_=' '*7
    for w_ in p_.split():
        if len(l_)+len(w_)>COLS and l_.strip(): LIN.append(l_.rstrip()); l_=''
        l_+=w_+' '
    LIN.append(l_.rstrip())
LIN+=['',' '*32+'(a) José Augusto Prestes',' '*38+'Presidente']; TX='\n'.join(LIN); NL=len(LIN)
FRASE='o acto publico que os pode macular, nunca será praticado com a solidariedade dos que dirigem a casa que os acolheu,'
def _acha():
    import re
    m=re.search(r'\s+'.join(re.escape(w) for w in FRASE.split()),TX); out=[]; toks=[]
    for x in re.finditer(r'\S+',TX[m.start():m.end()]):
        a=m.start()+x.start(); l=TX.count('\n',0,a); c=a-(TX.rfind('\n',0,a)+1); toks.append((x.group(),c,l))
    return toks
TOK=_acha(); KEYS=[]; _w=SEG['08']['w']
for i,(tk,c0,l) in enumerate(TOK):
    a=_w[i][1]; b=_w[i+1][1] if i+1<len(_w) else E('08'); st=min(.07,(b-a)*.85/len(tk)); em=tk=='nunca'; st=.085 if em else st
    KEYS+=[(a+j*st-.03,ch,c0+j,l,em) for j,ch in enumerate(tk)]
_h=LIN[0].strip(); _o=len(LIN[0])-len(_h); HK=[(S('07')+.12+j*(E('07')-S('07')-.1)/len(_h),ch,_o+j,0,False) for j,ch in enumerate(_h)]
ALLK=HK+KEYS; SENT={(c,l):em for _,ch,c,l,em in KEYS}
pos=lambda col,l:(col*CW,l*LH)
LCX,LCY=COLS*CW/2,(NL-1)*LH/2-8; LZ=min(1010/(COLS*CW),1600/(NL*LH)); NUN=[(c,l) for _,ch,c,l,em in KEYS if em]
def carta(c,resto=1.,frase=1.,ate=None,topo=1.):
    for l,s_ in enumerate(LIN):
        for j,ch in enumerate(s_):
            if ch==' ': continue
            em=SENT.get((j,l)); a=((1. if em else frase) if em is not None else resto if l else max(resto,topo))
            if em is not None and ate is not None and (j,l) not in ate: continue
            if l==0 and ate is not None and resto<=0 and (j,l) not in ate: continue
            if a<=.01: continue
            x,y=pos(j,l); h=(j*7+l*13)%5; f=skia.Font(TYP,FS); f.setSubpixel(True); f.setEdging(skia.Font.Edging.kAntiAlias); a*=.84+.04*h; c.drawString(ch,x-CW/2,y+(h-2)*.7,f,P(a))
            if em: c.drawString(ch,x-CW/2+1.0,y+.5,f,P(a)); c.drawString(ch,x-CW/2+.5,y-.4,f,P(a))
def E_(t):
    past=[k for k in ALLK if k[0]<=t]; nxt=[k for k in ALLK if k[0]>t]; cur=past[-1] if past else ALLK[0]; nx=nxt[0] if nxt else cur; f=1-(1-clamp((t-cur[0])/.055))**3; pv=past[-2] if len(past)>1 else cur
    x0,y0=pos(pv[2],pv[3]); x1,y1=pos(cur[2],cur[3]); cx,cy=(lerp(x0,x1,f) if pv[3]==cur[3] else x1),y1
    if nx[3]!=cur[3]: r_=easeio(cur[0]+.08,nx[0]-.02,t,2.4) if cur[3]==0 else easeio(cur[0]+.05,max(cur[0]+.1,nx[0]-.01),t,2.); xn,yn=pos(nx[2],nx[3]); cx,cy=lerp(x1,xn,r_),lerp(y1,yn,r_)
    e7=E('07'); via=math.sin(math.pi*clamp((t-e7)/max(.2,S('08')-e7))); nun=Wd('08','nunca'); pz=ss(nun-.15,nun+.1,t)*(1-ss(nun+.75,nun+1.15,t)); out=easeio(E('08')-.10,E('08')+.80,t,2.6)
    cx=max(178,min(COLS*CW-178,cx)) if pz<.01 else lerp(max(178,min(COLS*CW-178,cx)),cx,pz)
    z=lerp(2.55-.9*via+1.35*pz,LZ,out); cx=lerp(cx-lerp(190,60,pz)/2.55,LCX,out); cy=lerp(cy+18,LCY,out); jy=3*math.exp(-40*max(0,t-cur[0])); cam=(cx,cy-jy,z,.012*math.sin(t*.7)*(1-out)-.018*out)
    L=Layer(cam); re=ss(e7-.05,e7+.30,t); carta(L.c,re*lerp(.80,.50,out),1.,{(k[2],k[3]) for k in past}); return res(ink=L.get()*(1-.94*(1-ss(E('08')+.2,E('08')+.7,t))*re*np.exp(-((yy-1402)/128)**4)),cam=cam)
# ---------------------------------------------------------------- F  as linhas da carta viram arquibancada
TS=2600
def _stad():
    txt='o acto publico que os pode macular nunca será praticado com a solidariedade dos que dirigem a casa que os acolheu   '
    def surf(): a=np.zeros((TS,TS,4),np.uint8); s=skia.Surface(a); s.getCanvas().translate(TS/2,TS/2); return a,s,s.getCanvas()
    def path(o):                              # ferradura de Sao Januario
        w,h=330+o,560+o; p=skia.Path(); p.moveTo(-w,520); p.lineTo(-w,-h+w*.9); p.arcTo(skia.Rect.MakeLTRB(-w,-h,w,-h+1.8*w),180,180,False); p.lineTo(w,520); return p
    a,s,c=surf(); order=np.full((TS,TS),9.,np.float32); cr,sc,cc=surf(); r=np.random.default_rng(4)
    for k in range(17):
        o=40+k*36; p=path(o); m=skia.PathMeasure(p,False); ln=m.getLength(); f=skia.Font(TYP,37); f.setEdging(skia.Font.Edging.kAntiAlias); d=0; i=k*17
        while d<ln-24:
            ch=txt[i%len(txt)]; w=f.measureText(ch)*1.03; q=m.getPosTan(d+w/2)
            c.save(); c.translate(q[0].x(),q[0].y()); c.rotate(math.degrees(math.atan2(q[1].y(),q[1].x()))); c.drawString(ch,-w/2,10,f,P()); c.restore(); d+=w; i+=1
        d=8.
        while d<ln-8:
            q=m.getPosTan(d)
            if r.random()<.94: cc.drawCircle(q[0].x()+r.uniform(-3,3),q[0].y()+r.uniform(-4,4),r.uniform(8.5,13.5),P())
            d+=27
        t2=np.zeros((TS,TS,4),np.uint8); s2=skia.Surface(t2); c2=s2.getCanvas(); c2.translate(TS/2,TS/2); c2.drawPath(p,P(1,38,False)); order[t2[...,3]>100]=k/17
    f,sf_,cf=surf(); g=P(1,7)
    cf.drawRect(skia.Rect.MakeLTRB(-255,-400,255,400),g); cf.drawLine(-255,0,255,0,g); cf.drawCircle(0,0,72,g); cf.drawCircle(0,0,9,P())
    for sg in(-1,1): cf.drawRect(skia.Rect.MakeLTRB(-130,min(sg*400,sg*285),130,max(sg*400,sg*285)),g)
    G=lambda q:q[...,3].astype(np.float32)/255
    return G(a),G(cr),G(f),order
_c=f'{ROOT}/stad.npz'
def stad():
    global _ST
    if '_ST' not in globals():
        if os.path.exists(_c): z=np.load(_c); _ST=tuple(z[k] for k in 'abcd')
        else: _ST=_stad(); np.savez(_c,a=_ST[0],b=_ST[1],c=_ST[2],d=_ST[3])
    return _ST
def tilt(img,cx,cy,z,yaw,pitch,F_=1700.,inter=cv2.INTER_AREA):
    q=np.float32([[-1,-1],[1,-1],[1,1],[-1,1]])*TS/2; out=[]; c,s=math.cos(yaw),math.sin(yaw); cp,sp=math.cos(pitch),math.sin(pitch)
    for x,y in q:
        x-=cx; y-=cy; X,Y=c*x-s*y,s*x+c*y; Yp,Zp=Y*cp,-Y*sp; k=F_/(F_/z+Zp); out.append((W/2+X*k,H/2-40+Yp*k))
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[TS,0],[TS,TS],[0,TS]]),np.float32(out)); return cv2.warpPerspective(img,M,(W,H),flags=cv2.INTER_LINEAR)
def F_(t):
    a,b,f,o=stad(); t0=S('09')+.2; tm=Wd('10','maior'); tp=Wd('10','pago'); e=S('11')
    g=ease(t0,tm+.4,t,1.7)*1.12; m=np.clip((g-o)/.05,0,1); q=ss(tp-.1,tp+1.1,t); br=cv2.resize(BLEED,(TS,TS)); cm=np.clip((q*1.2-br)/.2,0,1)
    st=(a*(1-cm)+b*cm)*m; tex=np.maximum(st,f*ss(t0,t0+.9,t))
    dv=easeio(e-.75,e+.25,t,3.); yaw=lerp(-.55,.32,ss(t0-.5,e,t))*(1-dv); pitch=lerp(.15,.86,ease(t0,tm+.8,t,2))*(1-dv); z=lerp(.50,.57,ss(t0,e,t))*(1+7.5*dv**2)
    ink=np.clip(tilt(tex,0,lerp(-60,0,dv),z,yaw,pitch)*1.35,0,1); L=Layer(); q=ease(tm-1.3,tm-.4,t,3); sz=fit('1927',GOT,560); text(L.c,'1927',W/2,500+(1-q)*60,GOT,sz,ss(0,.3,q)*(1-ss(.05,.5,dv)),align=.5); ink=np.maximum(ink,L.get()*bleed(q*1.1,.2)); return res(ink=np.clip(ink*1.25,0,1),cam=(0,0,z,yaw*.4))
# ---------------------------------------------------------------- G  os doze ficam
CL=[(math.cos(a)*r_,math.sin(a)*r_-110) for r_,k,o in((78,3,.4),(205,9,.1)) for a in[2*math.pi*(i+o)/k for i in range(k)]]
def G_(t):
    te=Wd('11','recusou'); u=t-te; ou=easeio(S('11')-.05,S('11')+.75,t,2.4)*(1-easeio(te-1.35,te-.35,t,2.8)); cam=(0,-110*ou,lerp(1+.06*ss(S('11'),E('11'),t),.40,ou),.10*math.sin(t*.7)); L=Layer(cam); c=L.c
    for m_ in range(6):
        a_=m_*math.pi/3+.5; X,Y=math.cos(a_)*1010,math.sin(a_)*1290-110; c.drawCircle(X,Y,360,P(1,13)); [blob(c,X+(j-(m_%3)/2)*120,Y+20*math.sin(m_*3+j),46,seed=m_+j) for j in range(m_%3+1)]
    rg=ease(S('11')-.2,S('11')+.6,t)
    c.drawCircle(0,-110,430+90*(1-rg),P(1,11)); push=0
    x0=lerp(-3200,-330,easeio(te-1.25,te-.02,t,2.2)); hold=14*math.exp(-1.5*max(0,u))*math.sin(30*u) if u>0 else 0; back=easeio(te+.95,te+1.75,t,2.6); x0=lerp(x0,-1250,back)
    for i,(x,y) in enumerate(CL):
        q=spring(S('11')+.05+i*.05,t,2,7); near=math.exp(-((x+260)/120)**2)*(1 if u>0 else 0)*(1-back); blob(c,x*q+hold*.25*near,-110+(y+110)*q,50*min(1.2,q)+.1,1-.10*near,1+.06*near,seed=i)
    R_=Layer(cam); pts=[]
    for j in range(61):                       # a linha empurra; os doze nao cedem; ela se dobra em volta
        y=-1900+j*3600/60; dy=(y+110)/290; prs=ss(-520,-330,x0); wrap=-(math.sqrt(max(0,1-dy*dy))*70)*prs*(1-back)+150*prs*(1-back)*min(1,max(0,abs(dy)-1)*.8); pts.append((x0+wrap+hold+3*math.sin(j*.4),y))
    redline(R_.c,pts,34); return res(ink=L.get(),red=R_.get(),cam=cam)
# ---------------------------------------------------------------- reticula: cada ponto e uma pessoa
def reticula(target,cell,ang,ox=0.,oy=0.,gain=1.,jit=0.):
    """target: tom 0..1 (1=preto) em tela. devolve pontos de impressao cujo raio segue o tom"""
    c,s=math.cos(ang),math.sin(ang); X=xx-W/2-ox; Y=yy-H/2-oy; u=(X*c+Y*s)/cell; v=(-X*s+Y*c)/cell; iu,iv=np.floor(u+.5),np.floor(v+.5)
    px=np.clip((iu*c-iv*s)*cell+W/2+ox,0,W-1); py=np.clip((iu*s+iv*c)*cell+H/2+oy,0,H-1)
    r=np.sqrt(np.clip(cv2.remap(target,px.astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR)*gain,0,1))*.505; d=np.hypot(u-iu,v-iv); return np.clip((r-d)*cell/1.6+.5,0,1)
def nome(txt,z=1.,wid=930,vert=False):
    L=Layer(); c=L.c; c.translate(W/2,H/2-150); c.scale(z,z)
    if vert: s=fit(txt,GOT,1330); s=min(s,1000); c.rotate(-90); c.scale(1,min(1.9,900/(s*.72))); text(c,txt,0,s*.36,GOT,s,align=.5)
    else: s=fit(txt,GOT,wid); c.scale(1,min(2.6,980/(s*.72))); text(c,txt,0,s*.36,GOT,s,align=.5)
    return L.get()
def alvo(arq,txt,z,cy=.4,vert=False):
    f=[x for x in(f'{B}/fotos/{arq}.jpg',f'{B}/fotos/{arq}.png') if os.path.exists(x)]
    if not f: return blur(nome(txt,z,vert=vert),2)*.985+.015
    im=1-loadgray(os.path.basename(f[0])); h,w=im.shape; k=max(W/w,1500/h)*z; M=np.float32([[k,0,W/2-w/2*k],[0,k,H/2-150-h*cy*k]]); im=np.clip((im-.12)/.72,0,1); return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA,borderValue=0)
CR=[('fausto','FAUSTO','faus',.50,.40,1.04),('leonidas','LEÔNIDAS','le',.50,.36,1.02),('barbosa','BARBOSA','barb',.50,.40,1.02)]
def retrato(n,cx,cy,z):
    im=FO[n]; h,w=im.shape; k=max(W/w,1180/h)*z; M=np.float32([[k,0,W/2-w*cx*k],[0,k,640-h*cy*k]]); d=np.clip(cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),0,1); e=np.clip((1195-yy)/150+.9-BLEED*1.1,0,1)*np.clip((yy-20)/150+.5-BLEED*.6,0,1); return d*e
def faixa(txt,a=1.):
    L=Layer(); q=fit(txt,GOT,930); L.c.translate(W/2,1335); L.c.scale(1,min(1.,175/(q*.72))); text(L.c,txt,0,0,GOT,q,a,align=.5); return L.get()
def H_(t):
    ts=[Wd('12',c[2])-.16 for c in CR]; t0=S('12'); cr=Wd('12','cada')-.15; post=Wd('12','posso'); dv=easeio(post-.35,E('12')+.45,t,3.4); cell=lerp(150,10.5,ease(t0-.3,ts[0]+.15,t,2.6)); tg=np.zeros((H,W),np.float32); lb=np.zeros((H,W),np.float32)
    for i,(n,nm,_,cx,cy,z0) in enumerate(CR):
        w=1. if i==0 else ss(ts[i],ts[i]+.38,t)
        if w>0 and (i==2 or t<ts[i+1]+.5) and t<cr+.8:
            y_=[xx/W,1-xx/W,yy/H][i]; f=1. if i==0 else np.clip((w*1.5-y_*.95-BLEED*.45)/.10,0,1); im=retrato(n,cx,cy,z0+.05*(t-ts[i])); tg=tg*(1-f)+im*f; lb=lb*(1-f)+faixa(nm,ss(ts[0]-.05,ts[0]+.15,t) if i==0 else 1.)*f
    ck=0.
    if t>cr:                                   # os meninos do filme de 1921 olham para a camera
        w=ss(cr,cr+.6,t); f=np.clip((w*1.5-radial(W/2,H/2,1300,.4)*1.1)/.12,0,1); q=1.12+.75*ss(cr,E('12')+.2,t); im=np.clip(filme('praca',.35+(t-cr)*.72,q,lerp(.43,.455,ss(cr,post,t)),lerp(.58,.585,ss(cr,post,t))),0,1); tg=tg*(1-f)+im*f; lb=lb*(1-f)
    ink=reticula(tg,cell*(1+240*dv**3),math.radians(18),0,-150) if dv<=0 else reticula(np.maximum(tg,np.exp(-((xx-W/2)**2+(yy-H/2+150)**2)/(2*(20+500*dv)**2))*ss(0,.12,dv)),cell*(1+240*dv**3),math.radians(18),0,-150)
    mx=ss(ts[0]-.1,ts[0]+.5,t)*(1-ss(0,.05,dv)); ink=ink*(1-.42*mx)+np.clip(tg*1.02,0,1)*.42*mx      # reticula + meio-tom: o rosto precisa ser reconhecido
    return res(ink=np.maximum(ink,lb),cam=(0,0,1+3*dv,0))
# ---------------------------------------------------------------- V  2023: a dobra
def V(t):
    t0=S('13'); val=Wd('13','val'); aq=Wd('13','aqui'); cj=Wd('14','condena'); vi=Wd('13','vini')-.15; doz=Wd('13','disse')-.1; br=t-cj
    am=ss(val,vi+.5,t)*(1+.9*ss(aq-.15,aq+.1,t))*(1-ss(E('13')+.05,E('13')+.5,t)); hs=5*am*math.sin(t*83)*(.5+.5*math.sin(t*7.3)); cam=(hs,3*am*math.cos(t*71),1,0)
    g=ss(vi-.1,vi+.45,t); up=easeio(doz-.45,doz+.25,t,2.6)*(1-easeio(cj+.10,cj+.75,t,2.4)); fold=H/2-130
    k=(1+.10*ss(cj+.6,E('14')+.6,t))*(1+.05*ss(vi,doz,t)); im=FO['vini']; h_,w_=im.shape; kk=lerp(1240/h_,1380/h_,up)*k; ay=lerp(.50,.575,up); M=np.float32([[kk,0,W/2-w_*lerp(.50,.60,up)*kk],[0,kk,lerp(fold-60,fold+245,up)-h_*ay*kk]]); tg=np.clip(cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=0),0,1)
    u_=(xx-M[0,2])/(w_*kk); v_=(yy-M[1,2])/(h_*kk); e_=np.clip((np.minimum(np.minimum(u_,1-u_)/.10,np.minimum(v_,1-v_)/.10)-BLEED*1.1+.15)/.3,0,1); tg=tg*e_*np.clip((lerp(1290,1165,up)-yy)/lerp(70,110,up)+.4,0,1)
    rp=np.hypot(xx-W/2,yy-fold); wv=1-.30*ss(cj+.5,cj+1.1,t)*(.5+.5*np.sin(rp*.02-t*7)); gm=np.clip((g*1.3-BLEED)/.3,0,1); ink=.55*reticula(tg*wv*gm,10.5,math.radians(18),hs*2,0)+.45*tg*wv*gm
    yr=ease(t0-.1,val+.1,t,1.35)*99                       # odometro 1924 -> 2023
    if g<1:
        o=Layer(); sz=fit('2023',GOT,900); cw=tw('0',GOT,sz); c=o.c; y0=fold+sz*.36; hh=sz*.86; c.clipRect(skia.Rect.MakeLTRB(0,fold-sz*.44,W,fold+sz*.44)); n=1924+yr
        for d in range(4):
            u=10**(3-d); v=n/u; fr=v-math.floor(v); fr=max(0,fr*u-(u-1)) if u>1 else ss(.15,.85,fr); b_=int(math.floor(v))%10
            for w_,dy in((b_,-fr),((b_+1)%10,1-fr)): text(c,str(w_),W/2+(d-1.5)*sz*.418,y0+dy*hh,GOT,sz,align=.5)
        ink=np.maximum(ink,o.get()*(1-np.clip((g*1.3-BLEED)/.3,0,1))*ss(t0-.35,t0-.1,t))
    if up>0:
        z=Layer(); text(z.c,'2023',W/2,fold+472,GOT,112,align=.5); ink=np.maximum(ink,z.get()*ss(.7,1,up))
    ink=1-ink; sh=None
    if up>0:                                   # desdobra: em cima, o papel de 1924
        a=Layer(); yf=fold*up
        for i,(x,y,r) in enumerate(DOTS): blob(a.c,W/2+((i%6)-2.5)*150,yf-330+(i//6)*160,52,seed=i)
        text(a.c,'1924',W/2,yf-455,GOT,125,align=.5); half=np.clip((yf-yy)/2+.5,0,1); ink=ink*(1-half)+a.get()*half; sh=1-.30*(yy<yf)*np.exp(-np.abs(yy-yf)/70)*up
    R_=Layer(cam); c=R_.c; ya=fold-H/2; ap=ease(val-.1,val+.5,t); n=110
    def onda(x): return am*(66*math.sin(x*.021+t*31)*math.sin(x*.007-t*9)+30*math.sin(x*.061-t*47))*(1-(x/620)**2)
    if ap>0 and br<=0: redline(c,[(-620+1240*ap*j/n,ya+onda(-620+1240*ap*j/n)) for j in range(n+1)],26)
    if 0<br<1.6:
        for sg in(-1,1): c.save(); c.translate(sg*(330+90*br),ya+1500*br*br-190*br); c.rotate(sg*(80*br)); redline(c,[(-300+600*j/30,3*math.sin(j*.5)) for j in range(31)],26); c.restore()
    if t>cj+.7:                                # a foto e de outro jogo: diz isso na tela
        z=Layer(); text(z.c,'Foto: Copa do Mundo, 2022',W/2,1486,TYP,30,.8*ss(cj+.8,cj+1.2,t),align=.5); ink=ink*(1-z.get())
    kx,ky=shake(t,cj,30)
    if abs(kx)+abs(ky)>.3: ink=cv2.warpAffine(ink,np.float32([[1,0,kx],[0,1,ky]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    return res(ink=ink,red=R_.get(),cam=cam,shade=sh)
# ---------------------------------------------------------------- I  a palavra troca de lingua, a resposta nao
LG=['RACISMO','RACISM','RACISME','RAZZISMO','RASSISMUS']
def I_(t):
    t0=S('15')-.1; te=Wd('15','a',0) if False else Wd('15','resposta')-.25; st=(te-t0)/5; k=clamp((t-t0)/st,0,4.999); i=int(k); f=k-i
    def L_(j,tt=0.):
        q=Layer((0,0,1+.02*(t-t0),0)); s=fit(LG[j],GOT,980); q.c.save(); q.c.translate(0,-120); q.c.scale(1,min(2.,760/(s*.72))); text(q.c,LG[j],0,s*.36,GOT,s,align=.5); q.c.restore(); return q.get()
    m=clamp((f-.52)/.48); a=L_(i); ink=morph(a,L_(i+1),m,26) if i<4 and m>0 else a; dx=lerp(-1,1,(i%2))
    R_=Layer(); y=H/2-120+ (90*math.sin(i*2.1)); p=ease(0,.35,f); redline(R_.c,[(W/2-600+1200*p*j/40,y+dx*60*(j/40-.5)+4*math.sin(j*.3)) for j in range(41)],26,1-ss(te-.1,te+.1,t)); red=R_.get()
    d=easeio(te-.05,te+.75,t,2.8)
    if d>0:                                    # volta para a carta; mergulha no NUNCA
        en=E('15'); u=easeio(te+.35,en+.05,t,2.4); z2=lerp(LZ,5.4,u**1.5); xc,yc=pos(NUN[2][0],NUN[2][1]); q=Layer((xc-(xc-LCX)*LZ*(1-u)/z2,yc-12-(yc-12-LCY)*LZ*(1-u)/z2,z2,-.018*(1-u)+.02*u)); fo=1-.90*ss(te+.7,en-.1,t); carta(q.c,.55*fo,fo)
        qk=q.get()*(1-np.exp(-((yy-1402)/128)**4)*.94)
        ink=mancha(ink,qk,clamp((t-te)/.6)); return res(ink=ink,red=red*(1-d),cam=(0,0,1+z2,0))
    return res(ink=ink,red=red,cam=(0,0,1+.02*(t-t0),0))
# ---------------------------------------------------------------- Z  doze, nenhum riscado
CRED=json.load(open(f'{ROOT}/creditos.json'))
def Z(t):
    t0=S('16'); nh=Wd('16','nenhum'); en=E('16'); cam=(0,-60,1.06-.05*ss(t0,DUR,t),0); a=Layer(cam); L=Layer(cam)
    for i,(x,y,r) in enumerate(DOTS): q=spring(t0-.25+i*.03,t,2.4,8); blob(a.c,x,y,max(.1,r*q),seed=i)
    text(L.c,'DOZE',0,DZ*.36-60,GOT,DZ,align=.5); ink=morph(a.get(),L.get(),clamp((t-t0-.35)/.75),40)
    R_=Layer(cam); p=ease(nh-.35,nh-.05,t,2.2); d=easeio(nh+.15,nh+.95,t,2.6); n=46   # vem riscar, para, desce e sublinha
    if p>0:
        x1=lerp(-900,-500,p) if d<=0 else lerp(-500,465,d); x0=lerp(-1500,-900,p) if d<=0 else lerp(-900,-465,d); yb=lerp(95,292,ease(nh+.12,nh+.6,t,2.4)); redline(R_.c,[(lerp(x0,x1,i/n),yb-22*d*i/n+4*math.sin(i*.2)) for i in range(n+1)],30)
    f=Layer(); g=ss(en+.7,en+1.2,t); nt='nenhum riscado.'; text(f.c,nt[:int(clamp((t-nh+.05)/.045,0,15))],W/2-tw(nt,TYP,78)/2,1392,TYP,78); g2=ss(en+1.5,en+2.0,t); text(f.c,'Club de Regatas Vasco da Gama',W/2,1476,TYP,38,g*.85*(1-g2),align=.5); text(f.c,'Rio de Janeiro, 7 de abril de 1924',W/2,1526,TYP,38,g*.85*(1-g2),align=.5); [text(f.c,x,W/2,1462+i*36,TYP,27,g2*.85,align=.5) for i,x in enumerate(CRED)]
    return res(ink=np.maximum(ink,f.get()),red=R_.get(),cam=cam)
# ---------------------------------------------------------------- roteiro de passagens: (cena, entra, duracao da fusao, espessura da tinta)
CUT=[(A,0,0,0),(B_,S('03')+.05,-1,0),(C,E('04')+.10,.60,30),(D_,S('06')-.40,.01,0),(E_,S('07')-.38,.62,-1),(F_,S('09')+.02,.70,-1),(G_,S('11')-.22,.55,-1),(H_,S('12')-.35,.40,15),(V,E('12')+.42,.01,0),(I_,S('15')-.42,.62,36),(Z,S('16')-.42,.55,26)]
DISP={'01':'Doze nomes.','02':'Em 1924, mandaram o Vasco da Gama riscar doze nomes.','03':'Um ano antes, aquele time tinha sido campeão do Rio.','04':'Operário. Faxineiro. Chofer. Pintor. Quase todos do subúrbio. Muitos deles, negros.','05':'O futebol era da elite branca. E ela tinha acabado de perder.','06':'Os clubes grandes criaram outra liga. O Vasco podia entrar. Os doze, não.','07':'A resposta coube numa folha de papel.','08':'O ato público que os pode macular nunca será praticado com a solidariedade dos que dirigem a casa que os acolheu.','09':'O Vasco ficou de fora.','10':'Três anos depois, abriu o maior estádio da América do Sul. Pago pela própria torcida.','11':'Outros clubes já tinham jogadores negros. O Vasco se recusou a mandar os seus embora.','12':'Por essa porta passaram Fausto, Leônidas, Barbosa. E cada criança que olhou pra eles e pensou: eu também posso.','13':'Noventa e nove anos depois, em Valência, a arquibancada diz a Vini Júnior o que a liga disse aos doze: aqui não é o teu lugar.','14':'Dessa vez, houve condenação. A primeira do futebol espanhol.','15':'O racismo troca de estádio. Troca de idioma. A resposta já está escrita.','16':'Doze nomes. Nenhum riscado.'}
CAP=[]
for k,s in DISP.items():
    w=s.split(); tw_=SEG[k]['w']; T_=[tw_[i][1] if len(tw_)==len(w) else lerp(S(k),E(k),sum(len(x)+1 for x in w[:i])/(len(s)+1)) for i in range(len(w))]; fr=[[]]; bk={'13':(7,13,20),'02':(3,7),'12':(5,8,14),'11':(6,),'08':(7,10,13)}.get(k)
    for i,x in enumerate(w):
        if bk:
            if i in bk: fr.append([])
            fr[-1].append((x,T_[i])); continue
        fr[-1].append((x,T_[i]))
        if x[-1] in '.:' and i<len(w)-1: fr.append([])
    ju=[]
    for q in fr:                               # junta frases curtinhas
        if ju and not bk and len(' '.join(y[0] for y in ju[-1]+q))<=30: ju[-1]=ju[-1]+q
        else: ju.append(q)
    for q in ju:
        tot=len(' '.join(y[0] for y in q)); m=max(1,math.ceil(tot/50)); at=[[] for _ in range(m)]; n=0
        for y in q: at[min(m-1,int((n+len(y[0])/2)/(tot/m)))].append(y); n+=len(y[0])+1
        for g_ in at:
            if g_: CAP.append([g_,g_[0][1],None,k])
for i,c in enumerate(CAP): nx=CAP[i+1][1] if i+1<len(CAP) else DUR; c[2]=min(nx-.04,(SEG[c[3]]['b']+.55))
def legenda(t):
    for ws,a,b,k in CAP:
        if a-.05<=t<b and k!='16':
            L=Layer(); f=58; full=tw(' '.join(x[0] for x in ws),TYP,f); lines=[[]]; lim=860 if full<=860 else full*.5+90
            for x in ws:
                if lines[-1] and len(lines)<2 and tw(' '.join(y[0] for y in lines[-1]+[x]),TYP,f)>lim: lines.append([])
                lines[-1].append(x)
            for li,l in enumerate(lines):
                x=W/2-tw(' '.join(y[0] for y in l),TYP,f)/2; y=1440+li*74-(len(lines)-1)*37
                for wd,tm in l:
                    n=int(clamp((t-tm+.06)/.028,0,len(wd))); text(L.c,wd[:n],x,y,TYP,f); x+=tw(wd+' ',TYP,f)
            box=Layer(); ww=max(tw(' '.join(y[0] for y in l),TYP,f) for l in lines); box.c.drawRect(skia.Rect.MakeLTRB(W/2-ww/2-34,1440-(len(lines)-1)*37-62,W/2+ww/2+34,1440+(len(lines)-1)*37+30),P()); o=1-ss(b-.10,b,t); return L.get()*o,box.get()*o
    return None
def quadro(t):
    i=max(j for j,c in enumerate(CUT) if t>=c[1]); fn,a,d,s=CUT[i]; r=fn(t)
    if d>0 and t<a+d and i:
        p=CUT[i-1][0](t); k=(t-a)/d; r=dict(r)
        if s: r['ink']=morph(p['ink'],r['ink'],k,s) if s>0 else mancha(p['ink'],r['ink'],k)
        pr,rr=p.get('red'),r.get('red')
        if pr is not None or rr is not None: z=np.zeros((H,W),np.float32); r['red']=(pr if pr is not None else z)*(1-ss(0,.6,k))+(rr if rr is not None else z)*ss(.4,1,k)
        if p.get('shade') is not None and r.get('shade') is None: r['shade']=p['shade']*(1-k)+k
    ink=r['ink']; lg=legenda(t)
    if lg is not None:
        cap,box=lg; y0,y1=1320,1560; m=ink[y0:y1]; w=box[y0:y1]; av=float((m*w).sum()/max(1,w.sum())); dark=av>.5; sb=blur(box,3)
        ink=ink*(1-sb)+(1. if dark else 0.)*sb if fn is not B_ or True else ink; ink=ink*(1-cap)+(0. if dark else 1.)*cap
    im=finish(ink,r['cam'],r.get('red'),r.get('photo'),t=t,shade=r.get('shade'))
    fo=ss(DUR-.55,DUR-.05,t); return im if fo<=0 else (im*(1-fo)).astype(np.uint8)
