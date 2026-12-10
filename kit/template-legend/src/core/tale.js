// BANANA TALES art kit (original drawings, no AI images): the Banana mascot plus the props and rooms of everyday Kerala stories.
// Built on the Legend engine. Cast so far: Banana (yellow mascot), Unni (boy), Appooppan (grandfather), Amma (mother).
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './lib.js';
import { glow, mixHex } from './mist.js';
import { G } from './legend.js';

export const B = {
  y: '#f3c93f', yHi: '#ffe48a', yLo: '#d9a81f', yDk: '#9c6f12', stem: '#6b4a1e', stemHi: '#8d6530', tip: '#3d2a12', cheek: '255,140,90',
  shoe: '#d9573b', shoeDk: '#9c3a26', wood: '#5a3b26', woodHi: '#8a5b38', woodDk: '#2f1e14', paper: '#e8e1c8', paperDk: '#b9b29a',
  steel: '#a9b4b4', steelDk: '#62706f', warm: '255,196,110', tape: '#4a2f1b', tapeHi: '#7a4e2c',
};
const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
const mod = (v, n) => ((v % n) + n) % n;

// ═════════════════ BANANA (mascot) ═════════════════
const BC = { a: [-8, -92], b: [70, -205], c: [16, -328] };
const bz = (u) => { const m = 1 - u; return [m * m * BC.a[0] + 2 * m * u * BC.b[0] + u * u * BC.c[0], m * m * BC.a[1] + 2 * m * u * BC.b[1] + u * u * BC.c[1]]; };
const bzt = (u) => { const m = 1 - u, dx = 2 * m * (BC.b[0] - BC.a[0]) + 2 * u * (BC.c[0] - BC.b[0]), dy = 2 * m * (BC.b[1] - BC.a[1]) + 2 * u * (BC.c[1] - BC.b[1]), l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
const bhw = (u) => 58 * Math.pow(Math.max(0.0001, Math.sin(Math.PI * (0.05 + 0.9 * u))), 0.5);
const bpt = (u, k) => { const p = bz(u), t = bzt(u), hw = bhw(u); return [p[0] - t[1] * hw * k, p[1] + t[0] * hw * k]; };
function bodyPath(k0 = -1, k1 = 1, u0 = 0, u1 = 1) {
  const p = new Path2D(), n = 30;
  for (let i = 0; i <= n; i++) { const q = bpt(u0 + ((u1 - u0) * i) / n, k0); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }
  for (let i = n; i >= 0; i--) { const q = bpt(u0 + ((u1 - u0) * i) / n, k1); p.lineTo(q[0], q[1]); }
  p.closePath(); return p;
}
export const BPOSE = {
  stand: { L: [-52, -138], R: [112, -146] }, cheer: { L: [-48, -336], R: [118, -344] }, hold: { L: [-40, -150], R: [126, -300] },
  grab: { L: [-40, -130], R: [132, -230] }, think: { L: [-40, -150], R: [70, -176] }, jump: { L: [-70, -300], R: [130, -312] }, wave: { L: [-52, -138], R: [124, -330] },
};
export function bananaHand(x, y, s, pose = 'stand', side = 'R', flip = 1) { const P = typeof pose === 'string' ? BPOSE[pose] : pose, h = P[side]; return [x + h[0] * s * flip, y + h[1] * s]; }
function bananaFace(cx, cy, expr, look, blink) {
  ctx.save(); ctx.translate(cx, cy);
  const closed = expr === 'proud' || expr === 'sleep', big = expr === 'wonder' || expr === 'idea' ? 1.12 : 1;
  for (const sd of [-1, 1]) {
    const ex = sd * 21, ey = 0;
    if (closed || blink) { ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); if (expr === 'sleep') ctx.arc(ex, ey - 2, 11, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(ex, ey + 6, 11, 1.12 * Math.PI, 1.88 * Math.PI); ctx.stroke(); continue; }
    ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.ellipse(ex, ey, 12.5 * big, 16 * big, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1d1409'; ctx.beginPath(); ctx.arc(ex + look[0] * 5, ey + look[1] * 6 + 1, 7.2 * big, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + look[0] * 5 - 2.4, ey + look[1] * 6 - 3, 2.4, 0, TAU); ctx.fill();
    if (expr === 'focus') { ctx.fillStyle = B.y; ctx.fillRect(ex - 15, ey - 19, 30, 18); ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ex - 13, ey - 1); ctx.lineTo(ex + 13, ey - 1); ctx.stroke(); }
  }
  const BR = { happy: [-2, 0], proud: [-3, 0], worry: [-4, 9], wonder: [-8, 2], sad: [-3, 11], focus: [3, -6], idea: [-6, 0], sleep: [0, 0] }[expr] || [-2, 0];
  ctx.strokeStyle = '#3a2508'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { const lift = BR[0] - (expr === 'idea' && sd === 1 ? 5 : 0); ctx.beginPath(); ctx.moveTo(sd * 33, -31 + lift); ctx.lineTo(sd * 10, -31 + lift - BR[1]); ctx.stroke(); }
  ctx.fillStyle = `rgba(${B.cheek},0.38)`; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 36, 22, 10, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#2a1a08'; ctx.fillStyle = '#5b1d12'; ctx.lineWidth = 4.5; ctx.lineJoin = 'round'; ctx.beginPath();
  if (expr === 'happy' || expr === 'idea') { ctx.moveTo(-17, 24); ctx.quadraticCurveTo(0, 52, 17, 24); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8736a'; ctx.beginPath(); ctx.ellipse(0, 39, 8, 4.5, 0, 0, TAU); ctx.fill(); }
  else if (expr === 'proud') { ctx.moveTo(-23, 22); ctx.quadraticCurveTo(0, 62, 23, 22); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8736a'; ctx.beginPath(); ctx.ellipse(0, 41, 10, 5.5, 0, 0, TAU); ctx.fill(); }
  else if (expr === 'worry') { ctx.moveTo(-14, 35); ctx.quadraticCurveTo(-7, 28, 0, 35); ctx.quadraticCurveTo(7, 42, 14, 35); ctx.stroke(); ctx.fillStyle = 'rgba(150,215,255,0.95)'; ctx.beginPath(); ctx.moveTo(48, -26); ctx.quadraticCurveTo(58, -6, 48, -2); ctx.quadraticCurveTo(38, -6, 48, -26); ctx.fill(); }
  else if (expr === 'wonder') { ctx.ellipse(0, 36, 8.5, 11, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  else if (expr === 'sad') { ctx.moveTo(-14, 40); ctx.quadraticCurveTo(0, 26, 14, 40); ctx.stroke(); ctx.fillStyle = 'rgba(150,215,255,0.95)'; ctx.beginPath(); ctx.ellipse(-30, 22, 4, 7, 0, 0, TAU); ctx.fill(); }
  else if (expr === 'focus') { ctx.moveTo(-12, 30); ctx.quadraticCurveTo(0, 40, 12, 30); ctx.stroke(); ctx.fillStyle = '#e8736a'; ctx.beginPath(); ctx.ellipse(11, 39, 6, 8, -0.3, 0, TAU); ctx.fill(); ctx.stroke(); }
  else { ctx.ellipse(0, 33, 6, 8, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
/** the Banana mascot. Feet at (x, y); s = 1 is ~330 px tall. expr: happy proud worry wonder sad focus idea sleep. pose: see BPOSE or {L:[x,y],R:[x,y]} */
export function banana({ x = 540, y = 1300, s = 1, expr = 'happy', pose = 'stand', t = 0, flip = 1, glowA = 0.5, squash = 0, look = [0, 0], tilt = 0, shadow = true } = {}) {
  const P = typeof pose === 'string' ? BPOSE[pose] : pose, bob = Math.sin(t * 3.2) * 2.5, blink = (t * 0.41 % 1) > 0.962;
  ctx.save(); ctx.translate(x, y + bob * s); ctx.rotate(tilt); ctx.scale(s * flip * (1 + squash * 0.1), s * (1 - squash * 0.1));
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(8, 4 - bob, 66, 12, 0, 0, TAU); ctx.fill(); }
  const body = bodyPath();
  if (glowA > 0) { ctx.save(); ctx.shadowColor = `rgba(255,226,140,${0.7 * glowA})`; ctx.shadowBlur = 36 * glowA + 6; ctx.fillStyle = B.y; ctx.fill(body); ctx.restore(); }
  // legs and shoes
  ctx.lineCap = 'round';
  for (const [lx, sw] of [[-14, 0], [22, 1]]) {
    ctx.strokeStyle = B.yDk; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(lx, -100); ctx.lineTo(lx - 2 + sw * 2, -24 - Math.max(0, Math.sin(t * 6 + sw * 3) * 0)); ctx.stroke();
    ctx.fillStyle = B.shoeDk; ctx.beginPath(); ctx.ellipse(lx + 8, -11, 28, 15, 0, 0, TAU); ctx.fill(); ctx.fillStyle = B.shoe; ctx.beginPath(); ctx.ellipse(lx + 6, -14, 25, 12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff0d8'; ctx.beginPath(); ctx.ellipse(lx + 2, -18, 10, 3, 0, 0, TAU); ctx.fill();
  }
  // body, shading, ridge lines
  ctx.fillStyle = B.y; ctx.fill(body);
  ctx.fillStyle = B.yLo; ctx.fill(bodyPath(0.42, 1, 0.02, 0.98)); ctx.fillStyle = B.yDk; ctx.globalAlpha = 0.55; ctx.fill(bodyPath(0.8, 1, 0.04, 0.96)); ctx.globalAlpha = 1;
  ctx.fillStyle = B.yHi; ctx.globalAlpha = 0.85; ctx.fill(bodyPath(-0.86, -0.52, 0.1, 0.9)); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(120,80,10,0.28)'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 24; i++) { const q = bpt(0.06 + (0.88 * i) / 24, 0.18); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.stroke();
  // tip + stem
  const tp = bz(0.0), st = bz(1), tt = bzt(1), nn = [-tt[1], tt[0]];
  ctx.fillStyle = B.tip; ctx.beginPath(); ctx.arc(tp[0], tp[1] + 6, 15, 0, TAU); ctx.fill();
  ctx.fillStyle = B.stem; ctx.beginPath(); ctx.moveTo(st[0] - nn[0] * 12, st[1] - nn[1] * 12); ctx.lineTo(st[0] + tt[0] * 36 - nn[0] * 8, st[1] + tt[1] * 36 - nn[1] * 8); ctx.lineTo(st[0] + tt[0] * 36 + nn[0] * 8, st[1] + tt[1] * 36 + nn[1] * 8); ctx.lineTo(st[0] + nn[0] * 12, st[1] + nn[1] * 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = B.stemHi; ctx.beginPath(); ctx.moveTo(st[0] - nn[0] * 12, st[1] - nn[1] * 12); ctx.lineTo(st[0] + tt[0] * 36 - nn[0] * 8, st[1] + tt[1] * 36 - nn[1] * 8); ctx.lineTo(st[0] + tt[0] * 30, st[1] + tt[1] * 30); ctx.lineTo(st[0], st[1]); ctx.closePath(); ctx.fill();
  // face
  const F = bz(0.6); bananaFace(F[0], F[1] + 6, expr, look, blink);
  // arms (on top)
  for (const [sd, h] of [[-1, P.L], [1, P.R]]) {
    const sh = bpt(0.5, 0.9 * sd), mx = (sh[0] + h[0]) / 2 + sd * 26, my = (sh[1] + h[1]) / 2 + 14;
    ctx.strokeStyle = B.yDk; ctx.lineWidth = 25; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo(mx, my, h[0], h[1]); ctx.stroke();
    ctx.strokeStyle = B.y; ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.quadraticCurveTo(mx, my, h[0], h[1]); ctx.stroke();
    ctx.fillStyle = B.yDk; ctx.beginPath(); ctx.arc(h[0], h[1], 18, 0, TAU); ctx.fill(); ctx.fillStyle = B.yHi; ctx.beginPath(); ctx.arc(h[0] - 1, h[1] - 1, 15, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ═════════════════ PROPS ═════════════════
const hexPath = (r, rot = 0) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = rot + (i / 6) * TAU; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); };
/** brown tape ribbons spilling out of the bottom of a cassette (local coords). amt 0..1 */
function tapeLoops(amt, seed) {
  if (amt <= 0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < 7; k++) {
    const sx = -70 + rnd(seed + k) * 140, dx = (rnd(seed + k * 3) - 0.5) * 420 * amt, dy = (170 + rnd(seed + k * 5) * 260) * amt, c1 = [sx + (rnd(seed + k * 7) - 0.5) * 380 * amt, 80 + dy * 0.2], c2 = [sx + dx * 1.6, 80 + dy * 1.1], e = [sx + dx, 80 + dy * 0.7];
    for (const [w, col] of [[13, '#2a1a0e'], [9, B.tape], [3, B.tapeHi]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, 78); ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); ctx.bezierCurveTo(e[0] - dx * 0.5, e[1] + 60 * amt, sx + dx * 0.3, 80 + dy * 0.3, sx + dx * 0.25, 80 + dy * 0.55); ctx.stroke(); }
  }
  ctx.restore();
}
/** audio cassette. 240 wide at sc 1, centred. tapeL = share of tape on the left reel, reelA = reel angle, tangle = chewed tape spilling out, dust 0..1 */
export function cassette(x, y, sc = 1, { rot = 0, reelA = 0, tapeL = 0.62, tangle = 0, dust = 0, glowA = 0, hole = 0, seed = 4 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  if (glowA > 0) glow(0, 0, 340, B.warm, glowA);
  tapeLoops(tangle, seed);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.fillStyle = '#1b2629'; rr(-130, -82, 260, 164, 16); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#2c3e42'; rr(-126, -78, 252, 156, 14); ctx.fill();
  ctx.fillStyle = mixHex(B.paper, '#8a8470', dust * 0.55); rr(-112, -70, 224, 92, 8); ctx.fill();
  ctx.strokeStyle = mixHex(B.paperDk, '#6f6a58', dust * 0.4); ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-98, -50 + i * 15); ctx.lineTo(98, -50 + i * 15); ctx.stroke(); }
  ctx.fillStyle = '#10181a'; rr(-90, -36, 180, 54, 27); ctx.fill();
  const rL = 14 + 24 * tapeL, rR = 14 + 24 * (1 - tapeL);
  for (const [cx, rad, sd] of [[-52, rL, -1], [52, rR, 1]]) {
    ctx.fillStyle = B.tape; ctx.beginPath(); ctx.arc(cx, -9, rad, 0, TAU); ctx.fill(); ctx.strokeStyle = B.tapeHi; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, -9, rad - 3, 0.2, 2.2); ctx.stroke();
    ctx.fillStyle = '#d8d1b8'; ctx.beginPath(); ctx.arc(cx, -9, 14, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(cx, -9); ctx.rotate(reelA * (sd < 0 ? 1 : 1)); ctx.fillStyle = '#10181a'; hexPath(8.5); ctx.fill(); ctx.fillStyle = '#d8d1b8'; for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate((i / 6) * TAU + 0.5); ctx.fillRect(-1.6, -13.5, 3.2, 6); ctx.restore(); } ctx.restore();
  }
  if (hole > 0) { ctx.save(); ctx.translate(-52, -9); ctx.shadowColor = 'rgba(255,214,120,0.95)'; ctx.shadowBlur = 24 * hole; ctx.strokeStyle = `rgba(255,226,150,${hole})`; ctx.lineWidth = 3.5; hexPath(11, reelA); ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = B.tape; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-52 + rL * 0.5, -9 + rL * 0.85); ctx.lineTo(-30, 38); ctx.lineTo(30, 38); ctx.lineTo(52 - rR * 0.5, -9 + rR * 0.85); ctx.stroke();
  ctx.fillStyle = '#10181a'; ctx.beginPath(); ctx.moveTo(-100, 82); ctx.lineTo(-72, 30); ctx.lineTo(72, 30); ctx.lineTo(100, 82); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3e42'; for (const hx of [-52, 0, 52]) { ctx.beginPath(); ctx.arc(hx, 62, 7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#9aa5a2'; for (const [sx, sy] of [[-118, -66], [118, -66], [-118, 66], [118, 66]]) { ctx.beginPath(); ctx.arc(sx, sy, 5, 0, TAU); ctx.fill(); }
  if (dust > 0) { ctx.save(); ctx.globalAlpha = 0.16 * dust; ctx.fillStyle = '#cfc9b4'; rr(-130, -82, 260, 164, 16); ctx.fill(); ctx.globalAlpha = 0.5 * dust; for (let i = 0; i < 26; i++) { ctx.fillStyle = '#d8d3c0'; ctx.beginPath(); ctx.arc(-120 + rnd(i + 40) * 240, -76 + rnd(i + 90) * 150, 1 + rnd(i) * 3, 0, TAU); ctx.fill(); } ctx.restore(); }
  ctx.restore();
}
/** hexagonal pencil from tail (x, y) pointing along ang; tipOnly draws just the length given */
export function pencil(x, y, len = 400, ang = 0, { w = 34, spin = 0, glowA = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  if (glowA > 0) glow(len * 0.5, 0, len * 0.55, '255,210,130', glowA);
  const bl = len * 0.78, wd = w / 2;
  ctx.fillStyle = '#e78f93'; rr(-4, -wd, 34, w, 7); ctx.fill(); ctx.fillStyle = '#d6b45a'; ctx.fillRect(28, -wd, 22, w); ctx.fillStyle = '#f3d98c'; ctx.fillRect(28, -wd, 22, 7);
  ctx.fillStyle = B.shoe; ctx.fillRect(50, -wd, bl - 50, w);
  const ph = [spin, spin + 1.05, spin + 2.1]; ctx.fillStyle = '#f08a6e'; for (const p of ph) { const yy = Math.sin(p) * wd * 0.82; ctx.fillRect(50, yy - 2.5, bl - 50, 5); }
  ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fillRect(50, -wd, bl - 50, 8); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(50, wd - 8, bl - 50, 8);
  ctx.fillStyle = '#e2c28d'; ctx.beginPath(); ctx.moveTo(bl, -wd); ctx.lineTo(len, -4); ctx.lineTo(len, 4); ctx.lineTo(bl, wd); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2f31'; ctx.beginPath(); ctx.moveTo(len - 34, -wd * 0.22); ctx.lineTo(len, -2); ctx.lineTo(len, 2); ctx.lineTo(len - 34, wd * 0.22); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/** old two-speaker tape recorder, ~640 wide at sc 1, centred. play = glow on the play key, led 0..1, pulse = speaker beat, cass: cassette inside */
export function recorder(x, y, sc = 1, { play = 0, led = 0, ledRgb = '255,96,70', pulse = 0, cass = true, reelA = 0, tape = 0.6, shake = 0, tangle = 0, smoke = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x + Math.sin(t * 70) * shake, y); ctx.scale(sc, sc);
  ctx.strokeStyle = '#0d1517'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(-100, -158); ctx.quadraticCurveTo(0, -240, 100, -158); ctx.stroke();
  ctx.strokeStyle = '#3b5256'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-100, -158); ctx.quadraticCurveTo(0, -240, 100, -158); ctx.stroke();
  ctx.strokeStyle = '#8c9b98'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(250, -158); ctx.lineTo(318, -330); ctx.stroke(); ctx.fillStyle = '#c9d2cf'; ctx.beginPath(); ctx.arc(318, -334, 9, 0, TAU); ctx.fill();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#16231f'; rr(-322, -162, 644, 324, 30); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#243a3c'; rr(-316, -156, 632, 312, 26); ctx.fill(); ctx.strokeStyle = G.goldDk; ctx.lineWidth = 4; rr(-306, -146, 612, 292, 20); ctx.stroke();
  for (const sd of [-1, 1]) {
    const cx = sd * 206, cy = 6; ctx.fillStyle = '#0b1214'; ctx.beginPath(); ctx.arc(cx, cy, 104, 0, TAU); ctx.fill(); ctx.strokeStyle = G.goldDk; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#34494d'; ctx.lineWidth = 3; for (let r = 18; r < 96; r += 15) { ctx.beginPath(); ctx.arc(cx, cy, r * (1 + pulse * 0.035 * ((r / 15) % 2)), 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#5b787a'; ctx.beginPath(); ctx.arc(cx, cy, 20 * (1 + pulse * 0.1), 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#0f1b1d'; rr(-92, -134, 184, 150, 14); ctx.fill(); ctx.fillStyle = 'rgba(160,200,200,0.13)'; rr(-86, -128, 172, 138, 10); ctx.fill();
  if (cass) cassette(0, -58, 0.62, { reelA, tapeL: tape, tangle: 0 });
  for (let i = 0; i < 5; i++) { const bx = -76 + i * 32, on = i === 2; ctx.fillStyle = on && play > 0.5 ? '#f3d98c' : '#6f8a8a'; rr(bx - 13, 40, 26, 66, 5); ctx.fill(); ctx.fillStyle = on ? '#10181a' : '#3a4f52'; ctx.beginPath(); if (on) { ctx.moveTo(bx - 6, 62); ctx.lineTo(bx + 7, 73); ctx.lineTo(bx - 6, 84); } else ctx.rect(bx - 6, 66, 12, 12); ctx.closePath(); ctx.fill(); }
  if (play > 0) glow(0, 73, 120, '255,214,120', 0.7 * play);
  ctx.fillStyle = '#10181a'; ctx.beginPath(); ctx.arc(70, -146 + 8, 9, 0, TAU); ctx.fill(); if (led > 0) { glow(70, -138, 60, ledRgb, 0.9 * led); ctx.fillStyle = `rgba(${ledRgb},${led})`; ctx.beginPath(); ctx.arc(70, -138, 7, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#b9c3c0'; for (const kx of [-60, 60]) { ctx.beginPath(); ctx.arc(kx, 126, 11, 0, TAU); ctx.fill(); }
  if (tangle > 0) { ctx.save(); ctx.translate(0, -58 + 50); tapeLoops(tangle * 0.9, 9); ctx.restore(); }
  if (smoke > 0) for (let i = 0; i < 6; i++) { const p = mod(t * 0.5 + i / 6, 1); ctx.fillStyle = `rgba(190,198,196,${0.32 * smoke * (1 - p)})`; ctx.beginPath(); ctx.arc(-20 + Math.sin(p * 6 + i) * 30, -150 - p * 260, 22 + p * 52, 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function lantern(x, y, sc = 1, t = 0, { a = 1, glowR = 560 } = {}) {
  const fl = 0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 5.3);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  glow(0, -10, glowR * fl, B.warm, 0.55 * a); glow(0, -10, glowR * 0.35 * fl, '255,226,160', 0.6 * a);
  ctx.strokeStyle = '#1b1411'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -108, 40, Math.PI, TAU); ctx.stroke();
  ctx.fillStyle = '#2a1f19'; rr(-34, -96, 68, 20, 6); ctx.fill(); ctx.fillStyle = '#2a1f19'; rr(-38, 56, 76, 22, 6); ctx.fill();
  const g = ctx.createLinearGradient(0, -80, 0, 56); g.addColorStop(0, `rgba(255,226,160,${0.55 * a})`); g.addColorStop(1, `rgba(255,170,80,${0.4 * a})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-26, -78); ctx.quadraticCurveTo(-52, -10, -30, 56); ctx.lineTo(30, 56); ctx.quadraticCurveTo(52, -10, 26, -78); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1b1411'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = `rgba(255,248,210,${a})`; ctx.beginPath(); ctx.ellipse(0, 6, 9 * fl, 24 * fl, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffb25a'; ctx.beginPath(); ctx.ellipse(0, 12, 14 * fl, 32 * fl, 0, 0, TAU); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
}
export function bowl(x, y, sc = 1, t = 0, { wob = 0, mango = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const fr = [[-62, -52, 40, '#f0902f', '#ffc06b'], [8, -66, 44, '#c8d24a', '#e9f08c'], [64, -46, 36, '#e2573a', '#ff9a78'], [-6, -34, 38, '#f0902f', '#ffc06b']];
  fr.forEach(([fx, fy, r, c, h], i) => { const k = Math.sin(t * 22 + i) * wob; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, fy + k * 6, r, 0, TAU); ctx.fill(); ctx.fillStyle = h; ctx.beginPath(); ctx.arc(fx - r * 0.3, fy - r * 0.3 + k * 6, r * 0.32, 0, TAU); ctx.fill(); });
  ctx.fillStyle = B.steelDk; ctx.beginPath(); ctx.moveTo(-132, -30); ctx.quadraticCurveTo(-120, 62, 0, 70); ctx.quadraticCurveTo(120, 62, 132, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = B.steel; ctx.beginPath(); ctx.moveTo(-132, -30); ctx.quadraticCurveTo(-120, 62, -20, 70); ctx.quadraticCurveTo(-70, 20, -60, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d4dcdb'; ctx.beginPath(); ctx.ellipse(0, -30, 134, 20, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#26363a'; ctx.beginPath(); ctx.ellipse(0, -30, 120, 13, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
/** a simple eighth note. (x, y) = note head */
export function note(x, y, sz = 1, { rgb = '255,222,150', a = 1, rot = 0, beam = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sz, sz); ctx.globalAlpha *= a; ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 16; ctx.fillStyle = `rgb(${rgb})`; ctx.strokeStyle = `rgb(${rgb})`;
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, -0.4, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(14, -70); ctx.stroke();
  if (!beam) { ctx.beginPath(); ctx.moveTo(14, -70); ctx.bezierCurveTo(40, -58, 46, -36, 30, -22); ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore();
}
export function staff(y, a = 1, { x0 = 60, x1 = 1020, gap = 24, rgb = '243,217,140' } = {}) {
  ctx.save(); ctx.strokeStyle = `rgba(${rgb},${0.7 * a})`; ctx.lineWidth = 3; ctx.shadowColor = `rgba(${rgb},0.6)`; ctx.shadowBlur = 10;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x0, y + i * gap); ctx.lineTo(x1, y + i * gap); ctx.stroke(); } ctx.restore();
}
export function star(x, y, r, { pts = 8, a = 1, rot = 0, rgb = '255,214,130', lit = 1, inner = 0.55 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (lit > 0) glow(0, 0, r * 2.6, rgb, 0.55 * lit * a);
  ctx.beginPath(); for (let i = 0; i < pts * 2; i++) { const rad = i % 2 ? r * inner : r, an = (i / (pts * 2)) * TAU - Math.PI / 2; i ? ctx.lineTo(Math.cos(an) * rad, Math.sin(an) * rad) : ctx.moveTo(Math.cos(an) * rad, Math.sin(an) * rad); } ctx.closePath();
  ctx.globalAlpha = a; ctx.fillStyle = lit > 0.3 ? mixHex('#c9a24b', '#fff0b8', lit * 0.7) : '#2b3a3d'; ctx.fill(); ctx.strokeStyle = lit > 0.3 ? '#fff6d2' : '#47585b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
export function zzz(x, y, t, a = 1) {
  ctx.save(); ctx.font = '800 64px MistSerif'; ctx.textAlign = 'center'; ctx.fillStyle = '#dfe6dc'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10;
  for (let i = 0; i < 3; i++) { const p = mod(t * 0.45 + i / 3, 1); ctx.globalAlpha = a * Math.sin(p * Math.PI); ctx.font = `800 ${44 + 22 * p}px MistSerif`; ctx.fillText('z', x + p * 90 + i * 10, y - p * 190); }
  ctx.restore();
}
export function palm(x, base, h, t = 0, { sway = 1, col = '#050d0e', lean = 0.12 } = {}) {
  const sw = Math.sin(t * 0.8 + x) * 8 * sway, tx = x + h * lean + sw, ty = base - h;
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round';
  ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + h * 0.02, base - h * 0.55, tx, ty); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.5 + (i - 4) * 0.42 + Math.sin(t * 0.9 + i) * 0.03, l = h * (0.42 + 0.1 * Math.cos((i - 4) * 0.5)), ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.6 + l * 0.38;
    ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * l * 0.55, ty + Math.sin(a) * l * 0.7 - 24, ex, ey); ctx.stroke();
    for (let k = 1; k < 7; k++) { const q = k / 7, px = lerp(tx, ex, q), py = lerp(ty, ey, q) - Math.sin(q * Math.PI) * 24; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (Math.cos(a + 1.3) * 34), py + 30); ctx.moveTo(px, py); ctx.lineTo(px - (Math.cos(a + 1.3) * 10), py + 30); ctx.stroke(); }
  }
  ctx.restore();
}
/** interior wall + floor + optional window onto a Kerala night (palms, stars, crescent). lit 0..1 = how bright the room is; day = 1 for a morning classroom/room */
export function room(t, { lit = 1, lamp = [540, 520], lampRgb = B.warm, win = true, wx = 780, wy = 330, day = 0, floorY = 1500, star: st = null } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, floorY); const top = day ? '#d9c9a0' : mixHex('#06100f', '#243a38', lit), bot = day ? '#b8a77f' : mixHex('#0a1514', '#34504c', lit);
  g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, floorY + 300);
  ctx.fillStyle = day ? 'rgba(90,70,40,0.07)' : `rgba(0,0,0,${0.18})`; for (let i = 0; i < 14; i++) ctx.fillRect(i * 90 - 40, -300, 3, floorY + 300);
  const fg = ctx.createLinearGradient(0, floorY, 0, H + 200); fg.addColorStop(0, day ? '#8a6a45' : mixHex('#0b0907', '#3a2a1f', lit)); fg.addColorStop(1, day ? '#4e3926' : '#060504'); ctx.fillStyle = fg; ctx.fillRect(-300, floorY, W + 600, H + 500);
  ctx.fillStyle = day ? '#e9dcc0' : mixHex('#0d1716', '#6a7d78', lit); ctx.fillRect(-300, floorY - 26, W + 600, 26);
  if (win) {
    const w = 280, h = 420; ctx.fillStyle = B.woodDk; rr(wx - w / 2 - 18, wy - 18, w + 36, h + 36, 10); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.rect(wx - w / 2, wy, w, h); ctx.clip();
    const sg = ctx.createLinearGradient(0, wy, 0, wy + h); if (day) { sg.addColorStop(0, '#9fd2e8'); sg.addColorStop(1, '#f7e7b8'); } else { sg.addColorStop(0, '#07141c'); sg.addColorStop(1, '#2a4a52'); }
    ctx.fillStyle = sg; ctx.fillRect(wx - w / 2, wy, w, h);
    if (!day) { ctx.fillStyle = '#f4efdc'; for (let i = 0; i < 26; i++) { ctx.globalAlpha = 0.3 + 0.6 * rnd(i + 5) * (0.7 + 0.3 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.arc(wx - w / 2 + rnd(i) * w, wy + rnd(i + 60) * h * 0.7, 1.2 + rnd(i + 9) * 1.8, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(wx + 70, wy + 80, 28, 0, TAU); ctx.fill(); ctx.fillStyle = '#0d1d24'; ctx.beginPath(); ctx.arc(wx + 84, wy + 72, 26, 0, TAU); ctx.fill(); }
    palm(wx - 70, wy + h + 10, 300, t, { col: day ? '#2f5a3a' : '#04090a' }); palm(wx + 80, wy + h + 10, 240, t + 2, { col: day ? '#3c6c44' : '#050c0d', lean: -0.1 });
    ctx.restore(); ctx.strokeStyle = B.wood; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + h); ctx.moveTo(wx - w / 2, wy + h * 0.5); ctx.lineTo(wx + w / 2, wy + h * 0.5); ctx.stroke();
    if (st) star(wx - w / 2 + 70, wy + 130, 56, { lit: st.lit, a: 1, pts: 8 });
  }
  if (lit > 0.05) glow(lamp[0], lamp[1], 1100, lampRgb, 0.5 * lit);
}
/** furniture seen from the front that hides a standing figure's legs so they look seated: top surface + front panel */
export function tableFront(x0, x1, y, { topH = 52, col = B.wood, hi = B.woodHi, dark = B.woodDk, a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = hi; ctx.fillRect(x0, y, x1 - x0, topH); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x0, y, x1 - x0, 6);
  ctx.fillStyle = col; ctx.fillRect(x0, y + topH, x1 - x0, H + 400 - y - topH); ctx.fillStyle = dark; ctx.fillRect(x0, y + topH, x1 - x0, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 6; i++) ctx.fillRect(x0 + ((i + 0.5) * (x1 - x0)) / 6, y + topH + 12, 3, H); ctx.restore();
}
export function book(x, y, sc = 1, { open = 1, a = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = a;
  ctx.fillStyle = '#2a4f6a'; ctx.beginPath(); ctx.moveTo(-190, 6); ctx.lineTo(190, 6); ctx.lineTo(176, 22); ctx.lineTo(-176, 22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2ecd6'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-176, -30); ctx.lineTo(-186, 6); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(176, -30); ctx.lineTo(186, 6); ctx.lineTo(0, 14); ctx.closePath(); ctx.fillStyle = '#e6dfc4'; ctx.fill();
  ctx.strokeStyle = '#a9a28a'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-20, 4 + i * 1.5); ctx.lineTo(-160, -22 + i * 5); ctx.moveTo(20, 4 + i * 1.5); ctx.lineTo(160, -22 + i * 5); ctx.stroke(); }
  ctx.restore();
}
export function bulb(x, y, on, t = 0) {
  ctx.save(); ctx.strokeStyle = '#0a0f10'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, y - 30); ctx.stroke();
  const fl = on * (0.92 + 0.08 * Math.sin(t * 40)); if (on > 0) { glow(x, y + 10, 520, '255,226,160', 0.75 * fl); glow(x, y + 10, 160, '255,246,210', 0.9 * fl); }
  ctx.fillStyle = on > 0.2 ? '#fff6d0' : '#4a5859'; ctx.beginPath(); ctx.arc(x, y + 12, 30, 0, TAU); ctx.fill(); ctx.fillStyle = '#58595a'; ctx.fillRect(x - 14, y - 30, 28, 24); ctx.restore();
}
export function candleX(x, y, sc, p) { // unlit candle with a hand-drawn red X slashed across it (p 0..1)
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = '#efe6cf'; rr(-30, -110, 60, 190, 8); ctx.fill(); ctx.fillStyle = '#c9bea2'; rr(10, -110, 20, 190, 8); ctx.fill(); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, -132); ctx.stroke(); ctx.restore();
}
export function drawerUnit(x, y, sc = 1, open = 1, t = 0, glowA = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.fillStyle = '#26170f'; rr(-260, -330, 520, 660, 14); ctx.fill(); ctx.fillStyle = '#3d2718'; rr(-248, -318, 496, 636, 10); ctx.fill();
  for (let i = 0; i < 3; i++) { const dy = -300 + i * 210; ctx.fillStyle = '#4b3120'; rr(-232, dy + 6, 464, 190, 8); ctx.fill(); ctx.fillStyle = '#d3a34a'; ctx.beginPath(); ctx.arc(0, dy + 98, 13, 0, TAU); ctx.fill(); ctx.fillStyle = '#f3d98c'; ctx.beginPath(); ctx.arc(-3, dy + 94, 5, 0, TAU); ctx.fill(); }
  if (open > 0) {
    const oy = -300, h = 200 * open; ctx.fillStyle = '#0a0705'; rr(-232, oy + 6, 464, 190, 8); ctx.fill();
    glow(0, oy + 100, 420, '255,205,120', 0.9 * glowA * open);
    ctx.fillStyle = '#6a4630'; ctx.beginPath(); ctx.moveTo(-232, oy + 6); ctx.lineTo(232, oy + 6); ctx.lineTo(262, oy + 196); ctx.lineTo(-262, oy + 196); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2e1e13'; ctx.beginPath(); ctx.moveTo(-210, oy + 26); ctx.lineTo(210, oy + 26); ctx.lineTo(236, oy + 170); ctx.lineTo(-236, oy + 170); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c33f2f'; rr(-170, oy + 92, 70, 40, 5); ctx.fill(); ctx.fillStyle = '#f0e6c8'; ctx.fillRect(-160, oy + 100, 50, 10);
    ctx.strokeStyle = '#d3a34a'; ctx.lineWidth = 5; for (const sx of [10, 70]) { ctx.beginPath(); ctx.arc(sx, oy + 110, 22, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(32, oy + 110); ctx.lineTo(48, oy + 110); ctx.stroke();
    ctx.fillStyle = '#e0b84a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(120 + i * 18, oy + 140 - (i % 2) * 10, 11, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(-30, oy + 140); ctx.rotate(-0.12); ctx.fillStyle = '#1b2629'; rr(-62, -24, 124, 50, 6); ctx.fill(); ctx.fillStyle = '#d8d1b8'; rr(-52, -20, 104, 22, 4); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
export function frame(x, y, w, h, inner, { a = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = G.goldDk; rr(-w / 2 - 26, -h / 2 - 26, w + 52, h + 52, 12); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = G.gold; rr(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 8); ctx.fill(); ctx.fillStyle = G.goldHi; rr(-w / 2 - 18, -h / 2 - 18, w + 36, 8, 4); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); inner(); ctx.restore(); ctx.restore();
}
export function speechBubble(x, y, w, h, { tail = [0, 80], a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#f6f1e0'; ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2.2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 20, y + h / 2 - 2); ctx.lineTo(x + tail[0], y + h / 2 + tail[1]); ctx.lineTo(x + 24, y + h / 2 - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f6f1e0'; ctx.fillRect(x - 17, y + h / 2 - 9, 38, 12); ctx.restore();
}
export function handDot(x, y, r = 18) { ctx.fillStyle = B.yDk; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = B.yHi; ctx.beginPath(); ctx.arc(x - r * 0.05, y - r * 0.05, r * 0.82, 0, TAU); ctx.fill(); }
