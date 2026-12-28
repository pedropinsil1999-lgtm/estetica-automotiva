import os; os.environ.setdefault('NOSK','1')
import json,re,numpy as np,librosa,soundfile as sf,sys
from som import *
from scipy.ndimage import minimum_filter1d,uniform_filter1d
D=json.load(open('tempos.json')); SEG=D['seg']; DUR=D['dur']; S=lambda k:SEG[k]['a']; E=lambda k:SEG[k]['b']
def Wd(k,p,n=0):
    c=[w for w in SEG[k]['w'] if w[0].lower().strip('.,:').startswith(p)]; return c[min(n,len(c)-1)][1] if c else S(k)
M=Mix(DUR); a=M.add
def estica(y,k):
    import subprocess
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af',f'atempo={k:.5f}','-f','f32le','-'],input=y.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).copy()
# ---- voz
voz=np.zeros(M.n)
for k,g in SEG.items():
    if 'f' not in g: continue
    y,_=librosa.load(f'../tts/takes/{g["f"]}',sr=24000); y=y[g['cut'][0]:g['cut'][1]].copy(); n0=int(.012*24000); y[:n0]*=np.linspace(0,1,n0); y[-n0*4:]*=np.linspace(1,0,n0*4)
    T=(g['b']-g['a']); 
    if abs(len(y)/24000-T)>.02: y=estica(y,len(y)/24000/T)
    y=librosa.resample(y,orig_sr=24000,target_sr=SR); y*= .085/np.sqrt(np.mean(y[np.abs(y)>.02]**2)+1e-9); i=int(g['a']*SR); y=y[:M.n-i]; voz[i:i+len(y)]+=y
v=bp(voz,70,None); v=v+.35*bp(v,2600,6500)+.18*bp(v,90,190); en=np.sqrt(uniform_filter1d(v**2,int(.012*SR))+1e-9); gn=np.minimum(1,(.10/np.maximum(en,1e-4))**.55); v=np.tanh(v*uniform_filter1d(gn,int(.02*SR))*2.6)*.62
VOZ=np.stack([v,v]); VOZ=reverb(VOZ,.10,d=.7,k=9.)
# ---- pulso de surdo: a respiracao do filme
def bate(t0,t1,bpm,v0,v1,tam=False,contra=True):
    q=60/bpm; n_=int((t1-t0)/q); 
    for i in range(n_):
        t=t0+i*q; g=v0+(v1-v0)*i/max(1,n_); a(surdo(56 if i%2 else 63,1.4,1),t,'surdo',0,g*(1 if i%2 else .62))
        if tam:
            for s,vv in((0,.5),(.5,.35),(.75,.8),(1.25,.6),(1.75,.75)): a(tamborim(1),t+s*q+R.normal(0,.004),'perc',.35,g*vv*.32) if i%2==0 else None
dz=S('01')
for i in range(12): a(surdo(74-i*.8,.5,1,True),max(0,-.30+i*.06+.30*0+.02) if i*.06>.30 else i*.012,'fx',(i%3-1)*.4,.24)
a(surdo(52,1.8),dz,'surdo',0,.95); a(liquido(.9),dz,'fx',0,.6)
for w,p in(('em',.3),('vasco',-.3)): a(liquido(.7),Wd('02',w)-.2,'fx',p,.55)
tr=Wd('02','ri'); a(risco(.34),tr,'fx',0,1.5); a(carimbo(.6),tr+.16,'fx'); a(risco(1.0),E('02')-.2,'fx',.4,.7)
a(corda([55,82.4],S('03')-1.2,atk=2.5),1.2,'corda',0,.7)
bate(S('03')+.05,Wd('04','oper')-.3,84,.45,.62,True)
for i,w in enumerate(('oper','faxi','chof','pint')): t=Wd('04',w); a(carimbo(.75),t+.03,'fx',(-.2,.2,-.1,.1)[i],.95); a(tecla(1.3),t+.03,'fx',0,.8)
ne=Wd('04','negros'); a(liquido(1.5),ne-.9,'fx',0,1.25); a(surdo(46,2.2),ne+.02,'surdo',0,1.2)
a(corda([55,65.4,82.4],E('05')-ne+.3,cut=700,atk=.6),ne,'corda',0,.8)
hit=Wd('05','perder')+.05; a(torcida(hit-S('05')+.5,1,.6),S('05')-.2,'gente',0,.35); a(surdo(66,.7),hit-.02,'surdo',0,1.15); a(bp(n(.5),1800,7000)*np.exp(-tt(.5)*9)*.3,hit,'fx',0,.9); a(torcida(2.2,1,1.5)*np.clip(tt(2.2)/.12,0,1)*np.exp(-tt(2.2)*1.3),hit+.05,'gente',0,1.7)
bate(S('06')-.05,Wd('06','doze')-.25,84,.42,.55); a(carimbo(.8),Wd('06','grandes')+.18,'fx',0,.8); tb=Wd('06','doze'); a(carimbo(1),tb,'fx',0,1.25); a(risco(.3),tb-.1,'fx',0,1.2)
for i in range(12):
    for j,g in enumerate((1,.6,.35)): a(surdo(88+i*2,.3,1,True),tb+.08+i*.045+.31+j*.62,'fx',(i-5.5)/8,.17*g)
a(papel(1.),S('07')-.45,'fx',-.2,.9)
sys.argv=['x']; src=open('cenas.py').read()          # teclas: os mesmos instantes da imagem
import cenas
last=None
for t,ch,col,l,em in cenas.ALLK:
    if last is not None and l!=last: a(sino(1),t-.16,'fx',.5,.55); a(risco(.16)*.8,t-.13,'fx',-.3,.5)
    if ch!=' ': a(tecla(1.6 if em else 1),t-.012,'fx',max(-.5,min(.5,-.5+col*.015)),1.05 if em else .60)
    if em: a(carimbo(.3),t-.01,'fx',0,.7)
    last=l
a(corda([49,73.4],E('08')-S('07')+.6,cut=520,atk=3),S('07'),'corda',0,.6); a(papel(1.1),E('08')+.05,'fx',.2,1.)
tm=Wd('10','maior'); tp=Wd('10','pago'); bate(S('10')-.1,S('11')-.5,92,.45,.9,True); a(corda([73.4,110,146.8,174.6],S('11')-S('09')+.3,cut=1300,atk=3.2,rel=.8),S('09'),'corda',0,1.05); a(torcida(S('11')-tp+1.2,1,1.2)*np.minimum(1,tt(S('11')-tp+1.2)/1.6),tp-.4,'gente',0,1.35)
a(liquido(.8),S('11')-.7,'fx',0,.8); te=Wd('11','recusou'); a(risco(1.1),te-1.1,'fx',-.7,1.2); a(surdo(50,1.6),te,'surdo',0,1.2); a(carimbo(.5),te,'fx',-.3,.8); a(risco(.8),te+.95,'fx',-.8,.7)
bate(S('12')-.05,Wd('12','cada')-.1,92,.5,.85,True); a(corda([73.4,110,138.6,164.8,220],E('12')-S('12')+.8,cut=1700,atk=2.4,rel=.5),S('12'),'corda',0,1.15)
for w in('faus','le','barb'): t=Wd('12',w); a(surdo(58,1.2),t-.05,'surdo',0,.85); a(papel(.5),t-.2,'fx',0,.7)
a(liquido(1.4),E('12')-.75,'fx',0,1.2)
# silencio, depois o hodometro e Valencia
val=Wd('13','val'); q=val+.1-(S('13')-.1)
for i in range(99): x=(i/99); a(tecla(.5),S('13')-.1+q*(1-(1-x)**(1/1.35)),'fx',(i%5-2)*.12,.34)
vi=Wd('13','vini'); aq=Wd('13','aqui'); h=E('13')+.45-val; x=torcida(h,1,1.6,True); t_=tt(h); x=x[:len(t_)]; x*=np.interp(t_,[0,vi-val,aq-val-.1,aq-val+.1,E('13')-val+.05,h],[.1,.7,.9,1.7,1.5,0])*(1+.35*np.sin(t_*31)*np.sin(t_*7)); a(x,val,'gente',0,1.5)
a(corda([41.2,43.7,58.3],E('13')-val+.6,cut=420,atk=2,rel=.4),val,'corda',0,1.35); a(papel(.6),Wd('13','disse')-.5,'fx',0,1.1); a(surdo(44,1.6),aq,'surdo',0,1.0)
cj=Wd('14','condena'); a(carimbo(1.1),cj,'fx',0,1.35); a(tecla(2),cj,'fx',0,1); a(risco(.5),cj+.05,'fx',.5,.9)
bate(cj+60/92,S('15')-.4,92,.5,.6)
t0=S('15')-.1; ter=Wd('15','resposta')-.25; st=(ter-t0)/5
for i in range(5): a(risco(.24),t0+i*st,'fx',(-1)**i*.5,1.0); a(liquido(.5),t0+(i+.5)*st,'fx',0,.6); a(surdo(60,.8,1,True),t0+i*st,'surdo',0,.7)
a(papel(.8),ter,'fx',0,1.); a(corda([73.4,110,146.8,220,293.7],DUR-ter,cut=1500,atk=2.6,rel=2.4),ter,'corda',0,1.25)
nh=Wd('16','nenhum'); a(liquido(.9),S('16')-.4,'fx',0,.8); a(surdo(52,2),S('16')+.35,'surdo',0,1.); a(risco(.8),nh+.12,'fx',0,1.1)
for i in range(13): a(tecla(1),nh+i*.045-.05,'fx',-.3+i*.05,.5)
a(surdo(52,2.4),nh+.95,'surdo',0,1.25)
for t in(E('16')+.95+.55,E('16')+.95+.55*2,): a(surdo(63,1.2),t,'surdo',0,.45)
# ---- barramentos
b=M.b; mu=1.0*b['surdo']+1.05*reverb(b['corda'],.6)+.8*reverb(b['perc'],.25)
g=reverb(np.stack([b['gente'][0],np.roll(b['gente'][1],int(.017*SR))]),.5,d=2.2,k=2.6); fx=reverb(b['fx'],.22,d=1.1,k=6.)
env=np.sqrt(uniform_filter1d(v**2,int(.09*SR))+1e-9); duck=1-.74*np.clip(env/.09,0,1); duck=uniform_filter1d(duck,int(.12*SR))
bed=(mu*.62+g*.80+fx*.62); X=VOZ*1.0+bed*duck
fo=np.clip((DUR-np.arange(M.n)/SR)/.7,0,1); X*=fo; X=X/np.percentile(np.abs(X),99.95)*.86; X=np.tanh(X*1.12)*.90
sf.write('out/mix.wav',X.T,SR); print('voz rms',round(float(np.sqrt((VOZ[0][np.abs(VOZ[0])>.02]**2).mean())),3),'cama sob voz',round(float(np.sqrt(((bed*duck)[0][env>.05]**2).mean())),3),'dur',round(DUR,1))
