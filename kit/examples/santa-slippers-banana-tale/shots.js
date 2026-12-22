// THE KID WHO KNEW SANTA: an English lane-B Banana Tale (Tall Tale 3D look). Original fiction.
// Unni knows Santa is his Appooppan (the blue squeaky slippers give it away) but never tells; this year Santa tells on himself.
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

// ── the cast (original; recorded in kit/posted.json "cast") ──────────────────────────────────────────
const LOOK = {
  unni: { body: '#F4F1E8', hat: 'crop', hatCol: '#1B1722', kid: true, neck: 'tie', neckCol: '#2E5CA8', extra: ['blush'], head: '#E8B58A' },
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'], mustacheCol: '#B8B8C2', head: '#EDBF93', shoeCol: SLIP },
  santa: { body: '#D8343F', pattern: 'santa', hat: 'santa', hatCol: '#D8343F', extra: ['beard', 'blush'], head: '#EDBF93', shoeCol: SLIP },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// ── night art for the doorway and the window ────────────────────────────────────────────────────────
function palm(g, x, y, s, col = '#0B1230') {
  g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineWidth = 14 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20 * s, y - 120 * s, x + 6 * s, y - 220 * s); g.stroke();
  g.lineWidth = 8 * s; [[-1, -0.3], [-1, 0.1], [-0.6, -0.55], [0.6, -0.55], [1, 0.1], [1, -0.3], [0.1, -0.8]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(x + 6 * s, y - 220 * s); g.quadraticCurveTo(x + 6 * s + dx * 60 * s, y - 220 * s + dy * 60 * s - 30 * s, x + 6 * s + dx * 120 * s, y - 220 * s + dy * 80 * s + 40 * s); g.stroke(); });
}
function starLantern(g, x, y, r, glow = 1) {
  const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2); gr.addColorStop(0, `rgba(255,214,110,${0.75 * glow})`); gr.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill();
  g.fillStyle = '#FFE27A'; g.strokeStyle = '#B8741A'; g.lineWidth = r * 0.08; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - r * 0.12, y + r * 0.9); g.lineTo(x, y + r * 1.6); g.lineTo(x + r * 0.12, y + r * 0.9); g.closePath(); g.fill(); g.stroke();
}
function nightArt(g, w, h, seed = 1) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0A1442'); gr.addColorStop(0.62, '#243E7C'); gr.addColorStop(1, '#46619E'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFFFFF'; for (let i = 0; i < 70; i++) { const x = ((Math.sin(i * 91.7 + seed) * 43758.5) % 1 + 1) % 1 * w, y = ((Math.sin(i * 17.3 + seed * 3) * 24634.6) % 1 + 1) % 1 * h * 0.6, r = 1 + (i % 3); g.globalAlpha = 0.5 + (i % 4) * 0.12; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = '#FFF2C4'; g.beginPath(); g.arc(w * 0.78, h * 0.16, h * 0.055, 0, 7); g.fill(); g.fillStyle = '#1B2B63'; g.beginPath(); g.arc(w * 0.78 + h * 0.03, h * 0.16 - h * 0.012, h * 0.05, 0, 7); g.fill();
  g.fillStyle = '#0B1230'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.82); g.quadraticCurveTo(w * 0.3, h * 0.74, w * 0.55, h * 0.84); g.quadraticCurveTo(w * 0.8, h * 0.74, w, h * 0.8); g.lineTo(w, h); g.closePath(); g.fill();
  palm(g, w * 0.16, h * 0.9, h / 700); palm(g, w * 0.86, h * 0.92, h / 600);
  starLantern(g, w * 0.3, h * 0.36, h * 0.07); starLantern(g, w * 0.62, h * 0.5, h * 0.045, 0.8);
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const wt = (i, k) => WI(i, k) - 0.05;                         // a cut just before word k of line i
  const cam = camera(36);
  const LK = { bloom: 0.12, aperture: 0.001, maxblur: 0.008 };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mixc(from, to, k)); cam.lookAt(at2 ? mixc(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mixc(at, at2, k) : at) });
  };
  const scr = (x, y, z) => { cam.updateMatrixWorld(); const v = V3(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 }; };

  // ── the hall: a Kerala living room on Christmas Eve night ────────────────────────────────────────
  const nightView = WD.canvasTex('night-view', 1024, 608, (g, w, h) => nightArt(g, w, h, 1));
  const nightDoor = WD.canvasTex('night-door', 512, 1024, (g, w, h) => nightArt(g, w, h, 7));
  const KT = WD.interior(E, { w: 8, depth: 7, wall: '#D9C7A0', motif: '#E4D3AE', floor: '#9A5A38', ceiling: '#E8DCC0', signText: null, picture: false, counterOn: false, litter: false, view: nightView });
  const sc = KT.scene;
  sc.traverse((o) => {
    if (o.isDirectionalLight) { o.color.set('#9DB4FF'); o.intensity = 0.9; o.position.set(-3, 7, 3); o.target.position.set(1.2, 0, -4.2); }
    if (o.isHemisphereLight) { o.color.set('#FFE6C4'); o.groundColor.set('#6A4630'); o.intensity = 1.0; }
    if (o.isPointLight && o.intensity === 6) o.intensity = 4.5;
  });
  const wood = WD.mat({ map: WD.T.planks('#8A5A36', [1, 1]) });
  const INKM = new THREE.MeshBasicMaterial({ color: INK });
  // the front doorway (right of the window): night outside, a frame, the door leaf swung open
  const DX = 2.4, DZ = -6.45;
  { const night = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.3), new THREE.MeshBasicMaterial({ map: nightDoor, toneMapped: false })); night.position.set(DX, 1.15, -6.86); sc.add(night);
    const fm = WD.mat({ color: '#6B3E26' });
    box(0.14, 2.4, 0.2, fm, DX - 0.62, 1.2, -6.8, sc); box(0.14, 2.4, 0.2, fm, DX + 0.62, 1.2, -6.8, sc); box(1.4, 0.16, 0.22, fm, DX, 2.38, -6.8, sc);
    box(1.4, 0.06, 0.5, WD.mat({ color: '#8E8E96' }), DX, 0.03, -6.6, sc);                                     // threshold step
    const leaf = new THREE.Group(); leaf.position.set(DX - 0.55, 0, -6.74); leaf.rotation.y = -1.45; sc.add(leaf);                               // the open leaf (hinged on the left jamb)
    box(1.0, 2.25, 0.07, WD.mat({ map: WD.T.planks('#7A4A2A', [1, 1]) }), 0.5, 1.13, 0, leaf);
    box(0.7, 0.9, 0.02, WD.mat({ color: '#6A3E22' }), 0.5, 1.5, 0.045, leaf); box(0.7, 0.8, 0.02, WD.mat({ color: '#6A3E22' }), 0.5, 0.55, 0.045, leaf);
    const dl = new THREE.PointLight('#9DB4FF', 1.3, 4, 1.6); dl.position.set(DX, 1.8, -5.8); sc.add(dl); }
  // the Christmas tree beside the door, a paper star lantern, a woven mat
  { const tree = new THREE.Group(); tree.position.set(3.45, 0, -6.15); sc.add(tree);
    [[0.62, 0.9, 0.55], [0.5, 0.8, 1.15], [0.38, 0.7, 1.7]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), new THREE.MeshStandardMaterial({ color: '#2E8A4A', flatShading: true })); c.position.y = y; c.castShadow = true; tree.add(c); });
    cyl(0.06, 0.06, 0.3, wood, 0, 0.15, 0, tree, 8);
    [[0.3, 0.8, 0.3, '#D8343F'], [-0.28, 0.9, 0.2, '#FFD43B'], [0.12, 1.3, 0.32, '#3C8FD9'], [-0.2, 1.4, 0.15, '#D8343F'], [0.15, 1.75, 0.1, '#FFD43B'], [-0.1, 0.6, 0.45, '#3C8FD9']].forEach(([x, y, z, col]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 })); b.position.set(x, y, z); tree.add(b); });
    const ts = xmasStar(0.17); ts.position.y = 2.15; tree.add(ts); const tl = new THREE.PointLight('#FFD080', 1.4, 3.2, 1.6); tl.position.set(0, 1.4, 0.5); tree.add(tl); }
  const star = xmasStar(0.4); star.position.set(0.55, 2.7, -5.3); sc.add(star);
  { cyl(0.012, 0.012, 1.6, new THREE.MeshBasicMaterial({ color: '#8A6A4A' }), 0.55, 3.55, -5.3, sc, 4); const pl = new THREE.PointLight('#FFC060', 2.6, 5.5, 1.6); pl.position.set(0.55, 2.6, -4.9); sc.add(pl); }
  { const matTex = WD.canvasTex('mat-stripes', 512, 320, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = ['#C9503F', '#F2E3B8', '#2E7D5A', '#F2E3B8'][i % 4]; g.fillRect(i * w / 16, 0, w / 16, h); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), WD.mat({ map: matTex })); mat.rotation.x = -Math.PI / 2; mat.position.set(0.9, 0.008, -3.8); mat.receiveShadow = true; sc.add(mat); }

  // ── cast ─────────────────────────────────────────────────────────────────────────────────────────
  const U = person('unni', { height: 1.35 }), A = person('appu'), SA = person('santa');
  const ALL = { U, A, SA }; Object.values(ALL).forEach((p) => sc.add(p.group)); const PEOPLE = Object.values(ALL);
  const place = (spec) => { Object.entries(ALL).forEach(([k, p]) => put(p, spec[k] || null)); };
  const unni = (t, mood, o = {}) => U.set({ mood, legs: 'stand', armL: [14, 8], armR: [14, 8], look: [0.3, 0], blink: blink(t, 0.4), ...o });
  const appu = (t, mood, o = {}) => A.set({ mood, legs: 'stand', armL: [12, 8], armR: [12, 8], look: [-0.3, 0], blink: blink(t, 1.1), ...o });
  const santa = (t, mood, o = {}) => SA.set({ mood, legs: 'stand', armL: [12, 8], armR: [12, 8], look: [-0.6, 0.1], blink: blink(t, 0.7), beardTilt: 11 + Math.sin(t * 1.7) * 2, ...o });
  const UP = [0.55, 0, -3.9], SP = [1.6, 0, -4.3], SEATU = [0.45, 0.012, -3.7];
  const setup = (t) => { star.rotation.z = Math.sin(t * 1.6) * 0.07; };
  let CURBLIT = null;
  const sh = (id, at, note, fn) => add({ id, at, note, draw(lt, d, t, blit) { CURBLIT = blit; setup(t); fn(lt, d, t, eio(clamp(lt / d)), blit, clamp(lt / d)); } });
  const go = (sp, k, o = {}) => { shoot(sc, PEOPLE, sp[0], sp[1], sp[2], sp[3], k, { ...LK, fov: sp[4] ?? 36, ...o }); CURBLIT(); };
  const reading = (t, o = {}) => U.set({ mood: 'happy', legs: 'sit', look: [0.1, 0.85], armL: [30, 30], armR: [62, 62], holdR: PROPS.book('COMIC', 1), v: 'comic', blink: blink(t, 0.4), ...o });
  const hookCam = (k, d0 = 2.0, d1 = 1.55) => trk(0.55, 1.12, -3.6, d0, d1, 0.40, 36, 0.28, 0.2);

  // ── 1 · L0a "Unni knew Santa was his grandfather," the hook: Unni smirks, Santa waves behind him ────────
  sh('S01', 0, 'hook: Unni smirking in the foreground, Santa waving behind (soft focus)', (lt, d, t, k) => {
    place({ U: [0.55, 0, -3.6], SA: [0.98, 0, -5.0] });
    unni(t, 'smug', { look: [0.7, 0.1], talk: 0 }); santa(t, 'laugh', { armR: [140 + Math.sin(t * 8) * 18, 12], look: [-0.5, 0.1] });
    go(hookCam(k), k, { aperture: 0.004, maxblur: 0.02 });
  });
  cue(0.3, 'pop', { gain: 0.5 }); cue(1.0, 'tock', { gain: 0.3 });

  // ── 2 · L0b "and he never told." close-up, TOP SECRET stamp ─────────────────────────────────────────
  { const st = wt(0, 6), wn = WI(0, 8);
    sh('S02', st, 'Unni close-up, a sly look to camera, TOP SECRET stamp on "never"', (lt, d, t, k) => {
      place({ U: [0.55, 0, -3.6], SA: [0.98, 0, -5.0] });
      unni(t, t > wn ? 'sly' : 'smug', { look: [0, 0], blink: blink(t, 1.3) }); santa(t, 'laugh', { armR: [140 + Math.sin(t * 8) * 18, 12], look: [-0.5, 0.1] });
      go(trk(0.55, 1.12, -3.6, 1.25, 0.95, 0.40, 36, 0.1, 0.05), k, { aperture: 0.004, maxblur: 0.02 });
      stampWord('TOP SECRET', 540, 1050, -0.09, pop(t, wn, 0.22), RED, 120);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wn, 'stamp', { gain: 0.9 }); }

  // ── 3 · L1a "Every Christmas Eve," the hall, night, Unni reading ────────────────────────────────────
  { const st = cut(1);
    sh('S03', st, 'wide: Kerala hall on Christmas Eve night, star lantern, tree, Unni reading a comic, Appooppan by the sofa', (lt, d, t, k) => {
      place({ U: SEATU, A: [1.2, 0, -4.8] });
      reading(t); appu(t, 'happy', { look: [-0.6, 0.2], armR: [30, 30] });
      go(CS([-0.5, 2.2, 1.5], [0.2, 1.9, 0.9], [1.1, 1.2, -4.6], [1.15, 1.2, -4.6], 56), k);
      chip('CHRISTMAS EVE', 540, 260, RED, pop(t, st + 0.15), 78);
    });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'ding', { gain: 0.5 }); cue(st + 0.35, 'sparkle', { gain: 0.5 }); }

  // ── 4 · L1b "Appooppan said, I'm going to" he turns and strides to the door ──────────────────────────
  { const st = wt(1, 3), wk0 = WI(1, 6) - 0.1;
    sh('S04', st, 'medium: Appooppan says he is going out and starts walking toward the door', (lt, d, t, k) => {
      const wk = clamp((t - wk0) / 1.0); const ax = lerp(1.0, 1.6, eo(wk)), az = lerp(-4.7, -5.4, eo(wk));
      place({ U: SEATU, A: [ax, 0, az] });
      reading(t); appu(t, 'proud', { legs: wk > 0.02 && wk < 1 ? 'walk' : 'stand', phase: t * 10, armR: [wk > 0 ? 30 : 110, 20], talk: talk(t, t > st + 0.1 && t < WI(1, 10, 'e')) });
      go(trk(1.0, 1.4, -4.8, 3.6, 3.0, 0.52, 36, 0.35, 0.5), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // ── 5 · L1c "buy a newspaper." low on his blue slippers, squeak, squeak ─────────────────────────────
  { const st = wt(1, 8);
    sh('S05', st, 'low: Appooppan walks away to the door, blue slippers squeaking', (lt, d, t, k) => {
      const wk = clamp(lt / d); place({ A: [lerp(1.5, 2.3, wk), 0, lerp(-5.3, -6.4, wk)] });
      appu(t, 'proud', { legs: 'walk', phase: t * 11, armR: [30, 20] });
      go(CS([0.8, 0.28, -3.7], [1.2, 0.32, -4.3], [2.0, 0.22, -6.0], [2.2, 0.3, -6.2], 38), k);
      const f = scr(lerp(1.5, 2.3, wk), 0.05, lerp(-5.3, -6.4, wk)); squeakMarks(f.x + 130, f.y - 60, pop(t, st + 0.15, 0.2) * (1 - clamp((t - st - 0.55) / 0.2)), t);
    });
    cue(st, 'whoosh', { gain: 0.35 }); for (let i = 0; i < 4; i++) cue(st + 0.12 + i * 0.2, 'squeak', { gain: i % 2 ? 0.55 : 0.8 }); }

  // ── 6 · L2a "Ten minutes later," the clock races ten minutes ──────────────────────────────────────────
  { const st = cut(2), wsa = wt(2, 3);
    sh('S06', st, 'Unni reading on the mat while a clock races 10 minutes', (lt, d, t, k) => {
      place({ U: SEATU });
      reading(t, { mood: 'laugh', bob: Math.abs(Math.sin(t * 6)) * -3 });
      go(trk(0.45, 0.8, -3.7, 3.4, 2.9, 0.68, 36, 0.4, 0.2), k);
      const a = pop(t, st + 0.05), p = eio(clamp((t - st - 0.15) / 1.0)); const mm = p * 10;
      if (a > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(a, a); dial(0, 0, 190, 8, mm, {}); ctx.restore(); }
      chip('10 MIN', 540, 850, '#3C6FB6', pop(t, st + 0.3), 100);
    });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + 0.2 + i * 0.18, 'tock', { gain: 0.35 }); cue(wsa - 0.15, 'ding', { gain: 0.5 }); }

  // ── 7 · L2b "Santa knocked on the door." Santa knocks on the frame ─────────────────────────────────
  { const st = wt(2, 3), wk = WI(2, 4);
    sh('S07', st, 'the doorway at night: Santa knocks', (lt, d, t, k) => {
      place({ SA: [DX, 0.0, DZ + 0.15] });
      santa(t, 'happy', { armR: [100 + Math.sin(t * 34) * 9, 70], look: [-0.7, 0.2], talk: talk(t, t > wk + 0.9) });
      go(CS([0.6, 1.3, -2.3], [1.4, 1.35, -3.3], [DX, 1.15, DZ], [DX, 1.2, DZ], 40), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); [0, 0.2, 0.4].forEach((o) => cue(wk + o, 'knock', { gain: 0.9 })); cue(wk + 0.9, 'sparkle', { gain: 0.4 }); }

  // ── 8 · L3a "Red coat from the church drama." Santa walks in ───────────────────────────────────────
  { const st = cut(3), wc = WI(3, 4);
    sh('S08', st, 'medium: Santa walks in; label CHURCH DRAMA COAT', (lt, d, t, k) => {
      const wk = clamp(lt / 1.0); place({ SA: [lerp(DX, SP[0], eo(wk)), 0, lerp(DZ, SP[2], eo(wk))] });
      santa(t, 'proud', { legs: wk < 0.98 ? 'walk' : 'stand', phase: t * 10, armR: [26, 14] });
      go(CS([0.4, 1.15, -1.6], [0.9, 1.3, -2.3], [1.7, 1.2, -4.3], [1.65, 1.3, -4.3], 38), k);
      chip('CHURCH DRAMA COAT', 540, 300, '#7A1F2B', pop(t, wc), 62);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 3; i++) cue(st + 0.15 + i * 0.3, 'squeak', { gain: 0.35 }); cue(wc, 'pop', { gain: 0.6 }); }

  // ── 9 · L3b "Cotton beard, slightly crooked." face close-up, the beard tilts ──────────────────────
  { const st = wt(3, 6), wcr = WI(3, 9);
    sh('S09', st, 'close-up: Santa proud, cotton beard slightly crooked', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'proud', { look: [-0.7, 0.2], beardTilt: 5 + 9 * eo(clamp((t - st) / 1.4)), talk: 0, armR: [t > wcr ? 150 : 20, 80] });
      go(trk(1.6, 1.48, -4.3, 2.0, 1.55, 0.42, 36, 0.0, 0.0), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wcr, 'boing', { gain: 0.5 }); }

  // ── 10 · L4a "But the slippers were Appooppan's." low shot on the blue slippers ───────────────────
  { const st = cut(4), wsl = WI(4, 2), wap = WI(4, 4);
    sh('S10', st, 'low: Santa stands in blue slippers; a red ring circles them: APPOOPPAN\'S', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'proud', { look: [-0.7, 0.3] });
      go(CS([0.9, 0.42, -2.3], [1.3, 0.36, -2.9], [1.6, 0.2, -4.3], [1.6, 0.35, -4.3], 34), k);
      const f = scr(1.6, 0.06, -4.3); const a = clamp((t - wsl) / 0.35);
      if (a > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(f.x, f.y - 30, 250, 130, -0.08, -2.2, -2.2 + Math.PI * 2 * eo(a)); ctx.stroke(); ctx.restore(); }
      chip("APPOOPPAN'S", f.x, f.y - 330, '#2E5CA8', pop(t, wap), 64);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wsl, 'zip', { gain: 0.6 }); cue(wap, 'stamp', { gain: 0.5 }); }

  // ── 11 · L4b "Blue, with a squeaky left foot." squeak! ─────────────────────────────────────────────
  { const st = wt(4, 5), wsq = WI(4, 8), wf = WI(4, 10);
    sh('S11', st, 'close on the slippers: big blue slipper icon, SQUEAK marks', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'happy', { look: [-0.7, 0.3], bob: Math.abs(Math.sin(t * 7)) * 3 });
      go(CS([1.4, 0.28, -3.3], [1.5, 0.22, -3.6], [1.6, 0.12, -4.3], [1.6, 0.14, -4.3], 30), k);
      const a = pop(t, st + 0.1); if (a > 0) { slipper(540, 560, 1.15 * a, Math.sin(t * 9) * 0.03 * (t > wsq ? 1 : 0)); }
      squeakMarks(840, 400, pop(t, wsq, 0.2), t); shout('SQUEAK!', 540, 860, pop(t, wf - 0.2, 0.25), '#FFD43B', 150, -0.06);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(wsq, 'squeak', { gain: 0.9 }); cue(wf - 0.15, 'squeak', { gain: 0.9 }); }

  // ── 12 · L5 "Unni spotted them in two seconds." stopwatch ──────────────────────────────────────────
  { const st = cut(5), w3 = WI(5, 3), w5 = WI(5, 5);
    sh('S12', st, 'Unni close-up, eyes down at the slippers, smug; stopwatch counts 2 s', (lt, d, t, k) => {
      place({ U: UP });
      unni(t, 'smug', { look: [0.25, 0.9], talk: 0 });
      go(trk(0.55, 1.12, -3.9, 1.8, 1.4, 0.42, 36, 0.35, 0.25), k);
      const secs = 2 * eio(clamp((t - w3 + 0.25) / (w5 - w3 + 0.25))); stopwatch(820, 520, 130, secs, pop(t, st + 0.1));
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'pop', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(w3 - 0.2 + i * 0.28, 'tock', { gain: 0.35 }); cue(w5, 'ding', { gain: 0.8 }); }

  // ── 13 · L6a "Then he looked up." Unni's eyes rise, the camera tilts up to Santa ─────────────────────
  { const st = cut(6);
    sh('S13', st, 'tilt up from Unni looking up to the towering Santa', (lt, d, t, k) => {
      place({ U: UP, SA: [1.05, 0, -4.4] });
      unni(t, 'neutral', { look: [0.2, -0.95] }); santa(t, 'proud', { look: [-0.5, 0.5], beardTilt: 14 });
      go(CS([0.1, 0.55, -2.5], [0.25, 0.6, -2.9], [0.55, 1.0, -3.9], [0.95, 1.65, -4.4], 40), k);
    });
    cue(st, 'zip', { gain: 0.6 }); }

  // ── 14 · L6b "Santa's eyes were shining like a little boy's." close on the shining eyes ─────────────
  { const st = wt(6, 4), wsh = WI(6, 7);
    sh('S14', st, 'extreme close-up: Santa\'s shining eyes with sparkles', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'happy', { look: [-0.7, 0.5], shine: clamp((t - wsh + 0.3) / 0.4), beardTilt: 14, talk: 0 });
      go(trk(1.6, 1.5, -4.3, 1.45, 1.1, 0.42, 36, 0, 0), k);
      const h = scr(1.6, 1.52, -4.3); sparkles(h.x, h.y - 20, clamp((t - wsh + 0.3) / 0.3), t, 9, 300);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wsh, 'sparkle', { gain: 0.9 }); cue(wsh + 0.1, 'ding', { gain: 0.6 }); }

  // ── 15 · L7a "So Unni gasped." big gasp ─────────────────────────────────────────────────────────────
  { const st = cut(7), wg = WI(7, 2);
    sh('S15', st, 'Unni gasps with both arms up, Santa smiling behind', (lt, d, t, k) => {
      place({ U: UP, SA: SP });
      const up = t > wg - 0.1; unni(t, up ? 'shock' : 'happy', { legs: 'jump', bob: Math.abs(Math.sin((t - st) * 9)) * -10, armL: [up ? 150 : 40, 10], armR: [up ? 150 : 40, 10], look: [0.8, -0.3] });
      santa(t, 'proud', { look: [-0.6, 0.4] });
      go(CS([1.07, 1.3, -0.5], [1.07, 1.3, -0.9], [1.07, 1.05, -4.1], [1.07, 1.1, -4.1], 57), k);
      shout('!', 330, 520, pop(t, wg - 0.05, 0.2), '#FFD43B', 300, -0.15);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wg - 0.05, 'inhale', { gain: 0.5 }); cue(wg + 0.1, 'pop', { gain: 0.8 }); }

  // ── 16 · L7b "Santa! All the way from the North Pole?" ───────────────────────────────────────────
  { const st = wt(7, 3), wnp = WI(7, 9), wpe = WI(7, 10, 'e');
    sh('S16', st, 'two-shot: Unni gawps, Santa nods; a sleigh route NORTH POLE -> KERALA', (lt, d, t, k) => {
      place({ U: UP, SA: SP });
      unni(t, 'shock', { armL: [30, 20], armR: [110 + Math.sin(t * 10) * 14, 10], look: [0.8, -0.2], talk: talk(t, t < wpe) }); santa(t, 'proud', { look: [-0.6, 0.4], bob: Math.sin(t * 6) * 5 });
      go(CS([1.07, 1.4, -0.7], [1.07, 1.35, -1.1], [1.07, 1.05, -4.1], [1.07, 1.1, -4.1], 57), k);
      sleighRoute(eio(clamp((t - WI(7, 6)) / (wpe - WI(7, 6)))));
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(WI(7, 4), 'zip', { gain: 0.5 }); cue(wpe - 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 17 · L8a "Santa nodded proudly." ───────────────────────────────────────────────────────────────
  { const st = cut(8), wsq = WI(8, 3);
    sh('S17', st, 'Santa nods proudly, chest out', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'proud', { look: [-0.4, 0.2], bob: Math.abs(Math.sin(t * 5)) * -6, armL: [20, 16], armR: [20, 16], talk: 0 });
      go(trk(1.6, 1.4, -4.3, 3.5, 3.0, 0.5, 36, 0.1, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.5, 'tock', { gain: 0.4 }); cue(st + 0.9, 'tock', { gain: 0.4 }); }

  // ── 18 · L8b "Squeak, squeak." the slippers squeak twice ──────────────────────────────────────────
  { const st = wt(8, 3), w1 = WI(8, 3), w2 = WI(8, 4);
    sh('S18', st, 'close on the slippers squeaking twice', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'proud', { look: [-0.4, 0.2], bob: (t > w1 && t < w1 + 0.2 ? 6 : 0) + (t > w2 && t < w2 + 0.2 ? 6 : 0) });
      go(CS([1.3, 0.3, -3.3], [1.45, 0.26, -3.6], [1.6, 0.14, -4.3], [1.6, 0.16, -4.3], 30), k);
      const f = scr(1.6, 0.1, -4.3); shout('SQUEAK', f.x - 120, f.y - 260, pop(t, w1, 0.2), '#FFD43B', 130, -0.1); shout('SQUEAK', f.x + 90, f.y - 130, pop(t, w2, 0.2), '#FFFFFF', 130, 0.08);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w1, 'squeak', { gain: 0.9 }); cue(w2, 'squeak', { gain: 0.9 }); }

  // ── 19 · L9a "Year two, same slippers." ────────────────────────────────────────────────────────────
  { const st = cut(9), wy = WI(9, 0), ws = WI(9, 3);
    sh('S19', st, 'two-shot: YEAR 2 card, Unni gasps again, same slippers', (lt, d, t, k) => {
      place({ U: UP, SA: SP });
      unni(t, 'shock', { legs: 'jump', bob: Math.abs(Math.sin((t - st) * 8)) * -8, armL: [140, 10], armR: [140, 10], look: [0.8, -0.2] }); santa(t, 'proud', { look: [-0.6, 0.4], bob: t > ws ? Math.abs(Math.sin(t * 9)) * 4 : 0 });
      go(CS([1.07, 1.1, -0.6], [1.07, 1.0, -1.0], [1.07, 0.9, -4.1], [1.07, 0.85, -4.1], 57), k);
      chip('YEAR 2', 540, 270, '#3C6FB6', pop(t, wy), 110); if (t > ws) squeakMarks(880, 1090, pop(t, ws, 0.2), t);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wy, 'ding', { gain: 0.6 }); cue(ws, 'squeak', { gain: 0.8 }); }

  // ── 20 · L9b "Year three, same slippers." ──────────────────────────────────────────────────────────
  { const st = wt(9, 4), wy = WI(9, 4), ws = WI(9, 7);
    sh('S20', st, 'YEAR 3 card, Unni gasps even louder, same slippers', (lt, d, t, k) => {
      place({ U: UP, SA: SP });
      unni(t, 'shock', { legs: 'jump', bob: Math.abs(Math.sin((t - st) * 9)) * -14, armL: [150, 10], armR: [150, 10], look: [0.8, -0.2] }); santa(t, 'proud', { look: [-0.6, 0.4], bob: t > ws ? Math.abs(Math.sin(t * 9)) * 4 : 0 });
      go(CS([1.5, 0.8, -0.8], [1.2, 0.9, -1.3], [1.07, 0.7, -4.1], [1.07, 0.9, -4.1], 57), k);
      chip('YEAR 3', 540, 270, '#2E9A5A', pop(t, wy), 110); shout('!!', 270, 600, pop(t, wy + 0.1, 0.2), '#FFD43B', 220, -0.2); if (t > ws) squeakMarks(880, 1090, pop(t, ws, 0.2), t);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wy, 'ding', { gain: 0.7 }); cue(ws, 'squeak', { gain: 0.8 }); cue(ws + 0.25, 'squeak', { gain: 0.6 }); }

  // ── 21 · L10a "Every year he asked, Santa," ──────────────────────────────────────────────────────
  { const st = cut(10);
    sh('S21', st, 'Unni looks up hopefully at Santa', (lt, d, t, k) => {
      place({ U: UP, SA: [1.2, 0, -4.7] });
      unni(t, 'neutral', { look: [0.5, -0.6], talk: talk(t, t > st + 0.15 && t < WI(10, 4, 'e')), armL: [44, 90], armR: [44, 90] }); santa(t, 'proud', { look: [-0.5, 0.5] });
      go(trk(0.55, 1.1, -3.9, 2.3, 1.85, 0.46, 36, 0.35, 0.2), k, { aperture: 0.003, maxblur: 0.015 });
    });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // ── 22 · L10b "where is my Appooppan?" ────────────────────────────────────────────────────────────
  { const st = wt(10, 5), wq = WI(10, 8, 'e');
    sh('S22', st, 'close-up: Unni, big innocent eyes: where is my Appooppan?', (lt, d, t, k) => {
      place({ U: UP, SA: [1.2, 0, -4.7] });
      unni(t, 'worried', { sweat: 0, look: [0.4, -0.5], talk: talk(t, t < wq), armL: [44, 90], armR: [44, 90] }); santa(t, 'proud', { look: [-0.5, 0.5] });
      go(trk(0.55, 1.12, -3.9, 1.55, 1.2, 0.42, 36, 0.2, 0.1), k, { aperture: 0.004, maxblur: 0.02 });
      questionMark(850, 560, pop(t, WI(10, 8) - 0.05, 0.25), t);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(WI(10, 8) - 0.05, 'boing', { gain: 0.5 }); }

  // ── 23 · L11a "And every year Santa said," ────────────────────────────────────────────────────────
  { const st = cut(11);
    sh('S23', st, 'Santa, finger up, about to answer', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'sly', { look: [-0.4, 0.1], armR: [135, 12], talk: talk(t, t > st + 0.1 && t < WI(11, 4, 'e')) });
      go(trk(1.6, 1.45, -4.3, 2.7, 2.2, 0.46, 36, 0.1, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // ── 24 · L11b "He went to buy a newspaper." CLOSED sign gag ───────────────────────────────────────
  { const st = wt(11, 5), wb = WI(11, 8);
    sh('S24', st, 'Santa says the line deadpan; a thought-sign shows the news shop is closed', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, 'sly', { look: [-0.4, 0.1], sweat: 0.4, armR: [20, 14], talk: talk(t, t < WI(11, 10, 'e')) });
      go(trk(1.6, 1.45, -4.3, 2.2, 1.8, 0.5, 36, 0.1, 0), k);
      shopSign(540, 420, 1.0, pop(t, wb, 0.3), t);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wb, 'pop', { gain: 0.7 }); cue(wb + 0.35, 'thud', { gain: 0.5 }); }

  // ── 25 · L12 "But this year, Santa forgot his line." ──────────────────────────────────────────────
  { const st = cut(12), wf = WI(12, 4);
    sh('S25', st, 'Santa freezes, blank face, sweat, three dots', (lt, d, t, k) => {
      place({ SA: SP, U: [0.45, 0, -3.5] });
      santa(t, t > wf ? 'shock' : 'proud', { look: [0, 0], sweat: t > wf ? 1 : 0, beardTilt: 11 + (t > wf ? 8 : 0), armR: [20, 14] }); unni(t, 'smug', { look: [0.9, 0] });
      go(trk(1.6, 1.5, -4.3, 2.1, 1.5, 0.44, 36, 0.35, 0.1), k, { aperture: 0.002, maxblur: 0.01 });
      for (let i = 0; i < 3; i++) { const a = pop(t, wf + 0.15 + i * 0.22, 0.15); if (a > 0) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(780 + i * 70, 470, 24 * a, 0, 7); ctx.fill(); } }
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wf, 'boing', { gain: 0.7 }); for (let i = 0; i < 3; i++) cue(wf + 0.15 + i * 0.22, 'tock', { gain: 0.4 }); }

  // ── 26 · L13a "Ho ho ho! Santa must go now." Santa flails toward the door ───────────────────────────
  { const st = cut(13), wk0 = WI(13, 3), wk1 = WI(13, 7);
    sh('S26', st, 'wide: Santa panics, waves his arms and backs toward the door; Unni shakes with held-in laughter', (lt, d, t, k) => {
      const wk = clamp((t - wk0 + 0.2) / (wk1 - wk0 + 0.2)); place({ U: UP, SA: [lerp(1.6, DX, eo(wk)), 0, lerp(-4.3, -6.1, eo(wk))] });
      santa(t, 'worried', { legs: wk > 0.02 && wk < 0.99 ? 'walk' : 'stand', phase: t * 9, sweat: 1, armL: [130 + Math.sin(t * 15) * 30, 10], armR: [130 + Math.sin(t * 13 + 1) * 30, 10], look: [0.4, -0.2], talk: talk(t, true), beardTilt: 16 });
      unni(t, 'worried', { tears: 0, bob: Math.sin(t * 30) * 3, look: [0.8, 0], armL: [40, 80], armR: [40, 80] });
      go(CS([1.5, 1.5, -0.8], [1.9, 1.5, -1.9], [1.7, 1.2, -4.5], [2.0, 1.2, -5.4], 50), k);
    });
    cue(st, 'whoosh', { gain: 0.5 }); [0, 0.32, 0.62].forEach((o) => cue(st + 0.05 + o, 'boing', { gain: 0.35 })); for (let i = 0; i < 4; i++) cue(wk0 + i * 0.22, 'squeak', { gain: 0.5 }); }

  // ── 27 · L13b "Santa has to, um, buy a newspaper!" at the door ────────────────────────────────────
  { const st = wt(13, 7), wn = WI(13, 13), wum = WI(13, 10);
    sh('S27', st, 'Santa at the door, sweating: Santa has to, um, buy a newspaper!', (lt, d, t, k) => {
      place({ SA: [DX, 0, DZ + 0.2] });
      santa(t, t > wn ? 'shock' : 'worried', { sweat: 1, look: [t > wum - 0.1 && t < wum + 0.4 ? -0.8 : 0.3, -0.2], armR: [t > wn - 0.1 ? 120 : 20, 14], armL: [30, 14], talk: talk(t, t < WI(13, 13, 'e')), beardTilt: 14 + 22 * eo(clamp((t - wum) / 1.2)) });
      go(trk(DX, 1.45, DZ + 0.2, 2.9, 2.35, 0.46, 36, -0.5, -0.3), k);
      const a = pop(t, wn - 0.1, 0.3); if (a > 0) { ctx.save(); ctx.translate(790, 500); ctx.rotate(0.14); ctx.scale(a, a); ctx.fillStyle = '#F2EDE0'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-130, -110, 260, 220, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 52px Inter'; ctx.textAlign = 'center'; ctx.fillText('NEWS', 0, -50); ctx.fillStyle = '#9B958A'; for (let i = 0; i < 4; i++) ctx.fillRect(-100, -10 + i * 28, i === 2 ? 110 : 200, 12); ctx.restore(); }
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wum, 'gulp', { gain: 0.6 }); cue(wn - 0.05, 'pop', { gain: 0.8 }); }

  // ── 28 · L14a "Unni tried so hard not to laugh." ─────────────────────────────────────────────────
  { const st = cut(14);
    sh('S28', st, 'Unni close-up, lips pressed, shaking, holding the laugh in', (lt, d, t, k) => {
      place({ U: UP });
      unni(t, 'worried', { tears: t > st + 1.5 ? 1 : 0, bob: Math.sin(t * 36) * 3, lean: Math.sin(t * 29) * 1.5, look: [0.2, 0.0], armL: [30, 100], armR: [30, 100] });
      go(trk(0.55, 1.12, -3.9, 1.5, 1.15, 0.42, 36, 0.1, 0.0), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(st + 0.5 + i * 0.3, 'tock', { gain: 0.3 }); }

  // ── 29 · L14b "He lasted one second." stopwatch 1.0 then the laugh bursts out ─────────────────────
  { const st = wt(14, 7), w9 = WI(14, 9), w10 = WI(14, 10);
    sh('S29', st, 'Unni cracks: stopwatch 1.0 s, then he bursts out laughing', (lt, d, t, k) => {
      place({ U: UP });
      const boom = t > w10 + 0.05;
      unni(t, boom ? 'laugh' : 'worried', { tears: 1, bob: boom ? Math.abs(Math.sin(t * 12)) * -10 : Math.sin(t * 36) * 3, armL: [boom ? 150 : 30, 40], armR: [boom ? 150 : 30, 40], look: [0.2, 0] });
      go(trk(0.55, 1.1, -3.9, 1.9, 1.5, 0.44, 36, 0.3, 0.2), k);
      stopwatch(830, 560, 125, Math.min(1.0, 1.0 * clamp((t - w9 + 0.1) / (w10 - w9 + 0.1))), pop(t, st + 0.05)); if (boom) burst(300, 760, pop(t, w10 + 0.05) * 0.8, t, '#FFD43B');
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(w10 + 0.03, 'boing', { gain: 0.9 }); cue(w10 + 0.05, 'stamp', { gain: 0.6 }); }

  // ── 30 · L15a "Then they both fell on the floor" wide crane-down ─────────────────────────────────
  { const st = cut(15), wf = WI(15, 3);
    sh('S30', st, 'wide crane-down: both fall on the floor laughing', (lt, d, t, k) => {
      const fell = t > wf;
      place({ U: fell ? [0.5, 0.012, -3.9] : UP, SA: fell ? [1.55, 0.012, -4.3] : [1.9, 0, -4.9] });
      unni(t, 'laugh', { legs: fell ? 'sit' : 'stand', lean: fell ? 0 : -6, bob: Math.abs(Math.sin(t * 11)) * -5, armL: [150, 10], armR: [150, 10] });
      santa(t, 'laugh', { legs: fell ? 'sit' : 'stand', lean: fell ? 0 : 8, bob: Math.abs(Math.sin(t * 10 + 1)) * -5, armL: [140, 10], armR: [140, 10], beardTilt: 38, look: [0, 0] });
      go(CS([1.07, 2.5, -0.3], [1.07, 1.5, -1.0], [1.07, 0.9, -4.1], [1.07, 0.8, -4.1], 50), k);
    });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wf, 'thud', { gain: 0.9 }); cue(wf + 0.1, 'boing', { gain: 0.6 }); cue(wf + 0.25, 'thud', { gain: 0.6 }); }

  // ── 31 · L15b "laughing, beard and all." close two-shot, the beard slides ──────────────────────────
  { const st = wt(15, 7), wb = WI(15, 8);
    sh('S31', st, 'close two-shot: laughing, Santa\'s beard slides off to the side', (lt, d, t, k) => {
      place({ U: [0.5, 0.012, -3.9], SA: [1.55, 0.012, -4.3] });
      unni(t, 'laugh', { legs: 'sit', bob: Math.abs(Math.sin(t * 11)) * -6, armL: [150, 10], armR: [150, 10] });
      santa(t, 'laugh', { legs: 'sit', bob: Math.abs(Math.sin(t * 10 + 1)) * -6, armL: [140, 10], armR: [140, 10], beardTilt: 38 + 40 * eo(clamp((t - wb) / 0.7)), look: [0, 0] });
      go(trk(1.05, 0.95, -4.1, 3.0, 2.6, 0.5, 54, 0, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wb, 'boing', { gain: 0.7 }); cue(WI(15, 10), 'sparkle', { gain: 0.5 }); }

  // ── 32 · L16a "Unni never told." loop to the opening: SECRET KEPT ─────────────────────────────────
  { const st = cut(16), wnt = WI(16, 2);
    sh('S32', st, 'loop: the hook framing again, Unni smug to camera, SECRET KEPT stamp', (lt, d, t, k) => {
      place({ U: [0.55, 0, -3.6], SA: [0.98, 0, -5.0] });
      unni(t, 'smug', { look: [0, 0] }); santa(t, 'laugh', { armR: [140 + Math.sin(t * 8) * 18, 12], look: [-0.5, 0.1], beardTilt: 70 });
      go(hookCam(k, 1.9, 1.55), k, { aperture: 0.004, maxblur: 0.02 });
      stampWord('SECRET KEPT', 540, 1060, -0.08, pop(t, wnt, 0.22), GREEN, 110); tick(870, 520, 0.75, pop(t, wnt + 0.12));
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wnt, 'stamp', { gain: 0.9 }); cue(wnt + 0.12, 'ding', { gain: 0.8 }); }

  // ── 33 · L16b "Santa told on himself." final close-up, BUSTED ─────────────────────────────────────
  { const st = wt(16, 3), wh = WI(16, 6);
    sh('S33', st, 'last: Santa laughing, points at himself, BUSTED stamp', (lt, d, t, k) => {
      place({ SA: SP });
      santa(t, t > wh ? 'laugh' : 'proud', { sweat: 0.6, beardTilt: 70, armR: [t > WI(16, 5) - 0.1 ? 52 : 20, 120], talk: talk(t, t < wh), look: [0, 0.2] });
      go(trk(1.6, 1.45, -4.3, 2.4, 1.9, 0.46, 36, 0.1, 0), k);
      stampWord('BUSTED!', 540, 1050, 0.08, pop(t, wh - 0.05, 0.25), RED, 150);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wh - 0.05, 'stamp', { gain: 0.9 }); cue(wh + 0.15, 'squeak', { gain: 0.8 }); cue(wh + 0.35, 'sparkle', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
