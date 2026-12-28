import torch,soundfile as sf,time,sys,json,os
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.float32)
REF="Em mil novecentos e vinte e quatro, mandaram o Vashco da Gama rishcar doze nomesh. Um ano antesh, elesh tinham sido campeõesh do Rio."
pr=m.create_voice_clone_prompt(ref_audio="c2_c.wav",ref_text=REF)
SEG=json.load(open('seg.json')); only=sys.argv[2:] 
for s in map(int,sys.argv[1].split(',')):
  for k,t in SEG.items():
    if only and k not in only: continue
    f=f'takes/{k}_{s}.wav'
    if os.path.exists(f): continue
    torch.manual_seed(100*s+len(t)); a=time.time()
    w,sr=m.generate_voice_clone(text=t,language="Portuguese",voice_clone_prompt=pr,max_new_tokens=int(len(t)*1.5)+40)
    sf.write(f,w[0],sr); print(k,s,round(len(w[0])/sr,1),round(time.time()-a),flush=True)
