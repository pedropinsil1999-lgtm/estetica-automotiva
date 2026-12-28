"""prepara fotos e filme: tudo vira densidade de tinta (0 papel, 1 preto), sem retocar ninguem"""
import cv2,numpy as np,subprocess,os
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); F=B+'/fotos/'; o={}
def g(n,x0,y0,x1,y1,clip=2.0,lo=2,hi=98):
    im=cv2.cvtColor(cv2.imread(F+n),cv2.COLOR_BGR2GRAY); h,w=im.shape; im=im[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]; im=cv2.createCLAHE(clip,(6,6)).apply(im).astype(np.float32); a,b=np.percentile(im,[lo,hi]); return np.clip((im-a)/(b-a),0,1)
o['time']=1-g('time1923_poster.jpg',.043,.125,.975,.682)
o['fausto']=1-g('fausto_italia.jpg',.44,.0,.86,.80); o['leonidas']=1-g('leonidas.jpg',.0,.03,1,.80); o['barbosa']=1-g('barbosa.jpg',.0,.0,1,1.)
o['vini']=g('vini2022.jpg',.03,.12,.60,.64,2.4)
np.savez(B+'/filme/fotos.npz',**o)
for n,(a,d) in dict(bonde=(166,8),barca=(288,8),rua=(502,8),praca=(532,8)).items():
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',B+'/filmes/rio1921.mp4','-vf','crop=600:450:20:15,scale=640:480','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    v=np.frombuffer(r,np.uint8).reshape(-1,480,640); np.save(B+f'/filme/f_{n}.npy',v); print(n,v.shape)
sh=[np.hstack([cv2.resize(np.uint8(255-255*o[k] if k!='vini' else 255*o[k]),(int(o[k].shape[1]*360/o[k].shape[0]),360)) for k in o])]
for n in('bonde','barca','rua','praca'): v=np.load(B+f'/filme/f_{n}.npy'); sh.append(np.hstack([cv2.resize(v[int(i)],(320,240)) for i in np.linspace(0,len(v)-1,6)]))
m=max(x.shape[1] for x in sh); cv2.imwrite(B+'/filme/out/ativos.jpg',np.vstack([cv2.copyMakeBorder(x,0,4,0,m-x.shape[1],cv2.BORDER_CONSTANT) for x in sh]))
