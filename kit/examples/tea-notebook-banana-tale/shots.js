// THE TEA SHOP NOTEBOOK: an English lane-B Banana Tale (Tall Tale 3D look). Original fiction.
// Appooppan has never paid for his morning tea in forty years; Unni sends him a bill, and Kuttan opens the notebook to page one.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i; WI(i, k) = start of the k-th word of line i.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, T, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS, INK } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
// camera path that keeps a head (hx,hy,hz) at screen-height fraction f (0 top .. 1 bottom), d0 -> d1 metres away (fov 36 -> half-height = 0.325 d)
const track = (hx, hy, hz, d0, d1, f, dx0 = 0, dx1 = 0) => {
  const mk = (d, dx) => { const ty = hy + (2 * f - 1) * d * 0.325; return [V3(hx + dx, ty + 0.04, hz + d), V3(hx + dx * 0.4, ty, hz)]; };
  const a = mk(d0, dx0), b = mk(d1, dx1); return [a[0], b[0], a[1], b[1]];
};
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const WI = (i, k, which = 's') => { const w = lineWords(i)[k]; if (!w) throw new Error(`no word ${k} in line ${i}`); return w[which]; };
const put = (p, pos) => { if (!pos) { p.group.visible = false; return false; } p.group.visible = true; p.at(pos[0], pos[1], pos[2]); return true; };
const GOLD = '#E2B33C', WOOD = '#8A5A36', RED = '#D8343F', BLUE = '#3C6FB6', GREEN = '#2E9A5A';
// a Kerala paper Christmas star lantern
function xmasStar(r = 0.5) {
  const g = new THREE.Group(), sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = (i / 10) * Math.PI * 2 + Math.PI / 2; (i ? sh.lineTo : sh.moveTo).call(sh, Math.cos(a) * rr, Math.sin(a) * rr); }
  sh.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: r * 0.35, bevelEnabled: true, bevelSize: r * 0.05, bevelThickness: r * 0.05, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: '#FFE27A', emissive: '#FFB020', emissiveIntensity: 1.6, roughness: 0.5 }));
  m.position.z = -r * 0.17; g.add(m);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, r * 0.9, 10), new THREE.MeshStandardMaterial({ color: '#FFB020', emissive: '#FF8A00', emissiveIntensity: 1.2 }));
  tail.position.y = -r * 1.15; tail.rotation.x = Math.PI; g.add(tail);
  return g;
}
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
// ── 2D overlays (drawn on the film canvas) ────────────────────────────────────────────────────────
// a clock face: wall clock (wood rim) or wrist watch (gold rim + strap), hands at h:m
function dial(cx, cy, r, h, m, o = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const rim = o.rim ?? r * 0.17;
  if (o.strap) { ctx.fillStyle = '#7A4A2A'; ctx.strokeStyle = INK; ctx.lineWidth = 9; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.roundRect(-r * 0.46, s < 0 ? -r - rim - r * 0.9 : r + rim - r * 0.1, r * 0.92, r * 1.0, 22); ctx.fill(); ctx.stroke(); }); }
  if (o.glow) { const gr = ctx.createRadialGradient(0, 0, r, 0, 0, r * 2.3); gr.addColorStop(0, 'rgba(255,214,90,0.85)'); gr.addColorStop(1, 'rgba(255,214,90,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 2.3, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.arc(10, 18, r + rim, 0, 7); ctx.fill();
  ctx.fillStyle = o.gold ? GOLD : WOOD; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(0, 0, r + rim, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF8E6'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = i % 3 ? r * 0.03 : r * 0.06; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.82, -Math.cos(a) * r * 0.82); ctx.lineTo(Math.sin(a) * r * 0.94, -Math.cos(a) * r * 0.94); ctx.stroke(); }
  ctx.fillStyle = INK; ctx.font = `900 ${r * 0.26}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [[12, 0, -0.62], [3, 0.62, 0], [6, 0, 0.62], [9, -0.62, 0]].forEach(([n, dx, dy]) => ctx.fillText(String(n), dx * r, dy * r + r * 0.02));
  const hand = (a, len, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-Math.sin(a) * len * 0.14, Math.cos(a) * len * 0.14); ctx.lineTo(Math.sin(a) * len, -Math.cos(a) * len); ctx.stroke(); };
  hand(((h % 12) + m / 60) / 12 * Math.PI * 2, r * 0.5, r * 0.08, INK); hand(m / 60 * Math.PI * 2, r * 0.76, r * 0.05, INK);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, 7); ctx.fill();
  ctx.restore();
}
function chip(text, x, y, col, k = 1, size = 96, fg = '#FFFFFF') {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = `900 ${size}px Inter, NotoML`; const w = ctx.measureText(text).width + 70;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.78 + 12, w, size * 1.56, 40); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.78, w, size * 1.56, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
function stampWord(text, x, y, rot, k, col = RED, size = 120) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 80;
  ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.85, w, size * 1.7, 24); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.85, w, size * 1.7, 24); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
function slash(x, y, r, k, col = RED) {       // a "no" sign drawn over something
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, r, -2.4, -2.4 + Math.PI * 2 * clamp(k)); ctx.stroke();
  if (k > 0.5) { const q = clamp((k - 0.5) * 2); ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.7); ctx.lineTo(-r * 0.7 + r * 1.4 * q, -r * 0.7 + r * 1.4 * q); ctx.stroke(); }
  ctx.restore();
}
function tick(x, y, s, k, col = GREEN) {       // a big check mark in a disc
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(6, 10, 100, 0, 7); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-46, 2); ctx.lineTo(-12, 38); ctx.lineTo(50, -34); ctx.stroke(); ctx.restore();
}
function crossX(x, y, s, k) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70 + 6, -70 + 10); ctx.lineTo(70 + 6, 70 + 10); ctx.moveTo(70 + 6, -70 + 10); ctx.lineTo(-70 + 6, 70 + 10); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-70, -70); ctx.lineTo(70, 70); ctx.moveTo(70, -70); ctx.lineTo(-70, 70); ctx.stroke();
  ctx.strokeStyle = RED; ctx.lineWidth = 28; ctx.beginPath(); ctx.moveTo(-70, -70); ctx.lineTo(70, 70); ctx.moveTo(70, -70); ctx.lineTo(-70, 70); ctx.stroke(); ctx.restore();
}
function bulb(x, y, s, k, t) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineCap = 'round';
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 12; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 130, Math.sin(a) * 130); ctx.lineTo(Math.cos(a) * (170 + Math.sin(t * 20 + i) * 8), Math.sin(a) * (170 + Math.sin(t * 20 + i) * 8)); ctx.stroke(); }
  ctx.fillStyle = '#FFE066'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#C8C8D0'; ctx.beginPath(); ctx.roundRect(-40, 82, 80, 60, 10); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#E8A21A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-26, 60); ctx.lineTo(-12, 20); ctx.lineTo(0, 44); ctx.lineTo(12, 20); ctx.lineTo(26, 60); ctx.stroke(); ctx.restore();
}
function snail(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
  ctx.fillStyle = '#E9C48C'; ctx.beginPath(); ctx.roundRect(-110, -12, 220, 46, 22); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(104, -6, 30, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(98, -30); ctx.lineTo(92 + Math.sin(t * 3) * 4, -70); ctx.moveTo(116, -26); ctx.lineTo(126 + Math.sin(t * 3 + 1) * 4, -66); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; [[92 + Math.sin(t * 3) * 4, -72], [126 + Math.sin(t * 3 + 1) * 4, -68]].forEach(([ex, ey]) => { ctx.beginPath(); ctx.arc(ex, ey, 11, 0, 7); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(110, -4, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#C9603F'; ctx.beginPath(); ctx.arc(-24, -46, 72, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8F3F27'; ctx.lineWidth = 7; ctx.beginPath(); for (let a = 0; a < 11; a += 0.2) ctx.lineTo(-24 + Math.cos(a) * a * 5.5, -46 + Math.sin(a) * a * 5.5); ctx.stroke(); ctx.restore();
}
const pop = (t, t0, dur = 0.28) => { const a = clamp((t - t0) / dur); return a > 0 ? eob(a) : 0; };
const mixc = (a, b, k) => a.clone().lerp(b, k);
const sparkles = (cx, cy, k, t, n = 6, R = 150) => {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 2, r = R * (0.6 + 0.4 * Math.sin(t * 7 + i)), s = (14 + (i % 3) * 8) * k; ctx.fillStyle = i % 2 ? '#FFFFFF' : '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r - s); ctx.lineTo(Math.cos(a) * r + s * 0.35, Math.sin(a) * r - s * 0.35); ctx.lineTo(Math.cos(a) * r + s, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r + s * 0.35, Math.sin(a) * r + s * 0.35); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r + s); ctx.lineTo(Math.cos(a) * r - s * 0.35, Math.sin(a) * r + s * 0.35); ctx.lineTo(Math.cos(a) * r - s, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r - s * 0.35, Math.sin(a) * r - s * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
};
const burst = (cx, cy, k, t, col = '#FFD43B') => {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.6); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = (i % 2 ? 150 : 230) * k; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
};

const trk = (hx, hy, hz, d0, d1, f, fov, dx0 = 0, dx1 = 0) => {          // frontal camera keeping a head at screen-height fraction f
  const th = Math.tan(fov * Math.PI / 360);
  const mk = (d, dx) => { const ty = hy + (2 * f - 1) * d * th; return [V3(hx + dx, ty + 0.04, hz + d), V3(hx + dx * 0.4, ty, hz)]; };
  const a = mk(d0, dx0), b = mk(d1, dx1); return [a[0], b[0], a[1], b[1], fov];
};
const CS = (from, to, at, at2, fov = 36) => [V3(...from), V3(...to), V3(...at), V3(...at2), fov];       // a hand-made camera move
const shout = (text, x, y, k, col = '#FFD43B', size = 150, rot = 0) => {                                  // big outlined word that pops in
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
};

// ── 2D overlays for this story ───────────────────────────────────────────────────────────────────────
const SLIP = '#2F6FD0';
function slipper(x, y, s, rot = 0) {              // a big blue house slipper, side view
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 10;
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(10, 70, 170, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#F4F1E8'; ctx.beginPath(); ctx.roundRect(-160, 12, 320, 50, 25); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SLIP; ctx.beginPath(); ctx.moveTo(-128, 14); ctx.quadraticCurveTo(-120, -116, 20, -104); ctx.quadraticCurveTo(116, -94, 150, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-76, -34); ctx.quadraticCurveTo(-44, -80, 8, -78); ctx.stroke();
  ctx.restore();
}
function stopwatch(x, y, r, secs, k = 1) {         // a stopwatch with a digital readout
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.arc(8, 14, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#C7CDD6'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-r * 0.16, -r * 1.3, r * 0.32, r * 0.3, 8); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF8E6'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.64, -Math.cos(a) * r * 0.64); ctx.lineTo(Math.sin(a) * r * 0.76, -Math.cos(a) * r * 0.76); ctx.stroke(); }
  const a = secs / 60 * Math.PI * 2 * 6; ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * r * 0.6, -Math.cos(a) * r * 0.6); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = `900 ${r * 0.34}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(secs.toFixed(1) + 's', 0, r * 0.3);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.07, 0, 7); ctx.fill(); ctx.restore();
}
function shopSign(x, y, s, k, t) {                 // a news shop shutter sign with a CLOSED tag, a moon and snoring z's
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-250 + 10, -150 + 14, 500, 300, 28); ctx.fill();
  ctx.fillStyle = '#243A6B'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-250, -150, 500, 300, 28); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-236, -120 + i * 46); ctx.lineTo(236, -120 + i * 46); ctx.stroke(); }
  ctx.fillStyle = '#F2E6CF'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-200, -126, 400, 90, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 62px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NEWS SHOP', 0, -80);
  ctx.save(); ctx.translate(0, 56); ctx.rotate(Math.sin(t * 3) * 0.05); ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-170, -48, 340, 96, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 70px Inter'; ctx.fillText('CLOSED', 0, 4); ctx.restore();
  ctx.fillStyle = '#FFE27A'; ctx.beginPath(); ctx.arc(190, -176, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#243A6B'; ctx.beginPath(); ctx.arc(204, -184, 26, 0, 7); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Inter'; ctx.fillText('z', -214, -178 - Math.sin(t * 4) * 6); ctx.font = '900 32px Inter'; ctx.fillText('z', -184, -208 - Math.sin(t * 4 + 1) * 6);
  ctx.restore();
}
function sleighRoute(p) {                          // NORTH POLE -> KERALA dotted route with a little sleigh
  const x0 = 170, y0 = 330, x1 = 910, y1 = 330, cx = 540, cy = 80;
  const at = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1];
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 12; ctx.setLineDash([2, 26]);
  ctx.beginPath(); for (let i = 0; i <= 40 * clamp(p); i++) { const [x, y] = at(i / 40); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]);
  chip('NORTH POLE', 250, 400, '#3C8FD9', 1, 58); chip('KERALA', 840, 400, GREEN, clamp((p - 0.7) / 0.3), 58);
  const [sx, sy] = at(clamp(p)); ctx.translate(sx, sy); ctx.rotate(-0.25 + p * 0.5); ctx.lineJoin = 'round';
  ctx.fillStyle = RED; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-56, -30, 112, 44, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-68, 34); ctx.lineTo(60, 34); ctx.quadraticCurveTo(84, 34, 76, 10); ctx.stroke();
  ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-24, -42, 22, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}
const squeakMarks = (x, y, k, t) => {              // little squeak arcs next to a slipper
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const r = 60 + i * 34; ctx.beginPath(); ctx.arc(0, 0, r, -2.5, -0.65); ctx.stroke(); }
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { const r = 60 + i * 34; ctx.beginPath(); ctx.arc(0, 0, r, -2.5, -0.65); ctx.stroke(); }
  ctx.restore();
};
const questionMark = (x, y, k, t, col = '#FFD43B') => {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 6) * 0.08); ctx.scale(k, k); ctx.font = '900 300px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText('?', 0, 0); ctx.fillStyle = col; ctx.fillText('?', 0, 0); ctx.restore();
};

// ── 2D overlays for this story ───────────────────────────────────────────────────────────────────────
const FONTH = 'Caladea, Inter, serif';
// handwriting-ish ink: serif italic with a tiny wobble per letter; rev = 0..1 how much of the text is written
function ink(text, x, y, size, col = '#1F3C94', rev = 1, wob = 1) {
  const n = Math.floor(text.length * clamp(rev) + 1e-6); if (n <= 0) return;
  ctx.save(); ctx.font = `italic 700 ${size}px ${FONTH}`; ctx.fillStyle = col; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  let cx = x; for (let i = 0; i < n; i++) { const ch = text[i]; ctx.save(); ctx.translate(cx, y + Math.sin(i * 1.7) * 2.2 * wob); ctx.rotate(Math.sin(i * 2.3) * 0.03 * wob); ctx.fillText(ch, 0, 0); ctx.restore(); cx += ctx.measureText(ch).width; }
  ctx.restore();
}
// a ruled notebook page card (popped in at scale k); o.draw(w, h) draws in page-centred coordinates
function pageCard(cx, cy, w, h, rot, k, o = {}) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 20, w, h, 18); ctx.fill();
  ctx.fillStyle = o.paper || '#FBF4DF'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(80,120,200,0.45)'; ctx.lineWidth = 3; for (let y = -h / 2 + 170; y < h / 2 - 30; y += 86) { ctx.beginPath(); ctx.moveTo(-w / 2 + 24, y); ctx.lineTo(w / 2 - 24, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(220,70,70,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-w / 2 + 96, -h / 2 + 18); ctx.lineTo(-w / 2 + 96, h / 2 - 18); ctx.stroke();
  ctx.fillStyle = '#B6A98A'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 40, -h / 2 + 120 + i * 270, 13, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(150,90,40,0.30)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(w / 2 - 150, h / 2 - 150, 74, 0, 7); ctx.stroke();      // a tea-glass ring
  o.draw && o.draw(w, h);
  ctx.restore();
}
// page one of Kuttan's notebook: handwriting revealed line by line (r1..r5 = 0..1 each)
function pageOne(k, r) {
  pageCard(540, 740, 900, 900, -0.025, k, { draw: (w, h) => {
    const x0 = -w / 2 + 130, rule = (i) => -h / 2 + 170 + 86 * i - 10;
    ink('1986', x0, rule(1), 104, '#8A2E2E', r[0], 0.6);
    ink('Appooppan gave me Rs 500', x0, rule(3), 58, '#1F3C94', r[1]);
    ink('to start this shop.', x0, rule(4), 58, '#1F3C94', r[2]);
    ink('Nobody else believed in me.', x0, rule(5), 54, '#1F3C94', r[3]);
    ink('His tea is FREE, forever.', x0, rule(6), 58, '#1B7A4A', r[4]);
    if (r[4] > 0.7) { ctx.strokeStyle = '#1B7A4A'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x0, rule(6) + 16); ctx.quadraticCurveTo(x0 + 300, rule(6) + 30, x0 + 600, rule(6) + 14); ctx.stroke(); }
  } });
}
// a group of five tally strokes (four bars and a slash)
function tally(x, y, s, col = '#1F3C94') {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + i * 16 * s, y); ctx.lineTo(x + i * 16 * s + 2, y + 52 * s); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x - 8 * s, y + 40 * s); ctx.lineTo(x + 60 * s, y + 8 * s); ctx.stroke(); ctx.restore();
}
// page two: APPOOPPAN's tally of teas, groups of five filling up, big count in a red box
function pageTally(k, frac) {
  pageCard(540, 740, 900, 980, 0.02, k, { draw: (w, h) => {
    ctx.fillStyle = '#2E7D5A'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2 + 130, -h / 2 + 60, 480, 80, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF3D0'; ctx.font = '900 54px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('APPOOPPAN', -w / 2 + 156, -h / 2 + 102);
    const n = Math.floor(35 * clamp(frac)), cols = 5;
    for (let i = 0; i < n; i++) tally(-w / 2 + 150 + (i % cols) * 142, -h / 2 + 190 + Math.floor(i / cols) * 74, 0.95);
    const cnt = Math.round(14600 * clamp(frac)).toLocaleString('en-US');
    ctx.save(); ctx.translate(0, h / 2 - 165); ctx.rotate(-0.04); ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.strokeStyle = '#C0392B'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-340, -90, 680, 180, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C0392B'; ctx.font = '900 120px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cnt, 0, 8); ctx.restore();
  } });
}
// Unni's bill slip: lines r[0..2] reveal in turn
function billSlip(cx, cy, k, rot, r = [1, 1, 1]) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-300 + 12, -250 + 18, 600, 500, 18); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-300, -250, 600, 500, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-300, -250, 600, 110, [18, 18, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 76px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BILL', 0, -192);
  ctx.fillStyle = INK; ctx.textAlign = 'left';
  if (r[0] > 0) { ctx.globalAlpha = clamp(r[0] * 2); ctx.font = '900 66px Inter'; ctx.fillText('14,600 teas', -240, -80); ctx.globalAlpha = 1; }
  if (r[1] > 0) { ctx.globalAlpha = clamp(r[1] * 2); ctx.font = '900 66px Inter'; ctx.fillText('x \u20B910 each', -240, 20); ctx.globalAlpha = 1; }
  if (r[2] > 0) { ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-250, 74); ctx.lineTo(250, 74); ctx.stroke();
    ctx.save(); ctx.translate(0, 160); const s = 0.7 + 0.3 * eob(clamp(r[2])); ctx.scale(s, s); ctx.fillStyle = '#C0392B'; ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.fillText('\u20B91,46,000', 0, 0); ctx.restore(); }
  ctx.restore();
}
function rupeeCoin(x, y, r, k, t = 0) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(Math.sin(t * 3) * 0.06);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(8, 14, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#F2C230'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#B8861B'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.stroke();
  ctx.fillStyle = '#7A5410'; ctx.font = `900 ${r * 1.1}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('\u20B9', 0, r * 0.06); ctx.restore();
}
function moneyNote(x, y, rot, k) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-190 + 10, -100 + 14, 380, 200, 14); ctx.fill();
  ctx.fillStyle = '#B9D3A0'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-190, -100, 380, 200, 14); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#6E9A55'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-170, -80, 340, 160, 8); ctx.stroke();
  ctx.fillStyle = '#3F6A2E'; ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('\u20B9500', 0, 6); ctx.restore();
}
function steam(x, y, k, t) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,255,255,${0.85 * k})`; ctx.lineWidth = 14;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let u = 0; u <= 1; u += 0.05) { const px = (i - 1) * 46 + Math.sin(u * 6 + t * 3 + i * 2) * 14, py = -u * 150 - (i % 2) * 14; u ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  ctx.restore();
}
function heart(x, y, s, col = '#E8466B') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(0, 30); ctx.bezierCurveTo(-70, -10, -40, -70, 0, -30); ctx.bezierCurveTo(40, -70, 70, -10, 0, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function hearts(cx, cy, k, t, n = 7) {
  if (k <= 0.01) return; for (let i = 0; i < n; i++) { const u = (t * 0.55 + i / n) % 1, x = cx + Math.sin(i * 2.7 + t) * 230 + (i - n / 2) * 18, y = cy - u * 520; ctx.globalAlpha = k * (1 - u * 0.8); heart(x, y, 0.5 + (i % 3) * 0.2, i % 2 ? '#E8466B' : '#FF8FA8'); } ctx.globalAlpha = 1;
}
function mathSyms(k, t) {
  if (k <= 0.01) return; const S = ['+', '\u00D7', '=', '\u00F7', '7', '\u2212', '%', '9'], P = [[190, 520], [850, 440], [140, 880], [900, 800], [330, 330], [760, 300], [230, 1060], [840, 1080]];
  ctx.save(); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 26;
  S.forEach((s, i) => { const a = clamp((k * 8) - i * 0.5); if (a <= 0) return; ctx.save(); ctx.translate(P[i][0], P[i][1] + Math.sin(t * 3 + i) * 12); ctx.rotate(Math.sin(t * 2 + i * 1.3) * 0.25); ctx.scale(eob(clamp(a)), eob(clamp(a)));
    ctx.strokeStyle = INK; ctx.strokeText(s, 0, 0); ctx.fillStyle = ['#FFD43B', '#6FD0F2', '#FF8FA8', '#9BE08A'][i % 4]; ctx.fillText(s, 0, 0); ctx.restore(); });
  ctx.restore();
}
function confetti(cx, cy, k, t) {                       // little torn paper pieces falling
  if (k <= 0.01) return; ctx.save();
  for (let i = 0; i < 16; i++) { const u = clamp(k * 1.3 - (i % 5) * 0.05), fx = cx + (((i * 97) % 11) - 5) * 48 + Math.sin(t * 4 + i) * 16, fy = cy + u * u * 620 + ((i * 53) % 7) * 10;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(t * 2 + i); ctx.fillStyle = i % 3 ? '#FFFDF4' : '#F4D9D9'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-28, -16); ctx.lineTo(24, -22); ctx.lineTo(30, 18); ctx.lineTo(-20, 24); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function tearBill(cx, cy, p, k = 1) {                 // a bill in two hands, torn slowly into two halves (p 0..1)
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.lineJoin = 'round';
  const half = (side) => { ctx.save(); ctx.translate(side * (14 + p * 150), p * 40 * side * side); ctx.rotate(side * p * 0.55);
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath();
    ctx.moveTo(0, -170); for (let i = 0; i <= 8; i++) ctx.lineTo((i % 2 ? 14 : -10) * side, -170 + i * 42.5); ctx.lineTo(side * 150, 170); ctx.lineTo(side * 150, -170); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D8343F'; ctx.fillRect(side > 0 ? 8 : -150, -170, 142, 44); ctx.strokeRect(side > 0 ? 8 : -150, -170, 142, 44);
    ctx.fillStyle = '#9B958A'; for (let i = 0; i < 4; i++) ctx.fillRect(side > 0 ? 26 : -132, -90 + i * 46, 100, 11); ctx.restore(); };
  half(-1); half(1); ctx.restore();
}
const teaGlass = function teaGlass(g, x, y) {
  g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#D9DEE5'; g.beginPath(); g.moveTo(x - 30, y - 80); g.lineTo(x + 30, y - 80); g.lineTo(x + 22, y); g.lineTo(x - 22, y); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#B9722F'; g.beginPath(); g.moveTo(x - 26, y - 64); g.lineTo(x + 26, y - 64); g.lineTo(x + 20, y - 6); g.lineTo(x - 20, y - 6); g.closePath(); g.fill();
};
const billProp = function billProp(g, x, y) {
  g.save(); g.translate(x, y - 70); g.rotate(-0.1); g.fillStyle = '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-60, -80, 120, 160); g.fill(); g.stroke();
  g.fillStyle = '#D8343F'; g.fillRect(-60, -80, 120, 34); g.strokeRect(-60, -80, 120, 34); g.fillStyle = '#FFFFFF'; g.font = '900 24px Inter'; g.textAlign = 'center'; g.fillText('BILL', 0, -54);
  g.fillStyle = '#9B958A'; for (let i = 0; i < 4; i++) g.fillRect(-44, -26 + i * 24, i === 3 ? 60 : 88, 8); g.restore();
};
const pencilProp = function pencilProp(g, x, y) {
  g.save(); g.translate(x, y - 30); g.rotate(-0.5); g.fillStyle = '#F2C230'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.rect(-8, -80, 16, 110); g.fill(); g.stroke();
  g.fillStyle = '#E8B890'; g.beginPath(); g.moveTo(-8, 30); g.lineTo(8, 30); g.lineTo(0, 52); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#E8466B'; g.fillRect(-8, -92, 16, 14); g.restore();
};
const bagProp = function bagProp(g, x, y) {
  g.save(); g.translate(x, y); g.fillStyle = '#D8343F'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-70, -110, 140, 110, 16); g.fill(); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-34, -110); g.quadraticCurveTo(0, -160, 34, -110); g.stroke(); g.fillStyle = '#F2C230'; g.fillRect(-12, -78, 24, 20); g.restore();
};

// ── the cast (original; recorded in kit/posted.json "cast") ──────────────────────────────────────────
const LOOK = {
  unni: { body: '#F4F1E8', hat: 'crop', hatCol: '#1B1722', kid: true, neck: 'tie', neckCol: '#2E5CA8', extra: ['blush'], head: '#E8B58A' },
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'], mustacheCol: '#B8B8C2', head: '#EDBF93', shoeCol: SLIP },
  kuttan: { body: '#F2EAD8', pattern: 'apron', patCol: '#2E7D5A', hat: 'crop', hatCol: '#1B1722', neck: 'scarf', neckCol: '#D8343F', extra: ['mustache', 'blush'], mustacheCol: '#1B1722', head: '#DDA77C' },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// a coconut palm: curved trunk + a crown of drooping fronds
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function palm(h = 9, lean = 0.25, seed = 1) {
  const g = new THREE.Group(), tm = WD.mat({ color: '#8A6A4A' }), segs = 9;
  let x = 0, y = 0;
  for (let i = 0; i < segs; i++) {
    const len = h / segs, dx = lean * len * (0.6 + i * 0.12), t0 = i / segs, t1 = (i + 1) / segs;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * (1 - t1 * 0.4), 0.2 * (1 - t0 * 0.4), Math.hypot(dx, len) * 1.04, 8), tm);
    m.position.set(x + dx / 2, y + len / 2, 0); m.rotation.z = -Math.atan2(dx, len); m.castShadow = true; g.add(m); x += dx; y += len;
  }
  const crown = new THREE.Group(); crown.position.set(x, y, 0); g.add(crown);
  const lm = WD.mat({ color: '#3F9A45', side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const geo = new THREE.PlaneGeometry(1.0, 4.2, 2, 10), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const s = p.getY(k) + 2.1, w = p.getX(k) * (1 - (s / 4.2) * 0.8); p.setXYZ(k, w, 0.55 * s - 0.095 * s * s + Math.abs(w) * 0.35, s); }
    geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, lm); f.rotation.y = (i / 10) * Math.PI * 2 + seed; f.rotation.x = (rnd(i + seed) - 0.5) * 0.35; f.castShadow = true; crown.add(f);
  }
  [[0.25, -0.35, 0.1], [-0.2, -0.4, 0.25], [0.05, -0.45, -0.25]].forEach(([a, b, c]) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), WD.mat({ color: '#6B4A2A' })); n.position.set(a, b, c); crown.add(n); });
  return g;
}
// a hanging bunch of bananas (a nod to the channel)
function bananaBunch(s = 1) {
  const g = new THREE.Group(), yel = WD.mat({ color: '#F4C430' }), tip = WD.mat({ color: '#6B5A2A' });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * s, 0.03 * s, 0.34 * s, 8), WD.mat({ color: '#5E7A35' })); stem.position.y = -0.1 * s; g.add(stem);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, cx = Math.cos(a) * 0.05 * s, cz = Math.sin(a) * 0.05 * s;
    const pts = [[0, -0.22], [0.045, -0.36], [0.085, -0.52], [0.075, -0.68]].map(([ox, oy]) => new THREE.Vector3(cx + Math.cos(a) * ox * s, oy * s, cz + Math.sin(a) * ox * s));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.034 * s, 8), yel); tube.castShadow = true; g.add(tube);
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 8, 6), tip); end.position.copy(pts[3]); g.add(end);
  }
  return g;
}
const steelM = () => new THREE.MeshStandardMaterial({ color: '#D3D9E0', metalness: 0.75, roughness: 0.28 });
function steelGlass(x, y, z, parent) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.04, 0.11, 14), steelM()); g.position.set(x, y + 0.055, z); g.castShadow = true; parent.add(g); const tea = new THREE.Mesh(new THREE.CircleGeometry(0.044, 14), new THREE.MeshStandardMaterial({ color: '#B9722F' })); tea.rotation.x = -Math.PI / 2; tea.position.set(x, y + 0.1, z); parent.add(tea); }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const wt = (i, k) => WI(i, k) - 0.05;                         // a cut just before word k of line i
  const W = (i, k, w = 's') => WI(i, k, w);
  const cam = camera(36);
  const LK = { bloom: 0.12, aperture: 0.001, maxblur: 0.008 };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mixc(from, to, k)); cam.lookAt(at2 ? mixc(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mixc(at, at2, k) : at) });
  };
  const scr = (x, y, z) => { cam.updateMatrixWorld(); const v = V3(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 }; };

  // ── the tea shop: a Kerala chaya kada at sunrise on Christmas Eve ───────────────────────────────────
  const sc = new THREE.Scene();
  WD.sky(sc, { top: '#4F9BE0', horizon: '#FFE6B4' });
  WD.sunlight(sc, E, { col: '#FFD9A0', i: 2.6, pos: [-5, 6, 5], target: [-0.3, 0, -3.4], box: 7.5, sky: '#CFE6FF', ground: '#D9A070', hemi: 1.25 });
  WD.clouds(sc, [[-30, 24, -90, 15], [25, 30, -100, 18], [60, 20, -80, 11], [-60, 28, -70, 12]], '#FFF1DC');
  WD.hills(sc, { z: -62 });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), WD.mat({ map: WD.T.grass('#79C25A', [60, 60]) })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; sc.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), WD.mat({ map: WD.T.dirt('#C98A52', [6, 4], false) })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.0, 5.2); road.receiveShadow = true; sc.add(road);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.2), WD.mat({ map: WD.T.dirt('#B97A46', [6, 1], false) })); apron.rotation.x = -Math.PI / 2; apron.position.set(0, 0.002, -1.4); apron.receiveShadow = true; sc.add(apron);
  [[-6.5, -9, 10, 0.22, 1], [7.5, -10, 11, -0.2, 2], [-11, -15, 10, 0.18, 3], [11.5, -17, 12, -0.15, 4], [3.5, -14, 9, 0.1, 5]].forEach(([x, z, h, l, s]) => { const p = palm(h, l, s); p.position.set(x, 0, z); sc.add(p); });
  [[-4.8, -7.2], [6.2, -6.8]].forEach(([x, z], i) => { const tr = WD.tree(1.3 + i * 0.2); tr.position.set(x, 0, z); sc.add(tr); });
  const floorM = WD.mat({ map: WD.T.planks('#8A5A36', [2.5, 1]) }); floorM.map.rotation = Math.PI / 2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.6), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(0.3, 0.006, -4.0); floor.receiveShadow = true; sc.add(floor);
  const wallM = WD.mat({ map: WD.T.siding('#4FA39A', [3, 1.4]) }), trimM = WD.mat({ color: '#F2E6CF' }), woodM = WD.mat({ map: WD.T.planks('#9A6337', [1.5, 1]) }), darkM = WD.mat({ color: '#6B3E26' });
  box(5.8, 3.4, 0.14, wallM, 0.3, 1.7, -5.3, sc);                                  // back wall
  box(0.14, 3.4, 2.5, wallM, -2.6, 1.7, -4.05, sc); box(0.14, 3.4, 2.5, wallM, 3.2, 1.7, -4.05, sc);   // side walls
  box(5.9, 0.12, 0.2, trimM, 0.3, 0.06, -5.2, sc);
  const roofT = WD.canvasTex('roof-tiles', 256, 256, (g, w, h) => { g.fillStyle = '#B4472A'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = r % 2 ? '#C45A38' : '#A23D22'; g.beginPath(); g.arc(c * 32 + (r % 2) * 16, r * 32 + 4, 17, 0, Math.PI); g.fill(); } }, [3, 1]);
  const roof = box(6.4, 0.1, 3.0, WD.mat({ map: roofT }), 0.3, 3.38, -4.0, sc); roof.rotation.x = 0.12;
  box(6.0, 0.16, 0.16, darkM, 0.3, 3.04, -2.75, sc);                                // front beam
  box(0.16, 3.1, 0.16, darkM, -2.55, 1.55, -2.75, sc); box(0.16, 3.1, 0.16, darkM, 3.15, 1.55, -2.75, sc);   // front posts
  // counter
  box(5.2, 1.0, 0.7, WD.mat({ map: WD.T.planks('#A8693E', [3, 1]) }), 0.3, 0.5, -3.55, sc); box(5.3, 0.06, 0.82, darkM, 0.3, 1.03, -3.55, sc);
  { const cb = WD.canvasTex('counter-band', 512, 128, (g, w, h) => { g.fillStyle = '#2E7D5A'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE9A8'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 44 + 22, 18); g.lineTo(i * 44 + 40, 64); g.lineTo(i * 44 + 22, 110); g.lineTo(i * 44 + 4, 64); g.closePath(); g.fill(); } }, [3, 1]);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.34), WD.mat({ map: cb })); band.position.set(0.3, 0.58, -3.198); sc.add(band); }
  // sign above the counter
  { const sb = WD.signBoard("KUTTAN'S CHAYA KADA", { w: 2.9, h: 0.5, bg: '#2E7D5A', fg: '#FFE9A8' }); sb.position.set(0.9, 2.6, -2.8); sc.add(sb);
    [-1.2, 1.2].forEach((dx) => cyl(0.012, 0.012, 0.42, new THREE.MeshBasicMaterial({ color: '#3A2A2A' }), 0.9 + dx, 2.9, -2.8, sc, 4)); }
  // snack case, tumblers, kettle, shelves, calendar
  { const gl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.46), new THREE.MeshStandardMaterial({ color: '#CFEFFF', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1 })); gl.position.set(-1.3, 1.31, -3.55); sc.add(gl);
    box(1.04, 0.04, 0.5, darkM, -1.3, 1.08, -3.55, sc);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const vd = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 12), WD.mat({ color: r ? '#E3A64A' : '#D58F36' })); vd.position.set(-1.7 + i * 0.2 + r * 0.04, 1.12 + r * 0.17, -3.55 + (r ? 0.04 : -0.04)); vd.rotation.x = 1.2; sc.add(vd); } }
  { const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.02, 20), steelM()); tray.position.set(1.95, 1.07, -3.55); sc.add(tray);
    [[-0.14, 0.06], [0.12, 0.1], [-0.02, -0.12], [0.2, -0.1], [-0.2, -0.08]].forEach(([dx, dz]) => steelGlass(1.95 + dx, 1.08, -3.55 + dz, sc)); }
  { const tb = box(1.6, 0.8, 0.6, woodM, -1.5, 0.4, -4.85, sc); box(1.2, 0.12, 0.5, WD.mat({ color: '#3A3A42' }), -1.5, 0.86, -4.85, sc);
    cyl(0.27, 0.3, 0.55, steelM(), -1.5, 1.2, -4.85, sc, 20); cyl(0.2, 0.27, 0.12, steelM(), -1.5, 1.52, -4.85, sc, 20);
    const sp = cyl(0.04, 0.07, 0.42, steelM(), -1.12, 1.35, -4.85, sc, 10); sp.rotation.z = -0.9; const kt = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 20, Math.PI), steelM()); kt.position.set(-1.5, 1.56, -4.85); sc.add(kt); }
  [0, 1].forEach((r) => { box(4.6, 0.05, 0.3, woodM, 0.3, 1.8 + r * 0.66, -5.1, sc);
    for (let i = 0; i < 8; i++) { const col = ['#C9603F', '#F2C230', '#7DB36A', '#3C6FB6', '#D8584A', '#F4EFE4'][(i + r * 2) % 6]; cyl(0.1, 0.1, 0.24, WD.mat({ color: col }), -1.75 + i * 0.52 + r * 0.2, 1.8 + r * 0.66 + 0.14, -5.08, sc, 12); cyl(0.105, 0.105, 0.04, steelM(), -1.75 + i * 0.52 + r * 0.2, 1.8 + r * 0.66 + 0.28, -5.08, sc, 12); } });
  { const cal = WD.canvasTex('cal-24', 256, 320, (g, w, h) => { g.fillStyle = '#FBF4DF'; g.fillRect(0, 0, w, h); g.fillStyle = '#C0392B'; g.fillRect(0, 0, w, 90); g.fillStyle = '#FFFFFF'; g.font = '900 54px Inter'; g.textAlign = 'center'; g.fillText('DEC', w / 2, 66); g.fillStyle = '#1B1722'; g.font = '900 150px Inter'; g.fillText('24', w / 2, 232); g.fillStyle = '#2E7D5A'; g.font = '900 34px Inter'; g.fillText('2026', w / 2, 290); });
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), WD.mat({ map: cal })); cm.position.set(2.45, 2.35, -5.2); sc.add(cm); }
  { const b1 = bananaBunch(1.15); b1.position.set(-2.1, 3.0, -2.78); sc.add(b1); const b2 = bananaBunch(1.0); b2.position.set(2.9, 3.0, -2.78); sc.add(b2); }
  const star = xmasStar(0.3); star.position.set(-0.55, 2.5, -2.78); sc.add(star);
  { cyl(0.01, 0.01, 0.6, new THREE.MeshBasicMaterial({ color: '#8A6A4A' }), -0.55, 3.0, -2.78, sc, 4); const pl = new THREE.PointLight('#FFC060', 2.2, 4.5, 1.6); pl.position.set(-0.55, 2.4, -2.4); sc.add(pl); }
  // bench in front for Appooppan
  { const bn = new THREE.Group(); bn.position.set(-1.45, 0, -2.52); sc.add(bn); box(1.9, 0.07, 0.42, woodM, 0, 0.4, 0, bn); [-0.8, 0.8].forEach((x) => { box(0.08, 0.4, 0.36, darkM, x, 0.2, 0, bn); }); }
  // Kuttan's notebook on the counter (open, tilted), with a page that can flip
  const NB = new THREE.Group(); NB.position.set(0.55, 1.062, -3.45); NB.rotation.y = 0.15; sc.add(NB);
  const nbT = WD.canvasTex('nb-open', 1024, 384, (g, w, h) => {
    g.fillStyle = '#FBF4DF'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,120,200,0.5)'; g.lineWidth = 2; for (let y = 50; y < h; y += 34) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(w / 2 - 8, 0, 16, h); g.strokeStyle = '#1F3C94'; g.lineWidth = 5; g.lineCap = 'round';
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const x = 40 + c * 110, y = 30 + r * 42; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 14, y); g.lineTo(x + i * 14 + 1, y + 30); g.stroke(); } g.beginPath(); g.moveTo(x - 6, y + 24); g.lineTo(x + 50, y + 4); g.stroke(); }
    g.fillStyle = '#1F3C94'; g.font = 'italic 700 44px Caladea, serif'; g.fillText('Appooppan', 560, 56);
  });
  box(0.56, 0.03, 0.4, WD.mat({ color: '#7A2E2E' }), 0, 0.015, 0, NB);
  { const topM = [WD.mat({ color: '#EFE6CC' }), WD.mat({ color: '#EFE6CC' }), new THREE.MeshStandardMaterial({ map: nbT, roughness: 0.9 }), WD.mat({ color: '#EFE6CC' }), WD.mat({ color: '#EFE6CC' }), WD.mat({ color: '#EFE6CC' })];
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.36), topM); pg.position.y = 0.04; pg.receiveShadow = true; NB.add(pg); }
  const flipG = new THREE.Group(); flipG.position.set(0, 0.052, 0); NB.add(flipG);
  { const fm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.006, 0.35), new THREE.MeshStandardMaterial({ color: '#FFF8E4', roughness: 0.9 })); fm.position.x = 0.13; fm.castShadow = true; flipG.add(fm); flipG.visible = false; }
  cyl(0.007, 0.007, 0.2, WD.mat({ color: '#1F3C94' }), 0.18, 0.07, 0.1, NB, 6).rotation.z = 1.4;       // a pen

  // ── cast ─────────────────────────────────────────────────────────────────────────────────────────
  const A = person('appu'), U = person('unni', { height: 1.35 }), K = person('kuttan');
  const ALL = { A, U, K }; Object.values(ALL).forEach((p) => sc.add(p.group)); const PEOPLE = Object.values(ALL);
  const place = (spec) => { Object.entries(ALL).forEach(([k, p]) => put(p, spec[k] || null)); };
  const appu = (t, mood, o = {}) => A.set({ mood, legs: 'sit', look: [0.35, 0], armL: [14, 10], armR: [52, -112], holdR: teaGlass, v: 'tea', blink: blink(t, 1.1), ...o });
  const unni = (t, mood, o = {}) => U.set({ mood, legs: 'stand', armL: [14, 8], armR: [14, 8], look: [-0.4, 0], blink: blink(t, 0.4), ...o });
  const kut = (t, mood, o = {}) => K.set({ mood, legs: 'stand', armL: [12, 8], armR: [12, 8], look: [-0.4, 0], blink: blink(t, 0.8), ...o });
  const AP = [-1.45, 0, -2.5], UP = [-0.25, 0, -2.45], KP = [0.9, 0, -4.15], UC = [0.2, 0, -2.95];
  let CURBLIT = null;
  const setup = (t) => { star.rotation.z = Math.sin(t * 1.6) * 0.07; };
  const sh = (id, at, note, fn) => add({ id, at, note, draw(lt, d, t, blit) { CURBLIT = blit; setup(t); fn(lt, d, t, eio(clamp(lt / d)), blit, clamp(lt / d)); } });
  const go = (sp, k, o = {}) => { shoot(sc, PEOPLE, sp[0], sp[1], sp[2], sp[3], k, { ...LK, fov: sp[4] ?? 36, ...o }); CURBLIT(); };
  const sepia = (a) => { if (a <= 0.01) return; ctx.save(); ctx.fillStyle = `rgba(170,100,30,${0.40 * a})`; ctx.fillRect(0, 0, 1080, 1920); const gr = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(40,20,0,${0.55 * a})`); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };

  // ── 1 · L0a "For forty years," the hook: sunrise at the tea shop, Appooppan sipping on the bench ────────
  sh('S01', 0, 'hook: wide sunrise shot of the chaya kada, star lantern, Appooppan sipping on the bench', (lt, d, t, k) => {
    place({ A: AP, K: KP });
    appu(t, 'happy', { look: [0.4, 0.05], armR: [52 + Math.sin(t * 3) * 3, -112] }); kut(t, 'happy', { armR: [60 + Math.sin(t * 4) * 8, 70], look: [-0.6, 0.2] });
    go(CS([-2.9, 0.7, 0.4], [-2.1, 0.95, -0.5], [-0.9, 1.3, -2.6], [-1.3, 1.12, -2.6], 46), k);
    chip('40 YEARS', 540, 270, '#2E7D5A', pop(t, W(0, 1) - 0.05), 104);
  });
  cue(0.3, 'whoosh', { gain: 0.3 }); cue(0.6, 'sparkle', { gain: 0.35 }); cue(W(0, 1) - 0.05, 'pop', { gain: 0.5 });

  // ── 2 · L0b "has never paid for his morning tea." close-up, a red cross strikes a rupee coin ────────────
  { const st = wt(0, 4), wn = W(0, 5), wp = W(0, 6), wtea = W(0, 10);
    sh('S02', st, 'close-up: Appooppan sips contentedly; a crossed-out rupee coin: never paid', (lt, d, t, k) => {
      place({ A: AP });
      appu(t, 'happy', { look: [0.2, 0.1], armR: [52 + Math.sin(t * 3) * 3, -112] });
      go(trk(-1.45, 1.1, -2.5, 2.1, 1.55, 0.42, 36, 0.15, 0.0), k);
      rupeeCoin(800, 560, 118, pop(t, wn, 0.25), t); crossX(800, 560, 1.5, pop(t, wp + 0.1, 0.2));
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wn, 'pop', { gain: 0.5 }); cue(wp + 0.1, 'stamp', { gain: 0.7 }); cue(wtea - 0.1, 'gulp', { gain: 0.5 }); }

  // ── 3 · L1a "Fourteen thousand six hundred teas," the notebook, a big count rolling up ──────────────────
  { const st = cut(1), w0 = W(1, 0), w3 = W(1, 3, 'e'), w4 = W(1, 4);
    sh('S03', st, 'macro: the notebook on the counter; the count rolls up to 14,600 teas', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'happy', { armR: [60 + Math.sin(t * 4) * 8, 70] });
      go(CS([0.1, 1.75, -2.4], [0.5, 1.5, -2.9], [0.55, 1.07, -3.45], [0.55, 1.07, -3.45], 34), k);
      const p = eio(clamp((t - w0 + 0.1) / (w3 - w0 + 0.1))); const n = Math.round(14600 * p).toLocaleString('en-US');
      shout(n, 540, 460, pop(t, st + 0.1, 0.25), '#FFD43B', 210, -0.04); chip('TEAS', 540, 650, '#2E7D5A', pop(t, w4 - 0.05, 0.25), 96);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 7; i++) cue(w0 + i * 0.22, 'tock', { gain: 0.3 }); cue(w4, 'ding', { gain: 0.6 }); }

  // ── 4 · L1b "all written in Kuttan's notebook." Kuttan writes in it ─────────────────────────────────
  { const st = wt(1, 5), wk = W(1, 8), wn = W(1, 9);
    sh('S04', st, 'medium: Kuttan behind the counter writing in the notebook; label KUTTAN\'S NOTEBOOK', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'happy', { look: [0, 0.7], armR: [58 + Math.sin(t * 9) * 7, 66], armL: [14, 8], talk: 0 });
      go(trk(0.9, 1.35, -4.15, 3.0, 2.3, 0.47, 36, 0.5, 0.2), k);
      chip("KUTTAN'S NOTEBOOK", 540, 300, '#7A2E2E', pop(t, wk, 0.25), 70);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 4; i++) cue(st + 0.2 + i * 0.35, 'tock', { gain: 0.25 }); cue(wk, 'pop', { gain: 0.5 }); }

  // ── 5 · L2a "Then his grandson Unni came home for Christmas." Unni walks in with a red bag ─────────────
  { const st = cut(2), wc = W(2, 7);
    sh('S05', st, 'wide: Unni walks in with a red bag; Appooppan waves; CHRISTMAS EVE', (lt, d, t, k) => {
      const wk = clamp(lt / 2.7); place({ A: AP, U: [lerp(-4.2, -0.4, eo(wk)), 0, lerp(-1.4, -2.3, eo(wk))], K: KP });
      appu(t, 'happy', { look: [-0.3, 0], armR: [52, -112] }); unni(t, 'happy', { legs: wk < 0.98 ? 'walk' : 'stand', phase: t * 10, armR: [20, 10], holdR: bagProp, v: 'bag', look: [0.4, 0] });
      kut(t, 'happy', { look: [-0.5, 0.2] });
      go(CS([-0.6, 0.8, 1.0], [-1.4, 0.95, 0.4], [-1.9, 1.0, -2.2], [-1.0, 1.0, -2.3], 50), k);
      chip('CHRISTMAS EVE', 540, 270, '#C0392B', pop(t, wc - 0.1), 80);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(st + 0.2 + i * 0.4, 'tock', { gain: 0.25 }); cue(wc, 'ding', { gain: 0.6 }); cue(wc + 0.1, 'sparkle', { gain: 0.5 }); }

  // ── 6 · L2b "He loves maths." Unni smug, symbols pop around him ──────────────────────────────────────
  { const st = wt(2, 8), wm = W(2, 10);
    sh('S06', st, 'close-up: Unni smug, math symbols pop around him', (lt, d, t, k) => {
      place({ U: UP });
      unni(t, 'smug', { look: [0, 0], armL: [30, 80], armR: [30, 80] });
      go(trk(-0.25, 1.1, -2.45, 1.9, 1.45, 0.45, 36, 0.1, 0), k);
      mathSyms(clamp((t - st) / 1.0), t);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(wm - 0.15 + i * 0.12, 'pop', { gain: 0.35 }); }

  // ── 7 · L3a "Ten rupees a tea." Unni with a pencil, the bill grows: 14,600 teas x Rs10 ─────────────────
  { const st = cut(3), w10 = W(3, 0), wt2 = W(3, 3);
    sh('S07', st, 'Unni does the sums; a bill slip writes itself: 14,600 teas x Rs 10 each', (lt, d, t, k) => {
      place({ U: UP, A: AP });
      unni(t, 'smug', { look: [0, 0.2], armL: [30, 80], armR: [60 + Math.sin(t * 10) * 8, 70], holdR: pencilProp, v: 'pencil' }); appu(t, 'happy', { look: [0.4, 0] });
      go(trk(-0.25, 1.1, -2.45, 2.0, 1.6, 0.58, 36, 0.1, 0), k);
      billSlip(540, 560, pop(t, st + 0.05, 0.3), -0.04, [clamp((t - st - 0.2) / 0.5), clamp((t - w10) / 0.5), 0]);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(w10, 'pop', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(w10 + 0.3 + i * 0.25, 'tock', { gain: 0.3 }); }

  // ── 8 · L3b "That is one lakh forty six thousand rupees!" the reveal ─────────────────────────────────
  { const st = wt(3, 4), wl = W(3, 7), wr = W(3, 11);
    sh('S08', st, 'reveal: Unni gasps, the bill total Rs 1,46,000 pops with a burst', (lt, d, t, k) => {
      place({ U: UP });
      unni(t, 'shock', { legs: 'jump', bob: Math.abs(Math.sin((t - st) * 8)) * -8, armL: [150, 10], armR: [150, 10], look: [0, -0.1] });
      go(trk(-0.25, 1.1, -2.45, 2.0, 1.45, 0.58, 36, 0.1, 0), k);
      burst(540, 560, pop(t, wl, 0.3) * 0.75, t, '#FFD43B'); billSlip(540, 560, 1, -0.04, [1, 1, clamp((t - wl) / 0.8)]);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(W(3, 6), 'ding', { gain: 0.5 }); cue(wl, 'pop', { gain: 0.6 }); cue(wr, 'boing', { gain: 0.7 }); cue(wr + 0.05, 'stamp', { gain: 0.6 }); }

  // ── 9 · L4 "Appooppan! You owe this shop a fortune!" Unni points the bill at him ───────────────────────
  { const st = cut(4), wf = W(4, 6);
    sh('S09', st, 'two-shot: Unni points the bill at Appooppan on the bench: you owe a fortune', (lt, d, t, k) => {
      place({ U: UP, A: AP });
      unni(t, 'angry', { look: [-0.7, 0], talk: talk(t, t < W(4, 6, 'e')), armL: [100 + Math.sin(t * 12) * 10, 5], armR: [30, 40], holdR: billProp, v: 'bill', bob: Math.abs(Math.sin(t * 7)) * -4 });
      appu(t, 'happy', { look: [0.5, 0], armR: [52, -112] });
      go(CS([0.9, 1.15, -0.2], [0.5, 1.15, -0.7], [-0.85, 1.0, -2.5], [-0.85, 1.0, -2.5], 44), k);
      shout('FORTUNE!', 700, 470, pop(t, wf, 0.25), '#FFD43B', 140, -0.07);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wf, 'boing', { gain: 0.6 }); cue(wf + 0.05, 'pop', { gain: 0.5 }); }

  // ── 10 · L5 "Appooppan just sipped his tea." serene slurp ──────────────────────────────────────────────
  { const st = cut(5), ws = W(5, 2);
    sh('S10', st, 'close-up: Appooppan serenely sips his tea, steam rising', (lt, d, t, k) => {
      place({ A: AP });
      const up = eio(clamp((t - ws + 0.35) / 0.45)) * (1 - eio(clamp((t - ws - 0.6) / 0.4)));
      appu(t, up > 0.5 ? 'happy' : 'smug', { look: [0.1, 0.1], armR: [52 + 48 * up, -112 - 8 * up] });
      go(trk(-1.45, 1.1, -2.5, 1.9, 1.45, 0.42, 36, -0.1, 0.0), k);
      shout('SLURP!', 760, 560, pop(t, ws + 0.05, 0.25), '#FFFFFF', 130, 0.08);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(ws, 'gulp', { gain: 0.8 }); cue(ws + 0.35, 'gulp', { gain: 0.5 }); }

  // ── 11 · L6 "So Unni marched to the counter with the bill." tracking the march ──────────────────────────
  { const st = cut(6), wb = W(6, 8);
    sh('S11', st, 'tracking: Unni marches to the counter holding the bill; Kuttan waits behind it', (lt, d, t, k) => {
      const wk = clamp(lt / 2.2); place({ U: [lerp(-0.9, 0.25, eo(wk)), 0, lerp(-2.45, -2.95, eo(wk))], K: KP, A: AP });
      unni(t, 'angry', { legs: wk < 0.98 ? 'walk' : 'stand', phase: t * 11, armR: [50, 40], holdR: billProp, v: 'bill', look: [0.5, 0] }); kut(t, 'neutral', { look: [-0.6, 0.1] }); appu(t, 'happy', { look: [0.5, 0] });
      go(CS([-1.5, 1.0, -0.4], [0.4, 1.05, -0.6], [-0.8, 1.0, -2.6], [0.5, 1.1, -3.3], 46), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(st + 0.15 + i * 0.36, 'tock', { gain: 0.3 }); cue(wb, 'thud', { gain: 0.5 }); }

  // ── 12 · L7a "Kuttan listened." Kuttan nods, calm ──────────────────────────────────────────────────────
  { const st = cut(7);
    sh('S12', st, 'close-up: Kuttan listens calmly, a gentle nod, Unni\'s bill in the corner', (lt, d, t, k) => {
      place({ K: KP, U: UC });
      kut(t, 'neutral', { look: [-0.5, -0.1], lean: Math.sin((t - st) * 3) * 1.2, armR: [60, 66] }); unni(t, 'angry', { look: [0.3, 0.2], armR: [50, 40], holdR: billProp, v: 'bill' });
      go(trk(0.9, 1.4, -4.15, 2.5, 2.0, 0.45, 36, 0.3, 0.1), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + 0.9, 'tock', { gain: 0.3 }); }

  // ── 13 · L7b "Then he opened the notebook to the very first page." top-down, the page flips ─────────────
  { const st = wt(7, 2), wf = W(7, 9), wp = W(7, 11);
    sh('S13', st, 'top-down on the notebook: Kuttan flips back to the very first page', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'neutral', { look: [0, 0.6], armR: [66 + Math.sin(t * 7) * 6, 62] });
      flipG.visible = true; flipG.rotation.z = -Math.PI * eio(clamp((t - wf + 0.2) / 1.0)); flipG.position.y = 0.052 + Math.sin(Math.PI * clamp((t - wf + 0.2) / 1.0)) * 0.05;
      go(CS([0.2, 2.3, -2.9], [0.55, 1.95, -3.2], [0.55, 1.07, -3.5], [0.55, 1.07, -3.5], 34), k);
      chip('PAGE 1', 540, 330, '#7A2E2E', pop(t, wp - 0.35, 0.25), 90); flipG.visible = false;
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wf, 'slide', { gain: 0.6 }); cue(wf + 0.4, 'whoosh', { gain: 0.35 }); cue(wp - 0.3, 'pop', { gain: 0.5 }); }

  // ── 14 · L8a "It said: Appooppan gave me five hundred rupees" page one is written ───────────────────────
  { const st = cut(8);
    sh('S14', st, 'page one card: 1986, Appooppan gave me Rs 500 to start this shop (handwriting appears)', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'neutral', { look: [0, 0.5] });
      go(CS([0.2, 2.0, -2.5], [0.4, 1.8, -2.9], [0.55, 1.07, -3.5], [0.55, 1.07, -3.5], 34), k);
      const R = (a, b) => clamp((t - a) / Math.max(0.05, b - a));
      pageOne(pop(t, st + 0.02, 0.3), [R(W(8, 0), W(8, 1, 'e') + 0.1), R(W(8, 2), W(8, 7, 'e')), R(W(8, 8), W(8, 11, 'e')), R(W(9, 0), W(9, 4, 'e')), R(W(9, 5), W(9, 9, 'e'))]);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'pop', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(W(8, 2) + i * 0.3, 'tock', { gain: 0.22 }); }

  // ── 15 · L8b "to start this shop." flashback: Appooppan hands over the note ───────────────────────────────
  { const st = wt(8, 8), wsh = W(8, 11);
    sh('S15', st, 'flashback (warm tint): Appooppan hands Kuttan a Rs 500 note across the counter; 1986', (lt, d, t, k) => {
      place({ A: [0.05, 0, -2.95], K: [0.95, 0, -4.15] });
      A.set({ mood: 'proud', legs: 'stand', look: [0.7, 0.05], armL: [14, 8], armR: [88, 12], holdR: PROPS.cash(1), v: 'cash', blink: blink(t, 0.7) });
      kut(t, 'worried', { look: [-0.7, 0], armL: [70, 40], armR: [66, 40] });
      go(CS([0.45, 1.4, 0.3], [0.45, 1.38, -0.3], [0.45, 1.25, -3.5], [0.45, 1.25, -3.5], 54), k);
      sepia(1); chip('1986', 540, 270, '#8A5A2E', pop(t, st + 0.1), 110); moneyNote(540, 640, -0.08, pop(t, st + 0.3, 0.3));
    });
    cue(st, 'slide', { gain: 0.5 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(wsh, 'sparkle', { gain: 0.5 }); }

  // ── 16 · L9a "Nobody else believed in me." Kuttan, humble and a little teary ───────────────────────────
  { const st = cut(9);
    sh('S16', st, 'close-up: Kuttan, humble and a little teary, remembering', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'sad', { tears: clamp((t - st - 0.9) / 0.5), look: [-0.3, -0.2], armL: [14, 8], armR: [60, 66] });
      go(trk(0.9, 1.4, -4.15, 2.3, 1.7, 0.45, 36, 0.2, 0.0), k, { aperture: 0.003, maxblur: 0.015 });
      sepia(clamp(1 - (t - st) / 1.5));
    });
    cue(st, 'whoosh', { gain: 0.3 }); }

  // ── 17 · L9b "His tea is free, forever." the page: FREE FOREVER stamp ───────────────────────────────────
  { const st = wt(9, 5), wfree = W(9, 8), wfo = W(9, 9);
    sh('S17', st, 'page one card again: His tea is FREE, forever; green stamp and sparkles', (lt, d, t, k) => {
      place({ K: KP, A: AP });
      kut(t, 'happy', { look: [0, 0.4] }); appu(t, 'happy', { look: [0.4, 0] });
      go(CS([0.2, 2.0, -2.5], [0.4, 1.8, -2.9], [0.55, 1.07, -3.5], [0.55, 1.07, -3.5], 34), k);
      const R = (a, b) => clamp((t - a) / Math.max(0.05, b - a));
      pageOne(1, [1, 1, 1, 1, R(W(9, 5), W(9, 9, 'e'))]);
      stampWord('FREE FOREVER', 540, 1120, -0.07, pop(t, wfo - 0.05, 0.25), GREEN, 100); sparkles(540, 1000, pop(t, wfo, 0.3), t, 8, 380);
    });
    cue(st, 'pop', { gain: 0.3 }); for (let i = 0; i < 4; i++) cue(W(9, 5) + i * 0.3, 'tock', { gain: 0.22 }); cue(wfo - 0.05, 'stamp', { gain: 0.9 }); cue(wfo + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 18 · L10a "Unni read it twice." his eyes scan, READ x2 ──────────────────────────────────────────────
  { const st = cut(10), wr = W(10, 1), w2 = W(10, 3);
    sh('S18', st, 'close-up: Unni reading the page, eyes scanning side to side; 1x then 2x', (lt, d, t, k) => {
      place({ U: UC });
      unni(t, 'neutral', { look: [Math.sin(t * 9) * 0.5, 0.35], armL: [40, 80], armR: [60, 66], holdR: billProp, v: 'bill' });
      go(trk(0.2, 1.1, -2.95, 1.8, 1.4, 0.45, 36, 0.3, 0.15), k);
      chip('READ x1', 540, 300, '#3C6FB6', pop(t, wr, 0.25) * (t < w2 ? 1 : 0), 90); chip('READ x2', 540, 300, '#2E9A5A', pop(t, w2 - 0.05, 0.25), 90);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wr, 'tock', { gain: 0.4 }); cue(w2 - 0.05, 'ding', { gain: 0.6 }); }

  // ── 19 · L10b "Then he looked at his bill." Unni's bill, sweat ───────────────────────────────────────────
  { const st = wt(10, 4), wb = W(10, 9);
    sh('S19', st, 'Unni looks at his own bill; sweat, the total wobbles on screen', (lt, d, t, k) => {
      place({ U: UC });
      unni(t, 'worried', { sweat: clamp((t - st) / 0.6), look: [0.2, 0.7], armL: [40, 80], armR: [60, 66], holdR: billProp, v: 'bill' });
      go(trk(0.2, 1.05, -2.95, 1.9, 1.35, 0.5, 36, 0.0, 0.0), k);
      billSlip(540, 520, pop(t, wb - 0.5, 0.3) * 0.8, Math.sin(t * 5) * 0.03, [1, 1, 1]);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wb - 0.5, 'boing', { gain: 0.5 }); }

  // ── 20 · L11a "Fourteen thousand six hundred teas." page two: the tally fills up ──────────────────────
  { const st = cut(11), w0 = W(11, 0), w4 = W(11, 4, 'e');
    sh('S20', st, 'page two card: Appooppan\'s tally, groups of five fill up to 14,600', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'happy', { look: [0, 0.4] });
      go(CS([0.2, 2.0, -2.5], [0.4, 1.8, -2.9], [0.55, 1.07, -3.5], [0.55, 1.07, -3.5], 34), k);
      pageTally(pop(t, st + 0.02, 0.3), eio(clamp((t - w0 + 0.15) / (w4 - w0 + 0.15))));
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 9; i++) cue(w0 + i * 0.26, 'tock', { gain: 0.25 }); cue(w4, 'ding', { gain: 0.6 }); }

  // ── 21 · L11b "That is a lot of thank you." Kuttan and Unni, hearts ─────────────────────────────────────
  { const st = wt(11, 5), wth = W(11, 10);
    sh('S21', st, 'warm two-shot: Kuttan, hand on heart, smiling down at Unni; hearts float up; THANK YOU', (lt, d, t, k) => {
      place({ K: KP, U: UC });
      kut(t, 'happy', { look: [-0.4, 0.2], armR: [75, -120], bob: Math.sin(t * 3) * 2 }); unni(t, 'happy', { look: [0.3, -0.5], armL: [30, 30], armR: [30, 30] });
      go(trk(0.55, 1.2, -3.6, 3.7, 3.1, 0.5, 44, 0.0, 0.0), k);
      hearts(540, 1000, clamp((t - st) / 0.4), t); chip('THANK YOU', 540, 300, '#E8466B', pop(t, wth - 0.1, 0.3), 100);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wth - 0.1, 'ding', { gain: 0.7 }); cue(wth, 'sparkle', { gain: 0.6 }); }

  // ── 22 · L12 "Unni tore up the bill, very slowly." slow rip, paper pieces fall ──────────────────────────
  { const st = cut(12), wt0 = W(12, 1), wsl = W(12, 5);
    sh('S22', st, 'close-up: Unni slowly tears up the bill; paper pieces fall', (lt, d, t, k) => {
      place({ U: UC });
      const rip = clamp((t - wt0) / 1.9); unni(t, rip > 0.6 ? 'happy' : 'smug', { look: [0, 0.2], armL: [70, 80], armR: [70, 80] });
      go(trk(0.2, 0.95, -2.95, 3.4, 2.8, 0.40, 36, 0.1, 0.0), k);
      tearBill(540, 1190, rip, pop(t, st + 0.05, 0.25)); confetti(540, 1150, clamp((t - wt0 - 0.4) / 1.5), t);
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 5; i++) cue(wt0 + i * 0.22, 'zip', { gain: 0.35 }); cue(wsl + 0.3, 'sparkle', { gain: 0.4 }); }

  // ── 23 · L13a "Forty years on," loop: the wide sunrise shot again, all three with tea ───────────────────
  { const st = cut(13);
    sh('S23', st, 'loop: the opening wide shot again; Appooppan sips, Unni beside him on the bench, Kuttan hands out teas', (lt, d, t, k) => {
      place({ A: AP, U: [-0.75, 0.2, -2.5], K: KP });
      appu(t, 'happy', { look: [0.4, 0.05], armR: [52 + Math.sin(t * 3) * 3, -112] });
      U.set({ mood: 'happy', legs: 'sit', look: [-0.6, 0], armL: [14, 10], armR: [52, -112], holdR: teaGlass, v: 'tea', blink: blink(t, 0.5) });
      kut(t, 'happy', { look: [-0.6, 0.2], armR: [60 + Math.sin(t * 4) * 8, 70] });
      go(CS([-3.4, 0.9, 1.3], [-2.2, 1.2, -0.4], [-1.2, 1.15, -2.6], [-1.1, 1.1, -2.6], 50), k);
      chip('40 YEARS ON', 540, 270, '#2E7D5A', pop(t, st + 0.2), 90);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.3, 'sparkle', { gain: 0.4 }); cue(W(13, 3), 'gulp', { gain: 0.5 }); }

  // ── 24 · L13b "Kuttan says he is still not done paying back." one more tick: 14,601 ────────────────────
  { const st = wt(13, 5), wp = W(13, 10), wb = W(13, 11);
    sh('S24', st, 'last: Kuttan smiles and writes one more tick in the notebook; the count goes 14,600 -> 14,601', (lt, d, t, k) => {
      place({ K: KP });
      kut(t, 'happy', { look: [0, 0.6], armR: [58 + Math.sin(t * 9) * 7, 66], talk: talk(t, t < W(13, 11, 'e')) });
      go(CS([0.15, 1.9, -2.5], [0.45, 1.6, -3.0], [0.55, 1.07, -3.45], [0.55, 1.07, -3.45], 34), k);
      const up = t > wp; const n = up ? '14,601' : '14,600';
      shout(n, 540, 470, pop(t, st + 0.05, 0.3), up ? '#9BE08A' : '#FFD43B', 210, -0.04); chip('+1 FREE TEA', 540, 680, '#2E7D5A', pop(t, wp, 0.3), 80);
      sparkles(540, 470, pop(t, wp, 0.3), t, 9, 360);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wp, 'ding', { gain: 0.8 }); cue(wp + 0.05, 'tock', { gain: 0.5 }); cue(wb, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
