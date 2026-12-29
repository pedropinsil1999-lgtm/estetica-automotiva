"""Bicicleta modelada por codigo no Blender (bpy). Unidades: 1 = 10 mm.
Vista lateral, camera ortografica olhando em -Z, frente da bike para +X, movimento central na origem."""
import bpy, math, random
from mathutils import Vector
K = .1  # mm -> unidade
pi, cos, sin = math.pi, math.cos, math.sin

REAR, FRONT, CRANK = (-409, 70), (581, 70), (0, 0)
AX, U, N = (538, 56.8), (-.2924, .9563), (.9563, .2924)     # eixo de direcao
def steer(t, off=0): return (AX[0]+U[0]*t+N[0]*off, AX[1]+U[1]*t+N[1]*off)

# ------------------------------------------------------------------ materiais
def mat(name, color, metal=0., rough=.4, coat=0., bump=None, sheen=0.):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .04
    b.inputs['Sheen Weight'].default_value = sheen
    if bump:
        scale, strength = bump
        tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); bp = nt.nodes.new('ShaderNodeBump')
        n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6
        bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = .05
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    return m
def hexlin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)
def M(n):
    return {
     'paint':  lambda: mat('paint', hexlin('#BE1608'), 0, .32, 1.),
     'chrome': lambda: mat('chrome', (.86, .87, .88), 1, .1),
     'alu':    lambda: mat('alu', (.74, .75, .77), 1, .27),
     'steel':  lambda: mat('steel', (.5, .51, .53), 1, .3),
     'dark':   lambda: mat('dark', (.06, .062, .068), .7, .36),
     'black':  lambda: mat('black', (.018, .019, .022), 0, .42),
     'rubber': lambda: mat('rubber', (.02, .021, .024), 0, .62, bump=(9, .25)),
     'gum':    lambda: mat('gum', hexlin('#C58A4C'), 0, .55, bump=(14, .2)),
     'leather':lambda: mat('leather', hexlin('#8A4319'), 0, .36, .25, bump=(3.2, .35)),
     'tape':   lambda: mat('tape', hexlin('#95491B'), 0, .5, .1, bump=(6, .35)),
     'copper': lambda: mat('copper', (.85, .42, .25), 1, .2),
     'gold':   lambda: mat('gold', (.83, .6, .27), 1, .24),
     'cream':  lambda: mat('cream', hexlin('#F3E9D2'), 0, .35, .8),
    }[n]()

# ------------------------------------------------------------------ primitivas (entrada em mm)
def link(o, m):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(M(m) if isinstance(m, str) else m)
    return o
def tube(pts, r, m, cyclic=False, smooth=False, res=10):
    """pts [(x,y,z)], r numero ou lista"""
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = K; c.bevel_resolution = res; c.use_fill_caps = True
    rs = r if isinstance(r, (list, tuple)) else [r]*len(pts)
    if smooth:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.resolution_u = 24
        for p, q, rr in zip(s.bezier_points, pts, rs):
            p.co = [v*K for v in q]; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = rr
    else:
        s = c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_smooth = True
        for p, q, rr in zip(s.points, pts, rs): p.co = (q[0]*K, q[1]*K, q[2]*K, 1); p.radius = rr
    s.use_cyclic_u = cyclic
    return link(bpy.data.objects.new('t', c), m)
def plate(polys, z, th, m, bevel=.4, at=(0, 0), rot=0):
    """chapa 2D com furos; z = centro"""
    c = bpy.data.curves.new('p', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    c.extrude = max(th/2-bevel, .01)*K; c.bevel_depth = bevel*K; c.bevel_resolution = 2; c.offset = -bevel*K
    for poly in polys:
        s = c.splines.new('POLY'); s.points.add(len(poly)-1); s.use_cyclic_u = True
        for p, q in zip(s.points, poly): p.co = (q[0]*K, q[1]*K, 0, 1)
    o = link(bpy.data.objects.new('p', c), m); o.location = (at[0]*K, at[1]*K, z*K); o.rotation_euler[2] = rot
    return o
def lathe(prof, m, at=(0, 0), seg=160, closed=False, axis='z', angle=0, z=0):
    """prof [(raio, altura)] em torno de Z; axis='xy' deita o eixo no plano com o angulo dado"""
    vs, fs = [], []; n = len(prof)
    for i in range(seg):
        a = 2*pi*i/seg
        vs += [(r*cos(a)*K, r*sin(a)*K, h*K) for r, h in prof]
    for i in range(seg):
        j = (i+1) % seg
        for k in range(n if closed else n-1):
            l = (k+1) % n; fs.append((i*n+k, j*n+k, j*n+l, i*n+l))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.update()
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new('l', me), m); o.location = (at[0]*K, at[1]*K, z*K)
    me.shade_smooth()
    try: me.set_sharp_from_angle(angle=math.radians(38))
    except Exception: pass
    if axis == 'xy': o.rotation_euler = (0, pi/2, angle)
    return o
def disc(r, z0, z1, m, at=(0, 0), bev=.8, hole=0):
    p = [(hole, z0), (r-bev, z0), (r, z0+bev), (r, z1-bev), (r-bev, z1), (hole, z1)]
    return lathe(p, m, at, seg=64)
def circ(r, n=48, c=(0, 0), ph=0): return [(c[0]+r*cos(ph+2*pi*i/n), c[1]+r*sin(ph+2*pi*i/n)) for i in range(n)]
def hexbolt(r, z0, z1, m, at): return [plate([circ(r, 6, ph=.3)], (z0+z1)/2, z1-z0, m, .5, at)]
def allen(r, z0, z1, m, at):
    return [lathe([(r*.52, z0), (r-.6, z0), (r, z0+.6), (r, z1-.8), (r-.8, z1), (r*.52, z1), (r*.5, z1-2.5), (0, z1-2.5)], m, at, seg=40),
            plate([circ(r*.52, 6)], z1-2.6, .3, 'black', .05, at)]
def hull(c1, r1, c2, r2, n=20):
    """contorno de duas circunferencias ligadas"""
    a = math.atan2(c2[1]-c1[1], c2[0]-c1[0]); d = math.dist(c1, c2); b = math.acos(max(-1, min(1, (r1-r2)/d)))
    p = [(c1[0]+r1*cos(t), c1[1]+r1*sin(t)) for t in [a+b+(2*pi-2*b)*i/n for i in range(n+1)]]
    return p+[(c2[0]+r2*cos(t), c2[1]+r2*sin(t)) for t in [a-b+2*b*i/n for i in range(n+1)]]
def gear(T, r=None, tall=3.6):
    r = r or T*12.7/(2*pi); p = []
    for i in range(T):
        for f, q in ((-.5, -tall), (-.3, -tall*.9), (-.17, .4), (-.09, tall*.85), (.0, tall), (.09, tall*.85), (.17, .4), (.3, -tall*.9)):
            a = 2*pi*(i+.5+f)/T; p.append(((r+q)*cos(a), (r+q)*sin(a)))
    return p

# ------------------------------------------------------------------ pecas
def wheel(c, rear=False, clean=False):
    o = []
    # pneu: banda preta + lateral caramelo
    R, w = 325, 14.5
    prof = lambda a0, a1, k, rr=w: [(R+rr*cos(a0+(a1-a0)*i/k), rr*sin(a0+(a1-a0)*i/k)) for i in range(k+1)]
    o.append(lathe(prof(-1.02, 1.02, 22, 15), 'rubber', c, 260))
    for s in (1, -1):
        o.append(lathe([(r, s*h) for r, h in prof(.98, 2.5, 18)], 'gum', c, 260))
    for rr in (5.2, 9.0, 12.2):    # frisos da banda
        for s in (1, -1):
            h = s*rr; r = R+math.sqrt(15.1**2-rr**2); o.append(tube([(c[0]+r*cos(2*pi*i/200), c[1]+r*sin(2*pi*i/200), h) for i in range(200)], .45, 'black', True, res=2))
    # aro
    o.append(lathe([(316, 10.4), (316, 11), (314.6, 11.4), (303, 11.2), (301.5, 10.6), (293, 7), (291.6, 5), (291.6, -5), (293, -7), (301.5, -10.6), (303, -11.2), (314.6, -11.4), (316, -11), (316, -10.4), (306, -9), (306, 9)], 'alu', c, 260, True))
    # cubo
    f = 36 if not rear else 32; zf = (32, -32) if not rear else (12, -34); fr = 23 if not rear else 25
    o.append(lathe([(0, zf[1]-9), (9, zf[1]-9), (11, zf[1]-6), (12, zf[1]-2), (fr, zf[1]-1.6), (fr+.8, zf[1]), (fr, zf[1]+1.6), (13, zf[1]+3), (10.5, zf[1]+9), (10.5, zf[0]-9), (13, zf[0]-3), (fr, zf[0]-1.6), (fr+.8, zf[0]), (fr, zf[0]+1.6), (12, zf[0]+2), (11, zf[0]+6), (9, zf[0]+9), (0, zf[0]+9)], 'chrome', c, 96))
    # raios 32, cruzados
    ns = 32
    for i in range(ns):
        side = 0 if i % 2 == 0 else 1; k = i//2; d = 1 if k % 2 else -1
        ar = 2*pi*(i+.5)/ns; ah = ar + d*math.radians(66)
        z = zf[side] + (1.7 if d > 0 else -1.7)*(1 if side == 0 else -1)
        h = (c[0]+(fr-3.4)*cos(ah), c[1]+(fr-3.4)*sin(ah), z)
        e = (c[0]+293*cos(ar), c[1]+293*sin(ar), 1.5 if side == 0 else -1.5)
        o.append(tube([h, e], [1.25, 1.2], 'chrome', res=4))
        q = [h[j]+(e[j]-h[j])*.957 for j in range(3)]; o.append(tube([q, e], 1.75, 'copper', res=4))
        o.append(disc(1.9, z-.6, z+1, 'chrome', h[:2], .3))
    if clean: return o
    a = 2*pi*8/ns          # valvula
    o.append(tube([(c[0]+r*cos(a), c[1]+r*sin(a), 0) for r in (294, 268)], 2.7, 'gold', res=6))
    o.append(tube([(c[0]+r*cos(a), c[1]+r*sin(a), 0) for r in (289, 286)], 5, 'gold', res=6))
    # etiqueta do aro
    for ph in (.25*pi+.1, 1.25*pi+.1):
        rs = [(303.6+(i > 14)*10.2) for i in range(30)]
        aa = [ph+.16*(i if i < 15 else 29-i)/14 for i in range(30)]
        o.append(plate([[(r*cos(t), r*sin(t)) for r, t in zip(rs, aa)]], 11.45, .1, 'black', .02, c))
    if not rear:
        o += axle_nut(c, 41, 58)
    return o
def axle_nut(c, z0, z1):
    return [disc(12, z0, z0+4, 'steel', c, 1), *hexbolt(8.6, z0+4, z1-2, 'chrome', c), disc(4.6, z1-2, z1+3, 'steel', c, 1.2)]
COGS = [26, 23, 21, 19, 17, 15, 14, 13]
def cassette(c=REAR):
    o = []
    for i, T in enumerate(COGS):
        z = 20+i*4.6; r = T*12.7/(2*pi); holes = []
        if T > 18: holes = [circ(r*.16, 20, (r*.68*cos(a), r*.68*sin(a))) for a in [2*pi*k/6+.2*i for k in range(6)]]
        o.append(plate([gear(T, r, 3.4)]+holes+[circ(13)], z, 1.9, 'steel' if i % 2 else 'alu', .3, c, .09*i))
        o.append(disc(17, z+.8, z+3.8, 'dark', c, .3))
    z = 20+7*4.6
    o.append(lathe([(8, z), (16.4, z), (16.8, z+2.6), (15.6, z+3.8), (11.4, z+3.8), (10.8, z+1.4), (8, z+1.4)], 'chrome', c, 64))
    for k in range(12): o.append(plate([circ(1.1, 10)], z+3.8, .4, 'black', .05, (c[0]+13.6*cos(k*pi/6), c[1]+13.6*sin(k*pi/6))))
    return o
def chainset(c=CRANK):
    o = []
    r1, r2 = 52*12.7/(2*pi), 42*12.7/(2*pi)
    arm = []
    # aranha de 5 bracos
    star = []
    for k in range(5):
        a = 2*pi*k/5+pi/2+pi/5
        for da, rr in ((-.55, 25), (-.2, 34), (-.115, 60), (-.1, 71), (0, 75), (.1, 71), (.115, 60), (.2, 34), (.55, 25)):
            star.append((rr*cos(a+da), rr*sin(a+da)))
    inner = lambda r, n=100: circ(r, n)
    def ringholes(rm, n, rh): return [circ(rh, 18, (rm*cos(2*pi*k/n), rm*sin(2*pi*k/n))) for k in range(n)]
    lob = [((76.5-6*max(0, cos(5*(a-pi/2-pi/5)))**3)*cos(a), (76.5-6*max(0, cos(5*(a-pi/2-pi/5)))**3)*sin(a)) for a in [2*pi*i/200 for i in range(200)]]
    o.append(plate([gear(52, r1, 3.8), lob]+ringholes(89.5, 26, 3.3), 46, 3, 'alu', .5, c))
    o.append(plate([gear(42, r2, 3.8), circ(66, 90)], 39, 3, 'steel', .5, c))
    o.append(plate([star, circ(9, 30)], 49, 6, 'chrome', 1.6, c))
    for k in range(5):
        a = 2*pi*k/5+pi/2+pi/5; o += allen(5.4, 51, 54.6, 'gold', (c[0]+68*cos(a), c[1]+68*sin(a)))
    return o
def crankarm(c=CRANK, ang=0, z=62, front=True):
    o = []; p = lambda x, y: (c[0]+x*cos(ang)-y*sin(ang), c[1]+x*sin(ang)+y*cos(ang))
    body = hull((0, 0), 19, (170, 0), 13.5)
    ob = plate([body], z, 13, 'chrome', 3, c, ang); o.append(ob)
    if front:
        g = hull((36, 0), 7, (146, 0), 5)
        o.append(plate([g], z+6.6, .5, 'dark', .1, c, ang))
        o += allen(10.5, z+5, z+9, 'dark', c); 
        o.append(lathe([(10.5, z+6.6), (13.4, z+6.6), (13.9, z+7.6), (13, z+8.2), (10.5, z+8.2)], 'chrome', c, 50))
        o += allen(7, z+5, z+8, 'steel', p(170, 0))
    return o
def pedal(c, z=85):
    o = []
    # corpo e gaiola serrilhada vistos de lado
    w, h = 47, 13; g = []
    n = 13
    for i in range(n):
        x = -w+8+(2*w-16)*i/(n-1); g += [(x, h+(3 if i % 2 else 0))]
    outer = [(-w, 5)]+g+[(w, 5), (w, -5)]+[(x, -y) for x, y in reversed(g)]+[(-w, -5)]
    inner = [(-w+6, 3), (-w+12, h-5), (-15, h-5), (-15, -h+5), (-w+12, -h+5), (-w+6, -3)]
    o.append(plate([outer, inner, [(-x, y) for x, y in inner]], z+40, 2.4, 'alu', .5, c))
    o.append(plate([outer], z-36, 2.4, 'steel', .5, c))
    o.append(plate([hull((-26, 0), 5, (26, 0), 5)], z, 66, 'dark', 1, c))
    o.append(lathe([(0, z-40), (12, z-40), (12, z+37), (13, z+40), (12, z+45), (8.5, z+47), (0, z+47.6)], 'chrome', c, 48))
    for s in (1, -1): o.append(tube([(c[0]+s*(w-1), c[1], z-37), (c[0]+s*(w-1), c[1], z+40)], 4, 'black'))
    return o
CH = dict(ring=(CRANK, 52*12.7/(2*pi), -1), low=((-376, -58), 22.2, -1), up=((-401, 1), 22.2, 1), cog=(REAR, 19*12.7/(2*pi), -1))
def chain_path():
    order = [CH['cog'], CH['ring'], CH['low'], CH['up']]; tg = []
    for i in range(4):
        (c1, r1, s1), (c2, r2, s2) = order[i], order[(i+1) % 4]
        D = math.dist(c1, c2); k = s2*r2-s1*r1; L = math.sqrt(D*D-k*k)
        a = math.atan2(c2[1]-c1[1], c2[0]-c1[0])-math.atan2(k, L); n = (-sin(a), cos(a))
        tg.append(((c1[0]-s1*r1*n[0], c1[1]-s1*r1*n[1]), (c2[0]-s2*r2*n[0], c2[1]-s2*r2*n[1])))
    pts = []
    for i in range(4):
        a, b = tg[i]; n = max(2, int(math.dist(a, b)/1.5))
        pts += [(a[0]+(b[0]-a[0])*j/n, a[1]+(b[1]-a[1])*j/n) for j in range(n)]
        c, r, s = order[(i+1) % 4]; e = tg[(i+1) % 4][0]
        a0 = math.atan2(b[1]-c[1], b[0]-c[0]); a1 = math.atan2(e[1]-c[1], e[0]-c[0]); d = (a1-a0)*s % (2*pi)
        n = max(2, int(d*r/1.5)); pts += [(c[0]+r*cos(a0+s*d*j/n), c[1]+r*sin(a0+s*d*j/n)) for j in range(n)]
    return pts
_acc = None
def chain_at(s):
    global _acc
    if not _acc:
        P = chain_path(); P.append(P[0]); L = [0]
        for a, b in zip(P, P[1:]): L.append(L[-1]+math.dist(a, b))
        _acc = (P, L)
    import bisect
    P, L = _acc; s %= L[-1]; i = min(bisect.bisect_right(L, s)-1, len(P)-2); f = (s-L[i])/max(1e-9, L[i+1]-L[i])
    return (P[i][0]+(P[i+1][0]-P[i][0])*f, P[i][1]+(P[i+1][1]-P[i][1])*f)
def chain(phase=0, z=46, collect=None):
    chain_at(0); L = _acc[1][-1]; n = 2*round(L/12.7/2); pit = L/n; o = []
    def shape(r, waist):
        q = []
        for i in range(17): a = pi/2+pi*i/16; q.append((-pit/2+r*cos(a), r*sin(a)))
        q += [(-1.5, -waist), (1.5, -waist)]
        for i in range(17): a = -pi/2+pi*i/16; q.append((pit/2+r*cos(a), r*sin(a)))
        return q+[(1.5, waist), (-1.5, waist)]
    protos = {}
    for k, (r, w, dz, th, m) in {'out': (4.35, 3.1, 4.1, 1.1, 'chrome'), 'in': (4.2, 3.3, 2.7, 1.1, 'steel')}.items():
        a = plate([shape(r, w)], 0, th, m, .22); b = a.copy(); bpy.context.scene.collection.objects.link(b); protos[k] = (a, b, dz)
    pin = disc(1.9, -4.9, 5.0, 'steel', bev=.4); rol = disc(3.9, -2, 2, 'chrome', bev=.3)
    def dup(src): d = src.copy(); bpy.context.scene.collection.objects.link(d); return d
    for i in range(n):
        A, B = chain_at((i+phase)*pit), chain_at((i+1+phase)*pit); ang = math.atan2(B[1]-A[1], B[0]-A[0]); mx, my = (A[0]+B[0])/2, (A[1]+B[1])/2
        a, b, dz = protos['out' if i % 2 else 'in']
        for src, s in ((a, 1), (b, -1)):
            d = dup(src); d.location = (mx*K, my*K, (z+s*dz)*K); d.rotation_euler[2] = ang; o.append(d)
        for src in (pin, rol): d = dup(src); d.location = (A[0]*K, A[1]*K, z*K); o.append(d)
    for q in (*protos['out'][:2], *protos['in'][:2], pin, rol): bpy.data.objects.remove(q)
    return o
def rear_mech():
    o = []; up, low = CH['up'][0], CH['low'][0]; hang = (REAR[0]+6, REAR[1]-28)
    cage = [hull(low, 13, up, 13), circ(4, 20, low), circ(4, 20, up)]
    mid = ((low[0]+up[0])/2, (low[1]+up[1])/2)
    for z, m in ((55, 'chrome'), (38, 'steel')):
        o.append(plate([hull(low, 12, up, 12), hull((mid[0]+4, mid[1]-9), 5, (mid[0]-4, mid[1]+9), 5)], z, 2.2, m, .5))
    for c in (low, up):
        o.append(plate([gear(11, 22.2, 3)]+[circ(2.8, 16, (12*cos(a), 12*sin(a))) for a in [2*pi*k/5 for k in range(5)]], 46, 4, 'black', .6, c)); o += allen(5.2, 55, 59.5, 'chrome', c)
    # corpo paralelogramo
    a, b = (hang[0]-2, hang[1]), (up[0]+30, up[1]+13)
    o.append(plate([hull(a, 13, b, 10)], 74, 12, 'chrome', 2.6)); o.append(plate([hull((a[0]+10, a[1]-6), 4.5, (b[0]-7, b[1]+4), 4)], 80, 1, 'dark', .2))
    o.append(plate([hull(b, 11, (up[0], up[1]), 14)], 63, 9, 'alu', 2)); 
    o += allen(8.4, 76, 84, 'chrome', a); o += allen(6, 76, 82.5, 'chrome', b)
    o.append(tube([(a[0]-13, a[1]-4, 74), (a[0]-24, a[1]-8, 74)], 4, 'gold')); o.append(tube([(a[0]-24, a[1]-8, 74), (a[0]-29, a[1]-10, 74)], 5.4, 'black'))
    return o
def lug(p, d, r, L, m='paint', tip=True):
    """luva: manga ligeiramente maior que o tubo"""
    dl = math.hypot(*d); d = (d[0]/dl, d[1]/dl)
    return [tube([(p[0]+d[0]*t, p[1]+d[1]*t, 0) for t in (0, L*.86, L*.95, L)], [r, r, r-.6, r-1.6], m, res=14)]
def frame():
    o = []; bb = (0, 0); ht0, ht1 = steer(384), steer(524); sc = (-162, 530); st_top = (-169, 553)
    tt1 = steer(496); dt1 = steer(410)
    T = lambda a, b, r, m='paint': o.append(tube([(*a, 0), (*b, 0)], r, m, res=16))
    T(bb, st_top, 14.6); T(sc, (tt1[0], 530), 13.2); T(bb, dt1, 16); T(ht0, ht1, 18.4)
    # filete creme nos tubos
    def band(a, b, r, t0, t1, m='cream'):
        L = math.dist(a, b); f = lambda t: (a[0]+(b[0]-a[0])*t/L, a[1]+(b[1]-a[1])*t/L, 0); o.append(tube([f(t0), f(t1)], r+.12, m, res=16))
    for t in (130, 146, 396, 412): band(bb, st_top, 14.6, t, t+(5 if t in (130, 412) else 5))
    band(bb, st_top, 14.6, 155, 392)
    # luvas
    u = lambda a, b: (b[0]-a[0], b[1]-a[1])
    for p, q, r, L in ((sc, (400, 530), 15, 42), (sc, bb, 16.4, 46), ((tt1[0], 530), sc, 15, 50), (dt1, bb, 17.8, 60), (bb, dt1, 17.8, 62), (bb, st_top, 16.4, 60)):
        o.extend(lug(p, u(p, q), r, L))
    for s0, s1 in ((384, 432), (476, 524)):
        o.append(tube([(*steer(t), 0) for t in (s0, s0+3, s1-3, s1)], [19.6, 20.6, 20.6, 19.6], 'paint', res=16))
    for s0 in (384, 520): o.append(tube([(*steer(s0), 0), (*steer(s0+4), 0)], 21.2, 'chrome', res=16))
    # plaqueta da caixa de direcao
    # movimento central
    o.append(lathe([(0, -34), (19, -34), (20.6, -32), (20.6, 32), (19, 34), (0, 34)], 'paint', bb, 80))
    o.append(lathe([(8, 33), (18.6, 33), (18.6, 37), (17, 38.6), (9, 38.6), (8, 37)], 'chrome', bb, 64))
    for k in range(8): o.append(plate([circ(1.5, 10)], 38.6, .4, 'black', .05, (13.5*cos(k*pi/4), 13.5*sin(k*pi/4))))
    # traseira: chainstays e seatstays
    for s in (1, -1):
        o.append(tube([(-8, 1, 14*s), (-70, 11, 24*s), (-200, 34, 45*s), (-330, 56, 62*s), (-392, 67, 65*s)], [10.5, 11, 10.5, 8, 6.2], 'paint', smooth=True))
        o.append(tube([(-352, 60, 64*s), (-396, 67.8, 65*s)], [8, 6.6], 'chrome'))
        o.append(tube([(-160, 520, 19*s), (-176, 490, 22*s), (-300, 262, 44*s), (-392, 92, 65*s)], [8.6, 8.8, 7.6, 5.6], 'paint', smooth=True))
        o.append(tube([(-372, 129, 60*s), (-394, 89, 65*s)], [7.1, 6], 'chrome'))
        # gancheira
        d = [(-384, 72), (-392, 98), (-402, 96), (-404, 82), (-420, 80), (-423, 66), (-412, 58), (-406, 46), (-409, 34), (-403, 28), (-395, 32), (-392, 46), (-388, 58)]
        o.append(plate([d if s > 0 else d[:7]+d[-1:]], 65*s, 6, 'chrome', 1.2))
    o.append(tube([(-231, 389, -34), (-231, 389, 34)], 6, 'paint')); o.append(tube([(-76, 12, -28), (-76, 12, 28)], 6, 'paint'))
    o.append(disc(9, 14, 19.5, 'chrome', (-162, 527), 1.5)); o += allen(6, 19, 22, 'steel', (-162, 527))
    o += axle_nut(REAR, 68, 84)
    # suportes de garrafinha
    for t in (225, 290):
        L = math.dist(bb, dt1); p = (dt1[0]*t/L-10.5, dt1[1]*t/L+10.5); o.append(tube([(p[0], p[1], 0), (p[0]-4.5, p[1]+4.5, 0)], 4.2, 'chrome'))
    # alavancas de cambio no tubo inferior
    L = math.dist(bb, dt1); p = (dt1[0]*470/L, dt1[1]*470/L)
    o.append(disc(11, 14, 21, 'chrome', p, 1.5)); o.append(plate([hull(p, 8, (p[0]-14, p[1]+50), 5)], 23.5, 5, 'alu', 1.4)); o += allen(6, 25, 29, 'gold', p)
    # cabos no tubo superior
    o.append(tube([(-118, 545, 5), (338, 545, 5)], 1.2, 'steel')); 
    for x in (-118, 110, 338): o.append(tube([(x-6, 543.4, 5), (x+6, 543.4, 5)], 3, 'chrome'))
    return o
def fork():
    o = []
    for s in (1, -1):
        P = [steer(362), steer(330), steer(230), steer(120), steer(50, 10), steer(8, 38)]
        o.append(tube([(*p, z*s) for p, z in zip(P, (30, 33, 37, 43, 48, 50))], [12.6, 12.6, 11.4, 9.4, 7.4, 6.4], 'paint', smooth=True))
        Q = [steer(92, 2.2), steer(50, 10), steer(8, 38)]
        o.append(tube([(*p, z*s) for p, z in zip(Q, (45, 48, 50))], [9.2, 7.9, 6.8], 'chrome', smooth=True))
        o.append(plate([[(FRONT[0]+x, FRONT[1]+y) for x, y in ((-9, 14), (-14, 2), (-10, -11), (0, -14), (11, -10), (14, 2), (6, 13), (0, 16))]], 50*s, 6, 'chrome', 1.2))
    o.append(tube([(*steer(t), 0) for t in (352, 356, 372, 376)], [17, 20, 20, 17], 'chrome', res=16))
    o.append(plate([hull(steer(338), 13, steer(366), 17)], 0, 74, 'chrome', 5))
    o.append(tube([(*steer(372), 0), (*steer(572), 0)], 12.4, 'steel', res=14))
    for t in range(532, 572, 3): o.append(tube([(*steer(t), 0), (*steer(t+1.4), 0)], 12.9, 'steel'))
    o += axle_nut(FRONT, 53, 68)
    return o
def headset():
    o = []
    for t0, t1, r, m in ((524, 531, 20.5, 'chrome'), (531, 534, 17, 'dark'), (534, 543, 21, 'chrome'), (543, 546, 18.5, 'black'), (546, 556, 19.6, 'chrome')):
        o.append(tube([(*steer(t), 0) for t in (t0, t0+1.4, t1-1.4, t1)], [r-2, r, r, r-2], m, res=16))
    for t0, t1, r, m in ((373, 379, 20, 'chrome'), (379, 384, 21, 'chrome')):
        o.append(tube([(*steer(t), 0) for t in (t0, t0+1.4, t1-1.4, t1)], [r-2, r, r, r-2], m, res=16))
    return o
def cockpit():
    o = []; q = steer(556); top = steer(596); cl = (top[0]+98, top[1]+2)
    o.append(tube([(*q, 0), (*top, 0)], 11.1, 'chrome', res=16))
    o.append(tube([(*steer(588), 0), (*top, 0), (*steer(609), 0)], [14, 15.6, 13], 'chrome', res=16)); 
    o.append(tube([(top[0], top[1], 0), (top[0]+30, top[1]+.5, 0), (cl[0], cl[1], 0)], [13.6, 12.4, 13.4], 'chrome', res=16))
    o.append(lathe([(0, -21), (17, -21), (18.6, -19), (18.6, 19), (17, 21), (0, 21)], 'chrome', cl, 64))
    x, y = cl; z = 205
    P = [(x, y), (x+32, y+1), (x+68, y-6), (x+88, y-34), (x+82, y-72), (x+56, y-106), (x+14, y-127), (x-44, y-134)]
    # densifica (Catmull-Rom) para enrolar a fita
    pts = []
    for i in range(len(P)-1):
        p0, p1, p2, p3 = P[max(i-1, 0)], P[i], P[i+1], P[min(i+2, len(P)-1)]
        for j in range(60):
            t = j/60; pts.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t**3) for k in (0, 1)))
    s = 0; rs = []
    for a, b in zip(pts, pts[1:]+[pts[-1]]): rs.append(14.4+1.5*((s/15) % 1)); s += math.dist(a, b)
    for sg in (1, -1):
        o.append(tube([(*p, z*sg) for p in pts], rs, 'tape', res=12))
        e = pts[-1]; o.append(tube([(e[0], e[1], z*sg), (e[0]-3, e[1], z*sg), (e[0]-6, e[1], z*sg)], [15.5, 15.5, 12], 'chrome'))
        # manete
        h = (x+86, y-16)
        if sg > 0:
            hood = [(x+62, y+6), (x+80, y+20), (x+104, y+27), (x+119, y+24), (x+124, y+12), (x+116, y-2), (x+107, y-20), (x+98, y-38), (x+84, y-40)]
            bm = plate([smoothpoly(hood)], z*sg+4, 26, 'gum', 7); o.append(bm)
            lev = [(x+111, y+10), (x+121, y-10), (x+124, y-40), (x+117, y-78), (x+107, y-112), (x+106, y-126)]
            o.append(tube([(*p, z*sg+6) for p in lev], [6.4, 6.8, 6, 5.4, 5.6, 4.4], 'chrome', smooth=True)); o += allen(5, z+16, z+19.6, 'chrome', (x+108, y+10))
    o.append(tube([(x, y, -z), (x, y, z)], 13, 'chrome', res=14))
    o.append(tube([(x+20, y, z-1), (x+26, y, z-1)], 15.8, 'black'))
    return o
def smoothpoly(P, k=10):
    out = []; n = len(P)
    for i in range(n):
        p0, p1, p2, p3 = P[i-1], P[i], P[(i+1) % n], P[(i+2) % n]
        for j in range(k):
            t = j/k; out.append(tuple(.5*((2*p1[c])+(-p0[c]+p2[c])*t+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*t*t+(-p0[c]+3*p1[c]-3*p2[c]+p3[c])*t**3) for c in (0, 1)))
    return out
def curve(t, P):
    """interpolacao monotona suave"""
    for (a, u), (b, v) in zip(P, P[1:]):
        if t <= b: break
    i = [q[0] for q in P].index(a); sl = lambda k: (P[k+1][1]-P[k-1][1])/(P[k+1][0]-P[k-1][0]) if 0 < k < len(P)-1 else (P[1][1]-P[0][1])/(P[1][0]-P[0][0]) if k == 0 else (P[-1][1]-P[-2][1])/(P[-1][0]-P[-2][0])
    L = b-a; x = (t-a)/L; return (2*x**3-3*x*x+1)*u+(x**3-2*x*x+x)*L*sl(i)+(-2*x**3+3*x*x)*v+(x**3-x*x)*L*sl(i+1)
def saddle():
    o = []; ux, uy = -.2924, .9563; b = (-169, 553); top = (b[0]+ux*112, b[1]+uy*112)
    o.append(tube([(b[0]-ux*70, b[1]-uy*70, 0), (*b, 0), (*top, 0)], 13.4, 'chrome', res=16))
    for k in range(5): p = (b[0]+ux*(14+k*9), b[1]+uy*(14+k*9)); o.append(tube([(p[0]-4+k*.3, p[1]-.6, 13.3), (p[0]+4-k*.3, p[1]+.6, 13.3)], .4, 'dark', res=2))
    c = (top[0]-2, top[1]+6)
    o.append(plate([hull((c[0]-12, c[1]), 9, (c[0]+12, c[1]), 9)], 0, 46, 'chrome', 3)); o += allen(7, 22, 28, 'steel', c)
    y0 = c[1]+4; tip = c[0]+168; tail = c[0]-112
    for s in (1, -1):
        o.append(tube([(tip-22, y0+30, 6*s), (tip-52, y0+10, 14*s), (c[0]+40, y0, 22*s), (c[0]-40, y0, 22*s), (tail+30, y0+18, 36*s), (tail+16, y0+30, 40*s)], 3.6, 'chrome', smooth=True))
    # couro: superficie por secoes
    n, m = 90, 44; vs, fs = [], []
    ytop = y0+58
    for i in range(n+1):
        t = i/n; x = tail+(tip-tail)*t
        w = 74*(1-t)**1.15*(1+1.1*t)+17; w *= math.sqrt(max(.03, 1-(max(0, .08-t)/.08)**2)) if t < .08 else 1
        if t > .94: w *= math.sqrt(max(.03, 1-((t-.94)/.06)**2))
        h = ytop+curve(t, ((0, -6), (.05, 6), (.13, 10), (.3, 7), (.55, 0), (.8, 1), (.92, 1), (.97, -3), (1, -12)))
        sk = h-ytop-curve(t, ((0, -20), (.05, -31), (.14, -38), (.3, -33), (.5, -22), (.7, -20), (.86, -27), (.94, -30), (.98, -26), (1, -16)))
        for j in range(m+1):
            a = -pi/2+pi*j/m; e = .62
            z = w*math.copysign(abs(sin(a))**e, sin(a)); y = h-sk*(1-abs(cos(a))**.55)
            vs.append((x*K, y*K, z*K))
    for i in range(n):
        for j in range(m): q = i*(m+1)+j; fs.append((q, q+1, q+m+2, q+m+1))
    me = bpy.data.meshes.new('s'); me.from_pydata(vs, [], fs); me.shade_smooth(); ob = link(bpy.data.objects.new('s', me), 'leather'); ob.modifiers.new('a', 'SOLIDIFY').thickness = .45; o.append(ob)
    for x, y in ((tip-13, ytop-16), (tail+17, ytop-7), (tail+24, ytop-21)):
        o.append(lathe([(0, 0), (5.6, 0), (5.2, 1.6), (3, 2.8), (0, 3.2)], 'copper', (x, y), 32, z=(18 if x > c[0] else 73)))
    return o
def brake(c, th, fx=1):
    """ferradura lateral vista de lado, c = eixo da roda, th = angulo no aro, fx = lado"""
    ang = th-pi/2; pad = (c[0]+308*cos(th), c[1]+308*sin(th)); p = (pad[0]-12*fx*cos(ang)-46*sin(ang), pad[1]-12*fx*sin(ang)+46*cos(ang))
    o = []; f = lambda x, y: (p[0]+x*fx*cos(ang)-y*sin(ang), p[1]+x*fx*sin(ang)+y*cos(ang))
    o.append(tube([(*f(-16, 0), 0), (*f(30, 0), 0)], 4, 'steel')); o.append(plate([circ(9, 6)], 0, 16, 'chrome', 1, f(-14, 0), ang))
    for s in (1, -1):
        o.append(tube([(*f(9, 16), 10*s), (*f(10, 2), 26*s), (*f(11, -22), 30*s), (*f(12, -44), 26*s)], [6, 7.4, 6.4, 6.4], 'chrome', smooth=True))
        o.append(plate([hull((-23, 0), 5.6, (25, 0), 5.6)], 20*s, 11, 'black', 1.6, f(12, -46), ang)); 
        o.append(plate([hull((-18, 0), 2.6, (18, 0), 2.6)], 27*s, 3, 'alu', .6, f(12, -46), ang))
        o += allen(5.2, 27, 34, 'chrome', f(12, -44)) if s > 0 else []
    o.append(tube([(*f(20, 6), 0), (*f(27, 6), 0)], 8.5, 'chrome')); o.append(tube([(*f(9, 14), 22), (*f(9, 38), 22)], 2, 'steel')); o.append(tube([(*f(9, 34), 22), (*f(9, 54), 22)], 3.6, 'black'))
    return o
def cables():
    o = []; h = (570, 652); q = tube
    for P in ([(h[0]-2, h[1], 200), (h[0]+4, h[1]+44, 190), (h[0]-42, h[1]+84, 120), (430, 640, 40), (352, 556, 6), (338, 545, 5)],
              [(h[0]+4, h[1]-2, 205), (h[0]+18, h[1]+30, 200), (h[0]-6, h[1]+62, 150), (505, 640, 60), (466, 500, 24), (462, 452, 22)]):
        o.append(q(P, 2.7, 'black', smooth=True, res=6))
        for a, b in ((P[0], P[1]), (P[-1], P[-2])):
            L = math.dist(a, b); o.append(q([a, tuple(u+(v-u)*9/L for u, v in zip(a, b))], 3.6, 'chrome', res=6))
    return o
def tools():
    d = {}
    def wrench():
        a = [(9*cos(t), 9*sin(t)) for t in [2*pi*i/6 for i in range(6)]]
        o = [plate([hull((-78, 0), 6.4, (78, 0), 6.4)], 0, 6, 'chrome', 1.6), plate([hull((-56, 0), 3, (50, 0), 3)], 3, .5, 'steel', .1), plate([circ(16.5, 60), circ(9.4, 12)], 0, 10, 'chrome', 1.6, (-90, 0))]
        jaw = [(21*cos(t), 21*sin(t)) for t in [.62+(2*pi-1.24)*i/50 for i in range(51)]]+[(10, -9.5), (-6, -9.5), (-10, 0), (-6, 9.5), (10, 9.5)]
        return o+[plate([jaw], 0, 9, 'chrome', 1.6, (92, 0), .26)]
    def key(): return [tube([(-60, 0, 0), (38, 0, 0), (44, -1.6, 0), (48, -6, 0), (49, -12, 0), (49, -34, 0)], 3.6, 'dark', res=1)]
    def bearing():
        o = [plate([circ(17, 60), circ(12, 60)], 0, 1.6, 'gold', .3)]
        for k in range(11):
            a = 2*pi*k/11; s = lathe([(3.6*sin(pi*i/14), -3.6*cos(pi*i/14)) for i in range(15)], 'chrome', (14.5*cos(a), 14.5*sin(a)), 28); o.append(s)
        return o
    def nut(): return [plate([circ(12, 6), circ(6.2, 40)], 0, 9, 'chrome', 1.4), lathe([(6.4, 3), (6.4, -4)], 'steel', seg=40)]
    def bolt():
        o = [tube([(-8, 0, 0), (34, 0, 0)], 3.8, 'steel'), tube([(-17, 0, 0), (-16, 0, 0), (-9, 0, 0), (-8, 0, 0)], [6.4, 7.2, 7.2, 6.4], 'chrome')]
        return o+[tube([(x, 0, 0), (x+.7, 0, 0)], 4.3, 'steel', res=6) for x in [4+1.6*i for i in range(18)]]
    return dict(chave=wrench, allen=key, rolamento=bearing, porca=nut, parafuso=bolt)
PARTS = dict(
    pedal_e=lambda: crankarm(ang=pi, z=-62, front=False)+pedal((-170, 0), -85), roda_t=lambda: wheel(REAR, True), roda_d=lambda: wheel(FRONT),
    cassete=cassette, garfo=fork, quadro=frame, freio_t=lambda: brake(REAR, math.radians(66), -1), freio_d=lambda: brake(FRONT, math.radians(108)), selim=saddle,
    direcao=headset, cabos=cables, guidao=cockpit, cambio=rear_mech, coroa=chainset, corrente=chain, pedivela=lambda: crankarm(z=62), pedal=lambda: pedal((170, 0), 85))

# ------------------------------------------------------------------ cena
def reset():
    global _acc
    bpy.ops.wm.read_factory_settings(use_empty=True); _acc = None
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.use_denoising = True
    s.view_settings.view_transform = 'AgX' if False else 'Standard'
    s.render.film_transparent = True; s.cycles.max_bounces = 6; s.render.use_persistent_data = True
    return s
def emitter(loc, target, sx, sy, power, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = power; l.color = col
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; bpy.context.scene.collection.objects.link(o); return o
def world(top=1.0, horizon=.28, c=(.9, .96, 1)):
    """estudio: ceu em degrade com faixas escuras para o cromo ter contraste"""
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; N_ = nt.nodes; Lk = nt.links.new
    tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); Lk(tc.outputs['Generated'], sep.inputs[0])
    mth = N_.new('ShaderNodeMath'); mth.operation = 'MULTIPLY_ADD'; mth.inputs[1].default_value = .5; mth.inputs[2].default_value = .5
    mix = N_.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = .8; Lk(sep.outputs[1], mix.inputs[0])
    m2 = N_.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = -.35; Lk(sep.outputs[0], m2.inputs[0]); Lk(m2.outputs[0], mix.inputs[2])
    Lk(mix.outputs[0], mth.inputs[0]); r = N_.new('ShaderNodeValToRGB'); Lk(mth.outputs[0], r.inputs[0]); e = r.color_ramp.elements
    e[0].position = .1; e[0].color = (.10, .11, .13, 1); e[1].position = .97; e[1].color = (1.5, 1.5, 1.5, 1)
    for p, v in ((.33, .22), (.43, .75), (.5, .62), (.56, .10), (.62, .16), (.68, 1.25), (.84, 1.1)):
        x = e.new(p); x.color = (v*c[0]**.4, v*c[1]**.4, v, 1)
    Lk(r.outputs[0], N_['Background'].inputs[0]); N_['Background'].inputs[1].default_value = top
