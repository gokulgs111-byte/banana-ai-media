// MIST engine: dark cinematic layered scenes drawn in code (original art, no AI images).
// Look: deep teal night, misty pine silhouettes in depth layers, soft light rays, drifting motes,
// rim-lit faceless silhouettes, glowing x-ray organs. Everything draws on the shared ctx from lib.js.
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './lib.js';

export const M = {
  cream: '#F3E9D2', amber: '#FFB45A', amberHi: '#FFE0A6', cyan: '#7FE7FF', cyanDeep: '#2BB5D6', red: '#FF6A4D', ink: '#05090D',
};

// ---------- colour helpers ----------
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const mod = (v, n) => ((v % n) + n) % n;

// ---------- light and atmosphere ----------
export function glow(x, y, r, rgb, a, comp = 'lighter') {
  if (a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save(); ctx.globalCompositeOperation = comp; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
export function sky(stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => g.addColorStop(p, c));
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
/** soft light rays fanning from (ox, oy) */
export function rays(ox, oy, t, o = {}) {
  const { n = 8, len = 2700, spread = 1.0, rgb = '255,236,190', a = 0.14, aim = Math.PI / 2, sway = 0.05, seed = 3 } = o;
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1) - 0.5, ang = aim + f * spread + Math.sin(t * 0.35 + i * 1.7) * sway;
    const wd = 0.03 + rnd(seed + i) * 0.05, al = a * (0.45 + 0.55 * rnd(seed + i * 3)) * (0.82 + 0.18 * Math.sin(t * 0.9 + i));
    const ex = ox + Math.cos(ang) * len, ey = oy + Math.sin(ang) * len;
    const g = ctx.createLinearGradient(ox, oy, ex, ey); g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(ang - wd) * len, oy + Math.sin(ang - wd) * len); ctx.lineTo(ox + Math.cos(ang + wd) * len, oy + Math.sin(ang + wd) * len);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/** drifting fog: wide soft ellipses sliding sideways around height y */
export function fog(y, t, o = {}) {
  const { rgb = '160,195,195', a = 0.2, h = 380, speed = 14, seed = 1, n = 6 } = o;
  if (a <= 0) return;
  ctx.save();
  for (let k = 0; k < n; k++) {
    const sp = speed * (0.6 + rnd(seed + k + 9)), x = mod(rnd(seed + k) * (W * 1.6) + t * sp, W * 1.6 + 700) - 350;
    const yy = y + (rnd(seed + k + 4) - 0.5) * h * 0.5, rx = 380 + rnd(seed + k + 2) * 340, ry = h * (0.35 + rnd(seed + k + 7) * 0.35);
    ctx.save(); ctx.translate(x, yy); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
/** floating specks (dust, embers, spores) */
export function motes(t, o = {}) {
  const { n = 70, rgb = '255,240,210', a = 0.6, size = 3, rise = 10, wind = 18, seed = 5, y0 = 0, y1 = H, twinkle = 1 } = o;
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgb(${rgb})`;
  const hh = y1 - y0;
  for (let k = 0; k < n; k++) {
    const px = mod(rnd(seed + k) * W + t * wind * (0.5 + rnd(seed + k * 2)) + Math.sin(t * 0.6 + k) * 14, W);
    const py = y0 + mod(rnd(seed + k * 3) * hh - t * rise * (0.4 + rnd(seed + k * 5)), hh);
    const sz = size * (0.4 + rnd(seed + k * 7) * 1.1), tw = 1 - twinkle * 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + k * 3.1));
    ctx.globalAlpha = a * tw * (0.3 + 0.7 * rnd(seed + k * 11)); ctx.beginPath(); ctx.arc(px, py, sz, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
/** concentric sound / pulse rings around (x, y) */
export function soundRings(x, y, t, o = {}) {
  const { n = 3, r0 = 60, r1 = 420, a = 1, rgb = '255,190,100', lw = 6, speed = 0.9, squash = 1 } = o;
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const p = (t * speed + i / n) % 1, r = lerp(r0, r1, eo(p));
    ctx.strokeStyle = `rgba(${rgb},${(1 - p) * (1 - p) * a})`; ctx.lineWidth = lw * (1 - p * 0.5) + 1;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * squash, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
/** screen-space finish: vignette (called by main.js after the shot) */
export function vignette(a = 0.7) {
  const g = ctx.createRadialGradient(W / 2, H * 0.47, H * 0.28, W / 2, H * 0.47, H * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---------- forest ----------
function pine(x, base, h, w, col) {
  const tiers = 6, top = base - h;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, top);
  for (let i = 1; i <= tiers; i++) { const yy = top + h * 0.93 * (i / tiers), hw = (w / 2) * (i / tiers) ** 0.9; ctx.lineTo(x + hw, yy); if (i < tiers) ctx.lineTo(x + hw * 0.5, yy - h * 0.022); }
  ctx.lineTo(x + w * 0.05, base - h * 0.07); ctx.lineTo(x + w * 0.05, base); ctx.lineTo(x - w * 0.05, base); ctx.lineTo(x - w * 0.05, base - h * 0.07);
  for (let i = tiers; i >= 1; i--) { const yy = top + h * 0.93 * (i / tiers), hw = (w / 2) * (i / tiers) ** 0.9; if (i < tiers) ctx.lineTo(x - hw * 0.5, yy - h * 0.022); ctx.lineTo(x - hw, yy); }
  ctx.closePath(); ctx.fill();
}
export function pineRow({ base, h, seed = 1, col, step = 120, off = 0, w = 0.46, jit = 0.35 }) {
  const n = Math.ceil((W + 700) / step) + 2, span = n * step;
  for (let k = 0; k < n; k++) {
    const x = -350 + mod(k * step + off + (rnd(seed + k) - 0.5) * step * 0.7, span), hh = h * (1 - jit * rnd(seed + k * 3 + 1));
    pine(x, base + (rnd(seed + k * 5) - 0.5) * 18, hh, hh * w, col);
  }
}
function mountains(base, h, col, seed, off) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-50, base + 40);
  for (let i = 0; i <= 12; i++) { const x = -50 + (W + 100) * (i / 12), y = base - h * (0.35 + 0.65 * rnd(seed + i + Math.floor(off / 800))) * (i % 2 ? 0.55 : 1); ctx.lineTo(x, y); }
  ctx.lineTo(W + 50, base + 40); ctx.closePath(); ctx.fill();
}
export const MOODS = {
  night: { sky: [[0, '#04101a'], [0.5, '#0e2c38'], [1, '#376a70']], glow: ['150,215,210', 0.38], mtn: '#29484f', far: '#2d4f57', mid: '#1f3a42', near: '#12252b', front: '#081317', ground: '#09151a', fog: '150,195,195', ray: '190,235,235' },
  amber: { sky: [[0, '#090d11'], [0.5, '#2a2622'], [1, '#8d6a3d']], glow: ['255,170,80', 0.5], mtn: '#4a3b2b', far: '#4d3d2c', mid: '#352b21', near: '#201a15', front: '#0e0b09', ground: '#100c0a', fog: '210,170,120', ray: '255,200,130' },
  dark: { sky: [[0, '#03070b'], [1, '#10242d']], glow: ['110,170,180', 0.2], mtn: '#16282f', far: '#14262d', mid: '#101f25', near: '#0b161b', front: '#050b0e', ground: '#060d11', fog: '110,150,155', ray: '150,210,220' },
  dawn: { sky: [[0, '#1c3548'], [0.45, '#6e7570'], [1, '#f4b87c']], glow: ['255,205,140', 0.7], mtn: '#5d6a6a', far: '#566262', mid: '#3b4a4b', near: '#243336', front: '#101c20', ground: '#121e21', fog: '255,214,168', ray: '255,222,160' },
  // daylight: clear blue sky, pale haze at the horizon (the sky() gradient spans the whole canvas, horizon sits at ~56 %)
  day: { sky: [[0, '#1b568a'], [0.32, '#3f86b8'], [0.56, '#bfe0ee'], [1, '#bfe0ee']], glow: ['255,244,214', 0.55], mtn: '#5a8a9a', far: '#477786', mid: '#315a68', near: '#1f3f4b', front: '#0e232a', ground: '#112a32', fog: '205,232,242', ray: '255,248,222' },
  // sunset: deep blue at the top (the daytime blue is still up there), red, then a hot orange horizon
  dusk: { sky: [[0, '#0e1a3c'], [0.26, '#3b2a58'], [0.42, '#b24a3c'], [0.56, '#ff9a4d'], [1, '#ffb25a']], glow: ['255,125,55', 0.8], mtn: '#4a2c3a', far: '#3f2736', mid: '#2b1d2a', near: '#1a1320', front: '#0b0810', ground: '#0d0a12', fog: '255,150,100', ray: '255,170,100' },
};
/** whole misty forest backdrop: sky, glow, mountains, three parallax pine rows, fog, ground. t = time in shot. */
export function forest(t, { mood = 'night', horizon = 1060, drift = 1, rayA = 1, fogA = 1, sx = 0, sun = null } = {}) {
  const m = MOODS[mood];
  sky(m.sky);
  glow(540, horizon - 40, 900, m.glow[0], m.glow[1]);
  if (sun) sunDisc(sun.x, sun.y, sun.r, sun);   // behind the mountains and pines: sun = {x, y, r, rgb?, core?, a?}
  if (rayA > 0) rays(540, -160, t, { rgb: m.ray, a: 0.16 * rayA, n: 9, spread: 0.95, seed: 3 });
  mountains(horizon - 20, 360, m.mtn, 21, sx);
  pineRow({ base: horizon + 20, h: 360, seed: 11, col: m.far, step: 82, off: t * 3 * drift + sx * 0.3, jit: 0.4 });
  fog(horizon - 40, t, { rgb: m.fog, a: 0.2 * fogA, h: 300, seed: 2, speed: 12 });
  { const g1 = ctx.createLinearGradient(0, horizon + 10, 0, horizon + 330); g1.addColorStop(0, m.far); g1.addColorStop(1, m.mid); ctx.fillStyle = g1; ctx.fillRect(-50, horizon + 12, W + 100, H); }
  pineRow({ base: horizon + 90, h: 560, seed: 31, col: m.mid, step: 150, off: t * 7 * drift + sx * 0.6, jit: 0.35 });
  fog(horizon + 40, t, { rgb: m.fog, a: 0.16 * fogA, h: 320, seed: 8, speed: 18 });
  pineRow({ base: horizon + 190, h: 800, seed: 51, col: m.near, step: 250, off: t * 14 * drift + sx, jit: 0.3 });
  // ground
  const g = ctx.createLinearGradient(0, horizon + 120, 0, H); g.addColorStop(0, m.near); g.addColorStop(0.25, m.ground); g.addColorStop(1, m.front);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-50, horizon + 230);
  ctx.bezierCurveTo(300, horizon + 170, 700, horizon + 270, W + 50, horizon + 200); ctx.lineTo(W + 50, H + 50); ctx.lineTo(-50, H + 50); ctx.closePath(); ctx.fill();
  fog(horizon + 230, t, { rgb: m.fog, a: 0.2 * fogA, h: 260, seed: 5, speed: 22 });
  // dark framing trunks (closest layer)
  pine(-60 - t * 4 * drift, H + 40, 1500, 420, m.front); pine(W + 70 + t * 4 * drift, H + 40, 1700, 480, m.front);
}
/** plain dark cavern backdrop for inside-the-body shots */
export function cavern(t, { rgb = '60,130,150', a = 0.22, cy = 820 } = {}) {
  sky([[0, '#03080c'], [0.5, '#071820'], [1, '#03080c']]);
  glow(540, cy, 900, rgb, a); fog(cy, t, { rgb: '70,130,145', a: 0.12, h: 520, seed: 9, speed: 10 });
  motes(t, { n: 55, rgb: '170,230,240', a: 0.5, size: 2.6, rise: 8, wind: 6, seed: 77 });
}

// ---------- people (faceless silhouettes, rim-lit) ----------
const L1 = 135, L2 = 125;
function ik(sx, sy, hx, hy, dir) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = L1 + L2 - 2;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  const a = Math.atan2(dy, dx), c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), ang = Math.acos(c);
  return [sx + Math.cos(a + dir * ang) * L1, sy + Math.sin(a + dir * ang) * L1, sx + dx, sy + dy];
}
export const POSES = {
  stand: { L: [-96, -300], R: [96, -300] },
  belly: { L: [-20, -418], R: [20, -418] },
  ear: { L: [-96, -300], R: [86, -650] },
  open: { L: [-240, -700], R: [240, -700] },
  hunch: { L: [-26, -392], R: [26, -392] },
  hips: { L: [-70, -372], R: [70, -372] },
};
export const lerpPose = (a, b, k) => { const A = POSES[a] || a, B = POSES[b] || b; return { L: [lerp(A.L[0], B.L[0], k), lerp(A.L[1], B.L[1], k)], R: [lerp(A.R[0], B.R[0], k), lerp(A.R[1], B.R[1], k)] }; };
/** a rim-lit faceless person. Feet at (x, y); s scales (1 = 700 px tall). */
export function person({ x = 540, y = 1500, s = 1, pose = 'stand', lean = 0, rim = '#FFC888', rimDir = 1, body = '#060b0f', belly = 0, bellyRgb = '255,180,90', breathe = 0, t = 0 }) {
  const P = typeof pose === 'string' ? POSES[pose] : pose, hipY = -330;
  const draw = (col, dx, dy) => {
    ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // legs
    ctx.lineWidth = 62; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 31, hipY + 10); ctx.lineTo(sd * 35, -14); ctx.stroke(); }
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 42, -8, 42, 17, 0, 0, TAU); ctx.fill(); }
    // upper body leans about the hips
    ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean); ctx.translate(0, -hipY);
    ctx.beginPath(); ctx.moveTo(-76, -544); ctx.quadraticCurveTo(0, -580, 76, -544); ctx.lineTo(66, -420); ctx.quadraticCurveTo(62, -370, 60, -318);
    ctx.lineTo(-60, -318); ctx.quadraticCurveTo(-62, -370, -66, -420); ctx.closePath(); ctx.fill();
    ctx.fillRect(-20, -596, 40, 56); ctx.beginPath(); ctx.arc(0, -638 + Math.sin(t * 1.6) * breathe, 55, 0, TAU); ctx.fill();
    for (const [sd, hand] of [[-1, P.L], [1, P.R]]) {
      const [ex, ey, hx, hy] = ik(sd * 68, -530, hand[0], hand[1], sd < 0 ? 1 : -1);
      ctx.lineWidth = 44; ctx.beginPath(); ctx.moveTo(sd * 68, -530); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.lineWidth = 37; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx, hy, 23, 0, TAU); ctx.fill();
    }
    ctx.restore(); ctx.restore();
  };
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  draw(rim, rimDir * 6, -4); draw(body, 0, 0);
  if (belly > 0) { ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean); ctx.translate(0, -hipY); glow(0, -418, 190, bellyRgb, belly); ctx.restore(); }
  ctx.restore();
}

// ---------- x-ray anatomy (screen coordinates) ----------
/** glowing x-ray body: head, short neck, shoulders to hips, arms; cyan outline, faint fill */
export function torsoXray({ cx = 540, cy = 930, w = 740, h = 780, rgb = '127,231,255', a = 1 }) {
  ctx.save(); ctx.globalAlpha = a; const x0 = cx - w / 2, x1 = cx + w / 2, top = cy - h / 2, bot = cy + h / 2;
  const nb = top - h * 0.03, nt = nb - h * 0.1, hr = w * 0.16, hy = nt - hr * 0.82;
  // arms first (behind the torso)
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const sx = cx + sd * w * 0.44, sy = top + h * 0.07, ex = cx + sd * w * 0.58, ey = bot - h * 0.04;
    ctx.strokeStyle = `rgba(${rgb},0.8)`; ctx.lineWidth = 112; ctx.shadowColor = `rgba(${rgb},0.8)`; ctx.shadowBlur = 22; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#06141b'; ctx.lineWidth = 100; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb},0.1)`; ctx.stroke();
  }
  const p = new Path2D();
  p.moveTo(x0 + w * 0.05, top + h * 0.1); p.bezierCurveTo(x0 + w * 0.16, top - h * 0.01, cx - w * 0.2, nb + h * 0.01, cx - w * 0.085, nb);
  p.lineTo(cx - w * 0.085, nt); p.lineTo(cx + w * 0.085, nt); p.lineTo(cx + w * 0.085, nb);
  p.bezierCurveTo(cx + w * 0.2, nb + h * 0.01, x1 - w * 0.16, top - h * 0.01, x1 - w * 0.05, top + h * 0.1);
  p.bezierCurveTo(x1 + w * 0.0, top + h * 0.3, x1 - w * 0.07, cy + h * 0.1, x1 - w * 0.09, bot); p.lineTo(x0 + w * 0.09, bot);
  p.bezierCurveTo(x0 + w * 0.07, cy + h * 0.1, x0 + w * 0.0, top + h * 0.3, x0 + w * 0.05, top + h * 0.1); p.closePath();
  const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, `rgba(${rgb},0.18)`); g.addColorStop(1, `rgba(${rgb},0.05)`);
  ctx.fillStyle = '#06141b'; ctx.fill(p); ctx.fillStyle = g; ctx.fill(p);
  ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 26; ctx.strokeStyle = `rgba(${rgb},0.9)`; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.beginPath(); ctx.ellipse(cx, hy, hr, hr * 1.12, 0, 0, TAU); ctx.fillStyle = '#06141b'; ctx.fill(); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
  ctx.restore();
}
/** stomach outline in unit space (centre 0,0; about 310 wide, 330 tall) */
function stomachPath() {
  const p = new Path2D();
  p.moveTo(-70, -130); p.bezierCurveTo(-20, -172, 70, -166, 122, -108); p.bezierCurveTo(192, -28, 172, 112, 60, 152);
  p.bezierCurveTo(-10, 176, -102, 150, -122, 80); p.bezierCurveTo(-142, 20, -120, -32, -70, -62); p.bezierCurveTo(-58, -90, -92, -104, -70, -130); p.closePath();
  return p;
}
/** x-ray stomach. fill 0..1 (food level), squeeze 0..1 (muscle wave), hollow = glowing empty walls */
export function stomach(x, y, sc, t, { fill = 0, squeeze = 0, rgb = '255,150,110', glowA = 0.5, hollow = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (1 - squeeze * 0.05), sc * (1 + squeeze * 0.05));
  const p = stomachPath();
  // esophagus
  ctx.lineCap = 'round'; ctx.strokeStyle = '#7a2f35'; ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(-96, -330); ctx.lineTo(-84, -130); ctx.stroke();
  ctx.strokeStyle = '#b4535a'; ctx.lineWidth = 46; ctx.stroke();
  glow(0, 0, 380, rgb, glowA * 0.8);
  const g = ctx.createRadialGradient(-30, -40, 20, 0, 0, 200); g.addColorStop(0, '#d9737a'); g.addColorStop(1, '#8e343f');
  ctx.fillStyle = g; ctx.fill(p);
  // inner cavity
  ctx.save(); ctx.clip(p);
  ctx.fillStyle = hollow ? '#220a10' : '#5e222b'; ctx.save(); ctx.translate(0, 0); ctx.scale(0.86, 0.86); ctx.fill(p); ctx.restore();
  if (fill > 0) {
    const top = lerp(170, -120, fill); ctx.fillStyle = '#c98a3e'; ctx.beginPath(); ctx.moveTo(-200, 200);
    for (let i = 0; i <= 20; i++) ctx.lineTo(-200 + i * 20, top + Math.sin(t * 2 + i * 0.7) * 5 - squeeze * 8 * Math.sin(i * 0.5)); ctx.lineTo(200, 200); ctx.closePath(); ctx.fill();
    for (let k = 0; k < 18; k++) {
      const cx = -90 + rnd(k) * 190 + Math.sin(t * 1.3 + k) * 6, cy = top + 22 + rnd(k + 40) * (190 - top) * 0.9 + Math.cos(t * 1.1 + k) * 5;
      ctx.fillStyle = ['#e8b65a', '#9a5a2a', '#d9843a', '#7ba05b'][k % 4]; ctx.beginPath(); ctx.ellipse(cx, cy, 14 + rnd(k + 9) * 16, 10 + rnd(k + 5) * 12, rnd(k) * 3, 0, TAU); ctx.fill();
    }
  }
  if (hollow) { glow(0, 20, 190, rgb, 0.3 + 0.2 * Math.sin(t * 6)); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,200,190,0.55)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.restore();
}

/** serpentine gut path, sampled; returns helpers */
export function makeGut(cx, cy, w, h) {
  const rows = 5, pts = [];
  for (let r = 0; r < rows; r++) { const y = cy - h / 2 + (h * (r + 0.5)) / rows, dir = r % 2 ? -1 : 1; pts.push([cx + dir * -w / 2 * 0.86, y], [cx + dir * w / 2 * 0.86, y]); }
  // Catmull-Rom through points with rounded turns
  const sm = []; const P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 18; k++) {
    const u = k / 18, a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2];
    const f = (p0, p1, p2, p3) => 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3);
    sm.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
  }
  sm.push(pts[pts.length - 1]);
  const len = [0]; for (let i = 1; i < sm.length; i++) len.push(len[i - 1] + Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]));
  const total = len[len.length - 1];
  const at = (u) => { const d = clamp(u) * total; let i = 1; while (i < len.length - 1 && len[i] < d) i++; const k = (d - len[i - 1]) / ((len[i] - len[i - 1]) || 1); return [lerp(sm[i - 1][0], sm[i][0], k), lerp(sm[i - 1][1], sm[i][1], k)]; };
  const stroke = (u0, u1, wd, col, a = 1, wf = null) => {
    const a0 = clamp(u0), a1 = clamp(u1); if (a1 <= a0) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = a; ctx.strokeStyle = col;
    const n = Math.max(2, Math.round((a1 - a0) * 160));
    if (!wf) { ctx.lineWidth = wd; ctx.beginPath(); for (let i = 0; i <= n; i++) { const q = at(lerp(a0, a1, i / n)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke(); }
    else for (let i = 0; i < n; i++) { const u = lerp(a0, a1, i / n), q = at(u), q2 = at(lerp(a0, a1, (i + 1) / n)); ctx.lineWidth = wd * wf(u); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); }
    ctx.restore();
  };
  return { at, stroke, total };
}
/** draw the gut tube; squeeze(u) in 0..1 narrows it where a muscle wave passes */
export function drawGut(gut, squeeze = () => 0, t = 0) {
  const wf = (u) => 1 - 0.38 * squeeze(u);
  gut.stroke(0, 1, 78, '#3a1218', 1, wf); gut.stroke(0, 1, 64, '#9a4650', 1, wf); gut.stroke(0, 1, 46, '#c9707a', 1, wf);
  ctx.save(); ctx.translate(0, -12); gut.stroke(0, 1, 9, 'rgba(255,225,225,0.45)', 1, wf); ctx.restore();
}

// ---------- tunnel (camera flies along the gut) ----------
export function tunnel(t, { vx = 540, vy = 840, speed = 0.3, rgb = '127,231,255', waveZ = -1, waveA = 0, warm = 0, N = 15 } = {}) {
  const cx = vx + Math.sin(t * 0.5) * 22, cy = vy + Math.cos(t * 0.4) * 14;
  ctx.fillStyle = '#04080b'; ctx.fillRect(-300, -300, W + 600, H + 600);
  const zs = []; for (let k = 0; k < N; k++) zs.push(mod(k / N + t * speed, 1)); zs.sort((a, b) => b - a);
  const sc = (z) => 0.045 + Math.pow(z, 2.3) * 3.4;
  for (const z of zs) {
    const s = sc(z), rx = 330 * s, ry = 430 * s;
    ctx.fillStyle = mixHex('#0d1f26', warm ? '#6a2f36' : '#2c5f6b', Math.pow(1 - z, 1.4)); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(${rgb},${0.08 + 0.2 * (1 - z)})`; ctx.lineWidth = 3 + 7 * s; ctx.stroke();
  }
  ctx.save(); ctx.strokeStyle = `rgba(${rgb},0.07)`; ctx.lineWidth = 3;
  for (let i = 0; i < 18; i++) { const ang = (i / 18) * TAU + 0.2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 70, cy + Math.sin(ang) * 90); ctx.lineTo(cx + Math.cos(ang) * 1500, cy + Math.sin(ang) * 1900); ctx.stroke(); }
  ctx.restore();
  glow(cx, cy, 340, warm ? '255,190,130' : '230,248,255', 0.6);
  if (waveA > 0 && waveZ >= 0) {
    const s = sc(waveZ), rx = 330 * s, ry = 430 * s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${rgb},${waveA})`; ctx.lineWidth = 14 + 40 * s; ctx.shadowColor = `rgba(${rgb},1)`; ctx.shadowBlur = 50;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.restore();
  }
  motes(t, { n: 60, rgb: '190,240,250', a: 0.5, size: 2.4, rise: -30, wind: 0, seed: 91, twinkle: 0.6 });
}

// ---------- props ----------
/** glowing analogue clock: handsT = hours elapsed (0..) driving both hands */
export function clock(x, y, r, hours, a = 1, rgb = '127,231,255') {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  glow(0, 0, r * 1.7, rgb, 0.3);
  ctx.fillStyle = '#0a161c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 28; ctx.strokeStyle = `rgba(${rgb},0.9)`; ctx.lineWidth = 10; ctx.stroke(); ctx.shadowBlur = 0;
  // swept sector (elapsed time)
  const hang = -Math.PI / 2 + (hours / 12) * TAU;
  ctx.fillStyle = `rgba(${rgb},0.18)`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.9, -Math.PI / 2, hang); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 60; i++) { const ang = (i / 60) * TAU - Math.PI / 2, big = i % 5 === 0; ctx.strokeStyle = M.cream; ctx.globalAlpha = a * (big ? 0.95 : 0.4); ctx.lineWidth = big ? 8 : 3; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r * (big ? 0.78 : 0.86), Math.sin(ang) * r * (big ? 0.78 : 0.86)); ctx.lineTo(Math.cos(ang) * r * 0.93, Math.sin(ang) * r * 0.93); ctx.stroke(); }
  ctx.globalAlpha = a; ctx.lineCap = 'round';
  const mang = -Math.PI / 2 + hours * TAU;
  ctx.strokeStyle = M.cream; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hang) * r * 0.52, Math.sin(hang) * r * 0.52); ctx.stroke();
  ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mang) * r * 0.78, Math.sin(mang) * r * 0.78); ctx.stroke();
  ctx.fillStyle = M.cream; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
  ctx.restore();
}
/** a plate on a stone slab seen from the front, lit from above */
export function bowl(x, y, r, a = 1, dim = 0) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  ctx.fillStyle = '#0d171b'; ctx.beginPath(); ctx.ellipse(0, r * 0.62, r * 1.5, r * 0.22, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(160,200,205,0.25)'; ctx.lineWidth = 3; ctx.stroke();
  const g = ctx.createLinearGradient(0, -r * 0.2, 0, r * 0.7); g.addColorStop(0, mixHex('#d9d2c0', '#2a3033', dim)); g.addColorStop(1, mixHex('#7f8a8c', '#12181b', dim));
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = mixHex('#2b3436', '#070b0d', dim); ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * 0.74, r * 0.22, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.bezierCurveTo(-r * 0.9, r * 0.5, r * 0.9, r * 0.5, r, 0); ctx.bezierCurveTo(r * 0.7, r * 0.2, -r * 0.7, r * 0.2, -r, 0); ctx.fill();
  ctx.restore();
}
/** simple glowing medical cross */
export function cross(x, y, r, a = 1, rgb = '127,231,255') {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; glow(0, 0, r * 2.2, rgb, 0.35);
  ctx.fillStyle = M.cream; ctx.shadowColor = `rgba(${rgb},1)`; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.roundRect(-r * 0.3, -r, r * 0.6, r * 2, r * 0.12); ctx.fill(); ctx.beginPath(); ctx.roundRect(-r, -r * 0.3, r * 2, r * 0.6, r * 0.12); ctx.fill();
  ctx.restore();
}
/** glowing text in the cinematic serif (numbers, short labels) */
export function glowText(txt, x, y, size, { fill = M.cream, rgb = '255,200,120', a = 1, font = 'MistSerif', weight = 600, sc = 1, spacing = 4 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = a; ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.letterSpacing = /[^\x00-\x7f]/.test(txt) ? '0px' : `${spacing}px`;
  ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 36; ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.shadowBlur = 0; ctx.fillText(txt, 0, 0);
  ctx.letterSpacing = '0px'; ctx.restore();
}
// ---------- sunset science props (sun, prism, air, Earth side view) ----------
const mixRgb = (a, b, k) => a.split(',').map((v, i) => Math.round(+v + (+b.split(',')[i] - +v) * k)).join(',');
/** a glowing sun: wide halo + hot core. rgb = disc colour, core = centre colour */
export function sunDisc(x, y, r, { rgb = '255,170,90', core = '255,238,200', a = 1 } = {}) {
  if (a <= 0) return;
  glow(x, y, r * 4.4, rgb, 0.5 * a); glow(x, y, r * 2.2, rgb, 0.7 * a);
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, `rgb(${core})`); g.addColorStop(0.78, `rgb(${rgb})`); g.addColorStop(1, `rgba(${rgb},0.9)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
}
const SPEC = ['255,70,60', '255,150,50', '255,226,90', '90,222,120', '80,215,235', '80,130,255', '165,95,255'];
/** glass prism (centre x,y, circumradius r). beam 0..1 = the white ray travelling in; spread 0..1 = the colours fanning out */
export function prism(x, y, r, { a = 1, beam = 1, spread = 0, src: src0 = null } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  const T0 = [x, y - r], BL = [x - 0.866 * r, y + 0.5 * r], BR = [x + 0.866 * r, y + 0.5 * r], inP = [x - 0.433 * r, y - 0.25 * r], outP = [x + 0.433 * r, y - 0.25 * r], src = src0 || [x - 2.4 * r, y - 1.15 * r];
  const line = (p, q, w, rgb, al) => { ctx.strokeStyle = `rgba(${rgb},${al})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
  glow(x, y, r * 2.4, '150,220,255', 0.16);
  // prism body (glass)
  const tri = new Path2D(); tri.moveTo(...T0); tri.lineTo(...BR); tri.lineTo(...BL); tri.closePath();
  const gg = ctx.createLinearGradient(BL[0], BL[1], T0[0], T0[1]); gg.addColorStop(0, 'rgba(150,215,240,0.22)'); gg.addColorStop(1, 'rgba(90,160,200,0.06)');
  ctx.fillStyle = '#071a22'; ctx.fill(tri); ctx.fillStyle = gg; ctx.fill(tri);
  // light
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const e = [lerp(src[0], inP[0], eo(clamp(beam))), lerp(src[1], inP[1], eo(clamp(beam)))];
  line(src, e, r * 0.2, '255,244,220', 0.1); line(src, e, r * 0.09, '255,244,220', 0.3); line(src, e, r * 0.035, '255,250,238', 0.95);
  if (beam > 0.98) { line(inP, outP, r * 0.07, '255,244,220', 0.3); line(inP, outP, r * 0.03, '255,250,238', 0.8); }
  const sp = clamp(spread);
  if (sp > 0.001) {
    const base = 0.24, step = 0.1 * sp, k = clamp(sp * 3);
    SPEC.forEach((c, i) => {
      const ang = base + (i - 3) * step, hw = 0.02 + 0.034 * sp, len = 1400, ex = outP[0] + Math.cos(ang) * len, ey = outP[1] + Math.sin(ang) * len;
      const g = ctx.createLinearGradient(outP[0], outP[1], ex, ey); g.addColorStop(0, `rgba(${c},${0.55 * k})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(outP[0], outP[1]); ctx.lineTo(outP[0] + Math.cos(ang - hw) * len, outP[1] + Math.sin(ang - hw) * len); ctx.lineTo(outP[0] + Math.cos(ang + hw) * len, outP[1] + Math.sin(ang + hw) * len); ctx.closePath(); ctx.fill();
    });
    glow(outP[0], outP[1], r * 0.7, '255,250,238', 0.35 * k);
  }
  ctx.restore();
  ctx.shadowColor = 'rgba(160,230,255,0.9)'; ctx.shadowBlur = 24; ctx.strokeStyle = 'rgba(205,242,255,0.85)'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(tri);
  ctx.restore();
}
/** close-up of a sunbeam crossing the air: air molecules, blue photons bouncing off sideways, red ones sailing straight through.
 *  grad 0..1 = how far the beam has turned from white to red along its length; bounce = brightness of the blue sparks */
export function scatterBeam(t, { y = 820, grad = 0, blueN = 26, redN = 10, bounce = 1, molA = 1, seed = 4 } = {}) {
  ctx.save();
  // molecules
  for (let i = 0; i < 44; i++) {
    const mx = rnd(seed + i) * W + Math.sin(t * 0.5 + i) * 10, my = y + (rnd(seed + i + 60) - 0.5) * 780 + Math.cos(t * 0.4 + i * 2) * 8, rr = 9 + rnd(seed + i + 120) * 14, near = 1 - clamp(Math.abs(my - y) / 420);
    glow(mx, my, rr * 2.6, '170,210,235', 0.16 * molA);
    ctx.fillStyle = `rgba(205,230,242,${(0.2 + 0.3 * near) * molA})`; ctx.beginPath(); ctx.arc(mx, my, rr, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(225,242,252,${(0.3 + 0.3 * near) * molA})`; ctx.lineWidth = 3; ctx.stroke();
  }
  // the beam, white on the left, shifting to red-orange on the right as grad grows
  const c0 = '255,246,225', c1 = mixRgb(c0, '255,190,100', grad), c2 = mixRgb(c0, '255,96,60', grad);
  ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, `rgb(${c0})`); bg.addColorStop(0.5, `rgb(${c1})`); bg.addColorStop(1, `rgb(${c2})`);
  for (const [w, al] of [[130, 0.08], [56, 0.18], [22, 0.9]]) { ctx.globalAlpha = al; ctx.strokeStyle = bg; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(W + 60, y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  // blue photons: fly in along the beam, hit a molecule, bounce away at an angle and fade
  for (let i = 0; i < blueN; i++) {
    const Tc = 2.6 + rnd(seed + i + 200) * 1.2, ph = ((t + rnd(seed + i + 220) * Tc) % Tc) / Tc, fh = 0.2 + 0.5 * rnd(seed + i + 240), xh = 120 + rnd(seed + i + 260) * 760;
    const ang = (rnd(seed + i + 280) < 0.5 ? -1 : 1) * (0.7 + rnd(seed + i + 300) * 1.9);
    let px, py, al;
    if (ph < fh) { px = -40 + (ph / fh) * (xh + 40); py = y; al = 1; } else { const q = (ph - fh) / (1 - fh); px = xh + Math.cos(ang) * q * 520; py = y + Math.sin(ang) * q * 520; al = (1 - q) ** 1.3 * bounce; ctx.save(); ctx.globalAlpha = 0.5 * al; ctx.strokeStyle = 'rgb(90,160,255)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(ang) * 60 * (1 - q), py - Math.sin(ang) * 60 * (1 - q)); ctx.stroke(); ctx.restore(); }
    glow(px, py, 44, '90,160,255', 0.95 * al); glow(px, py, 14, '225,240,255', 0.95 * al);
    const hitF = 1 - clamp(Math.abs(ph - fh) / 0.05); if (hitF > 0) glow(xh, y, 110, '170,215,255', 0.7 * hitF * bounce);
  }
  // red / orange photons: straight through
  for (let i = 0; i < redN; i++) { const Tc = 2.4 + rnd(seed + i + 400), ph = ((t + rnd(seed + i + 420) * Tc) % Tc) / Tc; const rx = -40 + ph * (W + 80), ry = y + Math.sin(ph * 9 + i) * 7, rc = i % 2 ? '255,110,70' : '255,160,70'; glow(rx, ry, 46, rc, 0.95); glow(rx, ry, 14, '255,236,215', 0.9); }
  ctx.restore();
}
/** side view of the Earth (dark limb), a thin glowing atmosphere, a tiny observer, and the sun `theta` radians from straight overhead (to the left).
 *  blue 0..1 = how blue the air glows · scatter = blue sparks leaving the beam · bracket 0..1 = amber ruler along the beam's path inside the air
 *  ghost 0..1 = dashed noon path for comparison · packets = light dots travelling down the beam */
export function earthView(t, { theta = 0, blue = 0, beamA = 1, scatter = 0, bracket = 0, ghost = 0, packets = 0, sunA = 1, ox = 540, sc = 0.72 } = {}) {
  const R = 1000, h = 150, C = [540, 2100], O = [540, 1100], D = 650, kk = clamp(theta / 1.5) ** 1.4;
  const dx = -Math.sin(theta), dy = -Math.cos(theta), S = [O[0] + dx * D, O[1] + dy * D];
  const sE = Math.sqrt((R + h) ** 2 - (R * Math.sin(theta)) ** 2) - R * Math.cos(theta), E = [O[0] + dx * sE, O[1] + dy * sE];
  const sunRgb = mixRgb('255,226,150', '255,92,48', kk), coreRgb = mixRgb('255,250,230', '255,170,100', kk), endRgb = mixRgb('255,246,220', '255,110,55', kk);
  ctx.save(); ctx.translate(ox, 1020); ctx.scale(sc, sc); ctx.translate(-540, -1100);
  ctx.fillStyle = 'rgba(220,240,255,0.5)'; for (let i = 0; i < 42; i++) { ctx.globalAlpha = 0.15 + 0.35 * rnd(i + 5) * (0.6 + 0.4 * Math.sin(t * 1.5 + i)); ctx.beginPath(); ctx.arc(-250 + rnd(i) * 1750, 120 + rnd(i + 50) * 800, 1.5 + rnd(i + 90) * 2.5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  glow(S[0], S[1], 560, sunRgb, 0.28 * sunA);
  // atmosphere ring, then the Earth on top
  const ag = ctx.createRadialGradient(C[0], C[1], R - 2, C[0], C[1], R + h); ag.addColorStop(0, `rgba(120,195,255,${0.3 + 0.4 * blue})`); ag.addColorStop(0.55, `rgba(70,140,235,${0.14 + 0.28 * blue})`); ag.addColorStop(1, 'rgba(60,120,220,0)');
  ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(C[0], C[1], R + h, 0, TAU); ctx.fill();
  const eg = ctx.createRadialGradient(C[0], C[1] - 300, 100, C[0], C[1], R); eg.addColorStop(0, '#04131a'); eg.addColorStop(1, '#0d3340');
  ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(C[0], C[1], R, 0, TAU); ctx.fill();
  ctx.shadowColor = 'rgba(127,231,255,0.8)'; ctx.shadowBlur = 24; ctx.strokeStyle = 'rgba(127,231,255,0.55)'; ctx.lineWidth = 5; ctx.stroke(); ctx.shadowBlur = 0;
  // the sunbeam: pure outside the air, reddening inside it
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const line = (p, q, w, st0, st1, al) => { const g = ctx.createLinearGradient(p[0], p[1], q[0], q[1]); g.addColorStop(0, st0); g.addColorStop(1, st1); ctx.globalAlpha = al * beamA; ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
  const cw = 'rgb(255,246,220)', ce = `rgb(${endRgb})`;
  line(S, E, 12, cw, cw, 0.9); line(S, E, 34, cw, cw, 0.12); line(E, O, 36, cw, ce, 0.18); line(E, O, 18, cw, ce, 0.4); line(E, O, 7, cw, ce, 1);
  // blue sparks peeling off the beam
  if (scatter > 0) { const ln = Math.hypot(O[0] - E[0], O[1] - E[1]), nx = Math.cos(theta), ny = -Math.sin(theta); for (let i = 0; i < 38; i++) { const u = 0.04 + rnd(i) * 0.9, age = (t * 0.5 + rnd(i + 3)) % 1, side = rnd(i + 7) < 0.5 ? -1 : 1, off = side * age * (40 + 150 * rnd(i + 11)); glow(E[0] + (O[0] - E[0]) * u + nx * off, E[1] + (O[1] - E[1]) * u + ny * off, 14 + 8 * rnd(i + 13), '90,160,255', (1 - age) * 0.95 * scatter); } void ln; }
  if (packets > 0) for (let i = 0; i < 7; i++) { const u = (t * 0.32 + i / 7) % 1; glow(S[0] + (O[0] - S[0]) * u, S[1] + (O[1] - S[1]) * u, 24, endRgb, 0.9 * packets); }
  ctx.restore();
  // amber ruler along the path inside the air + dashed noon path for comparison
  const nx = Math.cos(theta), ny = -Math.sin(theta);
  if (bracket > 0) {
    const off = 52, p = [E[0] + nx * off, E[1] + ny * off], q = [lerp(p[0], O[0] + nx * off, eo(bracket)), lerp(p[1], O[1] + ny * off, eo(bracket))];
    ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,196,107,1)'; ctx.shadowBlur = 22; ctx.strokeStyle = '#FFC46B'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    for (const e2 of bracket > 0.98 ? [p, q] : [p]) { ctx.beginPath(); ctx.moveTo(e2[0] - nx * 16, e2[1] - ny * 16); ctx.lineTo(e2[0] + nx * 16, e2[1] + ny * 16); ctx.stroke(); } ctx.restore();
  }
  if (ghost > 0) { ctx.save(); ctx.setLineDash([16, 14]); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(127,231,255,0.9)'; ctx.shadowBlur = 16; ctx.strokeStyle = `rgba(127,231,255,${0.75 * ghost})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(O[0] + 96, O[1] - 6); ctx.lineTo(O[0] + 96, O[1] - h); ctx.stroke(); ctx.restore(); }
  sunDisc(S[0], S[1], 70, { rgb: sunRgb, core: coreRgb, a: sunA });
  person({ x: O[0], y: O[1] + 4, s: 0.2, pose: 'stand', rim: '#FFC888', rimDir: -1 });
  ctx.restore();
}

/** a drifting light-spark burst (golden motes shooting out) */
export function burst(x, y, p, { n = 26, r = 420, rgb = '255,226,150', seed = 40 } = {}) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ang = rnd(seed + i) * TAU, d = r * eo(p) * (0.4 + rnd(seed + i * 3) * 0.7); ctx.globalAlpha = (1 - p) * 0.9; ctx.fillStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d - p * 40, 3 + rnd(seed + i * 5) * 5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
