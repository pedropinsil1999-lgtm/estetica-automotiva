import {build} from 'esbuild';import fs from 'fs';
fs.mkdirSync('build',{recursive:true});
await build({entryPoints:['src/entry.js'],bundle:true,minify:true,format:'iife',outfile:'build/app.js',loader:{'.woff2':'dataurl','.json':'json'},logLevel:'warning'});
fs.writeFileSync('build/index.html','<!doctype html><meta charset=utf-8><style>html,body{margin:0;background:#000}</style><canvas id=stage></canvas><script src=app.js></script>');
