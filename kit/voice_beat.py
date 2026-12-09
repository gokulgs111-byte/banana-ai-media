"""ElevenLabs narration -> beat-locked narration for rhythmic / chant videos.

Usage: python3 kit/voice_beat.py <project> <narration.mp3> <words.json>
  words.json = list of [start, end] pairs, one per whitespace-separated script word of the lines that have no "src"
               (copy them from creative_get_flow_run_status -> media[0].words).

script.json (top level): "bpm": 90, "lead": 0.4 (seconds of silence before beat 0), "endBeats": 2 (silent beats after the last line),
                         "outro": 0.4 (seconds after that).
Each line: {"text", "caps", and optionally
   "src": k        reuse the audio of line k (a repeated chorus costs no extra characters; the text must be identical),
   "beats": n      slot length in beats (the line starts where the previous slot ended),
   "pre": n        beats of silence before this slot (a build / break),
   "anchors": {"0": 0, "3": 1.5}   word index -> beat offset inside the slot. The words from an anchor up to the next anchor are
                   one chunk, cut out of the voice and placed with its first sound exactly on that beat. A chunk is only sped up
                   (up to 1.3x) when it would run into the next one. No anchors = the whole line is one chunk, sped up or slowed
                   down (0.85x to 1.25x) to fill its slot; "beats" is then chosen automatically (even number) if missing.}
Writes data/narration.wav (24 kHz mono), data/lines.json (adds bpm, t0, per-line slot start/end), data/words.json.
Needs ffmpeg with the rubberband filter for the speed changes (pitch is kept).
"""
import json, math, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

SR = 24000
P = Path(sys.argv[1]); mp3 = sys.argv[2]; W = json.loads(Path(sys.argv[3]).read_text())
S = json.loads((P / 'script.json').read_text())
bpm = float(S.get('bpm', 90)); beat = 60.0 / bpm
t0 = float(S.get('lead', 0.4)); outro = float(S.get('outro', 0.4)); end_beats = float(S.get('endBeats', 0))
tim = [(float(w['start']), float(w['end'])) if isinstance(w, dict) else (float(w[0]), float(w[1])) for w in W]

# 1. which ElevenLabs words belong to which source line
src_of = [ln.get('src', i) for i, ln in enumerate(S['lines'])]
words_of = {}; pos = 0
for i, ln in enumerate(S['lines']):
    if 'src' in ln:
        if ln['text'].split() != S['lines'][ln['src']]['text'].split(): sys.exit(f'line {i}: text differs from its src line {ln["src"]}')
        continue
    n = len(ln['text'].split()); words_of[i] = tim[pos:pos + n]; pos += n
if pos != len(tim): sys.exit(f'word count mismatch: script uses {pos} words, ElevenLabs returned {len(tim)}')

pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, dtype=np.int16).astype(np.float64) / 32768
frame = int(0.01 * SR)
env = np.sqrt(np.convolve(x ** 2, np.ones(frame) / frame, 'same'))


def onset(t, lo=0.06, hi=0.14):
    a, b = max(0, int((t - lo) * SR)), min(len(x), int((t + hi) * SR))
    seg = env[a:b]
    if len(seg) == 0: return t
    thr = max(seg.max() * 0.12, 0.004); k = int(np.argmax(seg > thr))
    return (a + k) / SR


def tail(t_end, t_start):
    a, b = int(t_start * SR), min(len(x), int((t_end + 0.06) * SR))
    seg = env[a:b]
    if len(seg) == 0: return t_end
    thr = max(seg.max() * 0.03, 0.002); idx = np.where(seg > thr)[0]
    return (a + (idx[-1] if len(idx) else len(seg) - 1)) / SR


def stretch(sig, s):
    if abs(s - 1) < 0.02: return sig
    with tempfile.TemporaryDirectory() as d:
        fi, fo = Path(d) / 'i.wav', Path(d) / 'o.wav'
        with wave.open(str(fi), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((sig * 32767).astype(np.int16).tobytes())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(fi), '-af', f'rubberband=tempo={s:.4f}', '-ar', str(SR), str(fo)], check=True)
        return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(fo), '-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout, dtype=np.int16).astype(np.float64) / 32768


def chunk_audio(ws, a, b):
    """(samples, onset time o, natural duration) for words a..b of a line"""
    o = onset(ws[a][0]); e = tail(ws[b][1], o)
    seg = x[int(max(0, o - 0.02) * SR):int(e * SR) + 1].copy()
    nf, nt = int(0.006 * SR), int(0.014 * SR)
    seg[:nf] *= np.linspace(0, 1, nf); seg[-nt:] *= np.linspace(1, 0, nt)
    return seg, o, len(seg) / SR - 0.02


# 2. lay every line out on the beat grid
cursor = 0.0; total = 0.0
placed = []                           # (start sample, signal)
words, lines = [], []
for i, ln in enumerate(S['lines']):
    k = src_of[i]; ws = words_of[k]; nw = len(ws)
    cursor += float(ln.get('pre', 0))
    anc = {int(a): float(bo) for a, bo in ln.get('anchors', {}).items()} or {0: 0.0}
    keys = sorted(anc)
    if 'beats' in ln: nb = float(ln['beats'])
    else:                                                    # auto: even slot with the speed factor closest to 1
        nat = ws[-1][1] - ws[0][0]; best = None
        for kb in (2, 4, 6, 8, 10):
            s_ = nat / (kb * beat - 0.1); score = abs(math.log(s_)) + (5 if not 0.85 <= s_ <= 1.25 else 0)
            if best is None or score < best[0]: best = (score, kb)
        nb = best[1]
    slot0 = t0 + cursor * beat; slot1 = slot0 + nb * beat
    first = None; last = None
    for ci, a in enumerate(keys):
        b = (keys[ci + 1] - 1) if ci + 1 < len(keys) else nw - 1
        T = slot0 + anc[a] * beat
        nxt = (slot0 + anc[keys[ci + 1]] * beat) if ci + 1 < len(keys) else slot1
        seg, o, nat = chunk_audio(ws, a, b)
        window = nxt - T
        if len(keys) == 1: s = float(np.clip(nat / max(0.3, window - 0.1), 0.85, 1.25))
        else: s = float(np.clip(nat / max(0.2, window - 0.04), 1.0, 1.3))
        seg = stretch(seg, s)
        start = int((T - 0.02) * SR)
        placed.append((start, seg))
        for j in range(a, b + 1):
            ns = T + (ws[j][0] - o) / s; ne = T + (ws[j][1] - o) / s
            ns = max(ns, T); ne = min(max(ne, ns + 0.08), T + len(seg) / SR - 0.02)
            words.append({'w': S['lines'][i]['text'].split()[j], 'line': i, 's': round(ns, 3), 'e': round(ne, 3)})
        first = T if first is None else first; last = max(last or 0, T + len(seg) / SR - 0.04)
    lines.append({'i': i, 'text': ln['text'], 'start': round(first, 3), 'end': round(last, 3), 'slot': [round(slot0, 3), round(slot1, 3)], 'beat0': cursor, 'beats': nb})
    print(f"{i:2d} beat {cursor:5.1f}+{nb:g}  {slot0:6.2f}-{slot1:6.2f}  voice {first:6.2f}-{last:6.2f}  {ln['text']}")
    cursor += nb
cursor += end_beats
dur = t0 + cursor * beat + outro
y = np.zeros(int(dur * SR) + SR)
for st, seg in placed:
    st = max(0, st); y[st:st + len(seg)] += seg[:len(y) - st]
y = y[:int(dur * SR)]; y = y / (np.abs(y).max() + 1e-9) * 0.9
(P / 'data').mkdir(exist_ok=True)
with wave.open(str(P / 'data/narration.wav'), 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': S.get('voice', 'elevenlabs'), 'speed': 1.0, 'bpm': bpm, 't0': t0, 'totalBeats': cursor, 'lines': lines}, ensure_ascii=False, indent=1))
(P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False))
print(f'narration.wav {dur:.2f}s, {len(words)} words, {cursor:g} beats at {bpm:g} BPM')
