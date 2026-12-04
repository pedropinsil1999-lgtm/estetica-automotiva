#!/usr/bin/env python3
"""
Gera os placeholders escuros do site (imagens .webp + vídeo do hero).

Nada aqui é foto real: cada imagem é uma simulação de verniz escuro (reflexo
de softboxes numa pintura curva, swirls de polimento, gotas d'água, couro
matelassê, farol). Serve para o site ficar completo e coerente enquanto as
fotos reais não entram. Veja ASSETS.md para trocar por fotos de verdade.

Uso (a partir da raiz do projeto):
    pip install numpy pillow
    python3 tools/generate_placeholders.py            # imagens + vídeo
    python3 tools/generate_placeholders.py --no-video # só imagens
"""
import math
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")
VID = os.path.join(ROOT, "assets", "video")
os.makedirs(IMG, exist_ok=True)
os.makedirs(VID, exist_ok=True)

W, H = 1600, 1000
WARM = np.array([1.00, 0.94, 0.84])      # luz de softbox, levemente quente
COOL = np.array([0.80, 0.86, 0.96])      # ambiente frio e discreto
SLOPE = 0.62                             # quanto o capô curva (menor = faixas mais retas)
WOBK = 0.15                              # ondulação do painel (baixa: evita dobras no reflexo)
FLOOR = 0.034                            # preto "de estúdio", acima do --bg


# --------------------------------------------------------------------- util
def sstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def blur(arr2d, radius):
    im = Image.fromarray((np.clip(arr2d, 0, 1) * 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255.0


def blur_rgb(arr, radius):
    im = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255.0


def lum(arr):
    return arr[..., 0] * 0.3 + arr[..., 1] * 0.59 + arr[..., 2] * 0.11


def finish(arr, seed=1, vignette=0.55):
    """Tonemap suave, vinheta, piso de preto e dither (evita banding no escuro)."""
    h, w = arr.shape[:2]
    x = 1.0 - np.exp(-np.clip(arr, 0, None) * 2.1)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r2 = ((xx / w - 0.5) * 1.5) ** 2 + ((yy / h - 0.5) * 1.5) ** 2
    x *= (1.0 - vignette * np.clip(r2, 0, 1))[..., None]
    x = FLOOR + (1 - FLOOR) * x
    g = np.random.default_rng(seed)
    n = (g.random((h, w, 1)) + g.random((h, w, 1)) - 1.0) / 255.0 * 1.4
    return np.clip(x + n, 0, 1)


def save(name, arr, widths=(1600, 800), q=80):
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8))
    for w in widths:
        h = round(im.height * w / im.width)
        out = im if w == im.width else im.resize((w, h), Image.LANCZOS)
        suffix = "" if w == widths[0] else f"-{w}"
        path = os.path.join(IMG, f"{name}{suffix}.webp")
        out.save(path, "WEBP", quality=q, method=6)
    print("ok", name)


# --------------------------------------------------------------- superfície
class Paint:
    """Pintura curva refletindo um ambiente de softboxes (olhar de cima)."""

    def __init__(self, w, h, curv=(0.34, 0.26, 0.16), wob=0.22, phase=(0.0, 0.0)):
        aspect = w / h
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        u = (xx / w - 0.5) * 2 * aspect
        v = (yy / h - 0.5) * 2
        ka, kb, kc = curv
        p1, p2 = phase
        s = np.sin(2.2 * u + 0.6 + p1) * np.cos(1.6 * v + 0.3 + p2)
        c = np.cos(2.2 * u + 0.6 + p1) * np.sin(1.6 * v + 0.3 + p2)
        zx = SLOPE * (ka * u + kc * v - WOBK * wob * 2.2 * s)
        zy = SLOPE * (kb * v + kc * u - WOBK * wob * 1.6 * c)
        nz = 1.0 / np.sqrt(1 + zx * zx + zy * zy)
        self.rx = (-zx) * nz * 2 * nz * 1.15
        self.ry = (-zy) * nz * 2 * nz * 1.15
        self.w, self.h = w, h

    def render(self, boxes, amb=0.05, haze=0.0, rough=0.0):
        rx, ry = self.rx, self.ry
        e = amb * (0.5 + 0.5 * np.tanh(ry * 1.4 + 0.2))
        for cx, cy, ang, hw, hh, soft, inten in boxes:
            ca, sa = math.cos(ang), math.sin(ang)
            dx, dy = rx - cx, ry - cy
            px = dx * ca + dy * sa
            py = -dx * sa + dy * ca
            m = (1 - sstep(hw - soft, hw + soft, np.abs(px))) * (
                1 - sstep(hh - soft, hh + soft, np.abs(py))
            )
            e = e + inten * m
        col = e[..., None] * (0.75 * WARM + 0.25 * COOL)
        if haze:
            col = col * (1 - haze) + haze * 0.075
        if rough:
            col = blur_rgb(np.clip(col, 0, 1.6) / 1.6, rough) * 1.6
        return col.astype(np.float32)


# Conjuntos de luzes reaproveitados (coordenadas no espaço do reflexo, ~ -0.6..0.6)
def boxes_studio(shift=0.0):
    return [
        (-0.42 + shift, 0.0, 0.10, 0.075, 1.7, 0.02, 0.95),     # softbox vertical
        (0.05 + shift, 0.0, 0.10, 0.018, 1.7, 0.012, 0.85),     # tira fina
        (0.34 + shift, 0.0, 0.10, 0.05, 1.7, 0.03, 0.40),       # tira larga e suave
        (0.0, -0.62, 0.0, 2.4, 0.045, 0.03, 0.55),              # tira de teto
    ]


def boxes_inspection():
    return [
        (-0.10, 0.02, 0.0, 0.13, 0.13, 0.12, 1.0),             # lanterna de inspeção
        (0.55, -0.1, 0.1, 0.02, 1.5, 0.012, 0.30),
    ]


def boxes_deep():
    return [
        (-0.55, 0.0, 0.07, 0.035, 1.8, 0.012, 0.95),
        (-0.30, 0.0, 0.07, 0.012, 1.8, 0.008, 0.8),
        (-0.05, 0.0, 0.07, 0.07, 1.8, 0.02, 0.85),
        (0.25, 0.0, 0.07, 0.02, 1.8, 0.01, 0.8),
        (0.5, 0.0, 0.07, 0.05, 1.8, 0.02, 0.55),
        (0.0, -0.66, 0.0, 2.5, 0.035, 0.03, 0.5),
    ]


# ------------------------------------------------------------------ efeitos
def swirl_field(w, h, seed, n=3200):
    g = np.random.default_rng(seed)
    s = 2
    im = Image.new("L", (w * s, h * s), 0)
    d = ImageDraw.Draw(im)
    for _ in range(n):
        cx, cy = g.uniform(-0.1, 1.1) * w * s, g.uniform(-0.1, 1.1) * h * s
        rad = g.uniform(40, 330) * s / 2
        a0 = g.uniform(0, 360)
        span = g.uniform(25, 140)
        br = int(g.uniform(50, 255))
        d.arc([cx - rad, cy - rad, cx + rad, cy + rad], a0, a0 + span, fill=br, width=1)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.55))
    return np.asarray(im, dtype=np.float32) / 255.0


def add_swirls(arr, seed, gain=1.0):
    s = swirl_field(arr.shape[1], arr.shape[0], seed)
    light = blur(np.clip(lum(arr), 0, 1), 55)
    light = light / max(light.max(), 1e-3)
    vis = s * (0.10 + 1.1 * light) * gain
    return arr + vis[..., None] * (0.55 * WARM + 0.15)


def add_specks(arr, seed, n=2200, mask=None):
    h, w = arr.shape[:2]
    g = np.random.default_rng(seed)
    im = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(im)
    for _ in range(n):
        x, y = g.uniform(0, w), g.uniform(0, h)
        r = g.choice([0.8, 1.0, 1.3, 1.8, 2.6], p=[0.35, 0.3, 0.2, 0.1, 0.05])
        d.ellipse([x - r, y - r, x + r, y + r], fill=int(g.uniform(120, 255)))
    f = np.asarray(im.filter(ImageFilter.GaussianBlur(0.5)), dtype=np.float32) / 255.0
    light = blur(np.clip(lum(arr), 0, 1), 40)
    light = 0.18 + light / max(light.max(), 1e-3)
    if mask is not None:
        f = f * mask
    return arr + f[..., None] * light[..., None] * np.array([0.95, 0.62, 0.38]) * 0.9


def add_beads(arr, seed, n, rmin, rmax, region=None):
    h, w = arr.shape[:2]
    g = np.random.default_rng(seed)
    out = arr.copy()
    L = blur(np.clip(lum(arr), 0, 1), 28) + 0.16
    placed = []
    tries = 0
    while len(placed) < n and tries < n * 30:
        tries += 1
        r = rmin + (rmax - rmin) * (g.random() ** 2.2)
        x, y = g.uniform(0, w), g.uniform(0, h)
        if region is not None and region[int(min(y, h - 1)), int(min(x, w - 1))] < 0.5:
            continue
        if any((x - px) ** 2 + (y - py) ** 2 < (r + pr + 2) ** 2 for px, py, pr in placed):
            continue
        placed.append((x, y, r))
        x0, x1 = int(max(x - r * 1.5, 0)), int(min(x + r * 1.5 + 1, w))
        y0, y1 = int(max(y - r * 1.5, 0)), int(min(y + r * 1.5 + 1, h))
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        dx, dy = (xx - x) / r, (yy - y) / r
        d = np.sqrt(dx * dx + dy * dy)
        Lp = L[y0:y1, x0:x1]
        inside = 0.05 + 0.42 * sstep(-0.2, 0.95, dy)                 # fundo mais claro (cáustica)
        ring = np.exp(-(((d - 0.9) / 0.07) ** 2)) * (0.30 + 0.35 * sstep(0.3, -0.8, dy))
        spec = np.exp(-((dx + 0.34) ** 2 + (dy + 0.38) ** 2) / (2 * 0.13**2)) * 1.25
        halo = 1 - 0.32 * np.exp(-(((d - 1.06) / 0.14) ** 2))
        alpha = (1 - sstep(0.93, 1.0, d))[..., None]
        patch = out[y0:y1, x0:x1] * halo[..., None]
        bead = (inside * Lp)[..., None] * (0.7 * WARM + 0.3 * COOL)
        patch = patch * (1 - alpha) + bead * alpha
        patch = patch + ((ring * Lp * 0.9 + spec * alpha[..., 0]) * (d < 1.12))[..., None] * WARM
        out[y0:y1, x0:x1] = patch
    return out


# -------------------------------------------------------------- cenas prontas
def scene_hero_frame(w, h, t, seed=3):
    """Frame do hero: três faixas de luz atravessam o capô em fase, loop perfeito.
    Sempre há uma faixa perto do centro, que é o que sobra no recorte vertical do celular."""
    p = Paint(w, h, curv=(0.30, 0.34, 0.14), wob=0.26,
              phase=(0.18 * math.sin(2 * math.pi * t), 0.1 * math.cos(2 * math.pi * t)))
    boxes = [(0.0, -0.58, 0.0, 2.5, 0.04, 0.03, 0.26)]
    specs = [(0.12, 0.06, 1.05), (0.022, 0.014, 0.95), (0.06, 0.03, 0.85)]  # (meia largura, suavidade, brilho)
    for k, (hw, soft, inten) in enumerate(specs):
        ph = (t + k / 3.0) % 1.0
        env = math.sin(math.pi * ph) ** 2
        x = -0.62 + 1.24 * ph
        boxes.append((x, 0.0, 0.14, hw, 1.7, soft, inten * env))
        boxes.append((x + hw * 2.0 + 0.05, 0.0, 0.14, 0.012, 1.7, 0.01, 0.55 * env))
    return finish(p.render(boxes, amb=0.045), seed=seed, vignette=0.6)


def scene_polish_split(seed, flip=False, split=0.52, soft=0.03, curv=(0.28, 0.2, 0.12)):
    p = Paint(W, H, curv=curv, wob=0.2, phase=(0.2 * seed % 1.0, 0.1))
    base = p.render(boxes_inspection() + boxes_studio(0.1)[:2], amb=0.04)
    before = add_swirls(
        blur_rgb(np.clip(base, 0, 1.6) / 1.6, 5) * 1.6 * 0.82 + 0.012, seed, gain=1.15
    )
    after = base
    xx = np.mgrid[0:H, 0:W][1].astype(np.float32) / W
    yy = np.mgrid[0:H, 0:W][0].astype(np.float32) / H
    edge = xx + (yy - 0.5) * 0.18
    m = sstep(split - soft, split + soft, edge)
    if flip:
        m = 1 - m
    out = before * (1 - m[..., None]) + after * m[..., None]
    line = np.exp(-(((edge - split) / 0.0035) ** 2))
    out = out + line[..., None] * 0.35 * WARM
    return finish(out, seed=seed)


def scene_before_after():
    p = Paint(W, H, curv=(0.3, 0.22, 0.14), wob=0.22, phase=(0.3, 0.1))
    base = p.render(boxes_inspection() + boxes_studio(0.1)[:2], amb=0.04)
    before = add_swirls(
        blur_rgb(np.clip(base, 0, 1.6) / 1.6, 6) * 1.6 * 0.80 + 0.014, 41, gain=1.25
    )
    return finish(before, seed=5), finish(base, seed=5)


def scene_inspection(seed=7):
    p = Paint(W, H, curv=(0.34, 0.24, 0.1), wob=0.2, phase=(0.1, 0.3))
    base = p.render(boxes_inspection(), amb=0.035, haze=0.15)
    return finish(add_swirls(base, seed, gain=1.35), seed=seed, vignette=0.7)


def scene_decon(seed=11):
    p = Paint(W, H, curv=(0.28, 0.3, 0.12), wob=0.24, phase=(0.5, 0.2))
    base = p.render(boxes_studio(), amb=0.045)
    xx = np.mgrid[0:H, 0:W][1].astype(np.float32) / W
    yy = np.mgrid[0:H, 0:W][0].astype(np.float32) / H
    edge = xx * 0.9 + (yy - 0.5) * 0.35
    dirty = 1 - sstep(0.46, 0.50, edge)
    arr = add_specks(base, seed, n=2600, mask=dirty)
    swipe = np.exp(-(((edge - 0.48) / 0.004) ** 2))
    arr = arr + swipe[..., None] * 0.28 * WARM
    return finish(arr, seed=seed)


def scene_beads(seed, big=True):
    p = Paint(W, H, curv=(0.3, 0.2, 0.14), wob=0.2, phase=(0.4 + seed * 0.1, 0.2))
    base = p.render(boxes_deep() if not big else boxes_studio(-0.1), amb=0.05)
    if big:
        arr = add_beads(base, seed, n=140, rmin=7, rmax=34)
    else:
        arr = add_beads(base, seed, n=520, rmin=4, rmax=15)
    return finish(arr, seed=seed)


def scene_deep(seed=13):
    p = Paint(W, H, curv=(0.36, 0.3, 0.2), wob=0.3, phase=(0.0, 0.5))
    return finish(p.render(boxes_deep(), amb=0.05), seed=seed)


def scene_leather(seed=17):
    g = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    s = 240.0
    a = (xx + yy) / s
    b = (xx - yy) / s
    fx, fy = a - np.floor(a) - 0.5, b - np.floor(b) - 0.5
    pillow = 1 - np.maximum(np.abs(fx), np.abs(fy)) * 2
    height = sstep(0.0, 0.5, pillow) ** 0.7
    grain = blur(g.random((H, W)).astype(np.float32), 1.3) - blur(g.random((H, W)).astype(np.float32), 3.2)
    height = height + grain * 0.22
    gy, gx = np.gradient(blur(height, 1.2))
    nx, ny = -gx * 7, -gy * 7
    nz = 1 / np.sqrt(1 + nx**2 + ny**2)
    nx, ny = nx * nz, ny * nz
    L = np.array([-0.45, -0.55, 0.70])
    L = L / np.linalg.norm(L)
    diff = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    hv = np.array([L[0], L[1], L[2] + 1.0])
    hv = hv / np.linalg.norm(hv)
    spec = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1) ** 46
    spot = np.exp(-(((xx / W - 0.62) / 0.5) ** 2 + ((yy / H - 0.4) / 0.55) ** 2))
    ao = 0.25 + 0.75 * sstep(0.0, 0.35, pillow)
    col = (diff * 0.20 * ao + spec * 0.55) * (0.25 + spot)
    col = col[..., None] * (0.8 * WARM + 0.2 * COOL)
    # costura
    dash_a = (np.floor(b * 14 % 2) < 1).astype(np.float32)
    dash_b = (np.floor(a * 14 % 2) < 1).astype(np.float32)
    seam = (np.abs(fx) > 0.455) * dash_a + (np.abs(fy) > 0.455) * dash_b
    seam = blur(np.clip(seam, 0, 1), 0.8)
    col = col + seam[..., None] * (0.04 + 0.12 * spot[..., None]) * np.array([0.9, 0.82, 0.68])
    return finish(col + 0.006, seed=seed, vignette=0.6)


def scene_ppf(seed=19):
    p = Paint(W, H, curv=(0.3, 0.24, 0.14), wob=0.22, phase=(0.15, 0.4))
    sharp = p.render(boxes_studio(0.05), amb=0.05)
    hazy = blur_rgb(np.clip(sharp, 0, 1.6) / 1.6, 7) * 1.6 * 0.62 + 0.016
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # borda diagonal da película (canto levantado em baixo à direita)
    d = (xx / W) * 0.75 + (yy / H) * 0.95 - 1.12
    m = sstep(-0.004, 0.004, d)
    out = sharp * (1 - m[..., None]) + hazy * m[..., None]
    edge = np.exp(-((d / 0.0045) ** 2))
    shade = np.exp(-(((d - 0.02) / 0.03) ** 2))
    out = out * (1 - 0.35 * shade[..., None] * m[..., None]) + edge[..., None] * 0.55 * WARM
    return finish(out, seed=seed)


def scene_headlight(seed=23):
    p = Paint(W, H, curv=(0.34, 0.3, 0.1), wob=0.22, phase=(0.6, 0.1))
    body = p.render(
        [(-0.45, 0.0, 0.1, 0.05, 1.7, 0.02, 0.55), (0.0, -0.6, 0.0, 2.5, 0.05, 0.04, 0.4)],
        amb=0.04,
    )
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy = 0.56 * W, 0.50 * H
    u = (xx - cx) / (0.40 * W) + 0.34 * (yy - cy) / (0.40 * H)
    v = (yy - cy) / (0.20 * H)
    q = np.abs(u) ** 2.6 + np.abs(v) ** 2.6
    mask = 1 - sstep(0.97, 1.0, q)
    rim = np.exp(-(((q - 1.0) / 0.035) ** 2))
    glass = 0.010 + 0.05 * sstep(-1, 1, -v) + 0.05 * np.exp(-(((u + 0.35) / 0.35) ** 2))
    glass = glass * (0.7 + 0.3 * sstep(1.0, 0.0, q))
    img = body * (1 - mask[..., None]) + glass[..., None] * WARM * mask[..., None]
    img = img + rim[..., None] * 0.30 * COOL
    # lentes de projetor
    for lx, ly, lr in [(cx - 0.17 * W, cy + 0.02 * H, 0.085 * H), (cx + 0.08 * W, cy + 0.04 * H, 0.085 * H)]:
        d = np.sqrt((xx - lx) ** 2 + (yy - ly) ** 2) / lr
        ring1 = np.exp(-(((d - 1.0) / 0.05) ** 2)) * 0.9
        ring2 = np.exp(-(((d - 0.72) / 0.04) ** 2)) * 0.28
        lens = (d < 1) * (0.02 + 0.10 * np.exp(-(((xx - lx + 0.3 * lr) ** 2 + (yy - ly + 0.35 * lr) ** 2) / (2 * (0.3 * lr) ** 2))))
        img = img + ((ring1 + ring2 + lens) * mask)[..., None] * (0.8 * WARM + 0.2 * COOL)
    # DRL: linha de LED curva na borda superior
    t = (xx - cx) / (0.40 * W)
    yline = cy - 0.20 * H * (0.80 - 0.18 * t + 0.1 * t * t) + 0.02 * H
    led = np.exp(-(((yy - yline) / 2.2) ** 2)) * (np.abs(t) < 0.9) * (1 - sstep(0.7, 0.9, np.abs(t)))
    glow = blur(led.astype(np.float32), 18) * 4.2 + blur(led.astype(np.float32), 5) * 1.6
    img = img + ((led * 1.3 + glow) * mask * 0.9)[..., None] * (0.9 * WARM + 0.1 * COOL)
    return finish(img, seed=seed, vignette=0.6)


# ---------------------------------------------------------------------- main
def main():
    no_video = "--no-video" in sys.argv

    # Hero: poster + vídeo
    poster = scene_hero_frame(1280, 720, 0.5)
    save("hero-poster", poster, widths=(1280, 640), q=78)

    # Serviços (16:10, recortadas por CSS em 4:5 quando precisa)
    save("svc-1-lavagem", scene_beads(31, big=True))
    save("svc-2-polimento", scene_polish_split(37))
    save("svc-3-vitrificacao", scene_deep())
    save("svc-4-higienizacao", scene_leather())
    save("svc-5-ppf", scene_ppf())
    save("svc-6-farois", scene_headlight())

    # Processo
    save("proc-1-avaliacao", scene_inspection())
    save("proc-2-descontaminacao", scene_decon())
    save("proc-3-correcao", scene_polish_split(43, split=0.5, curv=(0.32, 0.22, 0.1)))
    save("proc-4-protecao", scene_beads(47, big=False))

    # Antes e depois
    before, after = scene_before_after()
    save("ba-antes", before)
    save("ba-depois", after)

    # Open Graph (jpg 1200x630, formato mais compatível com redes sociais)
    og = Image.fromarray((scene_hero_frame(1200, 630, 0.55) * 255 + 0.5).astype(np.uint8))
    og.save(os.path.join(IMG, "og.jpg"), "JPEG", quality=84, optimize=True)
    print("ok og")

    if no_video:
        return

    frames, fps, secs = 144, 24, 6
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(frames):
            f = scene_hero_frame(1280, 720, i / frames, seed=3)
            Image.fromarray((f * 255 + 0.5).astype(np.uint8)).save(
                os.path.join(tmp, f"f{i:04d}.png")
            )
        out = os.path.join(VID, "hero.mp4")
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps),
                "-i", os.path.join(tmp, "f%04d.png"),
                "-vf", "scale=1280:-2", "-an", "-c:v", "libx264", "-crf", "28",
                "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out,
            ],
            check=True,
        )
    print("ok video", os.path.getsize(out) // 1024, "KB")


if __name__ == "__main__":
    main()
