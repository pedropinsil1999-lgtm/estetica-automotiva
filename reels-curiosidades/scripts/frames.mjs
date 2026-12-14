// Uso: node scripts/frames.mjs <pastaSaida> <escala> frame1 frame2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [outDir, scale, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const BROWSER = process.env.REMOTION_BROWSER; // opcional: caminho de um Chrome específico
const composition = await selectComposition({serveUrl, id: 'Curiosidades', browserExecutable: BROWSER});
for (const f of frames) {
	const output = path.join(outDir, `frame-${String(f).padStart(4, '0')}.png`);
	await renderStill({serveUrl, composition, browserExecutable: BROWSER, frame: Number(f), output, scale: Number(scale), imageFormat: 'png'});
	console.log('ok', output);
}
