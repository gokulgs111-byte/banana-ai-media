// LEGEND engine: flat-vector "epic illustration" look, drawn in code (original art, no AI images).
// Look: desaturated slate-teal faceted mountains, pale misty plain, flat-shaded figures with faces, gold jewellery,
// glowing rim outlines, ray bursts, golden spark streaks, floating rock chips, falling streaks, small serif subtitles.
// Every figure, crown and scene here is our own design. Never trace another creator's characters or scenes.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './lib.js';
import { glow, mixHex } from './mist.js';

export const G = {
  ink: '#070b0d', night: '#0b1215', slate: '#1b272b', slate2: '#2e3e42', slate3: '#4b5d5e', mist: '#98a39b', snow: '#e1e4d6', snowSh: '#a9b2a8', bone: '#efe8d2',
  gold: '#c9a24b', goldHi: '#f3d98c', goldDk: '#8e6d2c', ember: '#ffb25a', red: '#e8664a',
  skin: '#7f9298', skinHi: '#a8b8b8', skinSh: '#566a71', cloth: '#202c2e', clothHi: '#35494b', clothDk: '#0f1819',
};
const mod = (v, n) => ((v % n) + n) % n;

// ═════════════════════════ BACKDROPS ═════════════════════════
export const SKIES = {
  night: { sky: [[0, '#04070a'], [0.5, '#16222a'], [0.62, '#46585b'], [1, '#6e7d7a']], ground: ['#a4aea5', '#46524e'], far: '#53656a', mid: '#38494f', near: '#1f2c31', snow: 0.9, glow: ['200,225,215', 0.22] },
  dusk: { sky: [[0, '#070b0e'], [0.5, '#2d3a3d'], [0.62, '#8a9186'], [1, '#c8c3a8']], ground: ['#c3c2ae', '#4e5651'], far: '#6f7d7c', mid: '#46585c', near: '#2a3a3f', snow: 1, glow: ['245,225,175', 0.4] },
  dark: { sky: [[0, '#030507'], [0.6, '#0e171b'], [1, '#26353a']], ground: ['#55625f', '#1a2326'], far: '#26343a', mid: '#1a262b', near: '#101a1e', snow: 0.5, glow: ['150,190,185', 0.12] },
  gold: { sky: [[0, '#1b2629'], [0.45, '#6e7c78'], [0.62, '#e0c88e'], [1, '#f5dca0']], ground: ['#e8d3a0', '#6b6a55'], far: '#8f9a8f', mid: '#667a78', near: '#394b4c', snow: 1, glow: ['255,215,140', 0.6] },
};
function stars(t, y1, a = 1) {
  ctx.save(); ctx.fillStyle = '#f4efdc';
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = a * (0.25 + 0.6 * rnd(i + 3)) * (0.65 + 0.35 * Math.sin(t * 1.8 + i * 2.3)); ctx.beginPath(); ctx.arc(rnd(i) * W, rnd(i + 90) * y1, 1.2 + rnd(i + 40) * 2, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** one faceted mountain: lit left face, shaded right face, snow cap with a zig-zag edge */
function peak(cx, base, w, h, col, lean, snow, snowH = 0.3) {
  const top = [cx + lean * w, base - h], bl = [cx - w / 2, base], br = [cx + w / 2, base], rb = [cx + lean * w * 0.55, base];
  ctx.fillStyle = mixHex(col, '#ffffff', 0.10); ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...bl); ctx.lineTo(...rb); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mixHex(col, '#000000', 0.22); ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...rb); ctx.lineTo(...br); ctx.closePath(); ctx.fill();
  if (snow > 0) {
    const f = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], l1 = f(top, bl, snowH), l2 = f(top, rb, snowH * 0.9), r1 = f(top, br, snowH);
    const mid = [lerp(l2[0], top[0], 0.2), l2[1] + h * 0.07];
    ctx.globalAlpha *= snow; ctx.fillStyle = G.snow; ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...l1); ctx.lineTo(lerp(l1[0], l2[0], 0.5), l1[1] + h * 0.05); ctx.lineTo(...l2); ctx.lineTo(...mid); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.snowSh; ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...l2); ctx.lineTo(lerp(l2[0], r1[0], 0.5), l2[1] + h * 0.06); ctx.lineTo(...r1); ctx.closePath(); ctx.fill();
    ctx.globalAlpha /= snow;
  }
}
function range(base, h, w, col, seed, off, snow, n = 6, step = 380) {
  const span = n * step;
  for (let k = 0; k < n + 2; k++) {
    const x = -300 + mod(k * step + off + (rnd(seed + k) - 0.5) * step * 0.6, span + step), hh = h * (0.55 + 0.45 * rnd(seed + k * 3 + 1));
    peak(x, base, w * (0.8 + 0.5 * rnd(seed + k * 7)), hh, col, (rnd(seed + k * 5) - 0.5) * 0.18, snow);
  }
}
/** falling streaks (snow / rain / ash): thin diagonal lines */
export function fall(t, { n = 60, a = 0.5, ang = 0.28, speed = 520, len = 60, seed = 7, rgb = '230,235,225', y0 = 0, y1 = H, w = 2.4 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.strokeStyle = `rgb(${rgb})`; ctx.lineCap = 'round'; const dx = Math.sin(ang), dy = Math.cos(ang), hh = y1 - y0 + len * 2;
  for (let i = 0; i < n; i++) {
    const sp = speed * (0.6 + rnd(seed + i * 3)), p = mod(rnd(seed + i) * hh + t * sp, hh), x = mod(rnd(seed + i + 50) * (W + 400) - 200 + p * dx * 0.9, W + 400) - 200, y = y0 - len + p;
    const l = len * (0.5 + rnd(seed + i + 9)); ctx.globalAlpha = a * (0.3 + 0.7 * rnd(seed + i + 70)); ctx.lineWidth = w * (0.6 + rnd(seed + i + 80)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * l, y + dy * l); ctx.stroke();
  }
  ctx.restore();
}
/** whole backdrop: starry sky, glow, three faceted mountain ranges (parallax via sx), pale misty plain. t = time in shot */
export function peaks(t, { mood = 'night', horizon = 1000, sx = 0, drift = 1, snowFall = 1, starsA = 1, fogA = 1, sunX = 540, sunR = 0, behind = null } = {}) {
  const m = SKIES[mood];
  const g = ctx.createLinearGradient(0, 0, 0, H); m.sky.forEach(([p, c]) => g.addColorStop(p, c)); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  if (mood !== 'gold') stars(t, horizon - 160, starsA * (mood === 'dark' ? 0.5 : 1));
  glow(sunX, horizon - 120, 900, m.glow[0], m.glow[1]);
  if (sunR > 0) { glow(sunX, horizon - 140, sunR * 4, '255,226,160', 0.55); ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(sunX, horizon - 140, sunR, 0, TAU); ctx.fill(); }
  if (behind) behind(); // sky objects (moon, rock, comet) that must sit behind the mountains
  range(horizon - 20, 430, 900, m.far, 5, sx * 0.25 + t * 1.5 * drift, 0.9, 5, 440);
  fogBand(horizon - 20, t, m, 0.28 * fogA);
  range(horizon + 40, 560, 1100, m.mid, 17, sx * 0.55 + t * 3 * drift, 1, 5, 520);
  fogBand(horizon + 20, t, m, 0.22 * fogA);
  range(horizon + 120, 520, 1300, m.near, 31, sx + t * 6 * drift, 0.55, 4, 640);
  // pale plain
  const gp = ctx.createLinearGradient(0, horizon + 70, 0, H); gp.addColorStop(0, m.ground[0]); gp.addColorStop(0.55, mixHex(m.ground[0], m.ground[1], 0.6)); gp.addColorStop(1, m.ground[1]);
  ctx.fillStyle = gp; ctx.fillRect(-50, horizon + 70, W + 100, H);
  fogBand(horizon + 90, t, m, 0.3 * fogA);
  if (snowFall > 0) fall(t, { n: 46, a: 0.5 * snowFall, seed: 3 + Math.round(sx) % 5 });
}
function fogBand(y, t, m, a) {
  if (a <= 0) return; const c = m.glow[0];
  ctx.save();
  for (let k = 0; k < 4; k++) { const x = mod(rnd(k + 3) * 1500 + t * (6 + 4 * k), 1500) - 220, rx = 480 + 160 * rnd(k + 5); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.16); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
/** plain dark slate backdrop with faceted shards, for inside-the-body and prop shots */
export function slateRoom(t, { cy = 900, rgb = '245,200,120', a = 0.2, sx = 0, mist = 1 } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05090b'); g.addColorStop(0.55, '#14211f'); g.addColorStop(1, '#070d0e'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  glow(540, cy, 950, rgb, a);
  ctx.save(); ctx.globalAlpha = 0.5;
  for (let k = 0; k < 9; k++) { const x = mod(rnd(k + 11) * 1500 + sx * (0.2 + 0.1 * k) + t * 3 * (1 + k % 3), 1500) - 210, w = 160 + rnd(k + 2) * 240, h = 520 + rnd(k + 4) * 700, base = 1500 + rnd(k + 6) * 120; ctx.save(); ctx.translate(x, base); peak(0, 0, w, h, k % 2 ? '#1c2c2f' : '#15221f', (rnd(k) - 0.5) * 0.2, 0); ctx.restore(); }
  ctx.restore();
  fogBand(cy + 200, t, { glow: [rgb] }, 0.16 * mist);
  dust(t, { n: 40, a: 0.5, y0: 100, y1: 1500, seed: 17 });
}
// ═════════════════════════ LIGHT ═════════════════════════
/** radiating thin light rays on a glowing disc (the "sun burst"). p 0..1 = how far it has bloomed */
export function rayBurst(x, y, t, { n = 90, a = 1, rgb = '255,240,205', spin = 0.04, len = 1900, core = 1, bg = true } = {}) {
  if (a <= 0) return;
  ctx.save();
  if (bg) { const g = ctx.createRadialGradient(x, y, 0, x, y, 1400); g.addColorStop(0, `rgba(${rgb},${0.95 * a})`); g.addColorStop(0.25, `rgba(210,205,180,${0.55 * a})`); g.addColorStop(1, `rgba(60,64,58,${0.0})`); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600); }
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + t * spin + (rnd(i + 5) - 0.5) * 0.05, l = len * (0.45 + 0.55 * rnd(i + 21)), w = 1.2 + 4 * rnd(i + 41) ** 2;
    const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * l, y + Math.sin(ang) * l); g.addColorStop(0, `rgba(${rgb},${0.9 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * 40, y + Math.sin(ang) * 40); ctx.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); ctx.stroke();
  }
  glow(x, y, 520 * core, rgb, 0.95 * a); glow(x, y, 220 * core, '255,255,245', 0.9 * a);
  ctx.restore();
}
/** golden spark streaks flying out from (x, y). p 0..1 */
export function sparks(x, y, p, { n = 70, r = 600, rgb = '255,206,120', seed = 9, up = 0.4, len = 46, w = 4 } = {}) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = `rgb(${rgb})`;
  for (let i = 0; i < n; i++) {
    const ang = rnd(seed + i) * TAU, sp = 0.45 + rnd(seed + i * 3) * 0.75, d = r * eo(p) * sp, dx = Math.cos(ang), dy = Math.sin(ang) - up * 0.5, l = len * (1 - p) * (0.5 + rnd(seed + i * 5));
    const px = x + dx * d, py = y + dy * d + p * p * 120; ctx.globalAlpha = (1 - p) * (0.6 + 0.4 * rnd(seed + i * 7)); ctx.lineWidth = w * (0.5 + rnd(seed + i * 9));
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - dx * l, py - dy * l); ctx.stroke();
  }
  ctx.restore();
}
/** a glowing diagonal light slash from a to b, p 0..1 draws it; fades after p>1 via a */
export function slash(a, b, p, { rgb = '255,178,90', w = 22, al = 1 } = {}) {
  if (p <= 0 || al <= 0) return;
  const q = clamp(p), e = [lerp(a[0], b[0], eo(q)), lerp(a[1], b[1], eo(q))];
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const [ww, aa] of [[w * 3.2, 0.12], [w * 1.6, 0.3], [w * 0.6, 0.95]]) { ctx.globalAlpha = al * aa; ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); }
  glow(e[0], e[1], w * 5, rgb, 0.8 * al);
  ctx.restore();
}
export function dust(t, { n = 60, a = 0.5, rgb = '255,236,200', size = 2.6, y0 = 0, y1 = H, rise = 8, wind = 10, seed = 5 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgb(${rgb})`; const hh = y1 - y0;
  for (let k = 0; k < n; k++) {
    const px = mod(rnd(seed + k) * W + t * wind * (0.5 + rnd(seed + k * 2)) + Math.sin(t * 0.6 + k) * 14, W), py = y0 + mod(rnd(seed + k * 3) * hh - t * rise * (0.4 + rnd(seed + k * 5)), hh);
    ctx.globalAlpha = a * (0.3 + 0.7 * rnd(seed + k * 11)) * (0.6 + 0.4 * Math.sin(t * 2 + k * 3)); ctx.beginPath(); ctx.arc(px, py, size * (0.4 + rnd(seed + k * 7) * 1.1), 0, TAU); ctx.fill();
  }
  ctx.restore();
}
/** floating rock chips (lit on the upper-left face). k 0..1 = how high they have drifted */
export function debris(t, { n = 18, a = 1, y0 = 100, y1 = 1500, seed = 12, size = 1, drift = 1 } = {}) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = mod(rnd(seed + i) * (W + 200) - 100 + Math.sin(t * 0.4 + i * 2) * 30 * drift, W + 200) - 100, y = y0 + mod(rnd(seed + i + 40) * (y1 - y0) - t * (14 + 22 * rnd(seed + i + 3)) * drift, y1 - y0), r = (10 + 30 * rnd(seed + i + 90)) * size, rot = t * (rnd(seed + i + 5) - 0.5) + i;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a * (0.55 + 0.45 * rnd(seed + i + 60));
    ctx.fillStyle = '#566063'; ctx.beginPath(); ctx.moveTo(-r, -r * 0.3); ctx.lineTo(-r * 0.2, -r); ctx.lineTo(r, -r * 0.4); ctx.lineTo(r * 0.7, r * 0.7); ctx.lineTo(-r * 0.6, r * 0.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9aa5a2'; ctx.beginPath(); ctx.moveTo(-r, -r * 0.3); ctx.lineTo(-r * 0.2, -r); ctx.lineTo(r * 0.15, -r * 0.15); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
/** gold-ringed round window: draws `inner()` clipped to a circle, then the ring. open 0..1 grows it */
export function portal(x, y, r, inner, { open = 1, rgb = '243,217,140', spin = 0 } = {}) {
  if (open <= 0.02) return;
  const rr = r * eo(clamp(open));
  ctx.save(); glow(x, y, rr * 1.7, rgb, 0.3 * open);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.clip(); ctx.fillStyle = '#05090b'; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); inner(); ctx.restore();
  ctx.lineCap = 'round'; ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 24;
  ctx.strokeStyle = G.goldDk; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(x, y, rr + 4, 0, TAU); ctx.stroke();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(x, y, rr + 4, 0, TAU); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = G.goldHi; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, Math.max(0, rr - 4), 0, TAU); ctx.stroke();
  ctx.fillStyle = G.goldHi; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + spin; ctx.beginPath(); ctx.arc(x + Math.cos(a) * (rr + 4), y + Math.sin(a) * (rr + 4), 4.5, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ═════════════════════════ FIGURES ═════════════════════════
const L1 = 128, L2 = 118;
function ik(sx, sy, hx, hy, dir) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = L1 + L2 - 2;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  const a = Math.atan2(dy, dx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), ang = Math.acos(c);
  return [sx + Math.cos(a + dir * ang) * L1, sy + Math.sin(a + dir * ang) * L1, sx + dx, sy + dy];
}
/** hand targets in local coords: feet at (0,0), up = -y. Shoulders sit at (+-84, -535). */
export const POSES = {
  stand: { L: [-112, -270], R: [112, -270] },
  belly: { L: [-30, -400], R: [34, -392] },
  hold: { L: [-60, -360], R: [48, -440] },
  ear: { L: [-112, -270], R: [124, -672] },
  open: { L: [-250, -690], R: [250, -690] },
  hunch: { L: [-34, -380], R: [36, -372] },
  fist: { L: [-190, -480], R: [190, -520] },
  cross: { L: [60, -430], R: [-60, -430] },
  point: { L: [-112, -270], R: [270, -600] },
};
export const lerpPose = (a, b, k) => { const A = POSES[a] || a, B = POSES[b] || b; return { L: [lerp(A.L[0], B.L[0], k), lerp(A.L[1], B.L[1], k)], R: [lerp(A.R[0], B.R[0], k), lerp(A.R[1], B.R[1], k)] }; };

function crown(kind, hy) {
  const gold = G.gold, hi = G.goldHi;
  if (kind === 'none') return;
  if (kind === 'crop' || kind === 'grey') { // short hair cap: dark for the boy, silver for the grandfather
    const c = kind === 'grey' ? '#c3c7bd' : '#10181a', h2 = kind === 'grey' ? '#f0f2ea' : '#2c3d40';
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, hy - 28, 57, 44, 0, Math.PI, TAU); ctx.lineTo(57, hy - 6); ctx.quadraticCurveTo(52, hy - 30, 32, hy - 31); ctx.lineTo(-32, hy - 31); ctx.quadraticCurveTo(-52, hy - 30, -57, hy - 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = h2; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-6, hy - 28, 42, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke(); return;
  }
  if (kind === 'rays') {
    for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.5 + (i - 4) * 0.2, l = 96 - Math.abs(i - 4) * 9; ctx.fillStyle = i % 2 ? gold : hi; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.09) * 56, hy - 28 + Math.sin(a - 0.09) * 60); ctx.lineTo(Math.cos(a) * (56 + l), hy - 28 + Math.sin(a) * (60 + l)); ctx.lineTo(Math.cos(a + 0.09) * 56, hy - 28 + Math.sin(a + 0.09) * 60); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = G.goldDk; ctx.beginPath(); ctx.roundRect(-56, hy - 40, 112, 24, 8); ctx.fill(); ctx.fillStyle = gold; ctx.beginPath(); ctx.roundRect(-56, hy - 42, 112, 16, 8); ctx.fill();
    ctx.fillStyle = '#e7fff6'; ctx.beginPath(); ctx.arc(0, hy - 30, 9, 0, TAU); ctx.fill();
  } else if (kind === 'turban') {
    ctx.fillStyle = G.clothDk; ctx.beginPath(); ctx.ellipse(0, hy - 38, 66, 52, 0, Math.PI, TAU); ctx.lineTo(60, hy - 14); ctx.lineTo(-60, hy - 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = G.clothHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 8, hy - 20 - i * 18); ctx.quadraticCurveTo(0, hy - 52 - i * 18, 62 - i * 8, hy - 26 - i * 14); ctx.stroke(); }
    ctx.fillStyle = gold; ctx.beginPath(); ctx.roundRect(-58, hy - 30, 116, 18, 8); ctx.fill();
    ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.moveTo(0, hy - 54); ctx.lineTo(11, hy - 36); ctx.lineTo(0, hy - 18); ctx.lineTo(-11, hy - 36); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hi; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, hy - 74); ctx.quadraticCurveTo(26, hy - 112, 8, hy - 150); ctx.stroke();
  } else if (kind === 'crest') {
    ctx.fillStyle = G.clothDk; ctx.beginPath(); ctx.ellipse(0, hy - 24, 58, 40, 0, Math.PI, TAU); ctx.fill();
    for (let i = 0; i < 5; i++) { const a = -Math.PI * 0.5 + (i - 2) * 0.34; ctx.save(); ctx.translate(0, hy - 30); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = i % 2 ? G.slate3 : G.clothHi; ctx.beginPath(); ctx.ellipse(0, -96, 17, 74, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = gold; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse(0, -104, 6, 14, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = G.goldDk; ctx.beginPath(); ctx.roundRect(-56, hy - 38, 112, 22, 8); ctx.fill(); ctx.fillStyle = gold; ctx.beginPath(); ctx.roundRect(-56, hy - 40, 112, 14, 7); ctx.fill();
  } else { // 'band': hair bun + gold circlet
    ctx.fillStyle = G.clothDk; ctx.beginPath(); ctx.arc(0, hy - 62, 24, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, hy - 24, 54, 38, 0, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = gold; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, hy - 16, 52, 22, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = hi; ctx.beginPath(); ctx.arc(0, hy - 38, 7, 0, TAU); ctx.fill();
  }
}
function face(hy, expr, look, blink, t) {
  const E = { calm: [0.0, 'line'], fierce: [0.34, 'frown'], wonder: [-0.2, 'o'], wince: [0.22, 'wince'], smile: [-0.08, 'smile'], sleep: [-0.05, 'sleep'], laugh: [-0.22, 'laugh'], sad: [-0.5, 'frown'] }[expr] || [0, 'line'];
  if (expr === 'sleep') blink = true;
  const [tilt, mouth] = E;
  // eyes
  for (const sd of [-1, 1]) {
    const ex = sd * 21, ey = hy + 2;
    ctx.fillStyle = '#d9d6c6'; ctx.beginPath(); ctx.ellipse(ex, ey, 11.5, blink ? 1.5 : 7.5, 0, 0, TAU); ctx.fill();
    if (!blink) { ctx.fillStyle = '#121a1c'; ctx.beginPath(); ctx.arc(ex + look[0] * 4, ey + look[1] * 3, 5.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + look[0] * 4 - 1.6, ey + look[1] * 3 - 2, 1.5, 0, TAU); ctx.fill(); }
  }
  // brows: inner end drops when fierce / wincing, lifts when wondering
  ctx.strokeStyle = '#12181a'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 38, hy - 24 - tilt * 6); ctx.lineTo(sd * 9, hy - 17 + tilt * 24); ctx.stroke(); }
  // nose
  ctx.strokeStyle = G.skinSh; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(2, hy + 8); ctx.lineTo(7, hy + 28); ctx.lineTo(-3, hy + 30); ctx.stroke();
  // mouth
  ctx.strokeStyle = '#1a1214'; ctx.fillStyle = '#2a1618'; ctx.lineWidth = 5.5; const my = hy + 48;
  ctx.beginPath();
  if (mouth === 'o') { ctx.ellipse(0, my + 2, 9, 12, 0, 0, TAU); ctx.fill(); } else if (mouth === 'frown') { ctx.moveTo(-17, my + 5); ctx.quadraticCurveTo(0, my - 7, 17, my + 5); ctx.stroke(); }
  else if (mouth === 'wince') { ctx.moveTo(-15, my + 6); ctx.lineTo(-5, my); ctx.lineTo(5, my + 5); ctx.lineTo(15, my - 1); ctx.stroke(); } else if (mouth === 'smile') { ctx.moveTo(-16, my - 2); ctx.quadraticCurveTo(0, my + 12, 16, my - 2); ctx.stroke(); }
  else if (mouth === 'laugh') { ctx.moveTo(-19, my - 5); ctx.quadraticCurveTo(0, my + 30, 19, my - 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c4636a'; ctx.beginPath(); ctx.ellipse(0, my + 9, 9, 5, 0, 0, TAU); ctx.fill(); }
  else if (mouth === 'sleep') { ctx.ellipse(0, my + 4, 6, 8, 0, 0, TAU); ctx.fill(); }
  else { ctx.moveTo(-13, my + 2); ctx.lineTo(13, my + 2); ctx.stroke(); }
}
/** a flat-shaded person with a face. Feet at (x, y); s scales (1 = ~720 px tall).
 *  crown: 'rays'|'turban'|'crest'|'band' · expr: 'calm'|'fierce'|'wonder'|'wince'|'smile' · glow: rim-light amount 0..1 · cape: 0|1 · belly: warm glow on the stomach */
export function figure({ x = 540, y = 1250, s = 1, pose = 'stand', lean = 0, crown: ck = 'turban', expr = 'calm', look = [0, 0], glow: gl = 0.5, rim = '255,246,222', cape = 0, belly = 0, bellyRgb = '255,178,90', t = 0, flip = 1, tone = 1, mustache = false, hair = G.clothDk } = {}) {
  const P = typeof pose === 'string' ? POSES[pose] : pose, hipY = -336, headY = -652 + Math.sin(t * 1.6) * 2;
  const blink = (t * 0.37 % 1) > 0.965;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  const sk = [mixHex(G.skin, '#000000', 1 - tone), mixHex(G.skinHi, '#000000', 1 - tone), mixHex(G.skinSh, '#000000', 1 - tone)];
  const arms = [[-1, P.L], [1, P.R]].map(([sd, h]) => { const sy = -536 + (lean * 20); return { sd, sy, pts: ik(sd * 84, sy, h[0], h[1], sd < 0 ? 1 : -1) }; });
  const tors = new Path2D(); tors.moveTo(-96, -548); tors.quadraticCurveTo(0, -586, 96, -548); tors.lineTo(74, -430); tors.quadraticCurveTo(68, -380, 66, -340); tors.lineTo(-66, -340); tors.quadraticCurveTo(-68, -380, -74, -430); tors.closePath();
  // cape behind everything
  if (cape) {
    const fl = Math.sin(t * 1.9) * 16, fl2 = Math.sin(t * 1.4 + 1) * 22; ctx.fillStyle = G.clothDk; ctx.beginPath(); ctx.moveTo(-90, -556); ctx.quadraticCurveTo(0, -592, 90, -556);
    ctx.bezierCurveTo(150 + fl, -400, 190 + fl2, -200, 220 + fl2 * 1.3, -60); ctx.lineTo(120 + fl, -30); ctx.lineTo(0, -48 + fl * 0.3); ctx.lineTo(-130 - fl, -22); ctx.lineTo(-210 - fl2, -70);
    ctx.bezierCurveTo(-190 - fl2, -220, -150 - fl, -420, -90, -556); ctx.closePath(); ctx.fill();
    ctx.fillStyle = G.cloth; ctx.beginPath(); ctx.moveTo(-90, -556); ctx.bezierCurveTo(-150 - fl, -420, -190 - fl2, -220, -210 - fl2, -70); ctx.lineTo(-170 - fl, -86); ctx.bezierCurveTo(-150 - fl, -240, -120, -420, -70, -552); ctx.closePath(); ctx.fill();
  }
  // glow pass: soft light halo + thin bright rim around the silhouette (drawn under the real body)
  if (gl > 0) {
    ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean); ctx.translate(0, -hipY); ctx.shadowColor = `rgba(${rim},${0.55 * gl})`; ctx.shadowBlur = 26 * gl + 4; ctx.strokeStyle = `rgba(${rim},${0.9 * gl})`; ctx.fillStyle = sk[0]; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.lineWidth = 7; ctx.fill(tors); ctx.stroke(tors); ctx.beginPath(); ctx.ellipse(0, headY, 52, 60, 0, 0, TAU); ctx.fill(); ctx.stroke();
    for (const a of arms) { ctx.lineWidth = 48; ctx.beginPath(); ctx.moveTo(a.sd * 84, a.sy); ctx.lineTo(a.pts[0], a.pts[1]); ctx.lineTo(a.pts[2], a.pts[3]); ctx.stroke(); }
    ctx.restore();
  }
  // legs + feet
  ctx.fillStyle = sk[2]; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sd * 34 - 21, -160, 42, 142, 12); ctx.fill(); ctx.fillStyle = '#10181a'; ctx.beginPath(); ctx.ellipse(sd * 38 + sd * 8, -10, 40, 15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = sk[2]; }
  // skirt
  ctx.fillStyle = G.cloth; ctx.beginPath(); ctx.moveTo(-72, -346); ctx.lineTo(72, -346); ctx.lineTo(100, -150); ctx.lineTo(-100, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.clothHi; ctx.beginPath(); ctx.moveTo(-72, -346); ctx.lineTo(-10, -346); ctx.lineTo(-30, -150); ctx.lineTo(-100, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.clothDk; ctx.beginPath(); ctx.moveTo(8, -346); ctx.lineTo(34, -346); ctx.lineTo(48, -150); ctx.lineTo(14, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = G.gold; ctx.fillRect(-100, -168, 200, 14); ctx.fillStyle = G.goldHi; ctx.fillRect(-100, -168, 200, 4);
  // torso (lean about the hips)
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean); ctx.translate(0, -hipY);
  ctx.fillStyle = sk[0]; ctx.fill(tors);
  ctx.save(); ctx.clip(tors); ctx.fillStyle = sk[2]; ctx.globalAlpha = 0.7; ctx.fillRect(14, -600, 120, 300); ctx.globalAlpha = 1; ctx.fillStyle = sk[1]; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(-44, -500, 34, 24, -0.3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = sk[2]; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-34, -488, 36, 0.2, Math.PI * 0.85); ctx.stroke(); ctx.beginPath(); ctx.arc(34, -488, 36, Math.PI * 0.15, Math.PI * 0.8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -460); ctx.lineTo(0, -350); ctx.stroke();
  if (belly > 0) { ctx.globalCompositeOperation = 'lighter'; glow(0, -410, 190, bellyRgb, belly); }
  ctx.restore();
  // sash across the chest
  ctx.fillStyle = G.clothDk; ctx.beginPath(); ctx.moveTo(-80, -552); ctx.lineTo(-44, -556); ctx.lineTo(72, -346); ctx.lineTo(32, -344); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = G.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-44, -556); ctx.lineTo(72, -346); ctx.stroke();
  ctx.fillStyle = G.goldDk; ctx.fillRect(-68, -356, 136, 22); ctx.fillStyle = G.gold; ctx.fillRect(-68, -356, 136, 14); ctx.fillStyle = G.goldHi; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 18, -349, 4, 0, TAU); ctx.fill(); }
  // neck, necklace
  ctx.fillStyle = sk[2]; ctx.fillRect(-22, -604, 44, 54);
  ctx.strokeStyle = G.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -566, 50, 0.15, Math.PI - 0.15); ctx.stroke();
  ctx.fillStyle = G.bone; for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 8) * (Math.PI - 0.7); ctx.beginPath(); ctx.arc(Math.cos(a) * 60, -552 + Math.sin(a) * 52, 7, 0, TAU); ctx.fill(); }
  // head
  ctx.save(); ctx.translate(0, headY);
  ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(0, -6, 56, 62, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = sk[0]; ctx.beginPath(); ctx.ellipse(0, 4, 50, 58, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 4, 50, 58, 0, 0, TAU); ctx.clip(); ctx.fillStyle = sk[2]; ctx.globalAlpha = 0.65; ctx.fillRect(18, -70, 60, 140); ctx.globalAlpha = 1; ctx.restore();
  for (const sd of [-1, 1]) { ctx.fillStyle = sk[0]; ctx.beginPath(); ctx.ellipse(sd * 52, 6, 9, 17, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = G.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sd * 52, 36, 11, 0, TAU); ctx.stroke(); }
  face(0, expr, look, blink, t);
  if (mustache) { ctx.fillStyle = typeof mustache === 'string' ? mustache : '#10181a'; ctx.beginPath(); ctx.moveTo(-26, 36); ctx.quadraticCurveTo(0, 28, 26, 36); ctx.quadraticCurveTo(0, 46, -26, 36); ctx.fill(); }
  ctx.restore();
  crown(ck, headY);
  // arms on top of the torso
  for (const a of arms) {
    const [ex, ey, hx, hy] = a.pts; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = sk[0]; ctx.lineWidth = 42; ctx.beginPath(); ctx.moveTo(a.sd * 84, a.sy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.lineWidth = 35; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = sk[0]; ctx.beginPath(); ctx.arc(hx, hy, 22, 0, TAU); ctx.fill();
    const au = Math.atan2(ey - a.sy, ex - a.sd * 84), fa = Math.atan2(hy - ey, hx - ex);
    ctx.save(); ctx.translate(a.sd * 84 + Math.cos(au) * 50, a.sy + Math.sin(au) * 50); ctx.rotate(au); ctx.fillStyle = G.goldDk; ctx.beginPath(); ctx.roundRect(-14, -26, 28, 52, 7); ctx.fill(); ctx.fillStyle = G.gold; ctx.beginPath(); ctx.roundRect(-14, -26, 17, 52, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(hx - Math.cos(fa) * 40, hy - Math.sin(fa) * 40); ctx.rotate(fa); ctx.fillStyle = G.gold; ctx.beginPath(); ctx.roundRect(-14, -22, 28, 44, 7); ctx.fill(); ctx.fillStyle = G.goldHi; ctx.fillRect(-14, -22, 6, 44); ctx.restore();
  }
  ctx.restore(); ctx.restore();
}

// ═════════════════════════ ORGANS (Legend palette: slate-teal, gold outline, warm inner glow) ═════════════════════════
function stomachPath() {
  const p = new Path2D();
  p.moveTo(-70, -130); p.bezierCurveTo(-20, -172, 70, -166, 122, -108); p.bezierCurveTo(192, -28, 172, 112, 60, 152);
  p.bezierCurveTo(-10, 176, -102, 150, -122, 80); p.bezierCurveTo(-142, 20, -120, -32, -70, -62); p.bezierCurveTo(-58, -90, -92, -104, -70, -130); p.closePath();
  return p;
}
/** stomach. fill 0..1 (food), squeeze 0..1 (muscle wave), hollow = empty glowing walls */
export function stomachL(x, y, sc, t, { fill = 0, squeeze = 0, rgb = '255,178,90', glowA = 0.5, hollow = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (1 - squeeze * 0.05), sc * (1 + squeeze * 0.05));
  const p = stomachPath();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#142322'; ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(-96, -330); ctx.lineTo(-84, -130); ctx.stroke(); ctx.strokeStyle = '#4c7470'; ctx.lineWidth = 46; ctx.stroke();
  ctx.strokeStyle = '#7fa8a2'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-104, -330); ctx.lineTo(-92, -130); ctx.stroke();
  glow(0, 0, 380, rgb, glowA * 0.75);
  ctx.fillStyle = '#35584f'; ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = '#6a9a92'; ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(10, -200); ctx.lineTo(-90, 200); ctx.lineTo(-200, 200); ctx.closePath(); ctx.fill();
  ctx.fillStyle = hollow ? '#0c1413' : '#16282a'; ctx.save(); ctx.scale(0.86, 0.86); ctx.fill(p); ctx.restore();
  if (fill > 0) {
    const top = lerp(170, -120, fill); ctx.fillStyle = '#d19a45'; ctx.beginPath(); ctx.moveTo(-200, 200);
    for (let i = 0; i <= 20; i++) ctx.lineTo(-200 + i * 20, top + Math.sin(t * 2 + i * 0.7) * 5 - squeeze * 8 * Math.sin(i * 0.5)); ctx.lineTo(200, 200); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 16; k++) { const cx = -90 + rnd(k) * 190 + Math.sin(t * 1.3 + k) * 6, cy = top + 22 + rnd(k + 40) * (190 - top) * 0.9 + Math.cos(t * 1.1 + k) * 5; ctx.fillStyle = ['#efc267', '#a8662b', '#d98a3a', '#8aa86a'][k % 4]; ctx.beginPath(); ctx.ellipse(cx, cy, 14 + rnd(k + 9) * 16, 10 + rnd(k + 5) * 12, rnd(k) * 3, 0, TAU); ctx.fill(); }
  }
  if (hollow) glow(0, 20, 190, rgb, 0.3 + 0.2 * Math.sin(t * 6));
  ctx.restore();
  ctx.shadowColor = `rgba(${rgb},0.8)`; ctx.shadowBlur = 24; ctx.strokeStyle = G.goldHi; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.restore();
}
/** draw the gut tube from mist.makeGut (slate tube, gold highlight); squeeze(u) narrows it where a muscle wave passes */
export function gutL(gut, squeeze = () => 0) {
  const wf = (u) => 1 - 0.38 * squeeze(u);
  gut.stroke(0, 1, 80, '#0b1514', 1, wf); gut.stroke(0, 1, 66, '#3e6561', 1, wf); gut.stroke(0, 1, 48, '#6f9d95', 1, wf);
  ctx.save(); ctx.translate(0, -12); gut.stroke(0, 1, 9, 'rgba(243,217,140,0.7)', 1, wf); ctx.restore();
}
