"""Grava as falas com Chatterbox Multilingual pt-BR (ResembleAI, MIT).
uso: gerar.py <pasta do modelo> <pasta de saida> <tomadas> <worker> <n_workers> [ids]
A referencia (voz_ref.wav) e sintetica: timbre desenhado, sem pessoa real."""
import sys,json,time,torch,numpy as np,soundfile as sf
from pathlib import Path
import chatterbox.mtl_tts as MT
from safetensors.torch import load_file
H=Path(__file__).parent;D,O=Path(sys.argv[1]),Path(sys.argv[2]);K,w,n=map(int,sys.argv[3:6]);ids=sys.argv[6].split(',') if len(sys.argv)>6 else None
torch.set_num_threads(max(1,4//n))
def load():
    ve=MT.VoiceEncoder();ve.load_state_dict(torch.load(D/'ve.pt',map_location='cpu',weights_only=True));ve.eval()
    c=MT.T3Config.multilingual();sd=load_file(D/'t3_pt_br.safetensors');c.text_tokens_dict_size=sd['text_emb.weight'].shape[0]
    t=MT.T3(c);t.load_state_dict(sd);t.eval()
    g=MT.S3Gen();g.load_state_dict(load_file(D/'s3gen_v3.safetensors'),strict=False);g.eval()
    return MT.ChatterboxMultilingualTTS(t,g,ve,MT.MTLTokenizer(str(D/'grapheme_mtl_merged_expanded_v1.json')),'cpu')
def trim(x,sr):
    i=np.where(np.abs(x)>.01)[0];return x[max(0,i[0]-int(.05*sr)):i[-1]+int(.15*sr)]
if __name__=='__main__':
    m=load();m.prepare_conditionals(str(H/'voz_ref.wav'));F=[f for f in json.load(open(H/'falas.json')) if not ids or f['id'] in ids]
    jobs=[(k,f) for k in range(K) for f in F][w::n]
    for k,f in jobs:
        p=O/f"{f['id']}_{k}.wav"
        if p.exists(): continue
        t=time.time();torch.manual_seed(1000*k+int(f['id']))
        x=m.generate(f.get('fala',f['txt']),language_id='pt',cfg_weight=.3,temperature=.75,exaggeration=[.5,.6,.5,.7][k%4])[0].numpy()
        x=trim(x,m.sr);sf.write(p,x,m.sr);print(p.name,round(len(x)/m.sr,2),'max',round(f['max']-f['in'],2),'em',round(time.time()-t),flush=True)
