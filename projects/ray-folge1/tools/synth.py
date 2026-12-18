import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
DUR = 60.4
N = int(SR * DUR) + SR * 3
L = np.zeros(N); Rch = np.zeros(N)
rs = np.random.default_rng(7)
BAR = 17.85 / 6  # bar length so that bar 6 starts at 17.85s (drums enter with the laptop scene)
BEAT = BAR / 4

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)

def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i]
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * l
    Rch[i:i + len(sig)] += sig * gain * r

def piano(n, dur=2.5, vel=0.5):
    t = np.arange(int(SR * dur)) / SR
    f = midi(n)
    s = np.zeros_like(t)
    for h, a in enumerate([1, 0.45, 0.22, 0.12, 0.06, 0.03], 1):
        fh = f * h * (1 + 0.0004 * h * h)
        s += a * np.sin(2 * np.pi * fh * t) * np.exp(-t * (1.2 + 0.9 * h))
    env = np.minimum(t / 0.004, 1)
    return lp(s * env * vel, 4200)

def pad(notes, dur, vel=0.12):
    t = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(t)
    for n in notes:
        for d in (-0.08, 0.0, 0.07):
            f = midi(n) * 2 ** (d / 12)
            ph = rs.random() * 2 * np.pi
            s += 2 * ((f * t + ph / (2 * np.pi)) % 1) - 1
    env = np.minimum(t / 0.9, 1) * np.minimum((dur - t) / 0.8, 1)
    return lp(s * env, 750, 4) * vel / len(notes)

def bass(n, dur, vel=0.35):
    t = np.arange(int(SR * dur)) / SR
    f = midi(n)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    env = np.minimum(t / 0.01, 1) * np.exp(-t * 1.2) * np.minimum((dur - t) / 0.05, 1)
    return np.tanh(1.6 * s * env) * vel

def kick(vel=0.8):
    t = np.arange(int(SR * 0.45)) / SR
    f = 45 + 75 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7.5) * vel

def snare(vel=0.25):
    t = np.arange(int(SR * 0.3)) / SR
    n = bp(rs.standard_normal(len(t)), 900, 5000) * np.exp(-t * 16)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.4
    return (n + body) * vel

def hat(vel=0.07, open_=False):
    t = np.arange(int(SR * (0.25 if open_ else 0.06))) / SR
    return hp(rs.standard_normal(len(t)), 7000) * np.exp(-t * (12 if open_ else 70)) * vel

def tick(vel=0.06):
    t = np.arange(int(SR * 0.03)) / SR
    return bp(rs.standard_normal(len(t)), 2500, 6000) * np.exp(-t * 160) * vel

# chord tables (A minor world)
CH = {
    "Am": [57, 60, 64], "F": [53, 57, 60], "C": [52, 55, 60], "G": [55, 59, 62],
    "Dm": [50, 53, 57], "E": [52, 56, 59], "Fmaj7": [53, 57, 60, 64],
}
ROOT = {"Am": 45, "F": 41, "C": 48, "G": 43, "Dm": 38, "E": 40, "Fmaj7": 41}
# 21 bars, section per bar
prog = (["Am", "F", "Am", "F"] +            # 0-3 hook/intro: quiet
        ["Dm", "E"] +                       # 4-5 mom: tension
        ["Am", "F", "C", "G", "Am", "F", "C", "G"] +  # 6-13 action: drums
        ["F", "C"] +                        # 14-15 lift (money doubled)
        ["Dm", "E", "Am", "F"] +            # 16-19 decision: tension
        ["Am"])                             # 20 end
sec = ["intro"] * 4 + ["mom"] * 2 + ["act"] * 8 + ["lift"] * 2 + ["dec"] * 4 + ["end"]

melody = {  # simple piano motif per section (beat offset, midi note)
    "intro": [(0, 76), (1.5, 74), (2, 72), (3, 71)],
    "act": [(0, 76), (1, 72), (1.5, 74), (2.5, 72), (3, 69)],
    "lift": [(0, 79), (1, 76), (2, 77), (3, 76)],
}

for b, (ch, s) in enumerate(zip(prog, sec)):
    t0 = b * BAR
    notes = CH[ch]
    # pad always (quieter in intro)
    add(pad([n - 12 for n in notes] + [notes[0]], BAR + 0.6, 0.10 if s != "intro" else 0.08), t0, 1.0, 0.0)
    # piano arpeggio eighths
    arp = notes + [notes[1] + 12]
    for i in range(8):
        n = arp[[0, 1, 2, 3, 2, 1, 2, 3][i]] + (12 if s == "lift" else 0)
        v = 0.16 if s in ("intro", "mom", "dec", "end") else 0.13
        if s == "end" and i > 3: break
        add(piano(n, 2.2, v * (1.0 if i % 2 == 0 else 0.75)), t0 + i * BEAT / 2, 1.0, -0.3 + 0.08 * i)
    # melody
    if s in melody and (b % 2 == 0 or s == "lift"):
        for off, n in melody[s]:
            add(piano(n, 2.8, 0.2), t0 + off * BEAT, 1.0, 0.25)
    # bass
    r = ROOT[ch]
    if s in ("intro", "mom", "end"):
        add(bass(r, BAR, 0.28), t0, 1.0)
    elif s == "dec":
        for i in range(4): add(bass(r, BEAT * 0.95, 0.26), t0 + i * BEAT, 1.0)
    else:
        for i in range(8): add(bass(r if i != 7 else r + 7, BEAT / 2 * 0.9, 0.3), t0 + i * BEAT / 2, 1.0)
    # heartbeat in mom section / decision
    if s in ("mom",):
        for i in (0, 2):
            add(kick(0.55), t0 + i * BEAT); add(kick(0.35), t0 + i * BEAT + 0.22)
    # drums
    if s in ("act", "lift"):
        for i in range(4):
            if i in (0, 2) or (i == 3 and b % 2): add(kick(0.75), t0 + i * BEAT + (BEAT / 2 if i == 3 else 0))
            if i in (1, 3): add(snare(0.22), t0 + i * BEAT, 1.0, 0.1)
        for i in range(8):
            add(hat(0.06 if i % 2 else 0.035, open_=(s == "lift" and i == 7)), t0 + i * BEAT / 2, 1.0, 0.35)
    if s == "dec":
        for i in range(16): add(tick(0.05 if i % 4 else 0.08), t0 + i * BEAT / 4, 1.0, 0.4)
        if b == 19:
            add(kick(0.6), t0 + 3 * BEAT)

# reverb
irlen = int(SR * 2.4)
ti = np.arange(irlen) / SR
irL = rs.standard_normal(irlen) * np.exp(-ti * 2.6); irR = rs.standard_normal(irlen) * np.exp(-ti * 2.6)
irL = lp(irL, 5000); irR = lp(irR, 5000)
irL /= np.sqrt(np.sum(irL ** 2)); irR /= np.sqrt(np.sum(irR ** 2))
wetL = fftconvolve(L, irL)[:N]; wetR = fftconvolve(Rch, irR)[:N]
outL = L + 0.35 * wetL; outR = Rch + 0.35 * wetR
n_out = int(SR * DUR)
out = np.stack([outL[:n_out], outR[:n_out]], 1)
fade = np.ones(n_out); fo = int(SR * 2.0)
fade[-fo:] = np.linspace(1, 0, fo)
out *= fade[:, None]
out /= np.max(np.abs(out)) * 1.12
wavfile.write("deep_bed.wav", SR, (out * 32767).astype(np.int16))
print("ok", BAR, len(prog))
