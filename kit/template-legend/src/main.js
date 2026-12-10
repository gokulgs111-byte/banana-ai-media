// Boot: fonts → script + timing → captions → shots. Then draw(t) renders film time t (pure function of t).
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), cues(), shots().
import { W, H, setCtx, ctx, clamp, eo, eio } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';
import { vignette } from './core/mist.js';

const cv = document.getElementById('cv');
const mainCtx = cv.getContext('2d'); setCtx(mainCtx);
const OP = (window.OP = { ready: false, _ctx: mainCtx });

// Mist look: slow camera push (no punch flash), 0.22 s dissolve between shots, vignette + faint film grain.
const XF = 0.22;
const B = document.createElement('canvas'); B.width = W; B.height = H; const bctx = B.getContext('2d');
const GR = document.createElement('canvas'); GR.width = 256; GR.height = 256; {
  const g = GR.getContext('2d'), im = g.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.floor(Math.random() * 255); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
}
function renderShot(S, i, t) {
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  const push = 1 + (sh.zoom ?? 0.07) * eio(clamp(lt / Math.max(d, 0.5)));
  const [cx, cy] = sh.cam || [540, 900];
  const sway = [Math.sin(t * 0.7) * 5, Math.cos(t * 0.55) * 4];
  ctx.save(); ctx.translate(cx + sway[0], cy + sway[1]); ctx.scale(push, push); ctx.translate(-cx, -cy);
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px'; sh.draw(lt, d, t);
  ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
}
function draw(t, opt = {}) {
  t = clamp(t, 0, T.dur - 1e-4);
  // the first two frames (0.07 s, invisible to viewers) are the cover: instagram/facebook take their thumbnail from the first frame
  const cv0 = OP.script && OP.script.cover; if (cv0 && !opt.cover && t < 0.05) return cover(cv0.t, cv0.text, cv0.tag);
  const main = OP._ctx; setCtx(main);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const lt = t - S[i].at;
  if (i > 0 && lt < XF) { setCtx(bctx); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, W, H); bctx.fillStyle = '#000'; bctx.fillRect(0, 0, W, H); renderShot(S, i - 1, t); setCtx(main); }
  renderShot(S, i, t);
  if (i > 0 && lt < XF) { ctx.globalAlpha = 1 - eio(lt / XF); ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; }
  vignette(0.6);
  // film grain: random offset per frame, very faint
  const fr = Math.floor(t * 30); ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(GR, 'repeat'); ctx.translate((fr * 97) % 256, (fr * 57) % 256); ctx.fillRect(-256, -256, W + 512, H + 512); ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  const fade = opt.cover ? 1 : Math.min(clamp(t / 0.4), clamp((T.dur - t) / 0.6));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (!opt.cover) drawCaption(t);
}

// Cover image: a frame of the film + the hook text, kept inside the central 3:4 area (instagram grid crop).
// text: lines split by '|', '*' marks the amber word, e.g. '*വയർ ഇരമ്പുന്നത്|എന്തുകൊണ്ട്?'
function cover(t, text, tag = 'BANANA AI') {
  draw(t, { cover: true });
  const lines = text.split('|').map((s) => s.trim()).filter(Boolean);
  const cyc = (OP.script && OP.script.cover && OP.script.cover.y) || 990;   // script.json cover.y moves the text block (keep the hero's face clear of it)
  const sc = ctx.createLinearGradient(0, cyc - 360, 0, cyc + 360); sc.addColorStop(0, 'rgba(0,0,0,0)'); sc.addColorStop(0.3, 'rgba(0,0,0,0.55)'); sc.addColorStop(0.7, 'rgba(0,0,0,0.55)'); sc.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sc; ctx.fillRect(0, cyc - 360, W, 720);
  const size = lines.some((l) => l.length > 14) ? 128 : 150, lh = size * 1.22, y0 = cyc - ((lines.length - 1) * lh) / 2;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((ln, li) => {
    const ws = ln.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') }));
    ctx.font = `700 ${size}px MistSerif`; const sp = size * 0.28, mw = ws.map((w) => ctx.measureText(w.txt).width);
    const tot = mw.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, 960 / tot); let x = 540 - (tot * fit) / 2; const y = y0 + li * lh;
    ctx.save(); ctx.textAlign = 'left'; ctx.translate(x, y); ctx.scale(fit, fit); let cx = 0;
    ws.forEach((w, k) => { ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 6; ctx.fillStyle = w.hi ? '#FFC46B' : '#F3E9D2'; ctx.fillText(w.txt, cx, 0); cx += mw[k] + sp; });
    ctx.restore();
  });
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (tag) { ctx.font = '600 44px Cinzel'; ctx.letterSpacing = '14px'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,196,107,0.95)'; ctx.fillText(tag, 540, y0 - lh * 0.95 - 20); ctx.letterSpacing = '0px'; }
}

(async () => {
  try {
    await document.fonts.load('600 100px MistSerif', 'അ'); await document.fonts.load('600 100px MistSerif', 'ਅ'); await document.fonts.load('700 100px MistSerif', 'ਅ'); await document.fonts.load('600 100px MistSerif', 'A'); await document.fonts.load('600 100px Cinzel', '9');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw; OP.cover = (t, text, tag) => { cover(t, text, tag); return cv.toDataURL('image/jpeg', 0.94); };
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    // preview mode (not capture): play in real time, ?t=12.3 to hold a frame
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
