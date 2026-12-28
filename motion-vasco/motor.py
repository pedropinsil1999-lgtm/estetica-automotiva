"""Motor: papel infinito + tinta liquida. Tudo vira um campo de densidade de tinta e so depois vira cor."""
import numpy as np, cv2, skia, math, os
cv2.setNumThreads(1)
W,H=1080,1920
ROOT=os.path.dirname(os.path.abspath(__file__)); B=os.path.dirname(ROOT)
F=lambda n:skia.Typeface.MakeFromFile(f'{B}/fontes/{n}')
GOT,TYP,CUT=F('LeagueGothic.ttf'),F('SpecialElite-Regular.ttf'),F('CutiveMono-Regular.ttf')
clamp=lambda x,a=0.,b=1.:max(a,min(b,x))
def ss(a,b,x):
    t=clamp((x-a)/(b-a)) if b!=a else float(x>=a); return t*t*(3-2*t)
def ease(a,b,x,p=3.):            # entra e sai assimetrico (arranca rapido, assenta devagar)
    t=clamp((x-a)/(b-a)); return 1-(1-t)**p
def easeio(a,b,x,p=2.6):
    t=clamp((x-a)/(b-a)); return .5*(2*t)**p if t<.5 else 1-.5*(2-2*t)**p
def spring(a,x,f=2.4,d=6.):      # estouro fisico com sobra
    t=x-a
    return 0. if t<=0 else 1-math.exp(-d*t)*math.cos(2*math.pi*f*t)
lerp=lambda a,b,t:a+(b-a)*t
def noise(h,w,cells,seed,oct=5,gain=.5):
    r=np.random.default_rng(seed); o=np.zeros((h,w),np.float32); a=1.; s=0
    for i in range(oct):
        n=max(2,int(cells*2**i)); m=max(2,int(n*h/w))
        g=r.random((m,n),dtype=np.float32); g=np.concatenate([g,g[:1]],0); g=np.concatenate([g,g[:,:1]],1)
        big=cv2.resize(g,(w+w//n,h+h//m),interpolation=cv2.INTER_CUBIC)[:h,:w]
        o+=a*big; s+=a; a*=gain
    return o/s
def norm(x): 
    lo,hi=np.percentile(x,[.5,99.5]); return np.clip((x-lo)/(hi-lo),0,1).astype(np.float32)
T=1024
def spec(n,beta,seed,lo=0):
    r=np.random.default_rng(seed); f=np.hypot(np.fft.fftfreq(n)[:,None],np.fft.rfftfreq(n)[None])*n; f[0,0]=1
    a=f**(-beta/2); a[f<lo]=0; a[0,0]=0
    x=np.fft.irfft2(a*np.exp(2j*np.pi*r.random(f.shape)),s=(n,n)); return (x/x.std()).astype(np.float32)
_f=spec(T,2.3,3,3); _g=np.random.default_rng(5).normal(0,1,(T,T)).astype(np.float32)
def _fib():
    r=np.random.default_rng(8); im=np.zeros((T,T),np.float32)
    for _ in range(2600):
        x,y=r.random(2)*T; a=r.random()*math.pi; l=r.uniform(8,46); k=r.uniform(-.5,.5)
        p=np.array([[x+math.cos(a+k*t)*l*t,y+math.sin(a+k*t)*l*t] for t in np.linspace(-.5,.5,7)])
        cv2.polylines(im,[np.int32(p*8)],False,float(r.uniform(-1,1)),1,cv2.LINE_AA,3)
    return im
PAPER=(.050*_f+.10*cv2.GaussianBlur(_g,(0,0),1.1,borderType=cv2.BORDER_WRAP if False else cv2.BORDER_REFLECT)+.10*_fib()).astype(np.float32)
WARPX=norm(noise(H//2,W//2,60,11,3)); WARPY=norm(noise(H//2,W//2,60,12,3))
WARPX=cv2.resize(WARPX,(W,H))-.5; WARPY=cv2.resize(WARPY,(W,H))-.5
BLEED=norm(noise(H,W,5,21,6,.58)); GRAIN=norm(noise(H,W,190,22,2))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
VIG=np.clip(1-.34*(((xx-W/2)/(W*.78))**2+((yy-H/2)/(H*.70))**2),0,1)
def paper(cx,cy,z,rot=0.):
    """papel sob a camera; mistura duas oitavas para o mergulho nunca acabar"""
    l=math.log2(max(z,1e-9)); f=l-math.floor(l); o=np.zeros((H,W),np.float32); c,s=math.cos(rot),math.sin(rot)
    for k,w in((f,1-f),(f-1,f)):
        sc=2**-k; oc=2**(math.floor(l) if k==f else math.floor(l)+1)
        M=np.array([[c*sc,s*sc,(cx*oc)%T-(c*W/2+s*H/2)*sc],[-s*sc,c*sc,(cy*oc)%T-(-s*W/2+c*H/2)*sc]],np.float32)
        o+=w*cv2.warpAffine(PAPER,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_WRAP)
    return o
class Layer:
    """camada de tinta 8 bits desenhada em vetor com a camera do momento"""
    def __init__(s,cam=None):
        s.a=np.zeros((H,W,4),np.uint8); s.s=skia.Surface(s.a); s.c=s.s.getCanvas()
        if cam: s.cam(*cam)
    def cam(s,cx,cy,z,rot=0.):
        s.c.translate(W/2,H/2); s.c.rotate(math.degrees(rot)); s.c.scale(z,z); s.c.translate(-cx,-cy)
    def get(s): return s.a[...,3].astype(np.float32)/255
def P(a=1.,stroke=0.,cap=True):
    p=skia.Paint(AntiAlias=True,Color=skia.ColorSetARGB(int(255*clamp(a)),0,0,0))
    if stroke: p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(stroke); p.setStrokeCap(skia.Paint.kRound_Cap if cap else skia.Paint.kButt_Cap); p.setStrokeJoin(skia.Paint.kRound_Join)
    return p
def erase():
    p=skia.Paint(AntiAlias=True); p.setBlendMode(skia.BlendMode.kClear); return p
def tw(txt,face,size,sx=1.): return skia.Font(face,size,sx,0).measureText(txt)
def text(c,txt,x,y,face,size,a=1.,align=0.,sx=1.,paint=None,track=0.):
    f=skia.Font(face,size,sx,0); f.setEdging(skia.Font.Edging.kAntiAlias); f.setSubpixel(True)
    if track:
        w=sum(f.measureText(ch)+track for ch in txt)-track; x-=w*align
        for ch in txt: c.drawString(ch,x,y,f,paint or P(a)); x+=f.measureText(ch)+track
        return w
    w=f.measureText(txt); c.drawString(txt,x-w*align,y,f,paint or P(a)); return w
def blur(a,s): 
    if s<.3: return a
    if s>6:
        k=4 if s>14 else 2; b=cv2.resize(a,(W//k,H//k),interpolation=cv2.INTER_AREA)
        return cv2.resize(cv2.GaussianBlur(b,(0,0),s/k),(W,H),interpolation=cv2.INTER_LINEAR)
    return cv2.GaussianBlur(a,(0,0),s)
def wet(a,s,th=.5,soft=None):
    """tinta molhada: borra e recorta -> formas se fundem como liquido"""
    if s<.3: return a
    b=blur(a,s); w=soft or max(.03,.9/s*.5+.02); return np.clip((b-th)/w+.5,0,1)
def morph(a,b,t,s=34.):
    """a derrete e vira b (campo borrado + limiar)"""
    if t<=0: return a
    if t>=1: return b
    k=math.sin(math.pi*t); sg=.4+s*k**.8; m=t*t*(3-2*t)
    f=blur(a,sg)*(1-m)+blur(b,sg)*m; w=lerp(1.,.05,min(1,k*2.2))
    r=np.clip((f-.5+.10*k*(BLEED-.5))/w+.5,0,1)
    return r
def bleed(mask_t,edge=.10,field=None):
    """revelacao por mancha: 0..1 cresce pelas fibras do papel"""
    f=BLEED if field is None else field
    return np.clip((mask_t*(1+edge)-f)/edge,0,1)
def radial(cx,cy,r=1500.,k=.42): return np.clip(np.hypot(xx-cx,yy-cy)/r*(1-k)+BLEED*k,0,1)
INK=np.array([26,21,20],np.float32); PAP=np.array([172,205,222],np.float32); RED=np.array([38,34,178],np.float32) # BGR
def finish(ink,cam,red=None,photo=None,inv=0.,rough=1.,t=0.,flash=0.,shade=None):
    """ink 0..1 -> cor. rough desloca as bordas pelas fibras. inv inverte papel e tinta."""
    pz=paper(*cam)
    if rough:
        k=3.4*rough; mx=xx+WARPX*k; my=yy+WARPY*k
        ink=cv2.remap(ink,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        if red is not None: red=cv2.remap(red,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if inv>0: ink=ink*(1-inv)+(1-ink)*inv
    d=np.clip(ink*(.93+.10*(GRAIN-.5)-.30*np.maximum(pz,0)),0,1)
    base=PAP[None,None]*(1+.52*pz[...,None])
    if photo is not None: base=base*photo[...,None]
    out=base*(1-d[...,None])+(INK*(1+.8*pz[...,None]))*d[...,None]
    if red is not None:
        r=np.clip(red*(.86-.55*np.maximum(-pz,0)*1.4+.2*(GRAIN-.5)),0,1)[...,None]
        out=out*(1-r)+(RED*(1+.5*pz[...,None]))*r
    if shade is not None: out*=shade[...,None]
    out*=VIG[...,None]
    g=np.random.default_rng(int(t*1000)+1).normal(0,2.6,(H//2,W//2)).astype(np.float32)
    out+=cv2.resize(g,(W,H))[...,None]
    return np.clip(out,0,255).astype(np.uint8)
def loadgray(n):
    im=cv2.imread(f'{B}/fotos/{n}',cv2.IMREAD_GRAYSCALE); return im.astype(np.float32)/255
