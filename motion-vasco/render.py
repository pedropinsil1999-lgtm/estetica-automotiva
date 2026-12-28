import sys,json,subprocess,os,time
FPS=30; DUR=json.load(open('tempos.json'))['dur']; N=int(DUR*FPS)
if len(sys.argv)>2:
    i,k=int(sys.argv[1]),int(sys.argv[2]); import cenas; a,b=N*i//k,N*(i+1)//k
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-threads','1',f'out/p{i:02d}.mp4'],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(cenas.quadro(f/FPS).tobytes())
    p.stdin.close(); p.wait()
else:
    t=time.time(); K=16; nome=sys.argv[1]; run=[]; q=list(range(K))
    while q or run:
        while q and len(run)<4: i=q.pop(0); run.append(subprocess.Popen([sys.executable,'render.py',str(i),str(K)],stderr=open(f'out/e{i}.log','w')))
        for r in run[:]:
            if r.poll() is not None:
                run.remove(r); assert r.returncode==0,'falhou'
        time.sleep(.2)
    open('out/l.txt','w').write(''.join(f"file 'p{i:02d}.mp4'\n" for i in range(K)))
    subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i','out/l.txt','-i','out/mix.wav','-c:v','libx264','-preset','medium','-crf','20','-maxrate','14M','-bufsize','20M','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-movflags','+faststart','-shortest',nome],check=True); print('ok',round(time.time()-t),'s',N,'quadros')
