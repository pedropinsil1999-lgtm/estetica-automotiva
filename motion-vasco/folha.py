import sys,cv2,numpy as np
from multiprocessing import Pool
def f(t):
    import cenas,traceback
    try: im=cenas.quadro(t)
    except Exception: traceback.print_exc(); im=np.zeros((1920,1080,3),np.uint8)
    s=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA); cv2.putText(s,'%.2f'%t,(6,18),0,.5,(0,0,255),1); return s
if __name__=='__main__':
    out=sys.argv[1]; a=[float(x) for x in sys.argv[2:]]; T=list(np.linspace(a[0],a[1],int(a[2]))) if len(a)==3 and a[2]==int(a[2]) and a[2]>=4 else a
    with Pool(3) as p: r=p.map(f,T,chunksize=1)
    n=7; r+=[np.zeros_like(r[0])]*((-len(r))%n); cv2.imwrite(out,np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
