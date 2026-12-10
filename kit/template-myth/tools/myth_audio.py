#!/usr/bin/env python3
"""Tirumala myth-short sound: a devotional drone bed, soft sparkle / coin / chime effects, and the final mix.
Everything is synthesised here with numpy + scipy (no samples, no downloads, no AI audio). Needs ffmpeg on PATH.

  python3 myth_audio.py bed  out.wav [--dur 60]        the drone bed alone
  python3 myth_audio.py sfx  outdir/                   every effect as a wav, plus demo.wav (all in a row)
  python3 myth_audio.py mix  <project>                 data/narration.wav + data/cues.json (+ script.json) -> data/mix.wav
  python3 myth_audio.py check file.wav                 LUFS / LRA / true peak, and the bed's partials vs the reference

The recipe (measured on the reference short, see references/sound-design.md):
  * bed   : D drone, partials 73 / 147 / 522 / 554 / 735 / 885 / 1330 / 1626 Hz at the measured levels, 0.8 Hz breathing
  * voice : active speech at the reference loudness; bed sits 20 dB under it
  * effects (cue types): chime sparkle coin coins rise swoosh bell thud | tak splash crack thunder door steps clash boom conch gong magic
    heartbeat   (aliases: whoosh=swoosh ding=chime chisel=tak footsteps=steps lightning=crack shankh=conch hit=boom axe=clash ...)
  * ambience: {"type": "amb", "kind": "rain|wind|fire|water|crowd|snow|storm", "t": 52.0, "dur": 12.0, "gain": 1.0}  (looping bed, fades in/out)
  * score   : script.json "music": "score" = D drone + four-chord pad + frame-drum pulse (78 BPM); "score": {"tempo": 78, "intensity": [[0, .5], [30, 1]]}
  * master: -14 LUFS integrated, true peak <= -2.5 dBFS, 48 kHz stereo

data/cues.json: { "duration": 94.8, "cues": [ {"t": 5.13, "type": "chime", "gain": 1.0, "dur": 1.1, "pan": 0.0}, ... ] }
script.json (optional keys): "music": "myth" (default) | "none" | "audio/track.mp3",  "bed_db": -20,  "lufs": -14
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
RNG = np.random.default_rng(7)

# ── the bed, measured on the reference: (Hz, dB relative to the 147 Hz partial, breathing rate Hz) ──────────────────
BED = [(73.2, -4.9, 0.18), (146.5, 0.0, 0.8), (521.5, -9.1, 0.06), (553.7, -10.6, 0.8),
       (735.4, -4.5, 0.8), (884.8, -21.1, 0.0), (1330.1, -9.0, 3.2), (1626.0, -18.3, 0.0)]
D_MAJ_PENT = [1174.7, 1318.5, 1480.0, 1760.0, 1975.5, 2349.3, 2637.0, 2960.0, 3520.0, 3951.1, 4698.6, 5274.0, 5919.9, 7040.0]


def db(x): return 10 ** (x / 20)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): b, a = signal.butter(o, min(f, SR / 2 - 200) / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, f0, f1, o=2): b, a = signal.butter(o, [f0 / (SR / 2), min(f1, SR / 2 - 200) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def noise(d): return RNG.standard_normal(int(d * SR))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def env(n, a=0.003, r=5.0):
    e = np.ones(n); na = max(1, min(n, int(a * SR))); e[:na] = np.linspace(0, 1, na)
    if n > na: e[na:] = np.exp(-np.linspace(0, r, n - na))
    return e
def sweep(f0, f1, d):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def ting(f, d=0.3, r=7.0, h2=0.35, h3=0.0, a=0.002):
    t = tt(d); x = np.sin(2 * np.pi * f * t) + h2 * np.sin(4 * np.pi * f * t) + h3 * np.sin(6 * np.pi * f * t)
    return x * env(len(t), a, r)


# ── the bed ──────────────────────────────────────────────────────────────────────────────────────────────────────────
def make_bed(dur):
    """stereo D drone: each partial breathes at its measured rate; L/R are detuned a hair apart for width"""
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for k, (f, g, mod) in enumerate(BED):
        for ch, det in enumerate((-0.09, 0.09)):
            ph = RNG.uniform(0, 2 * np.pi); mph = RNG.uniform(0, 2 * np.pi)
            wander = 1 + 0.06 * np.sin(2 * np.pi * 0.05 * t + RNG.uniform(0, 6.28))
            am = (1 + 0.34 * np.sin(2 * np.pi * mod * t + mph)) if mod else 1.0
            out[:, ch] += np.sin(2 * np.pi * (f + det) * t + ph) * db(g) * am * wander
    fi, fo = int(1.5 * SR), int(2.2 * SR); fade = np.ones(n); fade[:fi] = np.linspace(0, 1, fi) ** 1.5; fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
    return out * fade[:, None] / (np.abs(out).max() + 1e-9)


# ── the effects (all mono, peak-normalised; levels are set in the mix) ───────────────────────────────────────────────
def chime(d=1.4, f=1480.0, **_):
    """glassy temple-chime: 1 : 2 : 3 : 4.2 partials, slow decay. Sits on gold words and proper names."""
    t = tt(d); x = sum(np.sin(2 * np.pi * f * m * t) * g * np.exp(-t * dec) for m, g, dec in [(1, 1, 3.0), (2.0, 0.42, 4.5), (3.0, 0.2, 6.0), (4.2, 0.1, 8.0)])
    x *= np.minimum(1, t / 0.002); return norm(lp(x, 9000)) * 0.9

def sparkle(d=1.0, n=11, **_):
    """ascending shower of tiny pentatonic tings (reveals, glows, blessings)"""
    x = np.zeros(int((d + 0.5) * SR)); idx = np.sort(RNG.choice(len(D_MAJ_PENT), size=n, replace=True))
    for k, i in enumerate(idx):
        st = int((k / n) ** 0.9 * d * SR); b = ting(D_MAJ_PENT[i], 0.28, 8.0, 0.25) * (0.5 + 0.5 * RNG.random()); x[st:st + len(b)] += b
    return norm(lp(x, 9000)) * 0.9

def coin(d=0.42, **_):
    """two-note 'ching': B5 then E6, bright, slightly metallic"""
    a = ting(987.8, 0.07, 3.0, 0.5, 0.2); b = ting(1318.5, d, 6.5, 0.5, 0.25); x = np.concatenate([a, b])
    return norm(lp(x, 8000)) * 0.9

def coins(d=1.6, **_):
    """a shower of coin tings, denser toward the end (offerings, the debt, treasure)"""
    x = np.zeros(int((d + 0.5) * SR)); n = int(d * 9)
    for k in range(n):
        st = int((RNG.random() ** 0.7) * d * SR); f = RNG.choice([1318.5, 1480.0, 1760.0, 1975.5, 2349.3])
        b = ting(f, 0.24, 8.0, 0.55, 0.3) * (0.35 + 0.65 * RNG.random()); x[st:st + len(b)] += b
    return norm(lp(x, 9000)) * 0.9

def rise(d=1.0, **_):
    """riser into a reveal: band-passed noise sweeping up + a sine glide, cut off clean (put a chime/sparkle on the cut)"""
    n = int(d * SR); t = np.arange(n) / SR; k = t / d
    nz = noise(d); out = np.zeros(n); edges = np.geomspace(400, 6500, 9)
    for i in range(8):
        band = bp(nz, edges[i], edges[i + 1]); g = np.clip((k * 8 - i + 1.5) / 2, 0, 1) * np.clip((8 - (k * 8 - i)) / 2, 0, 1); out += band * g
    x = norm(out) * 0.6 + sweep(280, 1900, d) * 0.35
    return norm(x * (k ** 1.8)) * 0.9

def swoosh(d=0.36, **_):
    """soft camera-move whoosh: band-passed air, bell envelope, nothing harsh"""
    x = bp(noise(d), 1500, 7000) + 0.5 * bp(noise(d), 300, 1500); k = np.linspace(0, 1, len(x))
    return norm(x * np.sin(np.pi * k) ** 2) * 0.9

def bell(d=3.2, f=520.0, **_):
    """temple bell: inharmonic partials, long decay, a little wobble. Opens / closes the short."""
    t = tt(d); x = sum(np.sin(2 * np.pi * f * m * t) * g * np.exp(-t * dec) for m, g, dec in
                       [(1, 1, 1.3), (2.0, 0.55, 1.8), (2.76, 0.4, 2.4), (4.07, 0.22, 3.4), (5.4, 0.12, 4.6)])
    x *= (1 + 0.04 * np.sin(2 * np.pi * 5.5 * t)) * np.minimum(1, t / 0.002); return norm(lp(x, 8000)) * 0.9

def thud(d=0.45, **_):
    """soft body-fall / collapse"""
    t = tt(d); x = np.sin(2 * np.pi * (62 + 46 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 6.5) + lp(noise(d), 260) * env(len(t), 0.001, 12) * 0.35
    return norm(x) * 0.9

# ── situation effects measured/inspired by the four "Toon Puranas" reference shorts (synthesised, no samples) ──────────
def tak(d=0.22, **_):
    """chisel / hammer on wood: a dry click and a short hollow knock. Repeat it as a rhythm (tak, tak, tak)."""
    t = tt(d); x = bp(noise(d), 1600, 4200) * env(len(t), 0.0005, 70) + np.sin(2 * np.pi * (430 - 60 * t / d) * t) * env(len(t), 0.001, 30) * 0.7
    return norm(lp(x, 7000)) * 0.9

def splash(d=0.8, **_):
    """water splash: a wash of low-passed noise plus a few quick bubbles"""
    t = tt(d); x = lp(noise(d), 3200) * env(len(t), 0.004, 5.5)
    for _k in range(7):
        st = int(RNG.random() * d * 0.6 * SR); f0 = RNG.uniform(380, 900); b = sweep(f0, f0 * 2.1, 0.07) * env(int(0.07 * SR), 0.002, 6) * 0.35
        x[st:st + len(b)] += b[:max(0, len(x) - st)]
    return norm(x) * 0.9

def crack(d=0.55, **_):
    """lightning crack: a hard broadband snap, then a low grumble"""
    t = tt(d); x = hp(noise(d), 900) * env(len(t), 0.0005, 16) + lp(noise(d), 160) * env(len(t), 0.01, 5) * 0.8
    return norm(x) * 0.9

def thunder(d=3.2, **_):
    """rolling thunder: dark noise swelling and rippling away, opened by a small crack"""
    t = tt(d); rip = 0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t + 1.2 * np.sin(2 * np.pi * 0.31 * t)); x = lp(noise(d), 190, 3) * np.minimum(1, t / 0.12) * np.exp(-t * 1.15) * rip
    x[:int(0.05 * SR)] += hp(noise(0.05), 1200) * 0.5
    return norm(x) * 0.9

def door(d=1.35, **_):
    """a heavy wooden door: slow creak, then the latch thump"""
    n = int(0.95 * SR); t = np.arange(n) / SR; f = 118 + 52 * (t / 0.95) + 9 * np.sin(2 * np.pi * 7 * t)
    saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.55 + 0.45 * np.sin(2 * np.pi * 3.1 * t)); cr = bp(saw + 0.25 * noise(0.95), 260, 1700) * np.sin(np.pi * t / 0.95) ** 0.8
    out = np.zeros(int(d * SR)); out[:n] = norm(cr) * 0.55; th = thud(0.4); st = int(0.93 * SR); out[st:st + len(th)] += th[:max(0, len(out) - st)] * 0.9
    return norm(out) * 0.9

def steps(d=1.8, **_):
    """soft footsteps on stone / earth, 2.1 per second, a little uneven"""
    x = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.12:
        st = int(k * SR); b = lp(noise(0.12), 420) * env(int(0.12 * SR), 0.002, 28) * (0.55 + 0.45 * RNG.random()); x[st:st + len(b)] += b; k += 0.47 + 0.05 * RNG.random()
    return norm(x) * 0.9

def clash(d=0.9, **_):
    """metal on metal (axe, sword, spear): inharmonic ring over a bright strike"""
    t = tt(d); x = sum(np.sin(2 * np.pi * 760 * m * t) * g * np.exp(-t * dec) for m, g, dec in [(1, 1, 7), (2.76, 0.6, 9), (5.4, 0.35, 12), (8.93, 0.2, 16)])
    x = x * np.minimum(1, t / 0.001) + hp(noise(d), 2500) * env(len(t), 0.0005, 40) * 0.8
    return norm(lp(x, 10000)) * 0.9

def boom(d=1.8, **_):
    """deep cinematic impact for a reveal or a blow: falling sine plus a dark noise tail"""
    t = tt(d); x = np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 9)) / SR) * env(len(t), 0.002, 2.6) + lp(noise(d), 240) * env(len(t), 0.002, 4.0) * 0.5
    return norm(x) * 0.9

def conch(d=2.8, f=293.7, **_):
    """a temple conch (shankh): a breathy swell on D4 with a little vibrato"""
    t = tt(d); fl = f * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * t)); ph = 2 * np.pi * np.cumsum(fl) / SR
    x = sum(np.sin(m * ph) * g for m, g in [(1, 1), (2, 0.55), (3, 0.38), (4, 0.2), (5, 0.1)]) + 0.06 * bp(noise(d), 400, 3000)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 1.1)
    return norm(lp(x * a, 4200)) * 0.9

def gong(d=3.6, f=118.0, **_):
    """large temple gong: low inharmonic partials with slow beating, long decay"""
    t = tt(d); x = sum(np.sin(2 * np.pi * f * m * t + 0.4 * k) * g * np.exp(-t * dec) * (1 + 0.15 * np.sin(2 * np.pi * (0.7 + 0.3 * k) * t))
                       for k, (m, g, dec) in enumerate([(1, 1, 0.9), (1.5, 0.6, 1.2), (2.1, 0.5, 1.6), (2.9, 0.35, 2.2), (3.7, 0.25, 2.8), (5.1, 0.12, 3.6)]))
    return norm(lp(x * np.minimum(1, t / 0.004), 6000)) * 0.9

def magic(d=1.7, **_):
    """a shimmering D-major sparkle for blessings, transformations, divine speech: tremolo triad + a tiny ascending run"""
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) * g for f, g in [(587.3, 1), (740.0, 0.8), (880.0, 0.7), (1174.7, 0.5), (1480.0, 0.3)]) * (0.75 + 0.25 * np.sin(2 * np.pi * 7.5 * t)) * np.exp(-t * 2.2)
    for k, f in enumerate([1174.7, 1480.0, 1760.0, 2349.3]):
        st = int(k * 0.07 * SR); b = ting(f, 0.3, 7.0, 0.3); x[st:st + len(b)] += b * 0.5
    return norm(lp(x, 9000)) * 0.9

def heartbeat(d=1.7, **_):
    """lub-dub, lub-dub: tension (silence that is louder than words)"""
    x = np.zeros(int(d * SR)); k = 0.0
    while k < d - 0.35:
        for off, g in ((0.0, 1.0), (0.27, 0.7)):
            st = int((k + off) * SR); b = thud(0.22)[: int(0.22 * SR)] * g; x[st:st + len(b)] += b[:max(0, len(x) - st)]
        k += 0.85
    return norm(lp(x, 220, 3)) * 0.9

FX = dict(chime=chime, sparkle=sparkle, coin=coin, coins=coins, rise=rise, swoosh=swoosh, bell=bell, thud=thud,
          tak=tak, splash=splash, crack=crack, thunder=thunder, door=door, steps=steps, clash=clash, boom=boom, conch=conch, gong=gong, magic=magic, heartbeat=heartbeat)
ALIAS = dict(whoosh='swoosh', ding='chime', sparkles='sparkle', coin_shower='coins', ching='coin', riser='rise', hit='boom', impact='boom', chisel='tak',
             footsteps='steps', lightning='crack', shankh='conch', shimmer='magic', wood='tak', axe='clash', sword='clash')
# loudness of each effect in dB relative to the narration (active-speech RMS)
LEVEL = dict(chime=-10, sparkle=-13, coin=-13, coins=-15, rise=-15, swoosh=-17, bell=-8, thud=-10,
             tak=-12, splash=-14, crack=-11, thunder=-9, door=-12, steps=-19, clash=-10, boom=-9, conch=-12, gong=-10, magic=-13, heartbeat=-15)


# ── ambience layers (looping beds that run under a scene: cue {"type": "amb", "kind": "rain", "t": 52, "dur": 12}) ───────
def _fade(x, f=0.6):
    n = int(f * SR); n = min(n, len(x) // 2); w = np.ones(len(x)); w[:n] = np.linspace(0, 1, n); w[-n:] = np.linspace(1, 0, n); return x * w

def amb_rain(d):
    t = tt(d); x = hp(lp(noise(d), 9000), 900) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * t + 1.0)); return x

def amb_wind(d):
    t = tt(d); m = 0.55 + 0.3 * np.sin(2 * np.pi * 0.13 * t + 0.5) + 0.15 * np.sin(2 * np.pi * 0.41 * t); return bp(noise(d), 180, 1100, 2) * m

def amb_fire(d):
    t = tt(d); x = lp(noise(d), 230) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 0.7 * t))) * 0.5
    for _k in range(int(d * 26)):
        st = int(RNG.random() * (d - 0.05) * SR); b = bp(noise(0.03), 1200, 6500) * env(int(0.03 * SR), 0.0005, 40) * (0.3 + RNG.random()); x[st:st + len(b)] += b
    return x

def amb_water(d):
    t = tt(d); return bp(noise(d), 350, 2600, 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 5.5 * t + 3 * np.sin(2 * np.pi * 0.3 * t)))

def amb_crowd(d):
    t = tt(d); x = np.zeros(len(t))
    for k in range(14):
        f = RNG.uniform(350, 1500); am = np.clip(0.5 + 0.5 * np.sin(2 * np.pi * RNG.uniform(0.2, 0.9) * t + RNG.uniform(0, 6.28)), 0, 1) ** 1.5
        x += bp(noise(d), f, f * 1.35, 2) * am
    return x

AMB = dict(rain=amb_rain, wind=amb_wind, fire=amb_fire, water=amb_water, crowd=amb_crowd, snow=amb_wind, storm=amb_rain)
AMB_LEVEL = dict(rain=-24, wind=-26, fire=-27, water=-26, crowd=-27, snow=-27, storm=-22)   # RMS re the narration, sits under it


# ── the score: D-major drone + slow pad chords + frame-drum pulse (the four references: D major, ~78 BPM pulse, steady bass) ─
def make_score(dur, tempo=78.0, intensity=None):
    """stereo score for a story: the D drone bed, a four-chord pad (D, Bm, G, A) and a frame-drum pulse.
    intensity: [[seconds, 0..1], ...] (default: a gentle arc) scales the drum and the pad, so build-ups and calm scenes differ."""
    n = int(dur * SR); t = np.arange(n) / SR; bed = make_bed(dur)[:n]
    if intensity is None: intensity = [[0, 0.5], [dur * 0.25, 0.75], [dur * 0.6, 1.0], [dur * 0.9, 0.6], [dur, 0.4]]
    it = np.interp(t, [p[0] for p in intensity], [p[1] for p in intensity])
    beat = 60.0 / tempo; chords = [(146.8, 185.0, 220.0), (123.5, 146.8, 185.0), (98.0, 123.5, 146.8), (110.0, 138.6, 164.8)]; per = 8 * beat
    pad = np.zeros(n)
    for k in range(int(dur / per) + 1):
        a = int(k * per * SR); b = min(n, int((k + 1) * per * SR) + int(0.8 * SR))
        if a >= n: break
        tt_ = np.arange(b - a) / SR; w = np.minimum(1, tt_ / 0.9) * np.minimum(1, (per + 0.8 - tt_) / 0.9)
        for f in chords[k % 4]:
            for h, g in ((1, 1.0), (2, 0.3), (3, 0.12)): pad[a:b] += np.sin(2 * np.pi * f * h * tt_ + k) * g * w
    pad = lp(pad, 1400) / (np.abs(pad).max() + 1e-9)
    drum = np.zeros(n)
    for k in range(int(dur / beat) + 1):
        st = int(k * beat * SR)
        if st >= n: break
        if k % 4 in (0, 2):
            m = min(int(0.35 * SR), n - st); tm = np.arange(m) / SR; drum[st:st + m] += np.sin(2 * np.pi * np.cumsum(118 - 62 * (1 - np.exp(-tm * 14))) / SR) * np.exp(-tm * 11) * (1.0 if k % 4 == 0 else 0.75)
        else:
            m = min(int(0.09 * SR), n - st); drum[st:st + m] += bp(noise(m / SR), 1800, 5200) * env(m, 0.0005, 38) * 0.22
    drum = drum / (np.abs(drum).max() + 1e-9)
    out = bed.copy()
    for ch in range(2):
        out[:, ch] = bed[:, ch] * 1.0 + pad * 0.55 * (0.4 + 0.6 * it) + drum * 0.5 * np.clip((it - 0.25) / 0.6, 0, 1)
    return out / (np.abs(out).max() + 1e-9)


# ── audio io, loudness ────────────────────────────────────────────────────────────────────────────────────────────────
def load_audio(f):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64)

def save16(path, x): wavfile.write(str(path), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

def measure(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    g = lambda pat: float(re.search(pat, s).group(1))
    return dict(lufs=g(r'I:\s+(-?[\d.]+) LUFS'), lra=g(r'LRA:\s+(-?[\d.]+) LU'), tp=g(r'Peak:\s+(-?[\d.]+) dBFS'))

def speech_rms_db(x):
    """RMS (dBFS) of the active-speech frames only (frames within 30 dB of the loudest)"""
    m = x.mean(1); h = int(0.02 * SR); n = len(m) // h; fr = np.sqrt((m[:n * h].reshape(n, h) ** 2).mean(1)); ok = fr > fr.max() * db(-30)
    return 20 * np.log10(np.sqrt((fr[ok] ** 2).mean()) + 1e-9)

def bed_table(x, ref=None):
    """median-STFT partial levels (dB re the 147 Hz partial) - the stationary bed with the speech median'd away"""
    import numpy.fft as F
    m = x.mean(1) if x.ndim == 2 else x; nfft, hop = 16384, 4096
    fr = np.array([np.abs(F.rfft(m[i:i + nfft] * np.hanning(nfft))) for i in range(0, len(m) - nfft, hop)]); med = np.median(fr, 0); f = F.rfftfreq(nfft, 1 / SR)
    d = 20 * np.log10(med + 1e-12); base = d[np.argmin(abs(f - 146.5)) - 2:np.argmin(abs(f - 146.5)) + 3].max()
    return {p[0]: round(float(d[np.argmin(abs(f - p[0])) - 2:np.argmin(abs(f - p[0])) + 3].max() - base), 1) for p in BED}


# ── the mix ───────────────────────────────────────────────────────────────────────────────────────────────────────────
def mix(P):
    P = Path(P); cj = json.loads((P / 'data/cues.json').read_text()); script = json.loads((P / 'script.json').read_text()) if (P / 'script.json').exists() else {}
    dur = float(cj['duration']); N = int(dur * SR) + SR // 10
    vf = P / 'data/narration.wav'; voice = None; vdb = -20.0
    mus = script.get('music', 'myth'); bed_db = float(script.get('bed_db', -20)); lufs = float(script.get('lufs', -14))
    out = np.zeros((N, 2))
    if vf.exists():
        v = load_audio(vf)[:N]; voice = np.zeros((N, 2)); voice[:len(v)] = v
        vdb = speech_rms_db(voice); voice *= db(-20 - vdb); vdb = -20.0            # active speech at -20 dBFS RMS
        out += voice
    if mus and mus != 'none':
        if mus in ('myth', 'bed'): b = make_bed(N / SR)[:N]
        elif mus == 'score':
            sc = script.get('score', {}); b = make_score(N / SR, float(sc.get('tempo', 78)), sc.get('intensity'))[:N]; bed_db = float(script.get('bed_db', -9))
        else:
            a = load_audio(P / mus)[:N]; b = np.zeros((N, 2)); b[:len(a)] = a
        b = b / (np.sqrt((b ** 2).mean()) + 1e-9) * db(vdb + bed_db)                # bed = voice - 20 dB (RMS)
        out += b
    miss = 0
    for c in cj['cues']:
        if c['type'] == 'amb':
            kind = c.get('kind', 'wind')
            if kind not in AMB: miss += 1; print('unknown ambience, skipped:', kind); continue
            d = float(c.get('dur', 6.0)); x = _fade(AMB[kind](d), float(c.get('fade', 0.7))); x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * db(vdb + AMB_LEVEL.get(kind, -26)) * c.get('gain', 1.0)
            i = int(c['t'] * SR); n = min(len(x), N - i)
            if n > 0 and i >= 0:
                pan = c.get('pan', 0.0); out[i:i + n, 0] += x[:n] * (1 - max(0, pan)); out[i:i + n, 1] += x[:n] * (1 + min(0, pan))
            continue
        ty = ALIAS.get(c['type'], c['type'])
        if ty not in FX: miss += 1; print('unknown cue type, skipped:', c['type']); continue
        kw = {'d': c['dur']} if c.get('dur') else {}
        x = FX[ty](**kw); x = lp(x, 9000) * db(vdb + LEVEL[ty]) * c.get('gain', 1.0) / (np.abs(x).max() + 1e-9) * 0.9
        i = int(c['t'] * SR); n = min(len(x), N - i)
        if n > 0 and i >= 0: pan = c.get('pan', 0.0); out[i:i + n, 0] += x[:n] * (1 - max(0, pan)); out[i:i + n, 1] += x[:n] * (1 + min(0, pan))
    # master: gain to the target LUFS, limit true peak to -2.5 dBFS, re-aim once
    tmp = P / 'data/_mix_tmp.wav'; lim = P / 'data/_mix_lim.wav'; g = 1.0
    for _ in range(3):
        save16(tmp, np.clip(out * g, -1, 1))
        m = measure(tmp); err = lufs - m['lufs']
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(tmp), '-af', 'alimiter=limit=0.68:attack=4:release=60:level=0', str(lim)], check=True)
        m = measure(lim)
        if abs(lufs - m['lufs']) < 0.25: break
        g *= db(lufs - m['lufs'])
    lim.replace(P / 'data/mix.wav'); tmp.unlink(missing_ok=True)
    print(f"data/mix.wav: {dur:.2f} s · voice: {'yes' if voice is not None else 'NO (captions-only)'} · music: {mus} · {len(cj['cues'])} cues ({miss} skipped) · "
          f"{m['lufs']:.1f} LUFS · LRA {m['lra']:.1f} · true peak {m['tp']:.1f} dBFS")


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('bed', 'sfx', 'mix', 'check'): print(__doc__); return 1
    if a[0] == 'bed':
        d = float(a[a.index('--dur') + 1]) if '--dur' in a else 60.0; save16(a[1], make_bed(d) * 0.5); print(f'{a[1]}: {d:.0f} s drone bed')
    elif a[0] == 'sfx':
        o = Path(a[1]); o.mkdir(parents=True, exist_ok=True); demo = []
        for k, fn in FX.items():
            x = fn(); x = x / (np.abs(x).max() + 1e-9) * 0.7; save16(o / f'{k}.wav', np.stack([x, x], 1)); demo += [x, np.zeros(int(0.7 * SR))]; print(f'{k}.wav  {len(x) / SR:.2f} s')
        for k, fn in AMB.items():
            if k in ('snow', 'storm'): continue
            x = _fade(fn(4.0)); x = x / (np.abs(x).max() + 1e-9) * 0.5; save16(o / f'amb_{k}.wav', np.stack([x, x], 1)); print(f'amb_{k}.wav  4.00 s')
        sc = make_score(24.0) * 0.5; save16(o / 'score_24s.wav', sc); print('score_24s.wav  24 s (D drone + pad + frame drum)')
        d = np.concatenate(demo); save16(o / 'demo.wav', np.stack([d, d], 1))
    elif a[0] == 'mix': mix(a[1])
    else:
        x = load_audio(a[1]); print(measure(a[1])); print('bed partials (dB re 147 Hz) measured:', bed_table(x)); print('reference                         :', {p[0]: p[1] for p in BED})
    return 0


if __name__ == '__main__': sys.exit(main())
