// Geminids: "a rock, not a comet" (English, edge-tts Andrew). LEGEND look: slate-teal night, faceted mountains, faced hero figure,
// gold trim, ember glow, ray burst opening and a gold dawn payoff. Space props live in core/space.js.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/mist.js';
import * as LG from './core/legend.js';
import * as SP from './core/space.js';

const GOLD = '243,217,140', EMB = '255,178,90', ICE = '205,232,226';
const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
const mod = (v, n) => ((v % n) + n) % n;

/** a looping burst of shooting stars fanning out from a radiant (ox, oy). aim/spread in radians, t0 = first start (shot time) */
function shower(lt, { ox, oy, aim, spread, n = 9, t0 = 0, rate = 1.1, len = 520, seed = 7, w = 5, rgb = '255,236,200', al = 1, d0 = 70 } = {}) {
  if (lt < t0) return;
  for (let k = 0; k < n; k++) {
    const ph = (lt - t0) * rate + rnd(seed + k * 3) * 1.0, cyc = Math.floor(ph), p = ph - cyc;
    if (cyc > 0 && rnd(seed + k * 5 + cyc * 13) < 0.25) continue;
    const ang = aim + (rnd(seed + k * 7 + cyc * 3) - 0.5) * spread, dd = d0 + rnd(seed + k * 11 + cyc) * 160, ll = len * (0.55 + 0.75 * rnd(seed + k * 13 + cyc * 7));
    const x0 = ox + Math.cos(ang) * dd, y0 = oy + Math.sin(ang) * dd, x1 = x0 + Math.cos(ang) * ll, y1 = y0 + Math.sin(ang) * ll;
    SP.streak(x0, y0, x1, y1, p * 1.5, { tail: 0.5, w: w * (0.6 + 0.8 * rnd(seed + k * 17)), rgb, al });
  }
}
/** dotted measuring line with end ticks, drawn p 0..1 */
function measure(x0, y0, x1, y1, p, { rgb = GOLD, ticks = [], lw = 5 } = {}) {
  if (p <= 0) return;
  const e = lerp(x0, x1, eo(clamp(p)));
  ctx.save(); ctx.strokeStyle = `rgba(${rgb},0.95)`; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.setLineDash([2, 16]); ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(e, y1); ctx.stroke(); ctx.setLineDash([]);
  [x0, ...ticks, x1].forEach((tx) => { if (tx <= e + 1) { ctx.beginPath(); ctx.moveTo(tx, y0 - 22); ctx.lineTo(tx, y0 + 22); ctx.stroke(); } });
  ctx.restore();
}
const txt = (s, x, y, size, o = {}) => K.glowText(s, x, y, size, { fill: '#FFF1C8', rgb: GOLD, font: 'Cinzel', weight: 700, spacing: 6, ...o });

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = cutAt;
  for (let i = 1; i < T.lines.length; i++) cue(cut(i) - 0.02, 'whoosh', { gain: 0.3 });

  // ── 1 · HOOK: light burst clears on a night plain, a comet sails past, then the rock ignites and shoots stars ─────────
  {
    const st = cut(0), tc = Wd('comets', 0) - st, tt = Wd('this', 0) - st, tr = tt + 0.05;
    add({ id: 'S01', at: st, cam: [600, 820], zoom: 0.12, note: 'ray burst clears; rock hangs in the sky; comet streaks by on "comets"; rock ignites, shooting stars burst from it on "rock"; hero points',
      draw(lt, d, t) {
        const rk = eo(seg(lt, 0.35, 1.4)), ign = eo(seg(lt, tr - 0.15, tr + 0.5));
        LG.peaks(lt, { mood: 'night', horizon: 1010, snowFall: 0.2, behind: () => {
          SP.rock(730, 440, 210 * (0.82 + 0.18 * rk), { rot: lt * 0.2, heat: 0.1 + 0.9 * ign, a: rk, seed: 4, heatDir: [-0.9, 0.5] });
          const cp = seg(lt, tc - 0.7, tc + 1.3);
          if (cp > 0 && cp < 1) SP.comet(lerp(-80, 560, eio(cp)), lerp(150, 330, eio(cp)), 0.3, 600, { a: Math.sqrt(Math.sin(Math.PI * cp)), t: lt });
        } });
        shower(lt, { ox: 730, oy: 440, aim: -Math.PI / 2, spread: 3.0, n: 10, t0: tr - 0.05, rate: 0.9, len: 430, seed: 21, d0: 190 });
        LG.sparks(730, 440, seg(lt, tr, tr + 1.1), { n: 60, r: 520, seed: 7, up: 0.2 });
        const k = eio(seg(lt, tr - 0.3, tr + 0.25));
        LG.figure({ x: 300, y: 1310, s: 1.0, pose: LG.lerpPose('stand', 'point', k), lean: 0.02, crown: 'turban', expr: 'wonder', cape: 1, glow: 0.55, t: lt, look: [0.7, -0.9] });
        LG.dust(lt, { n: 24, a: 0.4, y0: 300, y1: 1300, seed: 5 });
        const b = 1 - eo(seg(lt, 0.0, 0.85)); LG.rayBurst(540, 760, lt, { a: b, spin: 0.08 });
      } });
    cue(st + tc - 0.3, 'whoosh', { gain: 0.5 }); cue(st + tr, 'slam', { gain: 0.65 }); cue(st + tr + 0.08, 'sparkle', { gain: 0.6 });
    for (let k = 0; k < 4; k++) cue(st + tr + 0.15 + k * 0.17, 'zip', { gain: 0.3 });
  }

  // ── 2 · the Geminid shower, Sunday night: a radiant of shooting stars, date glows ─────────────────────────────────────
  {
    const st = cut(1), gem = Wd('geminid', 1) - st, sun = Wd('sunday', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 760], zoom: 0.1, note: 'night plain, shooting stars fan from a radiant; "SUN 13 DEC" glows on "Sunday"',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'night', horizon: 1010, sx: 380, snowFall: 0.15, starsA: 1.2 });
        shower(lt, { ox: 800, oy: 250, aim: 2.25, spread: 1.3, n: 11, t0: 0.15, rate: 1.0, len: 560, seed: 9, d0: 40 });
        K.glow(800, 250, 160, GOLD, 0.35 * eo(seg(lt, gem - 0.1, gem + 0.4)));
        const a = eo(seg(lt, sun - 0.05, sun + 0.35));
        txt('SUN 13 DEC', 540, 345, 112, { a, sc: lerp(0.7, 1, eob(seg(lt, sun - 0.05, sun + 0.3))) });
        LG.sparks(540, 345, seg(lt, sun, sun + 0.9), { n: 30, r: 330, seed: 3, up: 0.1 });
        LG.figure({ x: 300, y: 1310, s: 1.0, pose: 'stand', lean: 0.02, crown: 'turban', expr: 'wonder', cape: 1, glow: 0.5, t: lt, look: [0.8, -0.9] });
        LG.dust(lt, { n: 22, a: 0.35, y0: 300, y1: 1300, seed: 15 });
      } });
    for (let k = 0; k < 5; k++) cue(st + 0.3 + k * 0.38, 'zip', { gain: 0.28 }); cue(st + sun, 'pop', { gain: 0.5 });
  }

  // ── 3 · the rock is Phaethon: close-up of a faceted asteroid, name + "5-6 KM" bracket ─────────────────────────────────
  {
    const st = cut(2), nm = Wd('fayethon', 2) - st, ast = Wd('asteroid', 2) - st, five = Wd('five', 2) - st, km = Wd('kilometres', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 820], zoom: 0.09, note: 'dark slate room, big spinning rock; PHAETHON glows on its name, ASTEROID, a gold bracket 5-6 KM draws',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 760, rgb: EMB, a: 0.2, mist: 0.5 });
        SP.rock(540, 740, 300, { rot: -0.3 + lt * 0.16, heat: 0.35, seed: 4, heatDir: [-0.9, -0.2] });
        txt('PHAETHON', 540, 300, 118, { a: eo(seg(lt, nm - 0.05, nm + 0.35)), sc: lerp(0.8, 1, eob(seg(lt, nm - 0.05, nm + 0.3))) });
        txt('ASTEROID', 540, 410, 62, { a: 0.9 * eo(seg(lt, ast - 0.05, ast + 0.3)), rgb: EMB, fill: '#FFE3B8', spacing: 14, weight: 600 });
        const bp = eio(seg(lt, five - 0.1, five + 0.6));
        measure(210, 1130, 870, 1130, bp);
        txt('5 TO 6 KM', 540, 1215, 92, { a: eo(seg(lt, km - 0.1, km + 0.3)) });
        LG.sparks(540, 1215, seg(lt, km, km + 0.9), { n: 26, r: 300, seed: 31, up: 0 });
      } });
    cue(st + nm, 'pop', { gain: 0.5 }); cue(st + five, 'slide', { gain: 0.35 }); cue(st + km, 'pop', { gain: 0.45 });
  }

  // ── 4 · at its closest: 21 million km from the Sun (the rock swings in along its orbit and glows hot) ─────────────────
  {
    const st = cut(3), tw = Wd('twenty', 3) - st, mil = Wd('million', 3) - st;
    add({ id: 'S04', at: st, cam: [440, 800], zoom: 0.08, note: 'Sun in the middle, dashed orbit; the rock swings to its closest point and glows; dotted line + 21 MILLION KM',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 800, rgb: GOLD, a: 0.26, mist: 0.3 });
        SP.stars(lt, 1000, 0.7, 60, 5);
        const C = [1255, 800], A = 1025, B = 820;
        ctx.save(); ctx.strokeStyle = 'rgba(243,217,140,0.45)'; ctx.lineWidth = 5; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.ellipse(C[0], C[1], A, B, 0, 0, TAU); ctx.stroke(); ctx.restore();
        K.rays(640, 800, lt, { n: 9, spread: 2.6, aim: 0, a: 0.16, rgb: '255,226,160', seed: 5, len: 1500 });
        K.sunDisc(640, 800, 100, { rgb: '255,196,110', core: '255,244,210' });
        const k = eio(seg(lt, 0.15, tw + 0.15)), ph = Math.PI + 0.95 * (1 - k), rx = C[0] + A * Math.cos(ph), ry = C[1] + B * Math.sin(ph);
        SP.rock(rx, ry, 68, { rot: lt * 0.5, heat: 0.25 + 0.75 * k, seed: 4, heatDir: [1, 0] });
        const lp = eio(seg(lt, tw - 0.05, tw + 0.55));
        measure(320, 800, 530, 800, lp);
        txt('21 MILLION KM', 435, 640, 84, { a: eo(seg(lt, mil - 0.1, mil + 0.3)), sc: lerp(0.85, 1, eo(seg(lt, mil - 0.1, mil + 0.3))) });
        LG.sparks(435, 640, seg(lt, mil, mil + 0.9), { n: 26, r: 320, seed: 11, up: 0.1 });
      } });
    cue(st + 0.25, 'slide', { gain: 0.4 }); cue(st + tw, 'pop', { gain: 0.45 }); cue(st + mil, 'sparkle', { gain: 0.4 });
  }

  // ── 5 · seven times closer than Earth: pull back, seven steps from the Sun to Earth ───────────────────────────────────
  {
    const st = cut(4), sv = Wd('seven', 4) - st, cl = Wd('closer', 4) - st, ea = Wd('earth', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.06, note: 'Sun at left, rock at step 1, Earth at step 7; seven ticks light up on "seven times"; 7X glows',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 820, rgb: GOLD, a: 0.2, mist: 0.3 });
        SP.stars(lt, 1000, 0.7, 60, 11);
        const U = 120, sx = 130, y = 840;
        K.sunDisc(sx, y, 68, { rgb: '255,196,110', core: '255,244,210' });
        const ticks = [1, 2, 3, 4, 5, 6].map((i) => sx + i * U);
        const sp = eio(seg(lt, sv - 0.1, sv + 0.9));
        measure(sx + 80, y, sx + 7 * U - 56, y, sp, { ticks: ticks.filter((x) => x > sx + 80 && x < sx + 7 * U - 56) });
        SP.rock(sx + U, y - 74, 26, { rot: lt * 0.7, heat: 0.8, seed: 4, heatDir: [-1, 0] });
        SP.earthGlobe(sx + 7 * U, y, 52, { rot: lt * 0.12 });
        txt('1', sx + U, y + 80, 46, { a: 0.8 * eo(seg(lt, 0.1, 0.4)) });
        txt('7', sx + 7 * U, y + 100, 52, { a: eo(seg(lt, ea - 0.1, ea + 0.3)) });
        const a = eo(seg(lt, cl - 0.1, cl + 0.3));
        txt('7X', 540, 520, 270, { a, sc: lerp(0.6, 1, eob(seg(lt, cl - 0.1, cl + 0.3))), spacing: 8 });
        LG.sparks(540, 520, seg(lt, cl, cl + 1.0), { n: 44, r: 420, seed: 4, up: 0.1 });
      } });
    for (let k = 0; k < 7; k++) cue(st + sv + k * 0.1, 'tock', { gain: 0.35 }); cue(st + cl, 'slam', { gain: 0.5 });
  }

  // ── 6 · the dust trail: grains stream behind the rock, Earth rides its orbit into the trail every December ───────────
  {
    const st = cut(5), dust = Wd('dust', 5) - st, tr = Wd('trail', 5) - st, dec = Wd('december', 5) - st;
    add({ id: 'S06', at: st, cam: [620, 820], zoom: 0.08, note: 'Sun left, Earth orbit ring; rock leaves a stream of grains; Earth glides up the ring and crosses the trail on "December", sparks',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 830, rgb: GOLD, a: 0.18, mist: 0.3 });
        SP.stars(lt, 1000, 0.6, 60, 3);
        const sx = 170, sy = 830, R = 660;
        K.sunDisc(sx, sy, 62, { rgb: '255,196,110', core: '255,244,210' });
        ctx.save(); ctx.strokeStyle = 'rgba(160,215,225,0.45)'; ctx.lineWidth = 4; ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.stroke(); ctx.restore();
        const tp = (u) => [820 + 190 * u + 60 * u * u, 830 + 470 * u];
        const grow = eo(seg(lt, dust - 0.1, tr + 0.9));
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 300; i++) {
          const u0 = -1.1 + 2.0 * rnd(i + 3), u = u0 + 0.0, vis = (u0 + 1.1) / 2.0 < grow; if (!vis) continue;
          const drift = mod(rnd(i + 9) * 2.0 + lt * 0.18, 2.0) - 1.1, uu = rnd(i + 11) < 0.5 ? u : drift, p = tp(uu), off = (rnd(i + 17) - 0.5) * (30 + 30 * (uu + 1.1));
          ctx.globalAlpha = 0.35 + 0.55 * rnd(i + 21); ctx.fillStyle = rnd(i + 5) < 0.5 ? 'rgb(243,217,140)' : 'rgb(190,200,190)';
          ctx.beginPath(); ctx.arc(p[0] + off * 0.8, p[1] - off * 0.4, 2.6 + 4 * rnd(i + 29), 0, TAU); ctx.fill();
        }
        ctx.restore();
        const head = tp(-1.1); SP.rock(head[0], head[1], 46, { rot: lt * 0.6, heat: 0.4, seed: 4, heatDir: [-1, 0.5] });
        const th = lerp(0.62, 0, eio(seg(lt, 0.15, dec + 0.05))), ex = sx + R * Math.cos(th), ey = sy + R * Math.sin(th);
        SP.earthGlobe(ex, ey, 46, { rot: lt * 0.3 });
        LG.sparks(ex, ey, seg(lt, dec, dec + 0.9), { n: 40, r: 170, seed: 8, len: 26, w: 3, up: 0 });
        K.glow(ex, ey, 150, GOLD, 0.4 * (1 - seg(lt, dec, dec + 1.2)) * (lt > dec ? 1 : 0));
      } });
    cue(st + dust, 'sparkle', { gain: 0.4 }); cue(st + dec, 'pop', { gain: 0.55 }); cue(st + dec + 0.05, 'sparkle', { gain: 0.5 });
  }

  // ── 7 · tiny grains hit the air at 35 km/s: streaks burn into the top of the atmosphere ───────────────────────────────
  {
    const st = cut(6), gr = Wd('grains', 6) - st, air = Wd('air', 6) - st, th = Wd('thirty', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.07, note: 'deep space over the curve of Earth; small grains then a big one streak into the air and flare; 35 KM/S glows',
      draw(lt, d, t) {
        ctx.fillStyle = '#04070a'; ctx.fillRect(-300, -300, W + 600, H + 600); const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#070d11'); g.addColorStop(1, '#14232a'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, 1500);
        SP.stars(lt, 1000, 1, 90, 2);
        const yl = SP.limb(1040, { t: lt });
        const hits = [[250, gr - 0.05, 3.5, 0.5], [770, gr + 0.2, 3.5, 0.5], [610, gr + 0.42, 4.5, 0.5], [430, air - 0.1, 9, 0.65]];
        hits.forEach(([hx, t0, w, dur], i) => {
          const hy = yl(hx), x0 = hx - 330, y0 = hy - 640, p = (lt - t0) / dur;
          SP.streak(x0, y0, hx, hy, p * 1.35, { tail: 0.35, w, rgb: i === 3 ? '255,226,170' : '255,236,200' });
          if (p >= 1 / 1.35) { const q = seg(lt, t0 + dur / 1.35, t0 + dur / 1.35 + 0.8); K.glow(hx, hy, (i === 3 ? 360 : 200) * (0.5 + q), EMB, (1 - q) * (i === 3 ? 0.9 : 0.6)); LG.sparks(hx, hy, q, { n: i === 3 ? 34 : 16, r: i === 3 ? 260 : 150, len: 22, w: 3, up: 0.6, seed: 40 + i }); }
        });
        txt('35 KM/S', 540, 520, 170, { a: eo(seg(lt, th - 0.05, th + 0.35)), sc: lerp(0.7, 1, eob(seg(lt, th - 0.05, th + 0.3))), spacing: 10 });
      } });
    [gr - 0.05, gr + 0.2, gr + 0.42].forEach((x) => cue(st + x, 'zip', { gain: 0.35 })); cue(st + air - 0.1, 'zip', { gain: 0.55 }); cue(st + air + 0.4, 'thud', { gain: 0.5 }); cue(st + air + 0.45, 'sparkle', { gain: 0.5 });
  }

  // ── 8 · "here's the strange part": close-up of the hero wondering, a big ? glows ──────────────────────────────────────
  {
    const st = cut(7), sp = Wd('strange', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 930], zoom: 0.3, note: 'dark mountains, hero close-up, brow lifted; a big ? glows on "strange"',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'dark', horizon: 940, sx: 900, snowFall: 0.3 });
        const a = eo(seg(lt, sp - 0.05, sp + 0.4)), pa = eo(seg(lt, sp - 0.3, sp + 0.2));
        LG.figure({ x: 400, y: 1330, s: 1.12, pose: LG.lerpPose('stand', 'hold', pa), lean: 0.04 * pa, crown: 'turban', expr: pa > 0.3 ? 'wonder' : 'calm', cape: 1, glow: 0.4, t: lt, look: [0.2, -0.6] });
        K.rays(800, 500, lt, { n: 6, spread: 0.9, a: 0.1 * a, rgb: '255,236,190', seed: 4, len: 1200 });
        K.glowText('?', 790, 560 + Math.sin(lt * 2) * 8, 400, { fill: '#FFF1C8', rgb: GOLD, a, sc: lerp(0.6, 1, eob(seg(lt, sp - 0.05, sp + 0.35))), weight: 700 });
        LG.sparks(790, 560, seg(lt, sp, sp + 1.0), { n: 40, r: 380, seed: 17, up: 0.1 });
      } });
    cue(st + sp, 'boing', { gain: 0.45 });
  }

  // ── 9 · scientists can't fully explain how a rock made this much dust: a thin wisp, then a flood of grains ───────────
  {
    const st = cut(8), ex = Wd('explain', 8) - st, rk = Wd('rock', 8) - st, mu = Wd('much', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 860], zoom: 0.07, note: 'rock on top gives off a thin wisp; two ? glow on "explain"; on "much" a huge cone of grains floods down',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 840, rgb: EMB, a: 0.18, mist: 0.4 });
        const flood = eo(seg(lt, mu - 0.1, mu + 0.9));
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const N = 760;
        for (let i = 0; i < N; i++) {
          const on = i < 18 || (i / N) < flood * 1.0 + 0.0; if (!on) continue;
          const u = mod(rnd(i + 3) + lt * (0.12 + 0.2 * rnd(i + 8)), 1), hw = lerp(26, 330, Math.sqrt(u)), x = 470 + 300 * u * u + (rnd(i + 5) * 2 - 1) * hw * (0.5 + 0.5 * rnd(i + 31)), y = 600 + u * 690;
          ctx.globalAlpha = (1 - u * 0.7) * (0.35 + 0.6 * rnd(i + 13)); ctx.fillStyle = rnd(i + 19) < 0.55 ? 'rgb(243,217,140)' : 'rgb(190,200,190)';
          ctx.beginPath(); ctx.arc(x, y, 2.4 + 4 * rnd(i + 23) * (0.6 + u), 0, TAU); ctx.fill();
        }
        ctx.restore();
        SP.rock(540, 440, 170, { rot: lt * 0.12, heat: 0.45, seed: 4, heatDir: [-0.6, 0.8] });
        const qa = eo(seg(lt, ex - 0.05, ex + 0.35)) * (0.75 + 0.25 * Math.sin(lt * 4));
        K.glowText('?', 170, 760 + Math.sin(lt * 2.3) * 10, 300, { fill: '#FFF1C8', rgb: EMB, a: qa, sc: lerp(0.6, 1, eob(seg(lt, ex - 0.05, ex + 0.3))), weight: 700 });
        K.glowText('?', 910, 880 + Math.sin(lt * 2.1 + 1) * 10, 240, { fill: '#FFF1C8', rgb: EMB, a: qa * 0.9, sc: lerp(0.6, 1, eob(seg(lt, ex + 0.1, ex + 0.4))), weight: 700 });
        LG.sparks(540, 900, seg(lt, mu, mu + 1.1), { n: 60, r: 520, seed: 23, up: 0.0 });
      } });
    cue(st + ex, 'boing', { gain: 0.4 }); cue(st + mu, 'whoosh', { gain: 0.6 }); cue(st + mu + 0.05, 'sparkle', { gain: 0.5 });
  }

  // ── 10 · in dark skies expect 40-50 an hour: a dark sky full of stars, meteors flash across ───────────────────────────
  {
    const st = cut(9), dk = Wd('dark', 9) - st, fo = Wd('forty', 9) - st, hr = Wd('hour', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.09, note: 'very dark night plain, many stars; meteors flash; 40-50 glows on "forty", PER HOUR on "hour"',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'night', horizon: 1010, sx: 700, snowFall: 0.1, starsA: 1.5, fogA: 0.6 });
        shower(lt, { ox: 360, oy: 160, aim: 0.55, spread: 1.7, n: 7, t0: dk, rate: 1.5, len: 520, seed: 33, w: 4, d0: 60 });
        shower(lt, { ox: 820, oy: 120, aim: 2.4, spread: 1.3, n: 6, t0: dk + 0.2, rate: 1.3, len: 480, seed: 41, w: 4, d0: 60 });
        const a = eo(seg(lt, fo - 0.05, fo + 0.35));
        txt('40-50', 540, 350, 200, { a, sc: lerp(0.7, 1, eob(seg(lt, fo - 0.05, fo + 0.3))), spacing: 8 });
        txt('PER HOUR', 540, 490, 74, { a: eo(seg(lt, hr - 0.15, hr + 0.3)), spacing: 16, weight: 600, rgb: EMB, fill: '#FFE3B8' });
        LG.figure({ x: 260, y: 1310, s: 0.95, pose: 'stand', lean: 0.0, crown: 'turban', expr: 'smile', cape: 1, glow: 0.45, t: lt, look: [0.5, -0.9] });
        LG.dust(lt, { n: 20, a: 0.3, y0: 300, y1: 1300, seed: 25 });
      } });
    for (let k = 0; k < 6; k++) cue(st + dk + 0.2 + k * 0.42, 'zip', { gain: 0.25 }); cue(st + fo, 'pop', { gain: 0.5 });
  }

  // ── 11 · the Moon sets early: crescent sinks behind the mountains as dusk turns to night; hero points east ─────────────
  {
    const st = cut(10), mo = Wd('moon', 10) - st, ea = Wd('east', 10) - st, ss = Wd('sunset', 10) - st;
    add({ id: 'S11', at: st, cam: [560, 800], zoom: 0.1, note: 'dusk plain, thin crescent sinks behind the peaks, sky darkens, twin stars + EAST arrow appear on "east", hero points east',
      draw(lt, d, t) {
        const mp = eio(seg(lt, mo - 0.1, mo + 2.0)), ni = eio(seg(lt, ea - 0.1, ea + 1.2));
        const moon = () => SP.crescent(230 + 40 * mp, 620 + 360 * mp, 64, { frac: 0.16, a: 1 - 0.0 * mp, tilt: -0.55 });
        LG.peaks(lt, { mood: 'dusk', horizon: 1010, sx: 300, snowFall: 0.2, behind: moon });
        if (ni > 0) { ctx.save(); ctx.globalAlpha = ni; LG.peaks(lt, { mood: 'night', horizon: 1010, sx: 300, snowFall: 0.2, behind: moon }); ctx.restore(); }
        const sa = eo(seg(lt, ea, ea + 0.5));
        [[800, 520, 14], [880, 600, 12]].forEach(([x, y, r]) => { K.glow(x, y, r * 8, '255,244,214', 0.7 * sa); ctx.fillStyle = '#fffbe8'; ctx.globalAlpha = sa; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; });
        const aa = eo(seg(lt, ea - 0.05, ea + 0.35)), bob = Math.sin(lt * 4) * 10;
        ctx.save(); ctx.globalAlpha = aa; ctx.translate(900 + bob, 800); ctx.shadowColor = `rgba(${GOLD},0.9)`; ctx.shadowBlur = 24; ctx.fillStyle = '#f3d98c';
        ctx.beginPath(); ctx.moveTo(-60, -22); ctx.lineTo(10, -22); ctx.lineTo(10, -52); ctx.lineTo(70, 0); ctx.lineTo(10, 52); ctx.lineTo(10, 22); ctx.lineTo(-60, 22); ctx.closePath(); ctx.fill(); ctx.restore();
        txt('EAST', 900, 900, 66, { a: aa, spacing: 14, weight: 600 });
        const k = eio(seg(lt, ea - 0.5, ea + 0.1));
        LG.figure({ x: 420, y: 1310, s: 1.0, pose: LG.lerpPose('stand', 'point', k), lean: 0.03, crown: 'turban', expr: 'smile', cape: 1, glow: 0.5, t: lt, look: [0.9, -0.3] });
      } });
    cue(st + mo, 'slide', { gain: 0.35 }); cue(st + ea, 'pop', { gain: 0.5 });
  }

  // ── 12 · PAYOFF: gold dawn, the rock blazes, a rain of gold shooting stars, hero opens his arms ───────────────────────
  {
    const st = cut(11), cm = Wd('comet', 11) - st, rk = Wd('rock', 11) - st, on = Wd('one', 11) - st;
    add({ id: 'S12', at: st, cam: [560, 840], zoom: 0.14, note: 'gold dawn; a small comet fades on "comet"; on "rock" the rock blazes, ray burst, gold shooting stars rain; hero opens arms',
      draw(lt, d, t) {
        const k = eio(seg(lt, rk - 0.1, rk + 0.7)), c = seg(lt, cm - 0.2, cm + 0.5) * (1 - seg(lt, cm + 0.9, cm + 1.5));
        LG.peaks(lt, { mood: 'gold', horizon: 1010, sunR: 60 + 18 * k, sunX: 300, snowFall: 0.35, fogA: 1.1, behind: () => {
          SP.rock(760, 470, 190, { rot: lt * 0.18, heat: 0.15 + 0.85 * k, seed: 4, heatDir: [-0.9, 0.5] });
          SP.comet(260 + 140 * seg(lt, cm - 0.2, cm + 1.5), 250, 0.25, 320, { a: c * 0.9, t: lt });
        } });
        LG.rayBurst(760, 470, lt, { a: 0.1 + 0.26 * k, bg: false, core: 0.4 + 0.25 * k, rgb: '255,236,190', n: 70 });
        shower(lt, { ox: 760, oy: 470, aim: -Math.PI / 2, spread: 3.1, n: 12, t0: rk, rate: 0.9, len: 480, seed: 51, d0: 200, rgb: '255,226,160', w: 6 });
        LG.sparks(760, 470, seg(lt, rk, rk + 1.2), { n: 80, r: 700, seed: 77, len: 60 });
        LG.sparks(760, 470, seg(lt, on, on + 1.2), { n: 50, r: 600, seed: 13 });
        LG.figure({ x: 380, y: 1310, s: 1.05, pose: LG.lerpPose('stand', 'open', k), lean: -0.03 * k, crown: 'turban', expr: k > 0.3 ? 'smile' : 'calm', cape: 1, glow: 0.7, rim: '255,236,190', t: lt, look: [0.4, -0.7] });
        LG.dust(lt, { n: 60, a: 0.6, size: 3.2, rise: 16, y0: 100, y1: 1500, seed: 61, rgb: '255,226,160' });
      } });
    cue(st + rk, 'slam', { gain: 0.6 }); cue(st + rk + 0.05, 'sparkle', { gain: 0.7 }); cue(st + on, 'sparkle', { gain: 0.6 });
    for (let k = 0; k < 4; k++) cue(st + rk + 0.2 + k * 0.22, 'zip', { gain: 0.28 });
  }

  return { shots: S, cues: CUES };
}
