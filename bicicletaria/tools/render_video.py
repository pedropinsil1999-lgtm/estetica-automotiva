"""Uso: python render_video.py corrente|roda SAIDA quadro_inicial passo [largura] [amostras]  (roda varias copias em paralelo com inicios diferentes)"""
import sys, os, bpy, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bike as B
from mathutils import Vector
cena, out, i0, step = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); W = int(sys.argv[5]) if len(sys.argv) > 5 else 1280; spp = int(sys.argv[6]) if len(sys.argv) > 6 else 40
END = int(os.environ.get('END', 10**6)); N = dict(corrente=72, roda=48)[cena]; os.makedirs(out, exist_ok=True); pi = math.pi
s = B.reset(); s.cycles.samples = spp; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('THREADS', 1))
s.render.resolution_x, s.render.resolution_y = W, W*9//16
def rig(loc, look, lens, focus, f):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.dof.use_dof = True; c.dof.focus_distance = (Vector(focus)-Vector(loc)).length; c.dof.aperture_fstop = f; c.clip_end = 2000; c.clip_start = .1
    o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(look)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o); s.camera = o; return o
def pivot(obs, at):
    e = bpy.data.objects.new('e', None); e.location = (at[0]*.1, at[1]*.1, 0); s.collection.objects.link(e); bpy.context.view_layer.update()
    for o in obs: o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted()
    return e
if cena == 'corrente':
    B.world(.36); B.emitter((-24, 3, 34), (4.2, 8, 4.4), 26, 16, 1500, (1, .95, .88)); B.emitter((-10, 40, 40), (6, 9, 4), 30, 12, 9000, (1, .93, .84)); B.emitter((45, 10, 20), (6, 9, 4), 8, 40, 7000, (.62, .82, 1)); B.emitter((5, 30, -30), (6, 9, 4), 40, 10, 6000, (.7, .88, 1))
    r = 52*12.7/(2*pi); g = [B.plate([B.gear(52, r, 3.8), B.circ(77, 120)]+[B.circ(3.3, 18, (89.5*math.cos(2*pi*k/26), 89.5*math.sin(2*pi*k/26))) for k in range(26)], 46, 3, 'alu', .5),
        B.plate([B.gear(39, 39*12.7/(2*pi), 3.8), B.circ(62, 90)], 38, 3, 'steel', .5)]
    ring = pivot(g, (0, 0)); rig((19.5, 10.5, 17), (4.2, 8.0, 4.4), 62, (7.9, 7.3, 5), .05); ch = []
    a0 = math.atan2(B.chain_path()[0][1], 1)
else:
    B.world(.34); B.emitter((-60, 50, 40), (0, 7, 0), 20, 60, 42000, (1, .9, .78)); B.emitter((70, 40, -30), (0, 7, 0), 20, 60, 42000, (.6, .8, 1)); B.emitter((0, 90, 0), (0, 7, 0), 60, 20, 26000)
    w = pivot(B.wheel((0, 0), clean=True), (0, 0)); rig((30, -17, 30), (4, 5, 0), 40, (3, 1, 3.2), .018)
    s.render.use_motion_blur = True; s.render.motion_blur_shutter = .6
for i in range(i0, min(N, END), step):
    t = i/N
    if os.environ.get('PULA') and os.path.exists(f'{out}/{i:03d}.png'): continue   # retoma de onde parou
    if cena == 'corrente':
        for o in ch: bpy.data.objects.remove(o)
        ch = B.chain(phase=4*t); ring.rotation_euler[2] = -2*pi*4*t/52+float(os.environ.get('PH', 0))
        s.frame_set(i)
    else:
        w.rotation_euler[2] = -pi/4*(i)/N; w.keyframe_insert('rotation_euler', frame=i); w.rotation_euler[2] = -pi/4*(i+1)/N; w.keyframe_insert('rotation_euler', frame=i+1); s.frame_set(i)
    s.render.filepath = f'{out}/{i:03d}.png'; bpy.ops.render.render(write_still=True); print('F', i, flush=True)
