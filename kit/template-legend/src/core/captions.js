// Captions (Mist style): 1-3 words, cinematic serif in cream with a soft shadow, ONE amber word, fade-rise in.
// Each script line has "caps": "WHAT IF *YOU | SWALLOW *GUM?"  ("|" = next caption, "*" = the yellow word).
// Without "caps", the line is chunked automatically (2-3 words, the longest word goes yellow).
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
import { ctx, C, clamp, lerp, seg, eo, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1400, size: 70, maxW: 940 };
let caps = [];

function autoChunks(text) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => { const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{M}0-9']+/gu, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      // find the chunk's first word in the spoken line (from where the last chunk started); else place it by word count
      const first = nm(c.split(/\s+/)[0]);
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : Math.min(T.dur, lineEnd + 0.7);
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size, fin = eo(clamp(lt / 0.2)), fout = clamp((c.e - t) / 0.12);
  ctx.font = `600 ${size}px MistSerif`; ctx.letterSpacing = '0px';
  const sp = size * 0.3;
  const ls = (w) => (/[^\x00-\x7f]/.test(w) ? '0px' : '3px');
  c.words.forEach((w) => { ctx.letterSpacing = ls(w.txt); ctx.font = `${w.hi ? 800 : 500} ${size}px MistSerif`; w.w = ctx.measureText(w.txt).width; });
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) {
    let best = null;
    for (let i = 1; i < c.words.length; i++) { const a = c.words.slice(0, i), b = c.words.slice(i), m = Math.max(width(a), width(b)); if (!best || m < best.m) best = { m, l: [a, b] }; }
    lines = best.l;
  }
  const fit = Math.min(1, CAP.maxW / Math.max(...lines.map(width)));
  ctx.save(); ctx.globalAlpha = fin * Math.min(1, fout); ctx.translate(540, CAP.y + 14 * (1 - fin)); ctx.scale(fit, fit);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const lh = size * 1.12, y0 = -(lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => {
    let x = -width(ln) / 2; const y = y0 + li * lh;
    for (const w of ln) {
      ctx.letterSpacing = ls(w.txt); ctx.font = `${w.hi ? 800 : 500} ${size}px MistSerif`;
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,8,10,0.7)'; ctx.lineWidth = 9; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 3;
      ctx.strokeText(w.txt, x, y);
      ctx.shadowBlur = w.hi ? 22 : 0; ctx.shadowColor = w.hi ? 'rgba(243,217,140,0.55)' : 'transparent'; ctx.shadowOffsetY = 0;
      ctx.fillStyle = w.hi ? '#FFF1C8' : 'rgba(228,222,204,0.88)'; ctx.fillText(w.txt, x, y); x += w.w + sp;
    }
  });
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.letterSpacing = '0px'; ctx.restore();
}
