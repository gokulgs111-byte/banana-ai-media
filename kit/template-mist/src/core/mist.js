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
};
/** whole misty forest backdrop: sky, glow, mountains, three parallax pine rows, fog, ground. t = time in shot. */
export function forest(t, { mood = 'night', horizon = 1060, drift = 1, rayA = 1, fogA = 1, sx = 0 } = {}) {
  const m = MOODS[mood];
  sky(m.sky);
  glow(540, horizon - 40, 900, m.glow[0], m.glow[1]);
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
/** a drifting light-spark burst (golden motes shooting out) */
export function burst(x, y, p, { n = 26, r = 420, rgb = '255,226,150', seed = 40 } = {}) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const ang = rnd(seed + i) * TAU, d = r * eo(p) * (0.4 + rnd(seed + i * 3) * 0.7); ctx.globalAlpha = (1 - p) * 0.9; ctx.fillStyle = `rgb(${rgb})`; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d - p * 40, 3 + rnd(seed + i * 5) * 5, 0, TAU); ctx.fill(); }
  ctx.restore();
}
