"""Malayalam narration with edge-tts: script.json -> data/narration.wav + data/lines.json + data/words.json (same formats as voice.py + words.py)."""
import asyncio, json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np, edge_tts
SR = 24000
P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text())
voice = S.get('voice', 'ml-IN-MidhunNeural'); rate = S.get('rate', '+0%')

async def synth(text):
    # the free service sometimes closes the socket before sending audio (close code 1006): retry with a short backoff
    for attempt in range(6):
        try:
            com = edge_tts.Communicate(text, voice, rate=rate, boundary='WordBoundary')
            audio = bytearray(); ev = []
            async for ch in com.stream():
                if ch['type'] == 'audio': audio += ch['data']
                elif ch['type'] == 'WordBoundary': ev.append((ch['offset'] / 1e7, ch['duration'] / 1e7, ch['text']))
            break
        except Exception as e:
            if attempt == 5: raise
            print(f'edge-tts retry {attempt + 1}: {type(e).__name__}', file=sys.stderr); await asyncio.sleep(1.5 * (attempt + 1))
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', 'pipe:0', '-f', 's16le', '-ac', '1', '-ar', str(SR), 'pipe:1'], input=bytes(audio), capture_output=True, check=True).stdout
    return np.frombuffer(pcm, dtype=np.int16).astype(np.float64) / 32768, ev

groups, cur = [], []
for i, ln in enumerate(S['lines']):
    cur.append(i)
    if re.search(r'[.?!]["\')]*$', ln['text'].strip()) or ln.get('break') or i == len(S['lines']) - 1: groups.append(cur); cur = []

async def main():
    out = [np.zeros(int(S.get('lead', 0.4) * SR))]; t = len(out[0]) / SR
    lines = [None] * len(S['lines']); words = []
    for g in groups:
        text = ' '.join(S['lines'][i]['text'] for i in g)
        x, ev = await synth(text)
        toks = [(i, w) for i in g for w in S['lines'][i]['text'].split()]
        if len(ev) != len(toks): print(f'WARN group {g}: {len(ev)} boundaries vs {len(toks)} words; matching by order', file=sys.stderr)
        n = min(len(ev), len(toks))
        per = {i: [] for i in g}
        for k in range(n):
            s, d, _ = ev[k]; i, w = toks[k]
            per[i].append({'w': w, 'line': i, 's': round(t + s, 3), 'e': round(t + s + d, 3)})
        for i in g:
            ws = per[i]; words += ws
            lines[i] = {'i': i, 'text': S['lines'][i]['text'], 'start': ws[0]['s'], 'end': ws[-1]['e']}
            print(f"{i:2d} {lines[i]['start']:6.2f}-{lines[i]['end']:6.2f}  {S['lines'][i]['text']}")
        gap = np.zeros(int(float(S['lines'][g[-1]].get('gap', S.get('gap', 0.3))) * SR))
        out += [x, gap]; t += (len(x) + len(gap)) / SR
    out.append(np.zeros(int(float(S.get('outro', 0.9)) * SR)))
    y = np.concatenate(out); y = y / (np.abs(y).max() + 1e-9) * 0.9
    (P / 'data').mkdir(exist_ok=True)
    with wave.open(str(P / 'data/narration.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    dur = len(y) / SR
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': voice, 'speed': 1.0, 'lines': lines}, ensure_ascii=False, indent=1))
    (P / 'data/words.json').write_text(json.dumps(words, ensure_ascii=False))
    print(f'narration.wav {dur:.2f}s, {len(words)} words')
asyncio.run(main())
