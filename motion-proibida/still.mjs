// node still.mjs saida.jpg escala t1 t2 ...  -> folha de contato
import {createRequire} from 'module';import fs from 'fs';import {execFileSync} from 'child_process';
const {chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright');
const [out,scale,cols,...ts]=process.argv.slice(2);const dir=fs.mkdtempSync('/tmp/st');
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
p.on('console',m=>/error|warn/.test(m.type())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,900)));
await p.addInitScript(s=>{window.SCALE=s},+scale);await p.goto('file://'+process.cwd()+'/build/index.html');await p.evaluate(()=>window.ready);
let i=0;const T0=Date.now();for(const t of ts){const d=await p.evaluate(t=>window.grab(t,.9),+t);fs.writeFileSync(`${dir}/${String(i++).padStart(3,'0')}.jpg`,Buffer.from(d,'base64'))}
console.log('ms/frame',(Date.now()-T0)/ts.length|0);await b.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-i',`${dir}/%03d.jpg`,'-vf',`tile=${cols}x${Math.ceil(ts.length/cols)}:padding=6:color=gray`,'-frames:v','1','-q:v','3',out]);
