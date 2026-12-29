"""Uso: python render_sprites.py SAIDA [px_por_mm] [amostras] [peca,peca...]  -> PNG recortado + pecas.json"""
import sys, os, json, bpy
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bike as B
from mathutils import Vector
out = sys.argv[1]; S = float(sys.argv[2]) if len(sys.argv) > 2 else 1.6; spp = int(sys.argv[3]) if len(sys.argv) > 3 else 96
only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
CORES = dict(verde='#0B6B3A', amarelo='#F0A800', azul='#123C9C', creme='#F1E6CB')
os.makedirs(out, exist_ok=True)
jobs = [(k, f, None) for k, f in B.PARTS.items()]+[('t_'+k, f, None) for k, f in B.tools().items()]
jobs += [(f'{p}_{c}', B.PARTS[p], h) for c, h in CORES.items() for p in ('quadro', 'garfo')]
for name, fn, color in jobs:
    if only and name not in only: continue
    s = B.reset(); s.cycles.samples = spp; B.world(.95)
    if os.environ.get('THREADS'): s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ['THREADS'])
    obs = fn()
    if color: B.M('paint').node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*B.hexlin(color), 1)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in obs:
        e = o.evaluated_get(dg); me = e.to_mesh(); a = np.empty(len(me.vertices)*3, 'f'); me.vertices.foreach_get('co', a)
        a = a.reshape(-1, 3); w4 = np.array(e.matrix_world); a = a @ w4[:3, :3].T + w4[:3, 3]; pts += [Vector(a.min(0)), Vector(a.max(0))]; e.to_mesh_clear()
    pad = .4; x0, x1 = min(p.x for p in pts)-pad, max(p.x for p in pts)+pad; y0, y1 = min(p.y for p in pts)-pad, max(p.y for p in pts)+pad
    cx, cy, w, h = (x0+x1)/2, (y0+y1)/2, x1-x0, y1-y0
    k = 3 if name.startswith('t_') else S
    B.emitter((cx-45, cy+75, 95), (cx, cy, 0), 60, 40, 26000*2, (1, .97, .92)); B.emitter((cx+80, cy-30, 60), (cx, cy, 0), 14, 70, 9000*2, (.85, .93, 1))
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = max(w, h); cam.clip_end = 1000; co = bpy.data.objects.new('c', cam); co.location = (cx, cy, 300)
    s.collection.objects.link(co); s.camera = co
    s.render.resolution_x = round(w*10*k); s.render.resolution_y = round(h*10*k); s.render.filepath = f'{out}/{name}.png'; s.render.image_settings.color_mode = 'RGBA'
    bpy.ops.render.render(write_still=True)
    json.dump(dict(x=x0*10, y=y0*10, w=w*10, h=h*10), open(f'{out}/{name}.json', 'w')); print('OK', name, s.render.resolution_x, s.render.resolution_y, flush=True)
