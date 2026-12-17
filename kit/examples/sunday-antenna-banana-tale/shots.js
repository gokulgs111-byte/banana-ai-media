// SUNDAY MOVIE ON ONE LEG: a Malayalam lane-B Banana Tale (Tall Tale 3D look).
// In the analogue-TV days the picture only cleared when Appooppan held the antenna on one leg;
// Unni's foil fixes it, and Appooppan still lifts a leg out of habit.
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

// ── the cast (original; recorded in kit/posted.json "cast") ───────────────────────────────────────
const LOOK = {
  unni: { body: '#F4F1E8', hat: 'crop', hatCol: '#1B1722', kid: true, neck: 'tie', neckCol: '#2E5CA8', extra: ['blush'], head: '#E8B58A' },
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'], mustacheCol: '#B8B8C2', head: '#EDBF93' },
  amma: { body: '#F2E9D2', pattern: 'kasavu', patCol: '#D9A93A', hat: 'bun', hatCol: '#C6C6D0', extra: ['glasses', 'blush'], head: '#E7B98F' },
  nb1: { body: '#4FB3A9', hat: 'bow', hatCol: RED, hairCol: '#2A1E22', kid: true, extra: ['blush'], head: '#E3B088' },
  nb2: { body: '#D8343F', hat: 'crop', hatCol: '#2A2024', kid: true, neck: 'tie', neckCol: '#2E5CA8', head: '#E9BC93' },
  nb3: { body: '#6FA06B', hat: 'cap', hatCol: '#4A5A3A', extra: ['mustache'], mustacheCol: '#2A2022', head: '#D9A57A' },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);
const mixc = (a, b, k) => a.clone().lerp(b, k);
// a roll of silver foil in the hand
const foilRoll = function foilRoll(g, x, y) {
  g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#E4EAF0'; g.beginPath(); g.roundRect(x - 70, y - 64, 140, 64, 14); g.fill(); g.stroke();
  g.fillStyle = '#B5BEC8'; g.beginPath(); g.ellipse(x + 70, y - 32, 18, 32, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 50, y - 46); g.lineTo(x + 20, y - 46); g.stroke();
};
// a steel tea glass
const teaGlass = function teaGlass(g, x, y) {
  g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#D9DEE5'; g.beginPath(); g.moveTo(x - 30, y - 80); g.lineTo(x + 30, y - 80); g.lineTo(x + 22, y); g.lineTo(x - 22, y); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#B9722F'; g.beginPath(); g.moveTo(x - 26, y - 64); g.lineTo(x + 26, y - 64); g.lineTo(x + 20, y - 6); g.lineTo(x - 20, y - 6); g.closePath(); g.fill();
};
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

// ── the TV picture (a live canvas texture) ────────────────────────────────────────────────────────
const TVW = 256, TVH = 192;
const tvCanvas = document.createElement('canvas'); tvCanvas.width = TVW; tvCanvas.height = TVH;
const tg = tvCanvas.getContext('2d');
const tvTex = new THREE.CanvasTexture(tvCanvas); tvTex.colorSpace = THREE.SRGBColorSpace; tvTex.minFilter = THREE.LinearFilter; tvTex.magFilter = THREE.LinearFilter;
const hash = (a, b, c) => { let x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x); };
const snowImg = tg.createImageData(TVW / 2, TVH / 2);
function tvSnow(t) {
  const f = Math.floor(t * 30), d = snowImg.data, W2 = TVW / 2, H2 = TVH / 2;
  const bar = ((t * 0.9) % 1) * (H2 + 40) - 20;
  for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
    const i = (y * W2 + x) * 4; let v = 40 + hash(x, y, f) * 215; const bd = Math.abs(y - bar); if (bd < 14) v = v * 0.6 + 70 * (1 - bd / 14) + 40;
    d[i] = v; d[i + 1] = v; d[i + 2] = v * 1.04; d[i + 3] = 255;
  }
  const c2 = document.createElement('canvas'); c2.width = W2; c2.height = H2; c2.getContext('2d').putImageData(snowImg, 0, 0);
  tg.imageSmoothingEnabled = false; tg.drawImage(c2, 0, 0, TVW, TVH); tg.imageSmoothingEnabled = true;
}
function tvFilm(t) {
  const sc = Math.floor(t / 1.1) % 3, u = (t % 1.1) / 1.1;
  if (sc === 0) {                                              // a sunset, a palm and a bird
    const gr = tg.createLinearGradient(0, 0, 0, TVH); gr.addColorStop(0, '#5B4FA8'); gr.addColorStop(0.6, '#FF9E6E'); gr.addColorStop(1, '#FFD27A'); tg.fillStyle = gr; tg.fillRect(0, 0, TVW, TVH);
    tg.fillStyle = '#FFF2B0'; tg.beginPath(); tg.arc(170, 118 + u * 6, 26, 0, 7); tg.fill();
    tg.fillStyle = '#2B2A44'; tg.beginPath(); tg.moveTo(0, 192); tg.lineTo(0, 150); tg.quadraticCurveTo(70, 120, 130, 160); tg.quadraticCurveTo(200, 130, 256, 158); tg.lineTo(256, 192); tg.fill();
    tg.strokeStyle = '#1B1A2C'; tg.lineWidth = 5; tg.beginPath(); tg.moveTo(40, 160); tg.quadraticCurveTo(46, 110, 58, 80); tg.stroke();
    tg.lineWidth = 4; [[-30, -6], [30, -8], [-22, 10], [26, 12]].forEach(([dx, dy]) => { tg.beginPath(); tg.moveTo(58, 80); tg.quadraticCurveTo(58 + dx * 0.6, 70 + dy, 58 + dx, 80 + dy * 2); tg.stroke(); });
    tg.strokeStyle = '#1B1A2C'; tg.lineWidth = 3; const bx = 30 + u * 190; tg.beginPath(); tg.moveTo(bx - 10, 50); tg.quadraticCurveTo(bx - 4, 42 + Math.sin(u * 30) * 4, bx, 50); tg.quadraticCurveTo(bx + 4, 42 + Math.sin(u * 30) * 4, bx + 10, 50); tg.stroke();
  } else {                                                     // hero / heroine close-ups
    tg.fillStyle = sc === 1 ? '#7FB7E8' : '#F2A3B8'; tg.fillRect(0, 0, TVW, TVH);
    tg.fillStyle = '#FFFFFF'; tg.globalAlpha = 0.5; for (let i = 0; i < 4; i++) { tg.beginPath(); tg.arc(30 + i * 70 + Math.sin(t + i) * 8, 40 + (i % 2) * 20, 22, 0, 7); tg.fill(); } tg.globalAlpha = 1;
    const cx = 128, cy = 104, r = 56; tg.strokeStyle = '#1F1C33'; tg.lineWidth = 5;
    tg.fillStyle = sc === 1 ? '#2A1E22' : '#1B1722'; tg.beginPath(); tg.ellipse(cx, cy - 6, r + 10, r + 6, 0, 0, 7); tg.fill();
    if (sc === 2) { tg.beginPath(); tg.ellipse(cx - 56, cy + 40, 16, 50, 0.2, 0, 7); tg.fill(); tg.beginPath(); tg.ellipse(cx + 56, cy + 40, 16, 50, -0.2, 0, 7); tg.fill(); }
    tg.fillStyle = '#E8B58A'; tg.beginPath(); tg.arc(cx, cy, r, 0, 7); tg.fill(); tg.stroke();
    tg.fillStyle = sc === 1 ? '#2A1E22' : '#1B1722'; tg.beginPath(); tg.moveTo(cx - r, cy - 14); tg.quadraticCurveTo(cx, cy - r - 24, cx + r, cy - 14); tg.quadraticCurveTo(cx + 10, cy - 30, cx - r, cy - 14); tg.fill();
    tg.fillStyle = '#1F1C33'; const bl = (t % 2.2) < 0.12 ? 1 : 6; [-20, 20].forEach((dx) => { tg.beginPath(); tg.ellipse(cx + dx, cy - 2, 6, bl, 0, 0, 7); tg.fill(); });
    if (sc === 1) { tg.fillRect(cx - 24, cy + 20, 48, 7); } else { tg.fillStyle = '#E2434F'; tg.beginPath(); tg.arc(cx, cy - 22, 5, 0, 7); tg.fill(); tg.strokeStyle = '#E2434F'; tg.lineWidth = 5; tg.beginPath(); tg.arc(cx, cy + 20, 12, 0.2, Math.PI - 0.2); tg.stroke(); }
    if (sc === 2) { tg.fillStyle = '#E2434F'; const hs = 14 + u * 14; tg.beginPath(); tg.moveTo(210, 70 - u * 30); tg.bezierCurveTo(210 - hs, 70 - hs - u * 30, 210 - hs * 1.4, 70 + hs * 0.2 - u * 30, 210, 70 + hs - u * 30); tg.bezierCurveTo(210 + hs * 1.4, 70 + hs * 0.2 - u * 30, 210 + hs, 70 - hs - u * 30, 210, 70 - u * 30); tg.fill(); }
  }
}
function tvTitle(t) {
  tg.fillStyle = '#7A1F2B'; tg.fillRect(0, 0, TVW, TVH); tg.strokeStyle = '#E2B33C'; tg.lineWidth = 6; tg.strokeRect(10, 10, TVW - 20, TVH - 20); tg.lineWidth = 2; tg.strokeRect(18, 18, TVW - 36, TVH - 36);
  tg.fillStyle = '#FFE9A6'; tg.textAlign = 'center'; tg.textBaseline = 'middle'; tg.font = '700 30px NotoML'; tg.fillText('ഞായർ', TVW / 2, 56); tg.font = '900 62px NotoML'; tg.fillText('സിനിമ', TVW / 2, 112);
  tg.fillStyle = '#E2B33C'; for (let i = 0; i < 5; i++) { tg.beginPath(); tg.arc(60 + i * 34, 160, 6 + (Math.floor(t * 6) % 5 === i ? 3 : 0), 0, 7); tg.fill(); }
}
function setTV(mode, t) {
  tg.save(); tg.setTransform(1, 0, 0, 1, 0, 0);
  if (mode === 'snow') tvSnow(t); else if (mode === 'title') tvTitle(t); else tvFilm(t);
  tg.restore(); tvTex.needsUpdate = true; return mode;
}

// ── world constants ──────────────────────────────────────────────────────────────────────────────
const TVX = -2.45, TVZ = -6.35, PX = -1.1, PZ = -6.45;       // TV centre, antenna pole
const A_POST = [-0.45, 0, -6.0];                              // where Appooppan stands holding the pole
const SEAT = { U: [-1.55, 0.012, -3.9], M: [-0.65, 0.012, -3.9], N1: [0.25, 0.012, -3.9], N2: [-1.15, 0.012, -3.2], N3: [-0.15, 0.012, -3.2], A: [1.1, 0.012, -3.9] };
const trk = (hx, hy, hz, d0, d1, f, fov, dx0 = 0, dx1 = 0) => {          // frontal camera keeping a head at screen-height fraction f
  const th = Math.tan(fov * Math.PI / 360);
  const mk = (d, dx) => { const ty = hy + (2 * f - 1) * d * th; return [V3(hx + dx, ty + 0.04, hz + d), V3(hx + dx * 0.4, ty, hz)]; };
  const a = mk(d0, dx0), b = mk(d1, dx1); return [a[0], b[0], a[1], b[1], fov];
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const wt = (i, k) => WI(i, k) - 0.05;                         // a cut just before word k of line i
  const cam = camera(36);
  const LK = { bloom: 0.3, aperture: 0.001, maxblur: 0.008 };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mixc(from, to, k)); cam.lookAt(at2 ? mixc(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mixc(at, at2, k) : at) });
  };
  const view = (scene, from, look) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); const t = WD.snapshot(E, scene, c); t.wrapS = THREE.RepeatWrapping; return t; };

  // ── the window view: a green Kerala evening ────────────────────────────────────────────────────
  const MD = WD.meadow(E, { sunset: true });
  const KT = WD.interior(E, { w: 8, depth: 7, wall: '#A9D8CC', motif: '#BDE3D8', floor: '#B0623C', ceiling: '#E8DCC0', signText: null, picture: false, counterOn: false, litter: false,
    view: view(MD.scene, V3(0, 1.8, 10), V3(0, 3.4, -40)) });
  KT.sun.key.position.set(-3, 7, 4); KT.sun.key.target.position.set(0, 0, -3);
  const sc = KT.scene;
  const wood = WD.mat({ map: WD.T.planks('#8A5A36', [1, 1]) }), dark = WD.mat({ map: WD.T.planks('#4A2C1A', [1, 1]) }), SILVER = WD.mat({ color: '#DCE3EA', metalness: 0.75, roughness: 0.3 });
  const INKM = new THREE.MeshBasicMaterial({ color: INK });

  // the CRT television on its stand, with a crocheted doily on top
  const TV = new THREE.Group(); TV.position.set(TVX, 0, TVZ); sc.add(TV);
  box(1.3, 0.06, 0.8, wood, 0, 0.58, 0, TV); [[-0.6, -0.34], [0.6, -0.34], [-0.6, 0.34], [0.6, 0.34]].forEach(([x, z]) => box(0.07, 0.55, 0.07, wood, x, 0.275, z, TV));
  box(1.2, 0.86, 0.72, dark, 0, 1.04, 0, TV);
  box(0.86, 0.68, 0.05, INKM, -0.1, 1.07, 0.365, TV);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.6), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false })); screen.position.set(-0.1, 1.07, 0.395); TV.add(screen);
  box(0.2, 0.68, 0.03, wood, 0.45, 1.07, 0.37, TV);
  [1.28, 1.17].forEach((y) => { const k = cyl(0.045, 0.045, 0.04, WD.mat({ color: '#CFCAC0', metalness: 0.4 }), 0.45, y, 0.4, TV, 18); k.rotation.x = Math.PI / 2; });
  for (let i = 0; i < 6; i++) box(0.14, 0.012, 0.02, INKM, 0.45, 0.98 - i * 0.04, 0.39, TV);
  cyl(0.3, 0.3, 0.012, WD.mat({ color: '#FFF8E8' }), 0, 1.475, 0, TV, 28);
  const tvLight = new THREE.PointLight('#FFE7C8', 2.4, 5, 1.5); tvLight.position.set(TVX + 0.1, 1.05, TVZ + 1.3); sc.add(tvLight);

  // the antenna: a pole on a stool with aluminium bars, the cable along the floor, foil (hidden until the end)
  const stoolA = box(0.4, 0.45, 0.4, wood, PX, 0.225, PZ, sc);
  cyl(0.03, 0.03, 2.1, SILVER, PX, 1.5, PZ, sc, 12);
  [[2.55, 0.95], [2.34, 0.85], [2.13, 0.75], [1.92, 0.65], [1.71, 0.55]].forEach(([y, w]) => box(w, 0.03, 0.03, SILVER, PX, y, PZ, sc));
  box(0.03, 0.03, 0.5, SILVER, PX, 2.55, PZ - 0.0, sc);
  { const curve = new THREE.CatmullRomCurve3([V3(PX, 0.46, PZ + 0.1), V3(PX - 0.2, 0.03, PZ + 0.35), V3(-1.7, 0.02, PZ + 0.2), V3(-2.1, 0.02, TVZ + 0.5), V3(TVX + 0.5, 0.2, TVZ + 0.45), V3(TVX + 0.58, 0.9, TVZ + 0.2)]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.014, 6), new THREE.MeshBasicMaterial({ color: '#141218' })); sc.add(cable); }
  const foil = new THREE.Group(); foil.position.set(PX, 0, PZ); sc.add(foil);
  { const fm = () => new THREE.MeshStandardMaterial({ color: '#F2F6FA', metalness: 0.95, roughness: 0.2, flatShading: true, emissive: '#7A8A9A', emissiveIntensity: 0.3 });
    const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.0, 7, 5), fm()); sl.position.y = 2.1; sl.castShadow = true; foil.add(sl);
    [[2.55, 0.95], [2.34, 0.85], [2.13, 0.75], [1.92, 0.65], [1.71, 0.55]].forEach(([y, w], i) => { const bar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.07, 0.07), fm()); bar.position.y = y; bar.castShadow = true; foil.add(bar);
      [-1, 1].forEach((sd) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), fm()); b.position.set(sd * w / 2, y, 0); b.rotation.set(i + sd, i, 0); foil.add(b); }); });
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), fm()); top.position.y = 2.64; foil.add(top); }
  foil.visible = false;
  const stool = box(0.45, 0.45, 0.45, wood, -0.85, 0.225, -5.55, sc); stool.visible = false;

  // the woven mat on the floor, a Christmas star by the window, a framed photo
  { const matTex = WD.canvasTex('mat-stripes', 512, 320, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = ['#C9503F', '#F2E3B8', '#2E7D5A', '#F2E3B8'][i % 4]; g.fillRect(i * w / 16, 0, w / 16, h); } g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.4), WD.mat({ map: matTex })); mat.rotation.x = -Math.PI / 2; mat.position.set(-0.3, 0.008, -3.7); mat.receiveShadow = true; sc.add(mat); }
  const star = xmasStar(0.34); star.position.set(1.95, 2.45, -5.6); sc.add(star);
  { cyl(0.01, 0.01, 1.6, new THREE.MeshBasicMaterial({ color: '#8A6A4A' }), 1.95, 3.6, -5.6, sc, 4); const pl = new THREE.PointLight('#FFC060', 2.2, 5, 1.6); pl.position.set(1.95, 2.45, -5.2); sc.add(pl); }
  { const ph = PR.poster(['SUNDAY', '!ഞായർ', 'സിനിമ', '4 PM'], { w: 0.8, h: 1.0 }); ph.position.set(3.86, 2.2, -4.2); ph.rotation.y = -Math.PI / 2; sc.add(ph); }

  // ── the cast ───────────────────────────────────────────────────────────────────────────────────
  const A = person('appu'), M = person('amma', { height: 1.62 }), U = person('unni', { height: 1.35 });
  const N1 = person('nb1', { height: 1.3 }), N2 = person('nb2', { height: 1.3 }), N3 = person('nb3', { height: 1.7 });
  const ALL = { A, M, U, N1, N2, N3 }; Object.values(ALL).forEach((p) => sc.add(p.group)); const PEOPLE = Object.values(ALL);
  const place = (spec) => { Object.entries(ALL).forEach(([k, p]) => put(p, spec[k] || null)); };
  const tvMode = (t) => {
    if (t < cut(1)) return 'film';
    if (t < WI(2, 0) + 0.15) return 'title';
    if (t < WI(3, 3) - 0.03) return 'snow';
    if (t < WI(4, 3)) return 'film';
    if (t < WI(5, 3) - 0.03) return 'snow';
    if (t < cut(12)) return 'film';
    if (t < WI(12, 6)) return 'snow';
    if (t < cut(16)) return 'film';
    return t < WI(16, 4) ? 'title' : 'film';
  };
  const setup = (t) => {                                        // call first in every shot: TV picture + its light
    const m = setTV(tvMode(t), t);
    tvLight.color.set(m === 'snow' ? '#D5E2FF' : '#FFE7C8'); tvLight.intensity = m === 'snow' ? 2.2 + hash(1, 2, Math.floor(t * 20)) * 1.6 : 2.6;
    stool.visible = false; foil.visible = t > WI(12, 5);
    if (foil.visible) { const g = eob(clamp((t - WI(12, 5)) / 0.7)) || 0.001; foil.scale.set(g, 1, g); }
    return m;
  };
  const wobble = (t, a = 3) => Math.sin(t * 5.3) * a + Math.sin(t * 2.1) * a * 0.6;
  const seated = (t, who, mood, o = {}) => who.set({ legs: 'sit', mood, look: [-0.7, 0.1], armL: [30, 30], armR: [30, 30], blink: blink(t, o.off || 0), bob: o.bob || 0, ...o });
  const onLeg = (t, o = {}) => A.set({ legs: 'stork', lean: wobble(t, o.w ?? 3), armL: [98, 4], armR: [20, 10], kick: 40 + Math.sin(t * 6) * 14, blink: blink(t), ...o });   // holds the pole
  const tvInset = (t, x, y, w, h, tick_) => {                    // the TV picture as a 2D inset
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(8, 12, w, h, 24); ctx.fill();
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, 24); ctx.save(); ctx.clip(); ctx.drawImage(tvCanvas, 0, 0, w, h); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(0, 0, w, h, 24); ctx.stroke(); ctx.restore();
  };
  const W0 = [V3(0.9, 2.2, 1.7), V3(0.3, 1.9, 0.6), V3(-1.1, 1.2, -5.0), V3(-1.1, 1.2, -5.0), 58];     // the wide shot (opening and loop)
  const camArr = (c) => [c[0], c[1], c[2], c[3], c[4]];

  // ── 1 · L0 "ഞായറാഴ്ച സിനിമ തെളിയണമെങ്കിൽ" low hero shot: Appooppan on one leg ──────────────────────
  { const st = 0, w3 = WI(0, 4);
    add({ id: 'S01', at: st, note: 'low hero shot: Appooppan on one leg holding the antenna pole, TV glowing; camera rises', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST }); onLeg(t, { mood: 'smug', look: [-0.8, 0.1], talk: talk(t, t > 0.3 && t < WI(0, 5, 'e')) });
      shoot(sc, PEOPLE, V3(0.9, 0.55, -2.9), V3(0.55, 0.95, -2.5), V3(-0.7, 0.8, -6.0), V3(-0.7, 1.15, -6.0), k, { ...LK, fov: 50 });
      blit();
    } });
    cue(0.3, 'pop', { gain: 0.5 }); cue(w3, 'boing', { gain: 0.7 }); }

  // ── 2 · L0 second half "അപ്പൂപ്പൻ ഒറ്റക്കാലിൽ നിൽക്കണമായിരുന്നു!" wide pull-back ───────────────────
  { const st = wt(0, 3);
    add({ id: 'S02', at: st, note: 'wide: family on the mat watching the clear picture, Appooppan on one leg at the pole', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST, U: SEAT.U, M: SEAT.M });
      onLeg(t, { mood: 'smug', look: [-0.8, 0.1] }); seated(t, U, 'laugh', { armL: [150, 10], armR: [150, 10], bob: Math.abs(Math.sin(t * 7)) * -4 }); seated(t, M, 'happy', { off: 1 });
      shoot(sc, PEOPLE, W0[1], W0[0], W0[2], W0[3], k, { ...LK, fov: W0[4] }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ── 3 · L1 "ഉണ്ണിയുടെ വീട്ടിൽ പടം തുടങ്ങി." Unni cheers, the film title ─────────────────────────────
  { const st = cut(1);
    add({ id: 'S03', at: st, note: 'Unni cheering on the mat, TV shows the Sunday-movie title card', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ U: SEAT.U, M: SEAT.M });
      seated(t, U, 'laugh', { armL: [150, 10], armR: [150, 10], bob: Math.abs(Math.sin(t * 8)) * -5, look: [-0.6, 0] }); seated(t, M, 'happy', { off: 1 });
      shoot(sc, PEOPLE, V3(1.1, 1.15, -1.0), V3(0.7, 1.2, -1.7), V3(-1.5, 1.0, -5.2), V3(-1.7, 1.0, -5.3), k, { ...LK, fov: 58 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.3, 'ding', { gain: 0.7 }); cue(st + 0.5, 'sparkle', { gain: 0.5 }); }

  // ── 4 · L2 "പക്ഷേ ടിവിയിൽ മുഴുവൻ മഴ!" TV close-up turns to snow ────────────────────────────────────
  { const st = cut(2), w = WI(2, 0) + 0.15;
    add({ id: 'S04', at: st, note: 'TV close-up: the title flickers into snow (the rain)', draw(lt, d, t, blit) {
      setup(t); const k = clamp(lt / d); place({});
      shoot(sc, PEOPLE, V3(-1.7, 1.3, -3.4), V3(-2.2, 1.18, -4.4), V3(-2.55, 1.07, -6.0), V3(-2.55, 1.07, -6.0), eio(k), { ...LK, fov: 40 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(w, 'sizzle', { dur: WI(3, 0) - w, gain: 1.0 }); cue(w, 'boing', { gain: 0.4 }); }

  // ── 5 · L3a "അപ്പൂപ്പൻ ആന്റിനയിൽ തൊട്ടു," Appooppan reaches for the pole ────────────────────────────
  { const st = cut(3), wtch = WI(3, 2);
    add({ id: 'S05', at: st, note: 'Appooppan strides to the pole and touches it', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); const wk = 1 - eo(clamp(lt / 0.55));
      place({ A: [lerp(A_POST[0], A_POST[0] + 1.3, wk), 0, A_POST[2]] });
      A.set({ mood: t > wtch ? 'proud' : 'neutral', legs: wk > 0.02 ? 'walk' : 'stand', phase: t * 11, armR: [20, 10], armL: [t > wtch - 0.1 ? 98 : 40, 4], look: [-0.8, 0.2], blink: blink(t) });
      shoot(sc, PEOPLE, ...camArr(trk(-0.45, 1.25, -6.0, 4.2, 3.4, 0.55, 40, 0.1, 0.0)).slice(0, 4), k, { ...LK, fov: 40 }); blit();
      if (t > wtch) { ctx.save(); ctx.translate(380, 700); ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -0.5 - i * 0.45, r0 = 70, r1 = 130 + (i % 2) * 40; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1 * Math.min(1, (t - wtch) * 6), Math.sin(a) * r1 * Math.min(1, (t - wtch) * 6)); ctx.stroke(); } ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(st + 0.1 + i * 0.18, 'tock', { gain: 0.4 }); cue(wtch, 'zip', { gain: 0.8 }); }

  // ── 6 · L3b "പടം തെളിഞ്ഞു!" the picture clears, the family cheers ───────────────────────────────────
  { const st = wt(3, 3), w4 = WI(3, 4);
    add({ id: 'S06', at: st, note: 'wide: the picture clears, Unni and Ammamma cheer, Appooppan grins at the pole', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST, U: SEAT.U, M: SEAT.M });
      A.set({ mood: 'proud', armR: [20, 10], armL: [98, 4], look: [-0.8, 0.1], blink: blink(t), bob: Math.sin(t * 9) * 2 });
      seated(t, U, 'laugh', { armL: [150, 10], armR: [150, 10], bob: Math.abs(Math.sin(t * 9)) * -6 }); seated(t, M, 'laugh', { armL: [140, 10], armR: [140, 10], off: 1, bob: Math.abs(Math.sin(t * 8 + 1)) * -5 });
      shoot(sc, PEOPLE, V3(0.0, 1.5, -0.3), V3(0.4, 1.7, 0.4), V3(-1.2, 1.2, -5.2), V3(-1.2, 1.2, -5.2), k, { ...LK, fov: 52 }); blit();
      sparkles(330, 700, pop(t, st + 0.05), t, 7, 170);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.08, 'ding', { gain: 0.9 }); cue(st + 0.1, 'sparkle', { gain: 0.6 }); cue(w4, 'pop', { gain: 0.6 }); }

  // ── 7 · L4 "രണ്ടു കാലും നിലത്തു വെച്ചാൽ, മഴ." both feet down: snow (TV inset + cross) ─────────────────
  { const st = cut(4), wr = WI(4, 4), wv = WI(4, 3);
    add({ id: 'S07', at: st, note: 'Appooppan, both feet flat, holds the pole; TV inset snows and gets a red cross', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      A.set({ mood: t > wv ? 'worried' : 'neutral', sweat: t > wv ? 1 : 0, armR: [20, 10], armL: [98, 4], look: [-0.8, 0.1], blink: blink(t), talk: 0 });
      shoot(sc, PEOPLE, V3(0.9, 0.7, -3.3), V3(0.55, 0.95, -3.0), V3(-0.55, 0.75, -6.0), V3(-0.55, 1.0, -6.0), k, { ...LK, fov: 50 }); blit();
      const a = pop(t, wv); if (a > 0) { setTV('snow', t); ctx.save(); ctx.translate(250, 260); ctx.scale(a, a); ctx.translate(-190, -142); tvInset(t, 0, 0, 380, 285); ctx.restore(); crossX(250, 260, 1.3, pop(t, wr)); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.5, 'thud', { gain: 0.6 }); cue(wv, 'sizzle', { dur: 1.1, gain: 0.9 }); cue(wr, 'stamp', { gain: 0.8 }); }

  // ── 8 · L5 "ഒരു കാൽ പൊക്കിയാൽ, പടം!" one foot up: clear picture, green tick ──────────────────────────
  { const st = cut(5), wl = WI(5, 1), wp = WI(5, 3);
    add({ id: 'S08', at: st, note: 'Appooppan lifts a foot; TV inset clears; green tick', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      const up = eob(clamp((t - wl) / 0.35));
      if (t > wl) onLeg(t, { mood: 'laugh', kick: 40 * up, lean: wobble(t, 2) * up }); else A.set({ mood: 'worried', sweat: 1, armR: [20, 10], armL: [98, 4], look: [-0.8, 0.1] });
      shoot(sc, PEOPLE, V3(0.55, 0.95, -3.0), V3(0.35, 1.05, -2.6), V3(-0.55, 1.0, -6.0), V3(-0.55, 1.1, -6.0), k, { ...LK, fov: 50 }); blit();
      const a = pop(t, wp - 0.1); if (a > 0) { setTV('film', t); ctx.save(); ctx.translate(250, 260); ctx.scale(a, a); ctx.translate(-190, -142); tvInset(t, 0, 0, 380, 285); ctx.restore(); tick(430, 390, 0.7, pop(t, wp)); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wl, 'boing', { gain: 0.7 }); cue(wp, 'ding', { gain: 0.9 }); cue(wp + 0.05, 'sparkle', { gain: 0.6 }); }

  // ── 9 · L6a "അങ്ങനെ രണ്ടു മണിക്കൂർ," the clock races ────────────────────────────────────────────────
  { const st = cut(6), wh = WI(6, 2);
    add({ id: 'S09', at: st, note: 'Appooppan wobbles on one leg; a clock races from 4:00 to 6:00', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      onLeg(t, { mood: 'worried', sweat: 1, w: 4 });
      shoot(sc, PEOPLE, V3(1.5, 1.5, -3.4), V3(0.9, 1.5, -3.6), V3(-0.55, 1.3, -6.0), V3(-0.55, 1.3, -6.0), k, { ...LK, fov: 42 }); blit();
      const a = pop(t, st + 0.05); const prog = eio(clamp((t - st) / 1.6)); const tot = prog * 120;
      if (a > 0) { ctx.save(); ctx.translate(230, 300); ctx.scale(a, a); dial(0, 0, 120, 4 + Math.floor(tot / 60), tot % 60, {}); ctx.restore(); }
      chip(Math.floor(tot / 60) + 4 + ':' + String(Math.floor(tot % 60)).padStart(2, '0'), 720, 280, '#3C6FB6', pop(t, st + 0.2), 90);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + 0.15 + i * 0.25, 'tock', { gain: 0.35 }); }

  // ── 10 · L6b "അപ്പൂപ്പൻ ഒറ്റക്കാലിൽ!" sweating close-up ──────────────────────────────────────────────
  { const st = wt(6, 3);
    add({ id: 'S10', at: st, note: 'close-up: Appooppan still on one leg, sweating, wobbling', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      onLeg(t, { mood: 'tired', sweat: 1, w: 3, talk: 0 });
      shoot(sc, PEOPLE, ...camArr([V3(0.5, 1.1, -3.1), V3(0.2, 1.2, -3.7), V3(-0.5, 1.2, -6.0), V3(-0.5, 1.25, -6.0), 36]).slice(0, 4), k, { ...LK, fov: 36 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.5, 'boing', { gain: 0.4 }); }

  // ── 11 · L7a "അമ്മൂമ്മ ചായ കൊടുത്തു," Ammamma brings tea ───────────────────────────────────────────
  { const st = cut(7);
    add({ id: 'S11', at: st, note: 'Ammamma walks over with a glass of tea', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); const wk = 1 - eo(clamp(lt / 1.0));
      place({ A: A_POST, M: [lerp(0.2, 0.75, wk), 0, lerp(-5.8, -5.4, wk)] });
      onLeg(t, { mood: 'tired', sweat: 1, w: 5 });
      M.set({ mood: 'happy', legs: wk > 0.02 ? 'walk' : 'stand', phase: t * 9, armL: [20, 10], armR: [75, -20], holdR: teaGlass, v: 'tea', blink: blink(t, 1) });
      shoot(sc, PEOPLE, V3(0.7, 1.5, -1.3), V3(0.4, 1.45, -1.8), V3(0.15, 1.2, -5.7), V3(0.0, 1.2, -5.7), k, { ...LK, fov: 44 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(st + 0.2 + i * 0.3, 'tock', { gain: 0.35 }); }

  // ── 12 · L7b "അപ്പൂപ്പൻ ഒറ്റക്കാലിൽ കുടിച്ചു." sips tea on one leg ───────────────────────────────────
  { const st = wt(7, 3), wg = WI(7, 5);
    add({ id: 'S12', at: st, note: 'Appooppan sips tea with one hand, still on one leg', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      onLeg(t, { mood: t > wg ? 'happy' : 'tired', sweat: t > wg ? 0 : 1, armR: [55, -115], holdR: teaGlass, v: 'tea', w: 3 });
      shoot(sc, PEOPLE, ...camArr(trk(-0.45, 1.3, -6.0, 4.0, 3.2, 0.55, 36, 0.1, 0)).slice(0, 4), k, { ...LK, fov: 36 }); blit();
      if (t > wg) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); const x0 = 700 + i * 36, ph = t * 3 + i; ctx.moveTo(x0, 520); ctx.bezierCurveTo(x0 + 24 * Math.sin(ph), 480, x0 - 24 * Math.sin(ph), 440, x0 + 10 * Math.sin(ph + 1), 400); ctx.stroke(); } ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wg, 'gulp', { gain: 0.9 }); }

  // ── 13 · L8 "അയൽക്കാരും വന്നു, എല്ലാവരും സിനിമ കണ്ടു." the room fills ────────────────────────────────
  { const st = cut(8);
    add({ id: 'S13', at: st, note: 'crane down over the crowded mat, everyone laughing at the film; Appooppan still on one leg at the window', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST, U: SEAT.U, M: SEAT.M, N1: SEAT.N1, N2: SEAT.N2, N3: SEAT.N3 });
      onLeg(t, { mood: 'tired', sweat: 1, w: 3 });
      seated(t, U, 'laugh', { bob: Math.abs(Math.sin(t * 7)) * -4 }); seated(t, M, 'happy', { off: 1 }); seated(t, N1, 'laugh', { off: 2, bob: Math.abs(Math.sin(t * 8 + 2)) * -4 });
      seated(t, N2, 'laugh', { off: 0.5, bob: Math.abs(Math.sin(t * 9 + 1)) * -4, armL: [140, 10], armR: [140, 10] }); seated(t, N3, 'happy', { off: 1.5 });
      shoot(sc, PEOPLE, V3(0.9, 3.3, 0.9), V3(0.6, 2.2, 0.5), V3(-1.0, 1.0, -4.6), V3(-1.0, 1.15, -4.8), k, { ...LK, fov: 56 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + 0.35, 'pop', { gain: 0.5 }); cue(st + 0.6, 'pop', { gain: 0.5 }); }

  // ── 14 · L9 "അപ്പൂപ്പൻ മാത്രം ജനലിലേക്ക് നോക്കി നിന്നു!" only Appooppan looks at the window ──────────
  { const st = cut(9);
    add({ id: 'S14', at: st, note: 'Appooppan alone, back to the film, staring out of the window', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      onLeg(t, { mood: 'tired', sweat: 1, look: [0.9, -0.35], w: 1.5 });
      shoot(sc, PEOPLE, V3(-0.1, 1.55, -3.0), V3(-0.3, 1.55, -3.6), V3(-0.45, 1.45, -6.0), V3(-0.45, 1.45, -6.0), k, { ...LK, fov: 34 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 1.2, 'chirp', { dur: 0.6, gain: 0.35 }); }

  // ── 15 · L10a "ഉണ്ണി ചോദിച്ചു, അപ്പൂപ്പാ," Unni asks ────────────────────────────────────────────────
  { const st = cut(10);
    add({ id: 'S15', at: st, note: 'Unni looks up at Appooppan and asks', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST, U: [0.35, 0, -5.4] });
      onLeg(t, { mood: 'tired', sweat: 1, look: [0.2, 0.6], w: 3 });
      U.set({ mood: 'worried', look: [-0.5, -0.7], armL: [20, 10], armR: [20, 10], talk: talk(t, t > st + 0.1 && t < WI(10, 2, 'e')), blink: blink(t) });
      shoot(sc, PEOPLE, V3(1.0, 1.1, -1.3), V3(0.7, 1.15, -1.8), V3(-0.05, 1.15, -5.7), V3(-0.1, 1.2, -5.7), k, { ...LK, fov: 44 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ── 16 · L10b "കാൽ വേദനിക്കുന്നില്ലേ?" the trembling leg ────────────────────────────────────────────
  { const st = wt(10, 3);
    add({ id: 'S16', at: st, note: 'low shot of the trembling raised leg', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      onLeg(t, { mood: 'worried', sweat: 1, w: 7, kick: 40 + Math.sin(t * 28) * 12 });
      shoot(sc, PEOPLE, V3(0.5, 0.45, -2.9), V3(0.2, 0.6, -3.4), V3(-0.4, 0.7, -6.0), V3(-0.45, 0.85, -6.0), k, { ...LK, fov: 44 }); blit();
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const o = Math.sin(t * 30 + i) * 6; ctx.beginPath(); ctx.moveTo(300 + o, 560 + i * 60); ctx.lineTo(240 + o, 590 + i * 60); ctx.stroke(); } ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'tock', { gain: 0.4 }); cue(st + 0.5, 'tock', { gain: 0.4 }); }

  // ── 17 · L11 "അപ്പൂപ്പൻ പറഞ്ഞു, പടത്തിന് വേണ്ടി സഹിക്കും!" brave ───────────────────────────────────────
  { const st = cut(11), ws = WI(11, 4);
    add({ id: 'S17', at: st, note: 'Appooppan, sweating but proud, fist up: for the movie I will bear it', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: A_POST });
      onLeg(t, { mood: t > ws ? 'proud' : 'tired', sweat: 1, armR: [t > ws ? 150 : 40, 10], w: 2, talk: talk(t, t > st + 0.1 && t < WI(11, 2, 'e')) });
      shoot(sc, PEOPLE, ...camArr(trk(-0.45, 1.3, -6.0, 3.9, 3.2, 0.52, 36, 0.05, 0)).slice(0, 4), k, { ...LK, fov: 36 }); blit();
      burst(850, 520, pop(t, ws) * 0.8, t, '#FFD43B');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ws, 'stamp', { gain: 0.9 }); }

  // ── 18 · L12a "പിറ്റേ ഞായറാഴ്ച ഉണ്ണി" next Sunday: Unni comes in with a foil roll ─────────────────────
  { const st = cut(12), wsun = WI(12, 1);
    add({ id: 'S18', at: st, note: 'calendar card SUN, Unni strides in with a roll of foil, TV still snowy', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); const wk = clamp(lt / (d * 0.95)); stool.visible = false;
      place({ U: [lerp(1.7, -0.4, eo(wk)), 0, lerp(-3.0, -5.2, eo(wk))], M: SEAT.M });
      U.set({ mood: 'proud', legs: wk < 0.97 ? 'walk' : 'stand', phase: t * 10, armL: [20, 10], armR: [70, -30], holdR: foilRoll, v: 'foil', look: [-0.4, -0.2], blink: blink(t), bob: Math.abs(Math.sin(t * 10)) * 3 });
      seated(t, M, 'sly', { off: 1 });
      shoot(sc, PEOPLE, V3(0.9, 1.9, 0.7), V3(0.7, 1.8, 0.3), V3(-0.7, 1.2, -5.0), V3(-0.8, 1.2, -5.0), k, { ...LK, fov: 56 }); blit();
      const a = pop(t, st + 0.05); if (a > 0) { ctx.save(); ctx.translate(540, 420); ctx.scale(a * 0.85, a * 0.85); ctx.rotate((1 - a) * 0.3 - 0.04);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-290, -300, 600, 600, 30); ctx.fill(); ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-300, -320, 600, 600, 30); ctx.fill(); ctx.stroke();
        ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-300, -320, 600, 140, [30, 30, 0, 0]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SUN', 0, -250);
        ctx.fillStyle = INK; ctx.font = '700 150px NotoML'; ctx.fillText('ഞായർ', 0, -40, 520); ctx.fillStyle = '#B5372E'; ctx.font = '700 64px NotoML'; ctx.fillText('അടുത്ത ആഴ്ച', 0, 150, 520); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.1, 'pop', { gain: 0.8 }); for (let i = 0; i < 4; i++) cue(st + 0.3 + i * 0.28, 'tock', { gain: 0.35 }); }

  // ── 19 · L12b "ആന്റിനയിൽ ഒരു ഫോയിൽ ചുറ്റി." Unni wraps the antenna in foil ───────────────────────────
  { const st = wt(12, 3), wf = WI(12, 5), wdone = WI(12, 6);
    add({ id: 'S19', at: st, note: 'Unni on a stool wraps silver foil round the antenna bars; sparkles', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); stool.visible = true; place({ U: [-0.85, 0.45, -5.55] });
      U.set({ mood: t > wdone ? 'laugh' : 'proud', armL: [20, 10], armR: [t > wf - 0.3 ? 150 : 60, 10], look: [-0.5, 0.6], blink: blink(t), lean: Math.sin(t * 12) * (t > wf - 0.3 && t < wdone + 0.3 ? 4 : 0) });
      shoot(sc, PEOPLE, V3(0.9, 1.3, -2.0), V3(0.5, 1.4, -2.8), V3(-0.95, 1.3, -5.8), V3(-0.95, 1.45, -5.8), k, { ...LK, fov: 44 }); blit();
      sparkles(480, 560, clamp((t - wf) / 0.4) * (1 - clamp((t - wdone - 0.5) / 0.4)), t, 8, 190);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(wf + i * 0.16, 'zip', { gain: 0.35 }); cue(wdone, 'sparkle', { gain: 0.8 }); cue(wdone, 'ding', { gain: 0.8 }); }

  // ── 20 · L13 "പടം തെളിഞ്ഞു, ആരും കാൽ പൊക്കാതെ!" clear picture, nobody lifts a leg ───────────────────────
  { const st = cut(13), wk = WI(13, 4);
    add({ id: 'S20', at: st, note: 'wide: everyone seated, Appooppan on the mat too, clear picture; tick', draw(lt, d, t, blit) {
      setup(t); stool.visible = false; const k = eio(clamp(lt / d));
      place({ A: SEAT.A, U: SEAT.U, M: SEAT.M, N1: SEAT.N1, N2: SEAT.N2, N3: SEAT.N3 });
      seated(t, A, 'laugh', { armL: [150, 10], armR: [150, 10], look: [-0.9, 0.1], bob: Math.abs(Math.sin(t * 8)) * -4 }); seated(t, U, 'laugh', { bob: Math.abs(Math.sin(t * 7)) * -4 }); seated(t, M, 'happy', { off: 1 });
      seated(t, N1, 'laugh', { off: 2 }); seated(t, N2, 'laugh', { off: 0.5 }); seated(t, N3, 'happy', { off: 1.5 });
      shoot(sc, PEOPLE, V3(0.8, 1.9, 1.5), V3(0.4, 1.7, 0.7), V3(-1.0, 1.1, -4.8), V3(-1.0, 1.1, -4.8), k, { ...LK, fov: 58 }); blit();
      tick(540, 520, 2.2, pop(t, wk - 0.1));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.1, 'ding', { gain: 0.8 }); cue(wk - 0.1, 'ding', { gain: 0.9 }); cue(wk, 'sparkle', { gain: 0.7 }); }

  // ── 21 · L14 "അപ്പൂപ്പൻ ചോദിച്ചു, അപ്പോൾ ഇത്രയും നാൾ?" ──────────────────────────────────────────────
  { const st = cut(14), wq = WI(14, 3);
    add({ id: 'S21', at: st, note: 'close-up Appooppan seated, stunned, glancing at his own leg; big question mark', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: [-0.2, 0.012, -3.9] });
      seated(t, A, t > wq ? 'shock' : 'worried', { look: [0.3, 0.9], armL: [30, 30], armR: [60, 80], talk: talk(t, t > st + 0.15 && t < WI(14, 4, 'e')), sweat: 0 });
      shoot(sc, PEOPLE, ...camArr(trk(-0.2, 1.1, -3.9, 4.2, 3.4, 0.55, 36, 0.05, 0)).slice(0, 4), k, { ...LK, fov: 36 }); blit();
      const a = pop(t, wq - 0.1); if (a > 0) { ctx.save(); ctx.translate(780, 520); ctx.rotate(Math.sin(t * 6) * 0.08); ctx.scale(a * 1.2, a * 1.2); ctx.font = '900 420px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFD43B'; ctx.fillText('?', 0, 0); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wq - 0.1, 'boing', { gain: 0.8 }); }

  // ── 22 · L15 "അമ്മൂമ്മ പറഞ്ഞു, ഞാൻ അന്നേ പറഞ്ഞതല്ലേ!" Ammamma: I told you so ───────────────────────────
  { const st = cut(15), wi = WI(15, 2);
    add({ id: 'S22', at: st, note: 'Ammamma wags a finger: I said so long ago; Appooppan slumps beside her', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ M: [0.25, 0.012, -3.9], A: [-0.55, 0.012, -3.9] });
      seated(t, M, t > wi ? 'smug' : 'neutral', { armL: [30, 30], armR: [120 + Math.sin(t * 9) * 12, t > wi ? 20 : 40], look: [-0.2, 0], talk: talk(t, t > st + 0.1 && t < WI(15, 4, 'e')), off: 1 });
      seated(t, A, 'tired', { look: [0.4, 0.6], armL: [30, 30], armR: [30, 30], sweat: 0 });
      shoot(sc, PEOPLE, V3(0.5, 1.3, 0.7), V3(0.2, 1.25, 0.2), V3(-0.15, 1.05, -3.9), V3(-0.15, 1.1, -3.9), k, { ...LK, fov: 44 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wi, 'boing', { gain: 0.6 }); }

  // ── 23 · L16a "എങ്കിലും ഇന്നും പടം തുടങ്ങിയാൽ," the loop: movie starts again ───────────────────────────
  { const st = cut(16);
    add({ id: 'S23', at: st, note: 'the opening wide again: everyone on the mat, the film title on the TV, camera pulling back', draw(lt, d, t, blit) {
      setup(t); stool.visible = false; const k = clamp(lt / d);
      place({ A: SEAT.A, U: SEAT.U, M: SEAT.M, N1: SEAT.N1, N2: SEAT.N2, N3: SEAT.N3 });
      seated(t, A, 'happy', { look: [-0.9, 0.1] }); seated(t, U, 'laugh', { bob: Math.abs(Math.sin(t * 7)) * -3 }); seated(t, M, 'happy', { off: 1 });
      seated(t, N1, 'happy', { off: 2 }); seated(t, N2, 'laugh', { off: 0.5 }); seated(t, N3, 'happy', { off: 1.5 });
      shoot(sc, PEOPLE, W0[1], W0[0], W0[2], W0[3], eio(k), { ...LK, fov: W0[4] }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.3, 'ding', { gain: 0.6 }); cue(st + 0.5, 'sparkle', { gain: 0.4 }); }

  // ── 24 · L16b "അപ്പൂപ്പൻ ഒരു കാൽ പൊക്കും!" out of habit, Appooppan lifts a leg ─────────────────────────
  { const st = wt(16, 4), wl = WI(16, 6);
    add({ id: 'S24', at: st, note: 'Appooppan stands up in front of the laughing family and lifts one leg out of habit (loop to the opening)', draw(lt, d, t, blit) {
      setup(t); const k = eio(clamp(lt / d)); place({ A: [-0.35, 0, -3.0], U: [-1.3, 0.012, -4.0], M: [0.55, 0.012, -4.0], N1: [1.2, 0.012, -4.4] });
      const up = eob(clamp((t - wl) / 0.3));
      if (t > wl) A.set({ legs: 'stork', mood: 'proud', armL: [150 * up, 10], armR: [150 * up, 10], lean: Math.sin(t * 5) * 2 * up, kick: 40, blink: blink(t) });
      else A.set({ mood: 'smug', legs: 'stand', armL: [20, 10], armR: [20, 10], look: [-0.7, 0.2], talk: talk(t, t < wl), blink: blink(t) });
      const lau = t > wl ? 'laugh' : 'happy'; seated(t, U, lau, { bob: t > wl ? Math.abs(Math.sin(t * 9)) * -6 : 0, armL: [t > wl ? 150 : 30, 10], armR: [t > wl ? 150 : 30, 10] }); seated(t, M, lau, { off: 1 }); seated(t, N1, lau, { off: 2 }); seated(t, N3, lau, { off: 1.5 });
      shoot(sc, PEOPLE, V3(0.5, 0.8, 1.5), V3(0.2, 0.85, 1.0), V3(-0.35, 0.7, -3.0), V3(-0.35, 0.75, -3.0), k, { ...LK, fov: 52 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wl, 'boing', { gain: 0.9 }); cue(wl + 0.15, 'pop', { gain: 0.5 }); cue(wl + 0.3, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
