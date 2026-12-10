"""Inside Out soundtrack: narration + soft procedural sound effects + a quiet music bed, all made here with numpy.
No samples, no AI audio, no downloads.

  python3 tools/mix.py [project=.]          → data/mix.wav (48 kHz stereo)

Reads data/cues.json (node tools/capture.mjs cues), data/narration.wav if it exists (voice.py or words.py --audio),
and script.json "music": "bed" (the procedural score, default) · "none" · "audio/your-track.mp3" (your own royalty-free
track, any format ffmpeg reads). The music ducks under the voice.

Sound rules (STYLE.md): every effect is soft and rounded, nothing above ~5 kHz, no ticks / hats / glitches / beeps.
Cue types: growl whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm  (+ gain, dur)
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
SR = 48000
rng = np.random.default_rng(11)
cj = json.loads((P / 'data/cues.json').read_text())
script = json.loads((P / 'script.json').read_text())
DUR = float(cj['duration'])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 100) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), f1 / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=None):
    """attack a seconds then exponential release over the rest"""
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    rest = n - na; e[na:] = np.exp(-np.linspace(0, r or 5, rest)) if rest > 0 else 1; return e
def sweep(f0, f1, d, shape='exp'):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def noise(d): return rng.standard_normal(int(d * SR))


# ---------- the effects ----------
def whoosh(d=0.38, **_):
    n = noise(d); lo, hi = lp(n, 500), lp(n, 2200)
    k = np.sin(np.pi * np.linspace(0, 1, len(n))); x = (lo * (1 - k) + hi * k) * k ** 1.5
    return x / (np.abs(x).max() + 1e-9) * 0.5
def slide(d=1.0, **_):
    n = lp(noise(d), 700); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return n / (np.abs(n).max() + 1e-9) * e * 0.35 + sweep(260, 120, d) * e * 0.08
def pop(**_): x = sweep(560, 240, 0.11) * env(int(0.11 * SR), 0.002, 6); return lp(x, 3000) * 0.7
def plop(**_): x = sweep(700, 180, 0.14) * env(int(0.14 * SR), 0.002, 5); return lp(x, 2500) * 0.6
def gulp(**_):
    a = sweep(320, 140, 0.16) * env(int(0.16 * SR), 0.01, 4); b = sweep(240, 90, 0.2) * env(int(0.2 * SR), 0.01, 4)
    x = np.concatenate([a, np.zeros(int(0.04 * SR)), b]); return lp(x, 1800) * 0.8
def boing(**_):
    d = 0.42; t = tt(d); f = 200 * (1 + 0.6 * t / d) * (1 + 0.08 * np.sin(2 * np.pi * 18 * t))
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.004, 4), 2000) * 0.55
def bubbles(d=2.0, **_):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 7)):
        st = rng.integers(0, max(1, len(x) - int(0.08 * SR))); f = rng.uniform(380, 900); b = sweep(f, f * 1.6, 0.06) * env(int(0.06 * SR), 0.003, 5)
        x[st:st + len(b)] += b * rng.uniform(0.2, 0.5)
    return lp(x, 2500) * 0.5
def sizzle(d=1.0, **_):
    n = bp(noise(d), 1800, 4500); crack = (rng.random(len(n)) < 0.002).astype(float); crack = lp(crack, 300) * 40
    e = np.minimum(1, np.linspace(0, 6, len(n))) * np.linspace(1, 0.2, len(n)); return n * (0.4 + crack) * e * 0.12
def sparkle(d=1.2, **_):
    notes = [784, 880, 1047, 1175, 1319, 1568]; x = np.zeros(int(d * SR) + SR // 2)
    for k, f in enumerate(notes):
        st = int(k * d / len(notes) * SR); n = int(0.4 * SR); t = tt(0.4)
        x[st:st + n] += (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(n, 0.004, 6) * 0.22
    return lp(x, 4500)
def thud(**_):
    d = 0.35; t = tt(d); x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * env(len(t), 0.002, 7)
    return x * 0.9 + lp(noise(d), 220) * env(len(t), 0.001, 12) * 0.3
def slam(**_):
    d = 0.5; t = tt(d); x = np.sin(2 * np.pi * (60 + 60 * np.exp(-t * 25)) * t) * env(len(t), 0.002, 6)
    return np.tanh(1.6 * (x + lp(noise(d), 1200) * env(len(t), 0.001, 10) * 0.6)) * 0.9
def tock(**_): d = 0.09; t = tt(d); return (np.sin(2 * np.pi * 420 * t) + 0.3 * np.sin(2 * np.pi * 840 * t)) * env(len(t), 0.001, 9) * 0.35
def zip_(**_):
    d = 0.32; n = bp(noise(d), 400, 3000); k = np.linspace(0, 1, len(n))
    return (n / (np.abs(n).max() + 1e-9) * 0.35 + sweep(300, 1100, d) * 0.12) * np.sin(np.pi * k) ** 1.2
def alarm(d=2.0, **_):
    x = np.zeros(int(d * SR)); one = np.sin(2 * np.pi * 150 * tt(0.22)) * env(int(0.22 * SR), 0.02, 5)
    for st in np.arange(0, d - 0.25, 0.5): i = int(st * SR); x[i:i + len(one)] += one
    return lp(x, 900) * 0.55

def inhale(d=1.0, **_):
    n = bp(noise(d), 300, 2600); k = np.linspace(0, 1, len(n)); e = np.sin(np.pi * np.minimum(1, k * 1.15)) ** 1.5 * (0.6 + 0.4 * k)
    return n / (np.abs(n).max() + 1e-9) * e * 0.5
def heartbeat(**_):
    one = lambda d, f: np.sin(2 * np.pi * f * tt(d)) * env(int(d * SR), 0.004, 7)
    x = np.concatenate([one(0.16, 58), np.zeros(int(0.09 * SR)), one(0.2, 52) * 0.75]); return lp(x, 300) * 1.0

def growl(d=1.3, **_):
    t = tt(d); k = t / d
    f = 88 - 34 * k + 9 * np.sin(2 * np.pi * 3 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph)
    am = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * (6 + 5 * k) * t + 2 * np.sin(2 * np.pi * 1.7 * t)))
    g = bp(noise(d), 160, 900); g = g / (np.abs(g).max() + 1e-9)
    gur = g * (0.45 + 0.55 * np.sin(2 * np.pi * 11 * t + 4 * np.sin(2 * np.pi * 2.3 * t)) ** 2)
    e = np.sin(np.pi * np.clip(k * 1.05, 0, 1)) ** 0.7
    return lp((tone / 2.1 * am + gur * 0.9) * e, 1400)

def tune(d=3.0, off=0.0, **_):
    """a child's little 'la la' phrase (original 8 notes). off = 0 sweet and true, 1 = wobbly and out of tune"""
    notes = [0, 4, 7, 4, 2, 5, 9, 7]; rg = np.random.default_rng(5); out = np.zeros(int(d * SR)); step = 0.38; t0 = 0.0
    for i in range(int(d / step)):
        cents = off * rg.uniform(-130, 150)
        f = 220 * 2 ** ((notes[i % 8] + 12 + cents / 100) / 12); nd = step * 0.96; t = tt(nd)
        vib = 1 + (0.008 + 0.02 * off) * np.sin(2 * np.pi * 5.3 * t + i)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        tone = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph)
        sg = lp(tone * env(len(t), 0.03, 3.0), 2600) * 0.5; j = int(t0 * SR); out[j:j + len(sg)] += sg[:max(0, len(out) - j)]; t0 += step
    return out
def chew(d=1.1, **_):
    t = tt(d); n = bp(noise(d), 300, 1800); am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (24 - 15 * t / d) * t)); return lp(n * am * (1 - t / d) ** 0.5, 2500)
def poweroff(**_):
    d = 0.7; x = sweep(190, 48, d) * env(int(d * SR), 0.002, 4); return lp(x, 900)
def crackle(d=1.0, **_):
    n = noise(d); imp = (rng.random(len(n)) > 0.9985).astype(float) * 1.0; x = lp(n * 0.05 + lp(imp * rng.standard_normal(len(n)), 4000) * 2, 4500); return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 0.5

FX = dict(tune=tune, chew=chew, poweroff=poweroff, crackle=crackle, growl=growl, inhale=inhale, heartbeat=heartbeat, whoosh=whoosh, slide=slide, pop=pop, plop=plop, gulp=gulp, boing=boing, bubbles=bubbles, sizzle=sizzle,
          sparkle=sparkle, thud=thud, slam=slam, tock=tock, zip=zip_, alarm=alarm)
LEVEL = dict(growl=-8, inhale=-15, heartbeat=-8, whoosh=-17, slide=-19, pop=-14, plop=-15, gulp=-11, boing=-15, bubbles=-21, sizzle=-18, sparkle=-17,
             thud=-11, slam=-9, tock=-18, zip=-14, alarm=-17, tune=-17, chew=-10, poweroff=-9, crackle=-15)


# ---------- the music bed: soft pad + plucked arpeggio, 100 BPM, I–vi–IV–V ----------
def music_bed():
    bpm = 100; beat = 60 / bpm; bar = beat * 4
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    x = np.zeros(N)
    nb = int(np.ceil(DUR / bar)) + 1
    for b in range(nb):
        ch = chords[b % 4]; st = int(b * bar * SR); n = int(bar * SR)
        if st >= N: break
        t = tt(bar); e = np.minimum(1, t / 0.4) * np.minimum(1, (bar - t) / 0.4)
        pad = sum(np.sin(2 * np.pi * f / 2 * t) + 0.25 * np.sin(2 * np.pi * f * t) for f in ch) * e * 0.10
        x[st:st + n] += pad[:max(0, min(n, N - st))]
        for k in range(8):                                                       # eighth-note pluck arpeggio
            f = ch[[0, 1, 2, 1, 2, 0, 1, 2][k]] * (2 if k % 4 == 2 else 1); ps = st + int(k * beat / 2 * SR); pn = int(0.5 * SR)
            if ps + pn >= N: continue
            pt = tt(0.5); pl = (np.sin(2 * np.pi * f * pt) + 0.35 * np.sin(4 * np.pi * f * pt)) * env(pn, 0.003, 7) * 0.12
            x[ps:ps + pn] += pl
    x = lp(x, 3200)
    fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_tension():
    """low drone + slow minor pulse, for mysterious / tense explainers (script.json "music": "tension")"""
    t = np.arange(N) / SR; x = np.zeros(N)
    for f, g in [(55, 0.5), (82.4, 0.3), (110, 0.2), (130.8, 0.12)]: x += np.sin(2 * np.pi * f * t + np.sin(t * 0.3) * 0.5) * g
    x *= 0.55 + 0.45 * np.sin(2 * np.pi * t / 8) ** 2
    beat = 60 / 84; ping = lambda f: (np.sin(2 * np.pi * f * tt(1.2)) + 0.3 * np.sin(4 * np.pi * f * tt(1.2))) * env(int(1.2 * SR), 0.01, 5)
    seq = [220.0, 261.6, 196.0, 174.6]
    for k in range(int(DUR / (beat * 2))):
        i = int(k * beat * 2 * SR); pg = ping(seq[(k // 2) % 4]) * 0.35
        if i + len(pg) < N: x[i:i + len(pg)] += pg
    x = lp(x, 2200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def ks(f, d, g=0.997, bright=6000, amp=1.0):
    """Karplus-Strong plucked string (f Hz, d seconds): the tumbi / tanpura voice. Pure numpy/scipy, no samples."""
    L = int(round(SR / f)); n = int(d * SR)
    x = np.zeros(n); x[:L] = lp(rng.uniform(-1, 1, L), bright, 1)
    a = np.zeros(L + 2); a[0] = 1; a[L] -= g * 0.5; a[L + 1] -= g * 0.5
    y = signal.lfilter([1.0], a, x)
    return y / (np.abs(y).max() + 1e-9) * amp

def music_punjabi():
    """Original Punjabi-folk-style bed (script.json "music": "punjabi"): tanpura-like drone on D, a plucked tumbi-style riff in the
    D Kafi (Dorian) scale, and a soft dhol groove at 104 BPM (dagga thumps + light tilli taps). Synthesised here, no samples, no tune
    borrowed from any song."""
    bpm = 104; step = 60 / bpm / 4; bar = step * 16
    x = np.zeros(N)
    def put(sig, t0, g=1.0):
        i = int(t0 * SR)
        if 0 <= i < N: n = min(len(sig), N - i); x[i:i + n] += sig[:n] * g
    # tanpura drone: Pa (A3), Sa (D4), Sa, low Sa (D3), one cycle every 4 steps of 2 beats
    cyc = 60 / bpm * 4.0                                  # one full pluck cycle of the four strings (~2.3 s)
    for k in range(int(DUR / cyc) + 2):
        for j, f in enumerate([220.0, 293.66, 293.66, 146.83]):
            put(ks(f, 3.4, g=0.9985, bright=5000), k * cyc + j * cyc / 4, 0.17)
    # tumbi riff, D Kafi: D4 293.66 E4 329.63 F4 349.23 G4 392 A4 440 B4 493.88 C5 523.25 D5 587.33 E5 659.25
    N_ = dict(D4=293.66, E4=329.63, F4=349.23, G4=392.0, A4=440.0, B4=493.88, C5=523.25, D5=587.33, E5=659.25)
    A = [(0, 'A4'), (2, 'D5'), (3, 'C5'), (4, 'A4'), (6, 'G4'), (8, 'A4'), (10, 'C5'), (11, 'A4'), (12, 'G4'), (14, 'F4'), (15, 'G4')]
    B = [(0, 'A4'), (2, 'D5'), (3, 'E5'), (4, 'D5'), (6, 'C5'), (8, 'A4'), (10, 'G4'), (11, 'A4'), (12, 'C5'), (14, 'A4')]
    Cc = [(0, 'D5'), (2, 'C5'), (4, 'A4'), (6, 'G4'), (8, 'F4'), (10, 'G4'), (12, 'A4'), (14, 'D4')]
    phrases = [A, B, A, Cc]
    for b in range(int(DUR / bar) + 2):
        for st, nm in phrases[b % 4]:
            f = N_[nm]; pl = ks(f, 0.55, g=0.992, bright=7000)
            pl = pl + 0.25 * lp(pl * np.sin(2 * np.pi * f * 2 * tt(len(pl) / SR)), 4500)
            put(pl, b * bar + st * step, 0.34)
    # dhol: dagga (bass) + tilli (light taps)
    def dagga():
        d = 0.3; t = tt(d); f = 62 + 70 * np.exp(-t * 28)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 7) + 0.25 * lp(noise(d), 400) * env(len(t), 0.001, 14)) * 0.9
    def tilli():
        d = 0.07; return lp(bp(noise(d), 1400, 3800), 3800) * env(int(d * SR), 0.001, 12) * 0.5
    dag, til = dagga(), tilli()
    for b in range(int(DUR / bar) + 2):
        for st in (0, 5, 8, 11): put(dag, b * bar + st * step, 0.55 if st in (0, 8) else 0.4)
        for st in (2, 4, 6, 7, 10, 12, 14, 15): put(til, b * bar + st * step, 0.22 if st % 4 else 0.3)
    x = lp(x, 5200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.8 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def music_folk90():
    """Original Punjabi-folk-style bed on a beat grid (script.json "music": "folk90", "bpm", "lead" = time of beat 0).
    Sections follow the video: a light verse (drone, soft tumbi riff, light dhol), a 2-beat build (drum roll + riser + a dropout),
    the chorus drop (full dhol groove, clap, shaker, louder riff), a calmer last chunk and a closing hit. D Kafi (D minor / dorian),
    Karplus-Strong strings and synthesised drums, no samples, no tune taken from any song."""
    bpm = float(script.get('bpm', 90)); beat = 60 / bpm; step = beat / 4; t0 = float(script.get('lead', 0.4))
    b_build, b_drop, b_cta, b_end = 26, 28, 44, 50
    x = np.zeros(N)
    def put(sig, t, g=1.0):
        i = int(t * SR)
        if 0 <= i < N: n = min(len(sig), N - i); x[i:i + n] += sig[:n] * g
    T_ = lambda b: t0 + b * beat
    nt = dict(A3=220.0, C4=261.63, D4=293.66, F4=349.23, G4=392.0, A4=440.0, C5=523.25, D5=587.33, F5=698.46)
    # tanpura-like drone, one four-string cycle per two beats-pair (about 2.7 s)
    cyc = beat * 4
    for k in range(int(DUR / cyc) + 2):
        for j, f in enumerate([220.0, 293.66, 293.66, 146.83]): put(ks(f, 3.6, g=0.9985, bright=5000), T_(0) + k * cyc + j * cyc / 4, 0.16)
    def pluck(nm, t, g, grace=False):
        f = nt[nm]; pl = ks(f, 0.5, g=0.991, bright=7500)
        pl = pl + 0.25 * lp(pl * np.sin(2 * np.pi * f * 2 * tt(len(pl) / SR)), 4500)
        if grace:                                                     # tiny slide-in from the scale note below
            lo = {'D5': 'C5', 'C5': 'A4', 'A4': 'G4', 'G4': 'F4', 'F4': 'D4'}.get(nm)
            if lo: put(ks(nt[lo], 0.12, g=0.98, bright=6000), t - 0.05, g * 0.45)
        put(pl, t, g)
    verse = [[(0, 'A4'), (3, 'C5'), (6, 'A4'), (8, 'G4'), (11, 'A4'), (14, 'F4')], [(0, 'G4'), (3, 'A4'), (6, 'G4'), (8, 'F4'), (11, 'G4'), (14, 'A4')]]
    chorus = [[(0, 'D5'), (2, 'D5'), (3, 'C5'), (4, 'A4'), (6, 'A4'), (7, 'G4'), (8, 'A4'), (10, 'C5'), (12, 'A4'), (14, 'G4'), (15, 'F4')],
              [(0, 'G4'), (2, 'G4'), (3, 'A4'), (4, 'C5'), (6, 'C5'), (7, 'D5'), (8, 'C5'), (10, 'A4'), (12, 'G4'), (14, 'A4'), (15, 'G4')]]
    for bar in range(0, 13):
        b0 = bar * 4
        for st, nm in (verse[bar % 2] if b0 < b_build else chorus[bar % 2] if b_drop <= b0 < b_end else []):
            bb = b0 + st / 4; t = T_(bb)
            if b0 < b_build:
                if bb < b_build: pluck(nm, t, 0.2)
            elif bb < b_end:
                if b0 < b_cta: pluck(nm, t, 0.36, grace=st in (0, 8))
                else: pluck(nm, t, 0.3)
    # drums
    def dagga():
        d = 0.3; t = tt(d); f = 62 + 70 * np.exp(-t * 28)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 7) + 0.25 * lp(noise(d), 400) * env(len(t), 0.001, 14)) * 0.9
    def tilli(): d = 0.07; return lp(bp(noise(d), 1400, 3800), 3800) * env(int(d * SR), 0.001, 12) * 0.5
    def clap():
        d = 0.16; body = lp(bp(noise(d), 900, 3200), 3600) * env(int(d * SR), 0.001, 9)
        return body * 0.7
    def tun(): d = 0.4; t = tt(d); return np.sin(2 * np.pi * 73.4 * t * (1 + 0.15 * np.exp(-t * 20))) * env(len(t), 0.002, 6) * 0.8
    def shaker(): d = 0.05; return lp(bp(noise(d), 3500, 5200), 5200) * env(int(d * SR), 0.001, 14) * 0.3
    def crash(): d = 1.4; return lp(hp(noise(d), 900), 5000) * env(int(d * SR), 0.002, 3.2) * 0.5
    dag, til, clp, tn, shk = dagga(), tilli(), clap(), tun(), shaker()
    for bar in range(0, 13):
        b0 = bar * 4
        if b0 < b_build - 2 and b0 + 4 <= b_build + 2:
            for st in (0, 8): put(dag, T_(b0 + st / 4), 0.36)
            for st in (4, 12): put(til, T_(b0 + st / 4), 0.16)
            for st in (2, 6, 10, 14): put(til, T_(b0 + st / 4), 0.08)
        elif b_drop <= b0 < b_end:
            for st in (0, 3, 6, 8, 11, 14): put(dag, T_(b0 + st / 4), 0.6 if st in (0, 8) else 0.42)
            for st in (2, 4, 5, 7, 10, 12, 13, 15): put(til, T_(b0 + st / 4), 0.26 if st % 4 else 0.32)
            for st in (0, 8): put(tn, T_(b0 + st / 4), 0.5)
            if b0 < b_cta:
                for st in (4, 12): put(clp, T_(b0 + st / 4), 0.5)
                for st in range(16): put(shk, T_(b0 + st / 4), 0.5 if st % 4 == 2 else 0.25)
    # bars 6.5 to 7: the last verse bar (beats 24-26) keeps the light groove, then the build
    for st in (0, 8): put(dag, T_(24 + st / 4), 0.36)
    for st in (4, 12): put(til, T_(24 + st / 4), 0.16)
    # build: roll (16ths then 32nds) + riser, then a dropout right before the drop
    for k in range(4): put(til, T_(b_build + k / 4), 0.14 + 0.05 * k)
    for k in range(8): put(til, T_(b_build + 1 + k / 8), 0.3 + 0.05 * k)
    put(dag, T_(b_build), 0.45); put(dag, T_(b_build + 1), 0.5)
    d = (b_drop - b_build) * beat; r = bp(noise(d), 500, 5000) * np.linspace(0, 1, int(d * SR)) ** 2 * 0.35; put(r, T_(b_build), 1.0)
    # drop and closing hit
    put(crash(), T_(b_drop), 0.7); put(dag, T_(b_drop), 0.8); put(tn, T_(b_drop), 0.7)
    put(crash(), T_(b_end), 0.5); put(dag, T_(b_end), 0.7); put(tn, T_(b_end), 0.6); pluck('D5', T_(b_end), 0.4); pluck('A4', T_(b_end), 0.3)
    mask = np.ones(N); i0 = int((T_(b_drop) - 0.14) * SR); i1 = int(T_(b_drop) * SR); mask[i0:i1] = 0        # dropout before the drop
    mask[i0 - int(0.02 * SR):i0] = np.linspace(1, 0, int(0.02 * SR))
    x = lp(x * mask, 5200); fade = np.ones(N); fo = int(1.5 * SR); fade[-fo:] = np.linspace(1, 0, fo); fi = int(0.2 * SR); fade[:fi] *= np.linspace(0, 1, fi)
    return x / (np.abs(x).max() + 1e-9) * fade

def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64); return a


mix = np.zeros((N, 2))
# voice
vf = P / 'data/narration.wav'
voice = None
if vf.exists():
    v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
    rms = np.sqrt(np.mean(voice ** 2) + 1e-12); voice *= db(-19) / rms
    mix += voice
# music
mus = script.get('music', 'bed')
if mus and mus != 'none':
    m = music_bed() if mus == 'bed' else music_tension() if mus == 'tension' else music_punjabi() if mus == 'punjabi' else music_folk90() if mus == 'folk90' else None
    if m is None:
        a = load_audio(P / mus)[:N]; m = np.zeros(N); m[:len(a)] = a.mean(1); m /= np.abs(m).max() + 1e-9
    m = np.stack([m, m], 1) * db(-24 if voice is not None else -20)
    if voice is not None:                                                        # duck under the voice
        lev = np.abs(voice.mean(1)); lev = signal.lfilter([1 - 0.9995], [1, -0.9995], lev); lev /= lev.max() + 1e-9
        m *= (1 - 0.55 * np.clip(lev * 3, 0, 1))[:, None]
    mix += m
# effects
for c in cj['cues']:
    fn = FX.get(c['type'])
    if not fn: print('unknown cue type, skipped:', c['type']); continue
    kw = {k: v for k, v in c.items() if k not in ('t', 'type', 'gain', 'pan', 'dur')}
    if c.get('dur'): kw['d'] = c['dur']
    x = fn(**kw)
    x = lp(x, 5000) * db(LEVEL[c['type']]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
    i = int(c['t'] * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: pan = c.get('pan', 0.0); mix[i:i + n, 0] += x[:n] * (1 - max(0, pan)); mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))
# master: gentle soft-clip, peak -1 dBFS
mix = np.tanh(mix * 1.2) / 1.2
mix *= db(-1) / (np.abs(mix).max() + 1e-9)
wavfile.write(P / 'data/mix.wav', SR, (mix * 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues")
