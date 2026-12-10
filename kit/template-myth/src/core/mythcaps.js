// Captions, Tirumala look: 1-3 words, ALL CAPS, Inter Black ~84 px, a thick plum-black outline and a soft shadow, at ~72 % of the
// screen height (y 1380). Gold (#FFD93B) on names, money and key nouns, white on everything else. A chunk pops in 0.1 s
// (0.85 -> 1) on its first word and stays until the next chunk. A small dark pill at the top names the series.
//
// script.json line:  { "text": "...", "caps": "THE *HAIR | ISN'T FOR | *BALAJI" }   "|" = next caption, "*" = gold word
// Without "caps" the line is chunked automatically (<= 3 words); capitalised words that are not the first word, plus the GOLD list, go gold.
// script.json "pill": "HILL LEGENDS · PART 1"   and   "pillShots": [[0, 2.5], [60, 70]]  (seconds; default: first 2.5 s and the last 8 s)
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1380, size: 84, maxW: 940, gold: '#FFD93B', white: '#FFFFFF', ink: '#16081F' };
let caps = [], PILL = { text: '', spans: [] };
const GOLD = /^(gold|coin|coins|debt|loan|fortune|offering|offerings|hair|treasure|wealth|crore|crores|kali|yuga|seven|hills|promise|promised|borrowed)$/i;
const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');

function autoChunks(text) {
  const ws = text.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const left = ws.length - i, n = left === 4 ? 2 : Math.min(3, left); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => c.map((w, j) => ((/^[A-Z]/.test(w) && !(out[0] === c && j === 0)) || GOLD.test(w.replace(/[^A-Za-z]/g, '')) ? '*' : '') + w.toUpperCase()).join(' '));
}

export function buildCaptions(script) {
  caps = []; PILL = { text: script.pill || '', spans: script.pillShots || null };
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      const first = nm(c.replace(/\*/g, '').split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', '').toUpperCase(), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  drawPill(t);
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size;
  ctx.save(); ctx.font = `900 ${size}px Inter, NotoML`; ctx.letterSpacing = '0px';
  const sp = size * 0.28; c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) { let best = null; for (let i = 1; i < c.words.length; i++) { const a = c.words.slice(0, i), b = c.words.slice(i), m = Math.max(width(a), width(b)); if (!best || m < best.m) best = { m, l: [a, b] }; } lines = best.l; }
  const fit = Math.min(1, CAP.maxW / Math.max(...lines.map(width))), sc = (lt < 0.1 ? lerp(0.85, 1, eob(seg(lt, 0, 0.1))) : 1) * fit;
  ctx.translate(540, CAP.y); ctx.scale(sc, sc); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const lh = size * 1.02, y0 = -(lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => { let x = -width(ln) / 2; const y = y0 + li * lh;
    for (const w of ln) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText(w.txt, x + 3, y + 9); ctx.lineWidth = 15; ctx.strokeStyle = CAP.ink; ctx.strokeText(w.txt, x, y); ctx.fillStyle = w.hi ? CAP.gold : CAP.white; ctx.fillText(w.txt, x, y); x += w.w + sp; } });
  ctx.restore();
}

/** the series pill at the top (y 207): dark brown capsule, gold letter-spaced text */
export function drawPill(t) {
  if (!PILL.text) return;
  const spans = PILL.spans || [[0, 2.5], [T.dur - 8, T.dur]];
  if (!spans.some(([a, b]) => t >= a && t < b)) return;
  ctx.save(); ctx.font = '800 27px Inter, NotoML'; ctx.letterSpacing = '1.5px'; const w = ctx.measureText(PILL.text).width + 56;
  ctx.fillStyle = 'rgba(74,39,26,0.88)'; ctx.strokeStyle = 'rgba(22,8,31,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(540 - w / 2, 184, w, 46, 23); ctx.fill(); ctx.stroke();
  ctx.fillStyle = CAP.gold; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(PILL.text, 540, 208); ctx.restore();
}
