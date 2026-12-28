"""Encaixa as tomadas escolhidas no tempo, trata a voz e abaixa a trilha sob ela.
uso: mixar.py <pasta das tomadas> <trilha.wav> <saida.wav>   (le falas.json e escolha.json)"""
import sys,json,subprocess,io,numpy as np,soundfile as sf
from pathlib import Path
from scipy.signal import butter,sosfiltfilt,fftconvolve
H=Path(__file__).parent;T,B,O=Path(sys.argv[1]),sys.argv[2],sys.argv[3];SR=48000
F=json.load(open(H/'falas.json'));E=json.load(open(H/'escolha.json'))
bed,_=sf.read(B);n=len(bed);v=np.zeros(n);g=np.zeros(n);log=[]
CH="highpass=f=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,deesser=i=0.35,acompressor=threshold=-22dB:ratio=2.5:attack=12:release=160:makeup=1.5"
for f in F:
    p=T/f"{E[f['id']]}.wav";d=sf.info(p).duration;s=f['max']-f['in'];r=max(1.0,d/s)
    if r>1.12: print('LONGA',f['id'],round(r,2))
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(p),'-af',f"atempo={r:.4f},{CH}",'-ar',str(SR),'-ac','1','-f','wav','-'],capture_output=True,check=True).stdout
    x,_=sf.read(io.BytesIO(raw));h=int(.02*SR);q=np.sqrt(np.convolve(x**2,np.ones(h)/h,'same'));a=np.sqrt((x[q>q.max()*.1]**2).mean())
    x=x*(10**((-20+f.get('ganho',0))/20)/a);k=int(.012*SR);x[:k]*=np.linspace(0,1,k);x[-3*k:]*=np.linspace(1,0,3*k)
    i=int(f['in']*SR);x=x[:n-i];v[i:i+len(x)]+=x;g[i:i+len(x)]=1;log.append((f['in'],f['in']+len(x)/SR,f['txt'],r))
# ducking: antecipa 0,18 s, solta em 0,7 s
st=480;e=g[::st].copy();o=np.zeros(len(e))
la=int(.18*SR/st);e=np.array([e[j:j+la+1].max() for j in range(len(e))]);c=0
for j,t in enumerate(e): c+=(t-c)*(1-np.exp(-st/SR/(.07 if t>c else .45)));o[j]=c
o=np.interp(np.arange(n),np.arange(len(o))*st,o)[:,None]
mid=sosfiltfilt(butter(2,[900,4500],'band',fs=SR,output='sos'),bed,axis=0)
bed=(bed-mid*.35*o)*10**(-8.5*o/20)
rng=np.random.default_rng(3);t=np.arange(int(.35*SR))/SR;ir=rng.standard_normal((len(t),2))*np.exp(-t/.07)[:,None];ir[:int(.011*SR)]=0
ir=sosfiltfilt(butter(2,[250,5000],'band',fs=SR,output='sos'),ir,axis=0);ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(v,ir[:,c])[:n] for c in(0,1)],1)
sf.write(O,bed+v[:,None]*1.0+wet*.07,SR,subtype='FLOAT');sf.write(str(O).replace('.wav','_so_voz.wav'),v,SR)
def tc(s): m=int(round(s*1000));return f"{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}"
(H/'PROIBIDA.srt').write_text('\n'.join(f"{j+1}\n{tc(a)} --> {tc(b)}\n{x}\n" for j,(a,b,x,_) in enumerate(log)))
for a,b,x,r in log: print(f"{a:6.1f} {b:6.1f} x{r:.2f} {x}")
