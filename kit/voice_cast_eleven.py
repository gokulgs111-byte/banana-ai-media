"""Multi-voice (cast) narration with ElevenLabs -> the same project timing files as voice_eleven.py.

script.json gets two things:
  "cast":  {"narrator": {"voice": "9QYngOhb1CDYGQEqW2vL"}, "neela": {"voice": "YC7kIECPG5vM2RiP22Rd", "gain_db": 0}, ...}
           (a speaker may have "model": "eleven_v4", default eleven_v4; "gain_db" nudges that voice's loudness)
  every line has "who": "narrator" | "neela" | ...   (missing = narrator)
  optional on a line: "pause": seconds of extra silence BEFORE the line's block (default 0.22 s between blocks).

Two steps:

  python3 kit/voice_cast_eleven.py plan  <project>
      Groups the lines into BLOCKS = runs of consecutive lines with the same speaker, prints one row per block
      (voice_id, characters, the exact prompt text) and writes <project>/cast/plan.json.
      Make ONE creative_generate_speech call per block (generations_count 1, model_id eleven_v4, the block's voice_id,
      prompt = the block text). Never retry a block: a second call is charged again.

  python3 kit/voice_cast_eleven.py build <project>
      Needs, for each block N: <project>/cast/blockN.mp3 and <project>/cast/blockN.words.json
      (words.json = the "words" array of creative_get_flow_run_status for that generation, or the type "word" entries of
      creative_transcribe_audio; each item has text/start/end). Stops if any block's word count differs from the script's.
      Trims each clip to its first/last word, levels every voice to the same loudness, joins the blocks with short pauses
      and writes data/narration.wav, data/lines.json (with "who"), data/words.json.
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 24000
MODEL = 'eleven_v4'


def blocks_of(S):
    cast = S.get('cast') or {}
    out = []
    for i, ln in enumerate(S['lines']):
        who = ln.get('who', 'narrator')
        if who not in cast:
            sys.exit(f'line {i}: speaker "{who}" is not in script.json "cast"')
        if out and out[-1]['who'] == who and not ln.get('pause'):
            out[-1]['lines'].append(i)
        else:
            out.append({'who': who, 'lines': [i]})
    for n, b in enumerate(out):
        b['n'] = n
        b['voice'] = cast[b['who']]['voice']
        b['model'] = cast[b['who']].get('model', MODEL)
        b['text'] = ' '.join(S['lines'][i]['text'] for i in b['lines'])
        b['chars'] = len(b['text'])
        b['words'] = len(b['text'].split())
    return out


def plan(P, S):
    bl = blocks_of(S)
    (P / 'cast').mkdir(exist_ok=True)
    (P / 'cast/plan.json').write_text(json.dumps(bl, ensure_ascii=False, indent=1))
    for b in bl:
        print(f"block {b['n']}  {b['who']:9s} voice {b['voice']}  lines {b['lines'][0]}-{b['lines'][-1]}  {b['words']} words  {b['chars']} chars")
        print(f"   {b['text']}")
    print(f"TOTAL {len(bl)} generations, {sum(b['chars'] for b in bl)} characters")


def rms_db(x):
    m = np.abs(x) > 0.02 * (np.abs(x).max() + 1e-9)
    return 20 * np.log10(np.sqrt(np.mean(x[m] ** 2)) + 1e-9) if m.any() else -60.0


def build(P, S):
    bl = blocks_of(S)  # always derived from script.json, so text edits are honoured
    cast = S['cast']
    lead = float(S.get('lead', 0.4)); outro = float(S.get('outro', 0.9)); gap = float(S.get('block_gap', 0.22))
    clips = []
    for b in bl:
        n = b['n']; mp3 = P / f'cast/block{n}.mp3'; wj = P / f'cast/block{n}.words.json'
        if not mp3.exists() or not wj.exists():
            sys.exit(f'block {n}: missing {mp3.name} or {wj.name}')
        W = json.loads(wj.read_text())
        tim = [(float(w['start']), float(w['end'])) if isinstance(w, dict) else (float(w[0]), float(w[1])) for w in W
               if not isinstance(w, dict) or w.get('type', 'word') == 'word']
        if len(tim) != b['words']:
            sys.exit(f"block {n} ({b['who']}): script has {b['words']} words, ElevenLabs timing has {len(tim)}. Stop: do not retry the generation; fix by hand or post nothing.")
        pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(mp3), '-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1'], capture_output=True, check=True).stdout
        x = np.frombuffer(pcm, dtype=np.int16).astype(np.float64) / 32768
        t0 = max(0.0, tim[0][0] - 0.06); t1 = min(len(x) / SR, tim[-1][1] + 0.14)
        seg = x[int(t0 * SR):int(t1 * SR)].copy()
        f = int(0.015 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        clips.append({'b': b, 'seg': seg, 't0': t0, 'tim': tim})
    # level every voice to the narrator's loudness (speech-active RMS), then the per-voice gain_db nudge
    ref = rms_db(next((c['seg'] for c in clips if c['b']['who'] == 'narrator'), clips[0]['seg']))
    for c in clips:
        g = ref - rms_db(c['seg']) + float(cast[c['b']['who']].get('gain_db', 0))
        c['seg'] = c['seg'] * 10 ** (g / 20); c['gain'] = g
    words, per, pos = [], {}, lead
    parts = [np.zeros(int(lead * SR))]
    for k, c in enumerate(clips):
        b = c['b']
        if k:
            extra = float(S['lines'][b['lines'][0]].get('pause', 0)) + gap
            parts.append(np.zeros(int(extra * SR))); pos += extra
        toks = [(i, w) for i in b['lines'] for w in S['lines'][i]['text'].split()]
        for (i, w), (s, e) in zip(toks, c['tim']):
            rec = {'w': w, 'line': i, 's': round(pos + s - c['t0'], 3), 'e': round(pos + e - c['t0'], 3)}
            words.append(rec); per.setdefault(i, []).append(rec)
        parts.append(c['seg']); pos += len(c['seg']) / SR
        print(f"block {b['n']} {b['who']:9s} {len(c['seg'])/SR:5.2f}s  gain {c['gain']:+.1f} dB")
    parts.append(np.zeros(int(outro * SR)))
    y = np.concatenate(parts)
    y = y / (np.abs(y).max() + 1e-9) * 0.9
    lines = []
    for i, ln in enumerate(S['lines']):
        ws = per[i]
        lines.append({'i': i, 'who': ln.get('who', 'narrator'), 'text': ln['text'], 'start': ws[0]['s'], 'end': ws[-1]['e']})
        print(f"{i:2d} {ln.get('who','narrator'):9s} {ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  {ln['text']}")
    (P / 'data').mkdir(exist_ok=True)
    with wave.open(str(P / 'data/narration.wav'), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
    dur = len(y) / SR
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': 'elevenlabs-cast', 'speed': 1.0, 'lines': lines}, ensure_ascii=False, indent=1))
    (P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False))
    print(f'narration.wav {dur:.2f}s, {len(words)} words, {len(clips)} blocks')


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('plan', 'build'):
        sys.exit(__doc__)
    P = Path(sys.argv[2]); S = json.loads((P / 'script.json').read_text())
    (plan if sys.argv[1] == 'plan' else build)(P, S)
