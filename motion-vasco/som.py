"""Trilha 100% sintetizada: surdo, tamborim, cuica grave, maquina de escrever, papel, arquibancada."""
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000
def bp(x,a,b,o=2):
    if a and b: s=butter(o,[a,b],'band',fs=SR,output='sos')
    elif a: s=butter(o,a,'high',fs=SR,output='sos')
    else: s=butter(o,b,'low',fs=SR,output='sos')
    return sosfilt(s,x)
R=np.random.default_rng(1924)
n=lambda d:R.normal(0,1,int(d*SR)); tt=lambda d:np.arange(int(d*SR))/SR
def surdo(f=58,d=1.5,v=1.,mute=False):
    t=tt(d); k=9. if mute else 2.6
    ph=2*np.pi*np.cumsum(f*(1+.9*np.exp(-t*38)+.06*np.exp(-t*6)))/SR
    x=np.sin(ph)*np.exp(-t*k)+.35*np.sin(1.593*ph+.4)*np.exp(-t*k*2.2)+.14*np.sin(2.295*ph)*np.exp(-t*k*3.5)
    x+=.5*bp(n(d),60,700)*np.exp(-t*70); return v*np.tanh(1.5*x)*.75
def tamborim(v=1.):
    t=tt(.16); return v*(.5*np.sin(2*np.pi*(640+160*np.exp(-t*90))*t)*np.exp(-t*48)+.35*bp(n(.16),900,6500)*np.exp(-t*85))
def tecla(v=1.):
    d=.13; t=tt(d); p=R.uniform(.88,1.14)
    x=.9*bp(n(d),1300*p,5200*p)*np.exp(-t*210)+.6*np.sin(2*np.pi*265*p*t)*np.exp(-t*95)+.22*np.sin(2*np.pi*1830*p*t)*np.exp(-t*70)
    k=int(.034*SR); e=np.zeros_like(x); e[k:]=.28*(bp(n(d),2200,7500)*np.exp(-t*260))[:-k]; return v*(x+e)*.42
def sino(v=1.):
    t=tt(2.2); return v*sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((2093,.5,2.4),(5630,.2,4.5),(8900,.08,8)))*.4
def carimbo(v=1.):
    d=.9; t=tt(d); return v*np.tanh(2.2*(np.sin(2*np.pi*np.cumsum(46+90*np.exp(-t*45))/SR)*np.exp(-t*7)+.8*bp(n(d),90,1400)*np.exp(-t*34)))*.8
def risco(d,v=1.):
    t=tt(d); e=np.clip(t/.03,0,1)*np.clip((d-t)/.08,0,1)*(.65+.35*np.sin(2*np.pi*13*t+R.uniform(0,6)))
    return v*bp(n(d),1700,6200)*e*.26
def papel(d,v=1.):
    m=int(d*SR); x=bp(n(d),500,7000); g=np.zeros(m)
    for _ in range(int(d*85)):
        i=R.integers(0,m); l=min(m-i,int(R.uniform(.002,.018)*SR)); g[i:i+l]+=R.uniform(.1,1)*np.exp(-np.linspace(0,5,l))
    return v*x*np.minimum(g,1.4)*np.sin(np.pi*np.linspace(0,1,m))**.6*.34
def liquido(d,v=1.):
    t=tt(d); e=np.sin(np.pi*t/d)**1.4; f=70+90*(t/d)**1.6
    x=.6*np.sin(2*np.pi*np.cumsum(f)/SR)+.5*bp(n(d),60,420)
    b=np.zeros_like(t)
    for _ in range(int(d*9)):
        s=R.uniform(.05,d-.12); i=int(s*SR); q=tt(.07); f0=R.uniform(240,620); b[i:i+len(q)]+=R.uniform(.1,.4)*np.sin(2*np.pi*np.cumsum(f0*(1+q*9))/SR)*np.sin(np.pi*q/.07)
    return v*(x*e+b*.35*e)*.42
def torcida(d,v=1.,brilho=1.,hostil=False):
    m=int(d*SR); o=np.zeros(m)
    for f,q,a in((420,240,.9),(760,360,.8),(1250,520,.5*brilho),(2500,900,.22*brilho)):
        w=np.interp(np.arange(m),np.linspace(0,m,int(d*5)+3),R.uniform(.45,1,int(d*5)+3)); o+=a*bp(n(d),max(60,f-q/2),f+q/2)*w
    for _ in range(int(d*(26 if hostil else 17))):       # vozes soltas dentro da massa
        l=R.uniform(.25,.9); i=R.integers(0,max(1,m-int(l*SR))); t=tt(l); f0=R.uniform(105,260)*(1+(.10 if hostil else .22)*np.sin(np.pi*t/l)); ph=2*np.pi*np.cumsum(f0)/SR
        s=sum(np.sin(k*ph)/k**.6 for k in range(1,14)); c=R.uniform(500,900); s=bp(s,c*.7,c*1.5)+.4*bp(s,1100,1700); o[i:i+len(t)]+=R.uniform(.03,.11)*s*np.sin(np.pi*t/l)
    return v*o*.30
def corda(fs,d,v=1.,cut=900,atk=1.2,rel=1.5):
    t=tt(d); x=np.zeros_like(t)
    for f in fs:
        for c in(-6,-2,3,7):
            ph=2*np.pi*f*2**(c/1200)*t+R.uniform(0,6)+.12*np.sin(2*np.pi*R.uniform(4.6,5.6)*t); x+=sum(np.sin(k*ph)/k for k in range(1,9))/4
    return v*bp(x,40,cut)*np.clip(t/atk,0,1)**1.5*np.clip((d-t)/rel,0,1)*.13
def sala(d=1.7,k=4.,cor=4200):
    t=tt(d); return np.stack([bp(n(d),180,cor)*np.exp(-t*k) for _ in(0,1)])/38
class Mix:
    def __init__(s,d): s.n=int(d*SR); s.b={}
    def add(s,x,t,bus='fx',pan=0.,g=1.):
        b=s.b.setdefault(bus,np.zeros((2,s.n))); i=int(t*SR)
        if i<0: x=x[-i:]; i=0
        x=x[:max(0,s.n-i)]; b[0,i:i+len(x)]+=g*x*np.cos((pan+1)*np.pi/4)*1.414; b[1,i:i+len(x)]+=g*x*np.sin((pan+1)*np.pi/4)*1.414
def reverb(b,mix,**k):
    ir=sala(**k); return b+mix*np.stack([fftconvolve(b[c],ir[c])[:b.shape[1]] for c in(0,1)])
