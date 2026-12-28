"""Trilha original sintetizada + efeitos, cravada na mesma linha do tempo do filme (96 BPM)."""
import numpy as np, subprocess, sys, glob, os
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=122.5; BEAT=.625; n=int(DUR*SR)
SFX=sys.argv[1]; OUT=sys.argv[2]
R=np.random.default_rng(1830)
dry=np.zeros((n+SR*6,2)); wet=np.zeros_like(dry); fx=np.zeros_like(dry)
def flt(x,f,k='low',o=2):
    return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x,axis=0)
def T(d): return np.arange(int(d*SR))/SR
def put(bus,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=len(bus): return
    if x.ndim==1:
        a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    m=min(len(x),len(bus)-i); bus[i:i+m]+=x[:m]*g
def both(x,t,g=1,pan=0,w=.35): put(dry,x,t,g,pan); put(wet,x,t,g*w,pan)
def mf(m): return 440*2**((m-69)/12)
def env(d,a,r):
    t=T(d); return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
# --- instrumentos
def atabaque(kind='open',v=1):
    f={'open':112,'low':74,'slap':235}[kind]; d={'open':.55,'low':.9,'slap':.22}[kind]; t=T(d)
    ph=2*np.pi*(f*t+f*.35*.03*(1-np.exp(-t/.03)))
    x=sum(a*np.sin(ph*r)*np.exp(-t*k) for r,a,k in [(1,1,7),(1.59,.5,12),(2.14,.3,17),(2.65,.18,22)])
    ns=flt(R.standard_normal(len(t)),[700,4200],'band')*np.exp(-t*(60 if kind!='slap' else 38))
    return np.tanh((x+ns*(.16 if kind!='slap' else .5))*1.2)*v
def agogo(f,v=1):
    t=T(.5); return v*sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in [(1,1,10),(1.51,.6,13),(2.63,.35,19),(3.9,.2,28)])*.4
def pluck(f,d=2.2,br=.5,dec=.996):
    N=int(SR/f); b=flt(R.uniform(-1,1,N*2),min(9000,f*(3+14*br)))[:N]; b=b-b.mean(); m=int(d*SR); y=np.zeros(m); y[:N]=b
    # Karplus-Strong vetorizado por período
    cur=b.copy(); i=N
    while i<m:
        cur=dec*(.5*cur+.5*np.roll(cur,1)); L=min(N,m-i); y[i:i+L]=cur[:L]; i+=N
    y=y*np.clip((m-np.arange(m))/(SR*.05),0,1); return y/np.max(np.abs(y))
def kalimba(f,v=1):
    t=T(1.9); return v*(np.sin(2*np.pi*f*t)*np.exp(-t*3.2)+.28*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*11)+.12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*26))*np.clip(t/.002,0,1)
def pad(ms,d,cut=900,a=1.2,r=1.6,v=1):
    t=T(d); out=np.zeros((len(t),2))
    for m in ms:
        for c,ch in [(-.09,0),(.07,1),(-.03,1),(.04,0),(.0,0),(.0,1)]:
            f=mf(m+c); p=(f*t+R.random())%1; out[:,ch]+=(2*p-1)
    out=flt(out,cut,'low',3); return out/len(ms)*env(d,a,r)[:,None]*v*.28
def sub(m,d,v=1,a=.02,r=.25):
    t=T(d); f=mf(m); return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t)))*env(d,a,r)*v*.6
def kick(v=1):
    t=T(.5); return v*np.tanh(1.8*np.sin(2*np.pi*(46*t+5.2*(1-np.exp(-t*34))))*np.exp(-t*8))
def snare(v=1,l=.2):
    t=T(l); return v*(flt(R.standard_normal(len(t)),[1100,8000],'band')*np.exp(-t*24)*1.5+.5*np.sin(2*np.pi*190*t)*np.exp(-t*28))
def hat(v=1,l=.06):
    t=T(l); return v*flt(R.standard_normal(len(t)),7500,'high')*np.exp(-t*70)
def brass(ms,d=.55,v=1):
    t=T(d); x=0
    for m in ms:
        f=mf(m)
        for h in range(1,13): x=x+np.sin(2*np.pi*f*h*t*(1+.0015*np.sin(2*np.pi*5.2*t)))/h**.9*np.exp(-t*h*.55)*np.clip(t/(.010+.003*h),0,1)
    return np.tanh(x/len(ms)*1.1)*np.clip((d-t)/.12,0,1)*v*.5
def boom(v=1,f=38,d=3.2):
    t=T(d); return v*np.tanh(2.2*np.sin(2*np.pi*(f*t+7*(1-np.exp(-t*18))))*np.exp(-t*1.7)+flt(R.standard_normal(len(t)),260)*np.exp(-t*9)*1.5)
def noise_sweep(d,f0,f1,v=1,shape='up'):
    m=int(d*SR); x=R.standard_normal((m,2)); out=np.zeros_like(x); K=48; e=m//K+1
    lo=[flt(x,[f,min(f*2.2,20000)],'band') for f in np.geomspace(f0,f1,9)]
    pos=np.linspace(0,8,m); i=np.minimum(pos.astype(int),7); fr=(pos-i)[:,None]; idx=np.arange(m); L=np.stack(lo)
    out=L[i,idx]*(1-fr)+L[i+1,idx]*fr; u=np.linspace(0,1,m)
    ev=u**2.4 if shape=='up' else np.sin(np.pi*u)**1.5
    return out*ev[:,None]*v
def load(name):
    p=f'{SFX}/{name}.mp3'; b=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    x=np.frombuffer(b,np.float32).reshape(-1,2).astype(float); return x/max(1e-6,np.abs(x).max())
C={}
def S(name,t,g=.5,al='peak',mx=None,pan=0,rate=1):
    if name not in C: C[name]=load(name)
    x=C[name]
    if rate!=1: ii=np.arange(0,len(x)-1,rate); x=x[ii.astype(int)]
    env_=np.abs(x).max(1); pk=int(np.argmax(env_)) if al=='peak' else int(np.argmax(env_>.03))
    if mx: 
        e=min(len(x),pk+int(mx*SR)); x=x[:e].copy(); k=min(len(x),int(.25*SR)); x[-k:]*=np.linspace(1,0,k)[:,None]
    st=t-pk/SR
    if st<0: x=x[int(-st*SR):]; st=0
    x=x*np.array([1-max(0,pan),1+min(0,pan)]); put(fx,x,st,g); put(wet,x,st,g*.12)
def ijexa(t0,t1,v=1,ag=1):
    # agogô: toque de ijexá em 16 semicolcheias por 2 tempos-dobrados
    s=BEAT/4; ag_p=[(0,'h'),(2,'l'),(4,'l'),(7,'h'),(8,'h'),(10,'l'),(13,'h'),(14,'h')]
    at_p=[(0,'low',1),(3,'open',.55),(4,'slap',.5),(6,'open',.8),(7,'open',.55),(8,'low',.85),(10,'open',.7),(11,'slap',.4),(12,'slap',.6),(14,'open',.85),(15,'open',.5)]
    b=t0
    while b<t1-.01:
        for k,h in ag_p:
            t=b+k*s
            if t<t1: both(agogo(1180 if h=='h' else 885,.07*v*ag*R.uniform(.8,1)),t+R.uniform(0,.004),pan=.45,w=.5)
        for k,h,a in at_p:
            t=b+k*s
            if t<t1: both(atabaque(h,.42*a*v*R.uniform(.88,1.05)),t+R.uniform(0,.006),pan=-.18 if h!='slap' else .12,w=.3)
        b+=16*s
D2,D3=38,50
# 0–15 abertura
put(dry,pad([26,38,45],15.5,300,3,2,.9),0); put(wet,pad([62,69],12,1400,4,4,.35),2)
KAL=[(2.5,74),(3.125,77),(3.75,81),(5,79),(5.625,77),(6.875,74),(7.5,72),(8.125,74),(8.75,69)]
for t,m in KAL: both(kalimba(mf(m),.19),t,pan=R.uniform(-.4,.4),w=.9)
S('light/stardust-swish',2.6,.16,mx=2); put(fx,noise_sweep(1.9,200,5000,.35),8.6)
S('transition/air-woosh-deep',10.0,.5); both(boom(.95),10.95,w=.4); S('impact/impact-cine-big',10.95,.45,mx=3)
put(dry,pad([26,38,41,45],4.6,700,.05,1.6,1.1),10.95)
S('transition/wind-pass-vibrate',15.1,.35)
# 15–25 atlântico
sea=flt(R.standard_normal((int(11.5*SR),2)),[120,900],'band'); u=T(11.5); sea*=((.45+.55*np.sin(2*np.pi*u/4.9-1)**2)*np.clip(u/2,0,1)*np.clip((11.5-u)/1.5,0,1))[:,None]; put(dry,sea,14.6,.36)
put(dry,pad([26,38,45,50],10.6,520,1.5,1.2,1),15)
for i,t in enumerate(np.arange(17.5,24.9,1.25)): both(atabaque('low',.45+.05*i),t,w=.9); both(atabaque('open',.22),t+.47,w=.9)
for t,m in [(16.25,69),(17.5,74),(18.75,72),(20.0,69)]: both(kalimba(mf(m-12),.22),t,w=1)
for t in [20.5,21.55,22.6]: both(atabaque('slap',.55),t); both(kick(.55),t)
S('fluid/sand-swish',24.6,.3); S('paper/paper-page-turn-big',25.3,.35)
# 25–37 rio, 1830
def roll(t): S('counter/clock-knob-spin',t+.35,.35); S('counter/clock-knob-spin',t+.85,.25,rate=.9); both(kick(.8),t+1.28); S('mech/lock-quick',t+1.3,.3)
roll(25.1)
ijexa(27.5,35.0,.95)
for b in range(3):
    t0=27.5+b*2.5
    for k,m in [(0,38),(1.5,38),(2,45),(3,41),(3.5,43)]: both(pluck(mf(m),1.1,.45,.994),t0+k*BEAT,.36,w=.25)
S('text/pen-write-paper',28.4,.3,'start'); S('text/marker-pen-line',30.05,.4,'start')
both(boom(.4,48,1.2),32.9); both(boom(.8,40,2),33.6); S('impact/hit-blow',33.62,.3)
S('transition/air-zoom-vacuum',35.95,.45); S('mech/gear-lock-metallic',36.6,.6); both(boom(1.05,34,3.5),37.05,w=.7); S('impact/stomp-apocalyptic',37.05,.4)
put(dry,pad([26,33],3,220,.05,1,1),37.05)
# 40–52 washington, ciência / racismo
for i in range(9): S('paper/paper-slice-quick',39.95+i*.095,.22,pan=-.7+i*.17,rate=1+.05*(i%4))
roll(40.45)
for i,t in enumerate(np.arange(41.875,50.0,BEAT/2)):
    m=[62,65,69,65,62,65,70,65][i%8]; both(pluck(mf(m),.5,.7,.985),t,.15,pan=.5*(-1)**i,w=.5)
    put(dry,hat(.05,.03),t,1,.3)
put(dry,pad([38,50,53,57],5.6,600,2,1,.7),42.5); put(dry,pad([38,51,57,58],3.6,900,1.5,.3,1.0),46.9)
for i,t in enumerate([43.95,44.3,44.7]): S('text/typewriter-hit-single',t,.35)
for i in range(6): S('paper/paper-slide',46.2+i*.05,.1,'start') if os.path.exists(f'{SFX}/paper/paper-slide.mp3') else None
S('glass/glass-plate-slide',47.05,.4,'start'); put(fx,noise_sweep(1.1,300,6000,.42),48.95); both(boom(.9,40,2),50.05)
both(brass([38,45,50],.7,.7),50.5); both(kick(1),50.5); both(brass([37,44,49],.9,.75),51.0); both(kick(1),51.0); S('impact/bass-hit-short',51.0,.4)
# 52.5–66 estados unidos: suingue sombrio
S('transition/swoosh-slow',52.6,.3); roll(52.75)
walk=[38,41,43,44,45,44,43,41]
i=0
for t in np.arange(55,62.4,BEAT):
    m=walk[i%8]; both(pluck(mf(m),.62,.25,.992),t,.5,w=.12); put(dry,sub(m,.42,.28),t)
    put(dry,hat(.13,.09),t,1,.35); put(dry,hat(.09,.05),t+BEAT*2/3,1,.35)
    if i%2: put(dry,snare(.13,.16),t,1,-.1)
    i+=1
both(brass([50,53,57,60],.4,.38),55.2,w=.6); both(brass([50,53,56,60],.4,.42),56.45,w=.6)
for k in range(9): S('text/typewriter-hit-soft',56.6+k*.055,.3,pan=-.6+k*.14)
S('paper/paper-book-browse-fast',58.4,.28,'start',mx=4.2); S('paper/paper-wind-blow',62.2,.4,mx=1)
for t,c in [(58.75,[50,56,57,62]),(60,[51,57,58,63]),(61.25,[52,58,59,64])]:
    both(brass(c,.95,.95),t,w=.6); both(kick(1.05),t); both(snare(.35,.25),t,w=.6); S('impact/bass-hit-short',t,.45)
put(dry,pad([38,39,50,62],3.6,1100,.4,.4,.85),62.5)
trem=pad([74,75],3.4,2600,1.2,.2,.5); trem*=(.55+.45*np.sin(2*np.pi*9*T(3.4)))[:,None]; put(wet,trem,62.8,.5)
for t in [62.6,62.85,63.1,63.4]: S('text/typewriter-hit-single',t,.3)
put(fx,noise_sweep(.8,300,7000,.4),65.45); both(boom(1.2,36,3),66.25,w=.6); S('impact/stomp-apocalyptic',66.25,.75); S('impact/hit-blow',66.25,.6)
S('transition/air-woosh-deep',67.35,.45)
# 67.5–77.5 guerra
roll(67.4); roll(70.9)
sq=T(BEAT/4*.9)
for i,t in enumerate(np.arange(68.75,76.3,BEAT/4)):
    g=np.clip((t-68.5)/5,.25,1); m=26 if i%16<10 else (27 if i%16<13 else 24); f=mf(m+12)
    p=(f*sq)%1; x=flt(2*p-1,450+2100*g)*np.exp(-sq*8); put(dry,x,t,.5*g); put(wet,x,t,.1*g)
    if i%4==0: put(dry,kick(.6*g),t)
    if i%8==4: both(snare(.8*g),t,w=.5)
    if t>71.2 and i%16 in(10,11,13,14,15): both(snare(.4*g,.08),t,w=.35)
    put(dry,hat(.2*g),t,1,.3)
put(dry,pad([38,45,51],8.5,800,2.5,.4,.9),68)
for t in [73.75,74.05]: both(boom(1.0,40,1.8),t); S('impact/bass-hit-futuristic',t,.4,mx=1.2); both(brass([38,44,50],.6,.7),t)
both(boom(1.1,36,2),75.25); both(brass([39,45,51,57],1,.85),75.25,w=.8)
put(fx,noise_sweep(1.45,250,9000,.6),76.2); S('transition/air-whoosh-powerful',77.35,.45)
# 77.5–95 dados: quase silêncio
for t in np.arange(78.125,91.2,1.25): S('crowd/heartbeat-single',t,.42 if t<83 else .5)
put(dry,pad([26,38],14.5,200,2,1.5,.8),77.8)
for t in [79.45]+[80.15+i*.13 for i in range(4)]: both(atabaque('open',.42),t,w=.6)
both(boom(.55,44,1.6),80.5)
S('fluid/water-drop-cave',83.3,.5); 
for t,m in [(84.375,69),(85.0,65),(86.25,62),(87.5,60)]: both(kalimba(mf(m),.25),t,w=1.1)
put(fx,noise_sweep(2.9,150,7000,.42),88.3)
put(dry,pad([38,45,50,53],3.2,1200,2.8,.15,.8),88.2)
both(boom(1.15,33,4),91.45,w=.9); put(dry,pad([26,38,45,50,53,57],4.3,1500,.08,2.2,1.5),91.45); put(wet,pad([62,65,69,74],4.2,2400,.6,2,.6),91.45)
# 95–107 hoje: o ijexá volta, aberto
S('light/light-sweep-magic',95.2,.28,mx=2); S('fluid/sand-swish',94.9,.3)
ijexa(96.25,106.4,1.05,1.1)
CH=[(95.0,[34,46,53,58,62,65]),(97.5,[29,41,53,57,60,65]),(100.0,[36,48,55,60,64,67]),(102.5,[26,38,53,57,62,65]),(105.0,[34,46,53,58,62,65])]
for t,c in CH:
    d=2.6; put(dry,pad(c,d+.5,1900,.12,.6,1.25),t)
    if t>=96: pass
    for k in [0,1.5,2.5,3]: put(dry,sub(c[1],.4 if k else .7,.62),t+k*BEAT)
    for k in range(8): both(pluck(mf(c[2+(k*2+k//3)%4]+12),.7,.75,.99),t+k*BEAT/2,.15,pan=.5*np.sin(k*2.1),w=.6)
for t in np.arange(96.25,106.3,BEAT): put(dry,kick(.55),t)
MEL=[(96.3,77),(96.875,81),(97.7,84),(98.4,81),(99.1,79),(99.7,76),(100.5,84),(101.25,86),(102.4,89),(103.1,86),(103.75,84),(105.2,82),(105.8,81),(106.4,77)]
for t,m in MEL: both(kalimba(mf(m),.30),t,pan=R.uniform(-.3,.3),w=.8)
for t in [96.3,97.75,99.15,100.55]: S('mech/lock-quick',t,.14)
both(boom(.8,42,2),102.4); S('transition/whoosh-swirl',107.6,.35); S('fluid/water-drop-cave',108.3,.55)
# 107.5–122.5 fecho: motivo da abertura
put(dry,pad([26,38,45],8,320,1.5,1,.8),107.6)
for t,m in KAL: both(kalimba(mf(m),.20),t+107.0,pan=R.uniform(-.4,.4),w=.95)
S('light/stardust-swish',109.2,.15,mx=2)
put(dry,pad([29,41,48,57,60],5,900,1.5,1.5,.95),112.5)
both(boom(.6,42,3),115.2,w=.8); put(dry,pad([34,46,53,57,62],3.4,1300,.3,1.2,1.0),115.2); put(dry,pad([26,38,45,52,57,64],5.4,1200,1,3.2,1.0),117.5)
for t,m in [(115.6,81),(116.25,77),(117.5,76),(118.75,74),(120,69)]: both(kalimba(mf(m),.27),t,w=1.1)
# reverberação
L=int(3.4*SR); tt=np.arange(L)/SR; ir=R.standard_normal((L,2))*np.exp(-tt*2.1)[:,None]*np.clip(tt/.012,0,1)[:,None]; ir=flt(flt(ir,6200),180,'high'); ir/=np.sqrt((ir**2).sum(0))
rev=np.stack([fftconvolve(wet[:,c],ir[:,c])[:len(wet)] for c in (0,1)],1)
mix=dry*.8+fx*.95+rev*.55
mix=flt(mix,30,'high')[:n]
# equalização: menos subgrave, mais presença (precisa soar em celular)
mix=mix-.55*flt(mix,105,'low',1)+1.5*flt(mix,[700,4500],'band',1)+1.3*flt(mix,5000,'high',1)
# "respiro" antes dos impactos grandes
duck=np.ones(n)
for t in [10.95,37.05,66.25,91.45]: a,b=int((t-.16)*SR),int(t*SR); duck[a:b]*=np.linspace(1,.12,b-a)
mix*=duck[:,None]
mix*=np.clip((DUR-np.arange(n)/SR)/2.2,0,1)[:,None]
mix/=np.percentile(np.abs(mix),99.7); mix=np.tanh(mix*.82)
import soundfile as sf; sf.write(OUT,mix.astype(np.float32),SR)
for a,b in [(0,10),(10,15),(15,25),(25,37),(37,40),(40,52),(52,62),(62,66),(66,77),(77,91),(91,95),(95,107),(107,122)]:
    print(f'{a:>3}-{b:<3} rms {20*np.log10(np.sqrt((mix[a*SR:b*SR]**2).mean())+1e-9):.1f} dB')
