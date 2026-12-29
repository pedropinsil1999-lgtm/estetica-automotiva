"""PNG do render -> WebP + sombra + js/pecas.js.  Uso: python exportar.py PASTA_DOS_PNG"""
import sys, json, glob, os
from PIL import Image, ImageFilter
src = sys.argv[1]; root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); out = root+'/assets/pecas'; os.makedirs(out, exist_ok=True)
meta = {}; F = 24  # folga da sombra em mm
for j in sorted(glob.glob(src+'/*.json')):
    k = os.path.basename(j)[:-5]; m = json.load(open(j)); im = Image.open(f'{src}/{k}.png').convert('RGBA')
    im.save(f'{out}/{k}.webp', quality=84, alpha_quality=90, method=6)
    if any(k.endswith(c) for c in ('_verde', '_amarelo', '_azul', '_creme')): continue
    meta[k] = [round(m[c], 1) for c in 'xywh']
    s = .45; a = im.getchannel('A').resize((max(1, round(m['w']*s)), max(1, round(m['h']*s))), Image.LANCZOS)
    p = Image.new('L', (a.width+round(2*F*s), a.height+round(2*F*s)), 0); p.paste(a, (round(F*s), round(F*s)))
    sh = Image.new('RGBA', p.size, (8, 16, 24, 0)); sh.putalpha(p.filter(ImageFilter.GaussianBlur(7*s))); sh.save(f'{out}/{k}.s.webp', quality=60, alpha_quality=70, method=6)
open(root+'/js/pecas.js', 'w').write('/* gerado por tools/exportar.py: caixa de cada peça em mm [x, y, largura, altura], origem no movimento central, y para cima */\nwindow.PECAS = '+json.dumps(meta)+';\n')
print(len(meta), sum(os.path.getsize(f) for f in glob.glob(out+'/*'))//1024, 'KB')
