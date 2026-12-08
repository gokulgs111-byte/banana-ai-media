"""ElevenLabs narration -> project timing files (same outputs as voice_ml.py).

Usage: python3 kit/voice_eleven.py <project> <narration.mp3> <words.json>
  words.json = the "words" array that creative_get_flow_run_status returns for the generation
               (each item has start/end in seconds), or a plain list of [start, end] pairs.
Generate the speech first with the ElevenLabs connector (creative_generate_speech, ONE generation,
generations_count 1, the whole script text joined with spaces), read the finished generation with
creative_get_flow_run_status, download media[0].url with curl, save the words array as words.json.
Writes data/narration.wav (24 kHz mono, lead silence + outro silence), data/lines.json, data/words.json.
Script words are matched to ElevenLabs words by order; the counts must be equal (the script stops if not).
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 24000
P = Path(sys.argv[1]); mp3 = sys.argv[2]; W = json.loads(Path(sys.argv[3]).read_text())
S = json.loads((P / 'script.json').read_text())
lead = float(S.get('lead', 0.4)); outro = float(S.get('outro', 0.9))
tim = [(float(w['start']), float(w['end'])) if isinstance(w, dict) else (float(w[0]), float(w[1])) for w in W]

toks = [(i, w) for i, ln in enumerate(S['lines']) for w in ln['text'].split()]
if len(toks) != len(tim):
    sys.exit(f'word count mismatch: script has {len(toks)} words, ElevenLabs returned {len(tim)}. Fix the text or match by hand.')

pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout
x = np.frombuffer(pcm, dtype=np.int16).astype(np.float64) / 32768
y = np.concatenate([np.zeros(int(lead * SR)), x, np.zeros(int(outro * SR))])
y = y / (np.abs(y).max() + 1e-9) * 0.9

words, per = [], {}
for (i, w), (s, e) in zip(toks, tim):
    rec = {'w': w, 'line': i, 's': round(lead + s, 3), 'e': round(lead + e, 3)}
    words.append(rec); per.setdefault(i, []).append(rec)
lines = []
for i, ln in enumerate(S['lines']):
    ws = per[i]; lines.append({'i': i, 'text': ln['text'], 'start': ws[0]['s'], 'end': ws[-1]['e']})
    print(f"{i:2d} {ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  {ln['text']}")
(P / 'data').mkdir(exist_ok=True)
with wave.open(str(P / 'data/narration.wav'), 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
dur = len(y) / SR
(P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': S.get('voice', 'elevenlabs'), 'speed': 1.0, 'lines': lines}, ensure_ascii=False, indent=1))
(P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False))
print(f'narration.wav {dur:.2f}s, {len(words)} words')
