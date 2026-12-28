import json,re,os,sys,difflib,unicodedata,numpy as np,librosa,soundfile as sf
B='/tmp/claude-0/s/051246197811/scratchpad'; src=open(f'{B}/filme/cenas.py').read()
DISP=eval(re.search(r"^DISP=(\{.*\})$",src,re.M).group(1)); DISP['08']='O ato público que os pode macular nunca será praticado com a solidariedade dos que dirigem a casa que os acolheu.'
GAP={'01':.55,'02':.55,'03':.35,'04':.55,'05':.75,'06':.60,'07':.75,'08':1.15,'09':.55,'10':.65,'11':.60,'12':1.05,'13':.55,'14':.75,'15':.95,'16':0}
nz=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if c.isalnum())
cache=f'{B}/tts/asr.json'; asr=json.load(open(cache)) if os.path.exists(cache) else {}
todo=[f for f in sorted(os.listdir(f'{B}/tts/takes')) if f.endswith('.wav') and f not in asr]
if todo:
    from faster_whisper import WhisperModel
    m=WhisperModel('Systran/faster-whisper-small',device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('TH','2')))
    for f in todo:
        y,_=librosa.load(f'{B}/tts/takes/{f}',sr=16000); asr[f]=[[w.word,w.start,w.end] for s in m.transcribe(y,language='pt',word_timestamps=True,initial_prompt='Vasco da Gama, Fausto, Leônidas, Barbosa, Vini Júnior.')[0] for w in s.words]; json.dump(asr,open(cache,'w'),ensure_ascii=False)
def nota(k,f): return difflib.SequenceMatcher(None,nz(DISP[k]),nz(''.join(w[0] for w in asr[f]))).ratio()
PICK=json.load(open(f'{B}/tts/pick.json')) if os.path.exists(f'{B}/tts/pick.json') else {}
seg={}; t=.30; SR=24000; parts=[]
for k in sorted(DISP):
    fs=[f for f in asr if f.startswith(k+'_')]
    if not fs: print('FALTA',k); est=len(DISP[k])/14; ws=DISP[k].split(); seg[k]=dict(a=t,b=t+est,w=[[w,t+est*i/len(ws)] for i,w in enumerate(ws)]); t+=est+GAP[k]; continue
    f=PICK.get(k) or max(fs,key=lambda f:nota(k,f)); y,_=librosa.load(f'{B}/tts/takes/{f}',sr=SR)
    e=librosa.feature.rms(y=y,frame_length=960,hop_length=240)[0]; on=np.where(e>e.max()*.035)[0]; a,b=max(0,on[0]*240-600),min(len(y),on[-1]*240+2400)
    # encurta respiros longos demais
    tk=DISP[k].split(); W=asr[f]; sm=difflib.SequenceMatcher(None,[nz(x) for x in tk],[nz(w[0]) for w in W],autojunk=False); T=[None]*len(tk)
    for i,j,n in sm.get_matching_blocks():
        for q in range(n): T[i+q]=W[j+q][1]
    dur=len(y)/SR; known=[(-1,a/SR)]+[(i,x) for i,x in enumerate(T) if x is not None]+[(len(tk),b/SR)]; T=np.interp(range(len(tk)),[x[0] for x in known],[x[1] for x in known]); T=np.maximum(np.maximum.accumulate(T),a/SR)
    TEMPO=float(os.environ.get('TEMPO','1.07')); off=t-a/SR/TEMPO; print(k,f,'nota %.2f'%nota(k,f),'%.1fs'%((b-a)/SR),''.join(w[0] for w in W) if nota(k,f)<.97 else '')
    seg[k]=dict(a=t,b=t+(b-a)/SR/TEMPO,w=[[w,float(off+x/TEMPO)] for w,x in zip(tk,T)],f=f,cut=[int(a),int(b)]); t=seg[k]['b']+GAP[k]*.80
json.dump(dict(seg=seg,dur=t+3.0),open(f'{B}/filme/tempos.json','w'),ensure_ascii=False); print('DUR',round(t+3.0,1))
