// node render.mjs <fps> <de> <ate> <arquivo.mp4>  (quadros, intervalo semiaberto)
import {createRequire} from 'module';import {spawn} from 'child_process';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [fps,a,b,out]=[+process.argv[2],+process.argv[3],+process.argv[4],process.argv[5]];
const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();
p.on('pageerror',e=>{console.log('ERR',e.message);process.exit(1)});
await p.goto('file://'+process.cwd()+'/build/index.html');await p.evaluate(()=>window.ready);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',fps,'-i','-','-an','-c:v','libx264','-preset','veryfast','-crf','12','-threads','1','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-r',fps,out],{stdio:['pipe','inherit','inherit']});
const T0=Date.now();
for(let f=a;f<b;f++){const d=await p.evaluate(t=>window.grab(t,.96),(f+.5)/fps);if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r));if((f-a)%60===0)console.log(f,((Date.now()-T0)/(f-a+1))|0)}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close();console.log('fim',out);
