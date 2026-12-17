"""Trilha original do anúncio (15 s, 100 BPM, Ré maior), sintetizada do zero.

Nenhuma gravação de terceiros: tudo é gerado por código, então a trilha é sua
e pode ir para Reels, TikTok e anúncio pago sem crédito nem licença.

Uso:  python3 tools/trilha.py public/audio/trilha.wav
Requer: numpy, scipy, pyloudnorm  (pip install numpy scipy pyloudnorm)

O tempo da trilha casa com src/timing.ts: 1 tempo = 0,6 s = 18 frames a 30 fps.
  0,0 s  compassos 1-2  problema   (pluck nervoso, filtro fechado, sobe)
  4,8 s  compassos 3-4  produto    (o feed para: batida entra, acordes abrem)
  9,6 s  compassos 5-6  chamada    (fica mais leve, acorde final em 12,0 s)
"""
import sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import pyloudnorm as pyln

SR = 48000
DUR = 15.0
BPM = 100
BEAT = 60 / BPM          # 0,6 s
BAR = BEAT * 4           # 2,4 s
N = int(SR * DUR)
rng = np.random.default_rng(7)

L = np.zeros(N)
R = np.zeros(N)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def place(sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N:
        return
    sig = sig[: N - i]
    gl = np.cos((pan + 1) * np.pi / 4) * gain
    gr = np.sin((pan + 1) * np.pi / 4) * gain
    L[i:i + len(sig)] += sig * gl
    R[i:i + len(sig)] += sig * gr


def env(n, a=0.005, d=0.3, s=0.0, total=None):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4))
    return e * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d))


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


# ---------- instrumentos ----------
def keys(note, dur, vel=1.0):
    """Piano elétrico suave (FM 1:1 com índice que decai + tremolo)."""
    n = int(SR * (dur + 1.2))
    t = np.arange(n) / SR
    f = midi(note)
    idx = 1.6 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    s += 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9)
    trem = 1 - 0.18 * (0.5 + 0.5 * np.sin(2 * np.pi * 4.2 * t))
    e = env(n, 0.004, 0.9) * np.clip(1 - np.maximum(0, t - dur) / 0.35, 0, 1)
    return lp(s * e * trem * vel, 4200)


def pluck(note, vel=1.0):
    """Marimba leve: fundamental + parcial 4x que morre rápido."""
    n = int(SR * 0.7)
    t = np.arange(n) / SR
    f = midi(note)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)
    return s * np.minimum(1, t / 0.002) * vel


def pad(notes, dur, cutoff_from, cutoff_to):
    n = int(SR * (dur + 0.6))
    t = np.arange(n) / SR
    s = np.zeros(n)
    for note in notes:
        for det in (-0.08, 0.0, 0.08):
            f = midi(note + det)
            ph = rng.uniform(0, 1)
            saw = 2 * ((f * t + ph) % 1) - 1
            s += saw
    s /= len(notes) * 3
    # filtro que abre aos poucos, processado em blocos
    out = np.zeros(n)
    blk = 2400
    for b in range(0, n, blk):
        k = b / n
        fc = cutoff_from * (cutoff_to / cutoff_from) ** k
        seg = s[max(0, b - 4000): b + blk]
        out[b:b + blk] = lp(seg, fc)[-len(s[b:b + blk]):]
    e = np.minimum(1, t / 0.4) * np.clip(1 - np.maximum(0, t - dur) / 0.6, 0, 1)
    return out * e


def kick(vel=1.0):
    n = int(SR * 0.35)
    t = np.arange(n) / SR
    f = 45 + 75 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * vel


def snap(vel=1.0):
    n = int(SR * 0.18)
    t = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 1200, 5200) * np.exp(-t * 32)
    return s * vel


def shaker(vel=1.0):
    n = int(SR * 0.08)
    t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 6500) * np.exp(-t * 55) * np.minimum(1, t / 0.006) * vel


def sub(note, dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * midi(note) * t)
    return s * np.minimum(1, t / 0.02) * np.clip((dur - t) / 0.08, 0, 1)


# ---------- efeitos (foley sintético) ----------
def whoosh(dur, f0, f1, vel=1.0):
    n = int(SR * dur)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 1200
    for b in range(0, n, blk):
        k = b / n
        fc = f0 * (f1 / f0) ** k
        seg = noise[max(0, b - 3000): b + blk]
        out[b:b + blk] = bp(seg, fc * 0.7, min(fc * 1.5, 20000))[-len(noise[b:b + blk]):]
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return out * e * vel


def thock(vel=1.0):
    """O feed parando: madeira grave + clique."""
    n = int(SR * 0.4)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 150 * t) * np.exp(-t * 22)
    click = hp(rng.standard_normal(n), 3000) * np.exp(-t * 300)
    return (body + 0.4 * click) * vel


def flick(vel=1.0):
    """Cartão encaixando: papel curto."""
    n = int(SR * 0.09)
    t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 2500, 9000) * np.exp(-t * 70) * vel


def clip_metal(vel=1.0):
    """O crachá chegando: presilha de metal."""
    n = int(SR * 0.6)
    t = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
            for f, a, d in ((2140, 1, 14), (3410, .6, 18), (5230, .4, 24), (7710, .25, 30)))
    return s * np.minimum(1, t / 0.001) * vel


# ---------- arranjo ----------
# acordes por compasso (notas MIDI). Ré maior: G, A, D, Bm, G, D.
CHORDS = [
    [55, 59, 62, 66, 69],      # Gmaj9
    [57, 61, 64, 66, 71],      # A6/9
    [50, 57, 61, 64, 66],      # Dmaj9   <- o feed para (4,8 s)
    [47, 54, 57, 61, 62],      # Bm(add9)
    [55, 59, 62, 66],          # Gmaj7   <- chamada (9,6 s)
    [50, 57, 62, 64, 66, 69],  # Dmaj9 final (12,0 s)
]
ROOTS = [43, 45, 38, 35, 43, 38]
ARP = [74, 78, 81, 76, 74, 69, 71, 76]

for bar, ch in enumerate(CHORDS):
    t0 = bar * BAR
    if bar < 2:
        place(pad(ch, BAR, 500 + bar * 500, 900 + bar * 2600), t0, 0.18)
    elif bar < 5:
        place(pad(ch, BAR, 2600, 3400), t0, 0.16)
    else:
        place(pad(ch, BAR + 0.6, 3000, 1200), t0, 0.17)

# problema: pluck em colcheias, vira semicolcheia no compasso 2 (o feed acelera)
for i in range(16):
    t = i * BEAT / 2
    note = ARP[i % 8] - (0 if i < 8 else -2)
    place(pluck(note, 0.5 + 0.2 * (i % 2 == 0)), t, 0.32, pan=(-0.35 if i % 2 else 0.35))
for i in range(8):
    t = BAR + BEAT * 2 + i * BEAT / 4
    place(pluck(ARP[(i * 3) % 8] + 2, 0.45), t, 0.24, pan=0.5 * np.sin(i))
for i in range(16):
    place(shaker(0.5 + 0.4 * (i % 2)), BAR + i * BEAT / 4, 0.10)

# produto e chamada: piano elétrico, baixo, bateria leve
stab = [0, 1.5, 2.5]  # tempos dentro do compasso
for bar in range(2, 6):
    t0 = bar * BAR
    ch = CHORDS[bar]
    hits = stab if bar < 5 else [0]
    for b in hits:
        dur = BEAT * (1.4 if b == 0 else 0.8) if bar < 5 else 2.6
        for k, note in enumerate(ch[1:]):
            place(keys(note + 12, dur, 0.9 if b == 0 else 0.6), t0 + b * BEAT + k * 0.012, 0.11,
                  pan=-0.3 + 0.15 * k)
    if bar < 5:
        place(sub(ROOTS[bar], BAR * 0.95), t0, 0.30)
    else:
        place(sub(ROOTS[bar], 2.6) * np.exp(-np.arange(int(SR * 2.6)) / SR * 1.2), t0, 0.30)

for bar in range(2, 4):
    t0 = bar * BAR
    for b in range(4):
        if b in (0, 2):
            place(kick(1.0), t0 + b * BEAT, 0.55)
        else:
            place(snap(0.9), t0 + b * BEAT, 0.16, pan=0.1)
    for i in range(16):
        place(shaker(0.5 + 0.5 * (i % 2)), t0 + i * BEAT / 4, 0.09, pan=0.4)
    for i in range(8):
        place(pluck(ARP[(i + bar) % 8], 0.35), t0 + i * BEAT / 2 + BEAT / 4, 0.17,
              pan=(-0.5 if i % 2 else 0.5))
# chamada: só kick no 1 e shaker leve, para a fala respirar
place(kick(0.8), 4 * BAR, 0.5)
place(kick(0.7), 4 * BAR + 2 * BEAT, 0.42)
for i in range(8):
    place(shaker(0.6), 4 * BAR + i * BEAT / 2, 0.06, pan=0.4)
place(kick(0.6), 5 * BAR, 0.45)
for i, note in enumerate([81, 78, 74, 69]):
    place(pluck(note, 0.5), 5 * BAR + 0.6 + i * BEAT / 2, 0.16, pan=0.3 - 0.2 * i)

# efeitos casados com a imagem (segundos absolutos = frame / 30)
place(whoosh(0.9, 900, 5200, 0.9), 0.10, 0.10, pan=-0.2)       # feed começa a correr
place(whoosh(1.7, 500, 9000, 1.0), 3.1, 0.15)                   # feed acelera até parar
place(thock(1.0), 4.8, 0.50)                                     # o feed para
for k, t in enumerate((7.2, 7.8, 8.4, 9.0)):                     # cartões encaixando
    place(flick(1.0), t, 0.20, pan=(-0.3 if k % 2 else 0.3))
place(whoosh(0.7, 4000, 600, 0.9), 9.55, 0.10)                  # cartões caem
place(clip_metal(1.0), 10.32, 0.07, pan=0.05)                    # crachá chega
place(flick(0.8), 11.4, 0.14)                                     # preço abre
place(clip_metal(0.6), 12.0, 0.035, pan=-0.1)                     # botão do WhatsApp

# ---------- reverb, mixagem, loudness ----------
def reverb(x, seconds=1.6, seed=1):
    r = np.random.default_rng(seed)
    n = int(SR * seconds)
    t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 3.2)
    ir = lp(ir, 6000)
    ir /= np.sqrt(np.sum(ir ** 2))
    return fftconvolve(x, ir)[: len(x)]


L = L + 0.22 * reverb(L, seed=1)
R = R + 0.22 * reverb(R, seed=2)
L, R = hp(L, 30), hp(R, 30)

fade = int(SR * 0.25)
w = np.ones(N)
w[-fade:] = np.linspace(1, 0, fade) ** 2
L, R = L * w, R * w

stereo = np.stack([L, R], axis=1)
meter = pyln.Meter(SR)
target = -14.5
for _ in range(3):
    lufs = meter.integrated_loudness(stereo)
    stereo *= 10 ** ((target - lufs) / 20)
    peak = np.max(np.abs(stereo))
    ceil = 10 ** (-1.5 / 20)
    if peak > ceil:  # limitador suave
        stereo = np.tanh(stereo / ceil * 0.9) * ceil / np.tanh(0.9)
print(f"LUFS {meter.integrated_loudness(stereo):.1f}  pico {20*np.log10(np.max(np.abs(stereo))):.1f} dBFS")

from scipy.io import wavfile
out = sys.argv[1] if len(sys.argv) > 1 else "public/audio/trilha.wav"
wavfile.write(out, SR, (np.clip(stereo, -1, 1) * 32767).astype(np.int16))
print("ok", out)
