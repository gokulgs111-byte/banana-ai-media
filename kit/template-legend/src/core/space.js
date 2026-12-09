// SPACE props for the LEGEND look (original art, drawn in code): asteroid rock, comet, meteor streaks, Earth, crescent moon,
// Earth limb, star field. Flat faceted polygons with a lit and a shaded face, gold trim, ember glow, no outlines.
import { ctx, W, H, clamp, lerp, seg, eo, eio, rnd, TAU } from './lib.js';
import { glow, mixHex } from './mist.js';
import { G } from './legend.js';

const mod = (v, n) => ((v % n) + n) % n;

/** twinkling star field over the top y1 pixels */
export function stars(t, y1 = 900, a = 1, n = 90, seed = 0) {
  ctx.save(); ctx.fillStyle = '#f4efdc';
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = clamp(a * (0.25 + 0.6 * rnd(i + 3 + seed)) * (0.65 + 0.35 * Math.sin(t * 1.8 + i * 2.3)));
    ctx.beginPath(); ctx.arc(rnd(i + seed) * W, rnd(i + 90 + seed) * y1, 1.2 + rnd(i + 40 + seed) * 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/** a faceted asteroid. r = mean radius, rot = spin (rad), heat 0..1 = ember glow on the sun-facing side, heatDir = unit vector (world) */
export function rock(x, y, r, { rot = 0, heat = 0, a = 1, seed = 4, rgb = '255,178,90', heatDir = [-0.8, -0.3], craters = true } = {}) {
  if (a <= 0) return;
  const N = 11, V = [], P = [];
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * TAU + (rnd(seed + i * 3) - 0.5) * 0.4, rr = r * (0.72 + 0.4 * rnd(seed + i * 7 + 1));
    V.push([Math.cos(ang) * rr, Math.sin(ang) * rr]); P.push([Math.cos(ang + 0.1) * rr * 0.55, Math.sin(ang + 0.1) * rr * 0.55]);
  }
  const lightAng = -2.2; // light comes from the upper left (world space)
  const shade = (mx, my, off = 0) => { const k = 0.5 + 0.5 * Math.cos(Math.atan2(my, mx) + rot - lightAng); return mixHex('#18242a', '#8a9996', clamp(k * 0.9 + off)); };
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
  if (heat > 0) glow(0, 0, r * 2.7, rgb, 0.5 * heat);
  ctx.rotate(rot);
  const poly = new Path2D(); V.forEach((v, i) => (i ? poly.lineTo(v[0], v[1]) : poly.moveTo(v[0], v[1]))); poly.closePath();
  ctx.fillStyle = '#16211f'; ctx.fill(poly);
  for (let i = 0; i < N; i++) {
    const A = V[i], B = V[(i + 1) % N], pa = P[i], pb = P[(i + 1) % N];
    ctx.fillStyle = shade((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (rnd(seed + i) - 0.5) * 0.12);
    ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(pb[0], pb[1]); ctx.lineTo(pa[0], pa[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(pa[0] + pb[0], pa[1] + pb[1], -0.12 + (rnd(seed + i + 20) - 0.5) * 0.14);
    ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.lineTo(r * 0.04, r * 0.02); ctx.closePath(); ctx.fill();
  }
  if (craters) { // scattered craters (kept away from an eyes-and-mouth arrangement)
    [[-0.38, 0.3, 0.1], [0.4, -0.32, 0.07], [0.12, 0.52, 0.13], [-0.14, -0.5, 0.055], [0.58, 0.12, 0.06], [-0.55, -0.08, 0.045]].forEach(([ox, oy, k], i) => {
      const cx = ox * r, cy = oy * r, cr = k * r, rr = rnd(seed + i * 5) * 3;
      ctx.fillStyle = 'rgba(8,14,15,0.5)'; ctx.beginPath(); ctx.ellipse(cx, cy, cr, cr * 0.72, rr, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(190,205,200,0.3)'; ctx.lineWidth = Math.max(2, r * 0.011); ctx.beginPath(); ctx.ellipse(cx, cy, cr, cr * 0.72, rr, 0.3, 2.1); ctx.stroke();
    });
  }
  if (heat > 0) { // ember glow on the face turned toward the light
    const hl = Math.hypot(heatDir[0], heatDir[1]) || 1, ca = Math.cos(-rot), sa = Math.sin(-rot), hx = (heatDir[0] * ca - heatDir[1] * sa) / hl, hy = (heatDir[0] * sa + heatDir[1] * ca) / hl;
    ctx.save(); ctx.clip(poly); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(hx * r * 0.85, hy * r * 0.85, 0, hx * r * 0.85, hy * r * 0.85, r * 1.25); g.addColorStop(0, `rgba(${rgb},${0.85 * heat})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(-r * 2, -r * 2, r * 4, r * 4); ctx.restore();
  }
  ctx.lineJoin = 'round'; ctx.strokeStyle = `rgba(243,217,140,${0.28 + 0.35 * heat})`; ctx.lineWidth = Math.max(3, r * 0.018);
  if (heat > 0) { ctx.shadowColor = `rgba(${rgb},${0.9 * heat})`; ctx.shadowBlur = 26 * heat + 4; }
  ctx.stroke(poly);
  ctx.restore();
}

/** a glowing streak travelling from (x0,y0) to (x1,y1). p runs 0..(1+tail): head reaches the end at p=1, the tail catches up after */
export function streak(x0, y0, x1, y1, p, { tail = 0.4, w = 5, rgb = '255,236,200', al = 1, head = 1 } = {}) {
  if (p <= 0 || p >= 1 + tail) return;
  const hp = clamp(p), tp = clamp(p - tail), hx = lerp(x0, x1, hp), hy = lerp(y0, y1, hp), tx = lerp(x0, x1, tp), ty = lerp(y0, y1, tp);
  if (Math.hypot(hx - tx, hy - ty) < 1.5) return;
  const fade = 1 - seg(p, 1, 1 + tail) * 0.6, g = ctx.createLinearGradient(tx, ty, hx, hy);
  g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${al * fade})`);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = g;
  ctx.lineWidth = w * 3.2; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.globalAlpha = 1; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
  if (p < 1) glow(hx, hy, w * 7, rgb, 0.85 * al * head);
  ctx.restore();
}

/** a comet: bright icy head at (x,y) moving along angle `ang`, a long straight ion tail and a softer curved dust tail behind it */
export function comet(x, y, ang, len, { a = 1, rgb = '205,232,226', t = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter';
  const g1 = ctx.createLinearGradient(0, 0, -len, 0); g1.addColorStop(0, `rgba(${rgb},0.85)`); g1.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g1; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-len, -3); ctx.lineTo(-len, 3); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
  const g2 = ctx.createLinearGradient(0, 0, -len * 0.8, 120); g2.addColorStop(0, 'rgba(243,217,140,0.55)'); g2.addColorStop(1, 'rgba(243,217,140,0)');
  ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(-len * 0.45, 30, -len * 0.8, 150); ctx.lineTo(-len * 0.7, 150); ctx.quadraticCurveTo(-len * 0.35, 70, 0, 18); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) { const d = rnd(i + 5) * len * 0.8, o = (rnd(i + 30) - 0.5) * 30 * (d / len + 0.3); ctx.globalAlpha = a * (1 - d / len) * 0.8; ctx.fillStyle = '#f4efdc'; ctx.beginPath(); ctx.arc(-d, o, 2 + 2 * rnd(i), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = a; glow(0, 0, 120, rgb, 0.9);
  ctx.fillStyle = '#f4f1e2'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-6, -6, 10, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Earth: slate-teal globe, muted land, atmosphere rim. rot scrolls the land */
export function earthGlobe(x, y, r, { rot = 0, a = 1, seed = 2 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; glow(x, y, r * 2.4, '150,205,215', 0.35);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.1); g.addColorStop(0, '#5a98a0'); g.addColorStop(0.55, '#2b5760'); g.addColorStop(1, '#0c2127');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  for (let k = 0; k < 6; k++) {
    const bx = x + (mod(rnd(seed + k) * 2.6 + rot, 2.6) - 1.3) * r, by = y + (rnd(seed + k + 9) - 0.5) * r * 1.3, s = r * (0.22 + 0.22 * rnd(seed + k + 4));
    ctx.fillStyle = '#7f9c88'; ctx.beginPath(); ctx.moveTo(bx - s, by); ctx.lineTo(bx - s * 0.3, by - s * 0.8); ctx.lineTo(bx + s * 0.7, by - s * 0.5); ctx.lineTo(bx + s, by + s * 0.2); ctx.lineTo(bx + s * 0.1, by + s * 0.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(20,40,40,0.35)'; ctx.beginPath(); ctx.moveTo(bx + s * 0.1, by - s * 0.3); ctx.lineTo(bx + s * 0.7, by - s * 0.5); ctx.lineTo(bx + s, by + s * 0.2); ctx.lineTo(bx + s * 0.1, by + s * 0.7); ctx.closePath(); ctx.fill();
  }
  const nt = ctx.createLinearGradient(x - r * 0.3, y - r * 0.3, x + r, y + r); nt.addColorStop(0, 'rgba(0,0,0,0)'); nt.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = nt; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(175,228,238,0.6)'; ctx.lineWidth = Math.max(2, r * 0.05); ctx.shadowColor = 'rgba(160,220,232,0.9)'; ctx.shadowBlur = r * 0.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.restore();
}

/** thin crescent moon, lit on the right. frac = lit fraction (0.16 = 16%) */
export function crescent(x, y, r, { frac = 0.16, a = 1, tilt = -0.5 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.globalAlpha *= a; glow(0, 0, r * 3.4, '225,230,215', 0.25);
  ctx.fillStyle = 'rgba(225,230,215,0.08)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.fillStyle = G.snow; ctx.shadowColor = 'rgba(235,238,220,0.8)'; ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); ctx.ellipse(0, 0, Math.max(1, r * (1 - 2 * frac)), r, 0, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** Earth seen from space as a huge arc at the bottom of the frame; top edge of the arc at y = top */
export function limb(top, { cx = 540, R = 1250, t = 0, glowA = 1 } = {}) {
  const cy = top + R;
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, top + 520); g.addColorStop(0, '#2f5d65'); g.addColorStop(0.35, '#17333a'); g.addColorStop(1, '#070e11');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
  glow(cx, top + 30, 900, '150,210,220', 0.22 * glowA);
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(160,222,235,0.9)'; ctx.shadowBlur = 50; ctx.strokeStyle = 'rgba(160,222,235,0.45)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, R + 8, 0, TAU); ctx.stroke();
  ctx.shadowBlur = 20; ctx.strokeStyle = 'rgba(243,217,140,0.55)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R + 2, 0, TAU); ctx.stroke();
  ctx.restore();
  return (x) => cy - Math.sqrt(Math.max(0, R * R - (x - cx) * (x - cx))); // y of the limb at x
}
