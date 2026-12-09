// Timing: everything on screen is placed on the narration's clock.
//   data/lines.json  { duration, lines: [{ i, text, start, end }] }   (voice.py, or estimate.py for captions-only)
//   data/words.json  [{ w, line, s, e }]                                (words.py, or estimate.py)
// L(i) = line i start · Le(i) = line i end · Wd(word, line) = start of the first word in that line matching
// the prefix (case/punctuation ignored; throws if it isn't there, so a rewritten script can't silently drift).
export const T = { dur: 0, lines: [], words: [], bpm: 0, t0: 0 };
const norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{M}0-9']+/gu, '');

export async function loadTiming() {
  const get = async (f) => { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error(`missing ${f}: run voice.py + words.py (or estimate.py)`); return r.json(); };
  const lines = await get('data/lines.json'), words = await get('data/words.json');
  T.lines = lines.lines; T.words = words; T.dur = lines.duration; T.bpm = lines.bpm || 0; T.t0 = lines.t0 || 0;
  return T;
}
export const L = (i) => { const l = T.lines[i]; if (!l) throw new Error(`no line ${i}`); return l.start; };
export const Le = (i) => { const l = T.lines[i]; if (!l) throw new Error(`no line ${i}`); return l.end; };
export function Wd(word, line, which = 's') {
  const n = norm(word);
  const hit = T.words.find((w) => (line == null || w.line === line) && norm(w.w).startsWith(n));
  if (!hit) throw new Error(`word "${word}" not found${line != null ? ` in line ${line}` : ''}`);
  return hit[which];
}
export const lineWords = (i) => T.words.filter((w) => w.line === i);

// Beat grid (voice_beat.py videos): BT(n) = film time of beat n · LS(i) = start of line i's slot · LE(i) = its end
// kick(t) = 1 on a beat, falling to ~0 before the next one (use it to pulse things) · beatNo(t) = fractional beat number
export const BEAT = () => 60 / (T.bpm || 90);
export const BT = (n) => T.t0 + n * BEAT();
export const beatNo = (t) => (t - T.t0) / BEAT();
export const kick = (t, k = 5.5) => { const b = beatNo(t); if (b < 0) return 0; const f = b - Math.floor(b); return Math.exp(-f * k); };
export const LS = (i) => { const l = T.lines[i]; if (!l) throw new Error(`no line ${i}`); return l.slot[0]; };
export const LE = (i) => { const l = T.lines[i]; if (!l) throw new Error(`no line ${i}`); return l.slot[1]; };
