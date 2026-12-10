// Boot: fonts -> script + timing -> 3D engine + sets -> captions -> shots. draw(t) renders film time t (a pure function of t):
// the shot renders its 3D frame into the hidden WebGL canvas, which is copied onto the 2D canvas, then 2D overlays; then the cut
// transition (whip smear / gold glint / flash / punch) and the captions go on top. window.OP is the API tools/capture.mjs drives.
//
// A shot may carry  tr: 'whip' | 'glint' | 'flash' | 'punch'  or  { type, dur, dir }  = the transition INTO that shot.
// It plays across the cut: the last `dur` s of the previous shot and the first `dur` s of this one (default dur 0.13).
import { W, H, setCtx, ctx, clamp } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/mythcaps.js';
import { makeEngine, RES, AA } from './core/engine.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv'), GL = document.getElementById('gl');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });
const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tg = tmp.getContext('2d');

// ---- transitions (post-process of the composed frame, drawn under the captions) ----
function transition(t, S, i) {
  const next = S[i + 1], cur = S[i], norm = (s) => (!s ? null : typeof s === 'string' ? { type: s } : s);
  let tr = null, u = 0;                                   // u: 0 far from the cut .. 1 at the cut
  const nt = norm(next && next.tr), ct = norm(cur.tr);
  if (nt && next.at - t < (nt.dur || 0.13)) { tr = nt; u = 1 - (next.at - t) / (nt.dur || 0.13); tr._side = 0; }
  else if (ct && t - cur.at < (ct.dur || 0.13)) { tr = ct; u = 1 - (t - cur.at) / (ct.dur || 0.13); tr._side = 1; }
  if (!tr) return;
  const e = u * u * (3 - 2 * u), dir = tr.dir ?? (i % 2 ? -1 : 1);
  if (tr.type === 'whip') {                               // horizontal smear that peaks on the cut
    const amt = 230 * e * dir; if (Math.abs(amt) < 4) return; tg.clearRect(0, 0, W, H); tg.drawImage(cv, 0, 0);
    ctx.save(); ctx.clearRect(0, 0, W, H); const N = 11;
    for (let k = 0; k < N; k++) { ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(tmp, (k / (N - 1) - 0.5) * amt, 0); } ctx.restore();
  } else if (tr.type === 'punch') {                       // quick radial zoom smear
    const z = 0.14 * e; if (z < 0.004) return; tg.clearRect(0, 0, W, H); tg.drawImage(cv, 0, 0);
    ctx.save(); ctx.clearRect(0, 0, W, H); const N = 9;
    for (let k = 0; k < N; k++) { const s = 1 + z * (k / (N - 1)); ctx.globalAlpha = 1 / (k + 1); ctx.setTransform(s, 0, 0, s, W / 2 * (1 - s), H / 2 * (1 - s)); ctx.drawImage(tmp, 0, 0); } ctx.restore();
  } else if (tr.type === 'flash') {
    ctx.save(); ctx.fillStyle = `rgba(255,246,220,${0.95 * e})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  } else if (tr.type === 'glint') {                       // a gold light band sweeps across the cut
    const span = (tr.dur || 0.13) * 2, p = tr._side ? 0.5 + 0.5 * (1 - u) : 0.5 * u, x = -400 + p * (W + 800);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, H / 2); ctx.rotate(0.35);
    const g = ctx.createLinearGradient(-260, 0, 260, 0); g.addColorStop(0, 'rgba(255,215,106,0)'); g.addColorStop(0.5, 'rgba(255,240,190,0.85)'); g.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = g; ctx.fillRect(-260, -H, 520, H * 2); ctx.restore(); void span;
  }
}

function draw(t) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const blit = () => ctx.drawImage(GL, 0, 0, W, H);
  ctx.save(); sh.draw(lt, d, t, blit); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.save(); transition(t, S, i); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const fade = Math.min(clamp(t / 0.25), clamp((T.dur - t) / 0.4));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!new URLSearchParams(location.search).has('nocap')) drawCaption(t);
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter'); await document.fonts.load('800 100px Inter'); await document.fonts.load('900 100px NotoML', '\u0d05');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    GL.width = Math.round(1080 * RES); GL.height = Math.round(1920 * RES);
    const E = makeEngine(GL, { w: GL.width, h: GL.height, samples: AA });
    const { shots, cues } = buildShots(E);
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null; const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
