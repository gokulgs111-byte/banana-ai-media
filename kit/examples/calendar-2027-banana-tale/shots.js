// THE 2027 CALENDAR APPOOPPAN BOUGHT IN 2021: a Malayalam lane-B Banana Tale (Tall Tale 3D look). Original fiction.
// Fact: 2021 and 2027 are both common years starting on a Friday, so the two calendars match date for date.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i; W(i, k) = start of the k-th word of line i.

import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon, INK } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mixc = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const WI = (i, k, which = 's') => { const w = lineWords(i)[k]; if (!w) throw new Error(`no word ${k} in line ${i}`); return w[which]; };
const put = (p, pos) => { if (!pos) { p.group.visible = false; return false; } p.group.visible = true; p.at(pos[0], pos[1], pos[2]); return true; };
const RED = '#D8343F', GREEN = '#2E9A5A', BLUE = '#3C6FB6', GOLD = '#E2B33C';
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, sg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pop = (t, t0, dur = 0.28) => { const a = clamp((t - t0) / dur); return a > 0 ? eob(a) : 0; };
const R = (a, b, t) => clamp((t - a) / Math.max(0.05, b - a));
const ML = (wt, s) => `${wt} ${s}px NotoML, Inter`;

// camera path that keeps a head (hx,hy,hz) at screen-height fraction f (0 top .. 1 bottom), d0 -> d1 metres away
const trk = (hx, hy, hz, d0, d1, f, fov, dx0 = 0, dx1 = 0) => {
  const th = Math.tan(fov * Math.PI / 360);
  const mk = (d, dx) => { const ty = hy + (2 * f - 1) * d * th; return [V3(hx + dx, ty + 0.04, hz + d), V3(hx + dx * 0.4, ty, hz)]; };
  const a = mk(d0, dx0), b = mk(d1, dx1); return [a[0], b[0], a[1], b[1], fov];
};
const CS = (from, to, at, at2, fov = 36) => [V3(...from), V3(...to), V3(...at), V3(...at2), fov];

// ── 2D overlay helpers ───────────────────────────────────────────────────────────────────────────────
function chip(text, x, y, col, k = 1, size = 96, fg = '#FFFFFF') {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = ML(900, size); const w = ctx.measureText(text).width + 70;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -size * 0.78 + 12, w, size * 1.56, 40); ctx.fill();
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.78, w, size * 1.56, 40); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
function shoutML(text, x, y, k, col = '#FFD43B', size = 150, rot = 0) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = ML(900, size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
}
function stampML(text, x, y, rot, k, col = RED, size = 100) {
  if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = ML(900, size); const w = ctx.measureText(text).width + 80;
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.85, w, size * 1.7, 24); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.85, w, size * 1.7, 24); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}
const sparkles = (cx, cy, k, t, n = 6, Rr = 150) => {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + t * 2, r = Rr * (0.6 + 0.4 * Math.sin(t * 7 + i)), s = (14 + (i % 3) * 8) * k; ctx.fillStyle = i % 2 ? '#FFFFFF' : '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    ctx.beginPath(); ctx.moveTo(px, py - s); ctx.lineTo(px + s * 0.35, py - s * 0.35); ctx.lineTo(px + s, py); ctx.lineTo(px + s * 0.35, py + s * 0.35); ctx.lineTo(px, py + s); ctx.lineTo(px - s * 0.35, py + s * 0.35); ctx.lineTo(px - s, py); ctx.lineTo(px - s * 0.35, py - s * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
};
const burst = (cx, cy, k, t, col = '#FFD43B') => {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.6); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = (i % 2 ? 150 : 230) * k; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
};
function tick(x, y, s, k, col = GREEN) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-6, 24); ctx.lineTo(28, -20); ctx.stroke(); ctx.restore();
}
const warm = (a, col = '255,170,60') => { if (a <= 0.01) return; ctx.save(); ctx.fillStyle = `rgba(${col},${0.22 * a})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };
function equals(x, y, k, t) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 6) * 0.04); ctx.scale(k, k); ctx.lineCap = 'round';
  [[INK, 62], [GREEN, 38]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; [-34, 34].forEach((dy) => { ctx.beginPath(); ctx.moveTo(-90, dy); ctx.lineTo(90, dy); ctx.stroke(); }); }); ctx.restore();
}

// ── calendar drawing (works on any 2D context g, so it can also paint 3D textures) ───────────────────
const MN = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
// a month page, centred on (0,0), width w, height 1.2 w. o: aged, fri (tint the Friday column), ring: [date, progress]
function drawMonth(g, w, year, mi, o = {}) {
  const h = w * 1.2, first = new Date(year, mi, 1).getDay(), dim = new Date(year, mi + 1, 0).getDate();
  g.save(); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.roundRect(-w / 2 + 12, -h / 2 + 18, w, h, 24); g.fill();
  g.fillStyle = o.aged ? '#F0E0B4' : '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = Math.max(5, w * 0.016); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.fill(); g.stroke();
  g.fillStyle = o.aged ? '#A8552E' : '#C0392B'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h * 0.17, [24, 24, 0, 0]); g.fill(); g.stroke();
  g.fillStyle = '#FFFFFF'; g.font = `900 ${w * 0.08}px Inter`; g.fillText(`${MN[mi]} ${year}`, 0, -h / 2 + h * 0.085);
  const cw = (w - 44) / 7, x0 = -w / 2 + 22 + cw / 2, yH = -h / 2 + h * 0.17 + h * 0.05, rh = (h / 2 - 22 - yH) / 6.5;
  if (o.fri) { g.fillStyle = 'rgba(255,212,59,0.6)'; g.fillRect(x0 + 5 * cw - cw / 2, yH - rh * 0.55, cw, rh * 7.0); }
  g.font = `900 ${w * 0.05}px Inter`; 'SMTWTFS'.split('').forEach((c, i) => { g.fillStyle = i === 0 ? '#C0392B' : '#5A5F6B'; g.fillText(c, x0 + i * cw, yH); });
  g.font = `800 ${w * 0.06}px Inter`;
  const pos = (d) => { const idx = first + d - 1; return [x0 + (idx % 7) * cw, yH + (Math.floor(idx / 7) + 1) * rh]; };
  for (let d = 1; d <= dim; d++) { const [x, y] = pos(d); g.fillStyle = (first + d - 1) % 7 === 0 ? '#C0392B' : INK; g.fillText(String(d), x, y); }
  if (o.ring) { const [x, y] = pos(o.ring[0]); g.strokeStyle = '#E02B2B'; g.lineWidth = Math.max(5, w * 0.018); g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, cw * 0.46, rh * 0.5, -0.1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2.1 * clamp(o.ring[1])); g.stroke(); }
  g.restore();
}
function monthCard(cx, cy, w, year, mi, k, o = {}) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot || 0); ctx.scale(k, k); drawMonth(ctx, w, year, mi, o); ctx.restore();
}
// a cartoon head-and-shoulders portrait for the photo calendars, centred on the head
function drawFace(g, r, who, mood = 'grin') {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = r * 0.07;
  const ap = who === 'appu';
  g.fillStyle = ap ? '#EDE6D6' : '#E9A93B'; g.beginPath(); g.roundRect(-r * 1.05, r * 0.8, r * 2.1, r * 1.1, r * 0.45); g.fill(); g.stroke();
  if (ap) { g.fillStyle = '#3C6FB6'; g.beginPath(); g.roundRect(-r * 0.6, r * 0.82, r * 1.2, r * 0.34, r * 0.15); g.fill(); g.stroke(); }
  g.fillStyle = ap ? '#EDBF93' : '#D9A079'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.stroke();
  if (ap) { g.fillStyle = '#C9C9D2'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * r * 0.97, r * 0.08, r * 0.13, r * 0.28, 0, 0, 7); g.fill(); g.stroke(); }); }
  else { g.fillStyle = '#2E5CA8'; g.beginPath(); g.arc(0, -r * 0.08, r * 1.02, Math.PI * 1.07, Math.PI * 1.93); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1F4690'; g.beginPath(); g.roundRect(-r * 0.2, -r * 1.02, r * 1.2, r * 0.26, r * 0.1); g.fill(); g.stroke(); }
  g.fillStyle = '#FFFFFF'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * r * 0.36, -r * 0.1, r * 0.2, r * 0.23, 0, 0, 7); g.fill(); g.stroke(); });
  g.fillStyle = INK; [-1, 1].forEach((s) => { g.beginPath(); g.arc(s * r * 0.36 + r * 0.03, -r * 0.08, r * 0.09, 0, 7); g.fill(); });
  if (ap) { g.lineWidth = r * 0.05; [-1, 1].forEach((s) => { g.beginPath(); g.arc(s * r * 0.36, -r * 0.1, r * 0.27, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(-r * 0.09, -r * 0.1); g.lineTo(r * 0.09, -r * 0.1); g.stroke(); g.lineWidth = r * 0.07; }
  g.fillStyle = ap ? '#C9C9D2' : '#1B1722'; g.beginPath(); g.ellipse(-r * 0.22, r * 0.3, r * 0.28, r * 0.12, 0.25, 0, 7); g.ellipse(r * 0.22, r * 0.3, r * 0.28, r * 0.12, -0.25, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#7A2E2E'; g.beginPath(); g.moveTo(-r * 0.36, r * 0.46); g.quadraticCurveTo(0, r * (mood === 'grin' ? 0.92 : 0.72), r * 0.36, r * 0.46); g.closePath(); g.fill(); g.stroke();
  if (mood === 'grin') { g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-r * 0.3, r * 0.5); g.quadraticCurveTo(0, r * 0.64, r * 0.3, r * 0.5); g.quadraticCurveTo(0, r * 0.58, -r * 0.3, r * 0.5); g.fill(); }
  g.fillStyle = 'rgba(232,90,100,0.35)'; [-1, 1].forEach((s) => { g.beginPath(); g.arc(s * r * 0.62, r * 0.28, r * 0.14, 0, 7); g.fill(); });
  g.restore();
}
// a photo calendar page (a face on top, month name, a tiny date grid). centred on (0,0), width w, height 1.3 w
function drawFaceCard(g, w, who, label = 'JAN', year = 2027, o = {}) {
  const h = w * 1.3;
  g.save(); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.roundRect(-w / 2 + 10, -h / 2 + 16, w, h, 20); g.fill();
  g.fillStyle = '#FFFDF4'; g.strokeStyle = INK; g.lineWidth = Math.max(4, w * 0.02); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 20); g.fill(); g.stroke();
  g.fillStyle = who === 'appu' ? '#2E7D5A' : '#C0392B'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h * 0.15, [20, 20, 0, 0]); g.fill(); g.stroke();
  g.fillStyle = '#FFFFFF'; g.font = `900 ${w * 0.095}px Inter`; g.fillText(`${label} ${year}`, 0, -h / 2 + h * 0.075);
  g.fillStyle = who === 'appu' ? '#CFE8D6' : '#F7D9A0'; g.fillRect(-w / 2 + w * 0.06, -h / 2 + h * 0.19, w * 0.88, h * 0.5); g.strokeRect(-w / 2 + w * 0.06, -h / 2 + h * 0.19, w * 0.88, h * 0.5);
  g.save(); g.beginPath(); g.rect(-w / 2 + w * 0.06, -h / 2 + h * 0.19, w * 0.88, h * 0.5); g.clip(); g.translate(0, -h * 0.03); drawFace(g, w * 0.24, who); g.restore();
  g.fillStyle = INK; g.globalAlpha = 0.5; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) g.fillRect(-w / 2 + w * 0.09 + c * w * 0.125, h * 0.22 + r * h * 0.045, w * 0.07, h * 0.024); g.globalAlpha = 1;
  g.fillStyle = INK; g.font = `800 ${w * 0.062}px Inter`; g.fillText(o.foot || 'SHAJI STORES', 0, h / 2 - h * 0.04);
  g.restore();
}
function faceCard(cx, cy, w, who, label, year, k, rot = 0, o = {}) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); drawFaceCard(ctx, w, who, label, year, o); ctx.restore();
}

// ── held props (functions of (g, x, y) = the hand) ────────────────────────────────────────────────────
const calOldProp = function calOldProp(g, x, y) {
  g.save(); g.translate(x, y - 84); g.rotate(-0.1); g.fillStyle = '#F0E0B4'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-52, -68, 104, 136, 6); g.fill(); g.stroke();
  g.fillStyle = '#A8552E'; g.fillRect(-52, -68, 104, 30); g.strokeRect(-52, -68, 104, 30); g.fillStyle = '#FFFFFF'; g.font = '900 18px Inter'; g.textAlign = 'center'; g.fillText('2021', 0, -46);
  g.fillStyle = '#5A5F6B'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.fillRect(-40 + c * 18, -22 + r * 20, 10, 8); g.restore();
};
const calNewProp = function calNewProp(g, x, y) {
  g.save(); g.translate(x, y - 84); g.rotate(0.1); drawFaceCard(g, 104, 'appu', 'JAN', 2027, { foot: 'SHAJI' }); g.restore();
};
const rollProp = function rollProp(g, x, y) {
  g.save(); g.translate(x, y - 40); g.rotate(-0.5); g.fillStyle = '#F2E6CF'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-20, -86, 40, 172, 14); g.fill(); g.stroke();
  g.fillStyle = '#C0392B'; g.fillRect(-20, -52, 40, 20); g.strokeRect(-20, -52, 40, 20); g.beginPath(); g.ellipse(0, -86, 20, 8, 0, 0, 7); g.fillStyle = '#E9DCC0'; g.fill(); g.stroke(); g.restore();
};
const penProp = function penProp(g, x, y) {
  g.save(); g.translate(x, y - 30); g.rotate(-0.6); g.fillStyle = '#C0392B'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-7, -78, 14, 104, 5); g.fill(); g.stroke();
  g.fillStyle = '#E8E4D6'; g.beginPath(); g.moveTo(-7, 26); g.lineTo(7, 26); g.lineTo(0, 46); g.closePath(); g.fill(); g.stroke(); g.restore();
};

// ── the cast (original; recorded in kit/posted.json "cast") ──────────────────────────────────────────
const SLIP = '#2F6FD0';
const LOOK = {
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'], mustacheCol: '#B8B8C2', head: '#EDBF93', shoeCol: SLIP },
  unni: { body: '#F4F1E8', hat: 'crop', hatCol: '#1B1722', kid: true, neck: 'tie', neckCol: '#2E5CA8', extra: ['blush'], head: '#E8B58A' },
  shaji: { body: '#E9A93B', pattern: 'stripes', patCol: '#C98A1E', hat: 'cap', hatCol: '#2E5CA8', extra: ['mustache', 'pencil', 'blush'], mustacheCol: '#1B1722', head: '#D9A079' },
  q1: { body: '#C9477A', hat: 'bun', hatCol: '#2B1B1B', extra: ['blush'], head: '#D9A079' },
  q2: { body: '#4FA39A', hat: 'cap', hatCol: '#6B3E26', extra: ['mustache'], mustacheCol: '#1B1722', head: '#DDA77C' },
  q3: { body: '#F2C230', hat: 'bow', hatCol: '#D8343F', kid: true, extra: ['blush', 'freckles'], head: '#E8B58A' },
  q4: { body: '#EDEDED', pattern: 'kasavu', patCol: '#D9A93A', hat: 'bun', hatCol: '#CFCFCF', extra: ['glasses', 'blush'], head: '#E2B089' },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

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
  return g;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (i, k, w = 's') => WI(i, k, w);
  const wt = (i, k) => W(i, k) - 0.08;
  const cam = camera(36);
  const LK = { bloom: 0.12, aperture: 0.001, maxblur: 0.008 };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mixc(from, to, k)); cam.lookAt(at2 ? mixc(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mixc(at, at2, k) : at) });
  };

  // ═════════ SET H: Appooppan's veranda at golden hour (mint wall, red-oxide floor, teal shutters) ═════════
  const H = new THREE.Scene();
  WD.sky(H, { top: '#5B9BE0', horizon: '#FFD9A0' });
  WD.sunlight(H, E, { col: '#FFC98A', i: 2.7, pos: [-3, 7.5, 6], target: [0, 0, -2.6], box: 7.5, sky: '#CFE0FF', ground: '#D9A070', hemi: 1.2 });
  WD.clouds(H, [[-30, 24, -90, 15], [25, 30, -100, 18], [60, 20, -80, 11], [-60, 28, -70, 12]], '#FFE3C8');
  WD.hills(H, { z: -62 });
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), WD.mat({ map: WD.T.grass('#79C25A', [60, 60]) })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; gr.receiveShadow = true; H.add(gr);
    const ln = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), WD.mat({ map: WD.T.dirt('#C98A52', [8, 1], false) })); ln.rotation.x = -Math.PI / 2; ln.position.set(0, 0, 3.6); ln.receiveShadow = true; H.add(ln); }
  [[-6.5, -9, 10, 0.22, 1], [7.5, -10, 11, -0.2, 2], [-11, -15, 10, 0.18, 3], [11.5, -17, 12, -0.15, 4], [3.5, -14, 9, 0.1, 5]].forEach(([x, z, h, l, s]) => { const p = palm(h, l, s); p.position.set(x, 0, z); H.add(p); });
  const wallM = WD.mat({ color: '#BFE0C8' }), trimM = WD.mat({ color: '#FFF6DC' }), darkM = WD.mat({ color: '#7A4A2A' });
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.0), WD.mat({ color: '#B4533A', roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.006, -2.85); fl.receiveShadow = true; H.add(fl); }
  box(6.4, 3.4, 0.14, wallM, 0, 1.7, -4.4, H);
  box(0.14, 0.95, 2.9, wallM, -3.1, 0.475, -2.85, H); box(0.14, 0.95, 2.9, wallM, 3.1, 0.475, -2.85, H);
  box(0.2, 0.06, 2.9, trimM, -3.1, 0.97, -2.85, H); box(0.2, 0.06, 2.9, trimM, 3.1, 0.97, -2.85, H); box(6.5, 0.12, 0.2, trimM, 0, 0.06, -4.3, H);
  box(1.0, 2.1, 0.08, darkM, -2.3, 1.05, -4.31, H);
  [2.35].forEach((x) => { box(0.95, 1.05, 0.06, WD.mat({ color: '#243A55' }), x, 1.55, -4.31, H); box(0.46, 1.05, 0.05, WD.mat({ color: '#2E8A86' }), x - 0.7, 1.55, -4.28, H); box(0.46, 1.05, 0.05, WD.mat({ color: '#2E8A86' }), x + 0.7, 1.55, -4.28, H); });
  { const roofT = WD.canvasTex('roof-tiles-cal', 256, 256, (g, w, h) => { g.fillStyle = '#B4472A'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = r % 2 ? '#00000022' : '#FFFFFF18'; g.beginPath(); g.arc(c * 32 + (r % 2) * 16, r * 32 + 4, 17, 0, Math.PI); g.fill(); } }, [3, 1]);
    const roof = box(6.9, 0.1, 3.5, WD.mat({ map: roofT }), 0, 3.38, -2.9, H); roof.rotation.x = 0.1; }
  box(6.6, 0.18, 0.18, darkM, 0, 3.06, -1.35, H); [-3.0, 3.0].forEach((x) => box(0.2, 3.1, 0.2, WD.mat({ color: '#8A5A36' }), x, 1.55, -1.35, H)); box(6.4, 0.1, 0.4, trimM, 0, 0.05, -1.15, H);
  // the old 2021 wall calendar (yellowed, Friday 1 January ringed in red pen) and a tea table with a steel tumbler
  const OLD = { x: 0.15, y: 1.72, w: 0.8 };
  { const tex = WD.canvasTex('old-cal-2021', 512, 640, (g, w, h) => { g.translate(w / 2, h / 2); drawMonth(g, w * 0.94, 2021, 0, { aged: true, ring: [1, 1] }); });
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(OLD.w, OLD.w * 1.25), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); cm.position.set(OLD.x, OLD.y, -4.31); cm.receiveShadow = true; H.add(cm);
    const nail = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), WD.mat({ color: '#5A5A60' })); nail.position.set(OLD.x, OLD.y + OLD.w * 0.64, -4.3); H.add(nail); }
  { box(0.7, 0.05, 0.5, WD.mat({ color: '#9A6337' }), 1.85, 0.62, -3.4, H); [[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]].forEach(([dx, dz]) => box(0.05, 0.6, 0.05, darkM, 1.85 + dx, 0.3, -3.4 + dz, H));
    cyl(0.045, 0.036, 0.1, new THREE.MeshStandardMaterial({ color: '#D3D9E0', metalness: 0.75, roughness: 0.28 }), 1.85, 0.7, -3.4, H, 14); }
  { const lamp = new THREE.PointLight('#FFC060', 1.4, 5, 1.6); lamp.position.set(0.2, 2.6, -2.2); H.add(lamp); }

  // ═════════ SET S: Shaji's provision store (mustard wall, blue sign, free-calendar banner) ═════════
  const SH = new THREE.Scene();
  WD.sky(SH, { top: '#4F9BE0', horizon: '#FFE6B4' });
  WD.sunlight(SH, E, { col: '#FFD9A0', i: 2.6, pos: [-5, 6, 5], target: [0, 0, -3.4], box: 7.5, sky: '#CFE6FF', ground: '#D9A070', hemi: 1.25 });
  WD.clouds(SH, [[-30, 24, -90, 15], [25, 30, -100, 18], [60, 20, -80, 11], [-60, 28, -70, 12]], '#FFF1DC');
  WD.hills(SH, { z: -62 });
  { const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), WD.mat({ map: WD.T.grass('#79C25A', [60, 60]) })); gr.rotation.x = -Math.PI / 2; gr.position.y = -0.02; gr.receiveShadow = true; SH.add(gr);
    const rd = new THREE.Mesh(new THREE.PlaneGeometry(26, 16), WD.mat({ map: WD.T.dirt('#C98A52', [6, 4], false) })); rd.rotation.x = -Math.PI / 2; rd.position.set(0, 0, 5.2); rd.receiveShadow = true; SH.add(rd);
    const ap = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.2), WD.mat({ map: WD.T.dirt('#B97A46', [6, 1], false) })); ap.rotation.x = -Math.PI / 2; ap.position.set(0, 0.002, -1.4); ap.receiveShadow = true; SH.add(ap); }
  [[-6.5, -9, 10, 0.22, 1], [7.5, -10, 11, -0.2, 2], [-11, -15, 10, 0.18, 3], [11.5, -17, 12, -0.15, 4]].forEach(([x, z, h, l, s]) => { const p = palm(h, l, s); p.position.set(x, 0, z); SH.add(p); });
  const swall = WD.mat({ map: WD.T.siding('#E8B04A', [3, 1.4]) }), strim = WD.mat({ color: '#F2E6CF' }), swood = WD.mat({ map: WD.T.planks('#9A6337', [1.5, 1]) }), sdark = WD.mat({ color: '#6B3E26' });
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.6), WD.mat({ map: WD.T.planks('#8A5A36', [2.5, 1]) })); fl.rotation.x = -Math.PI / 2; fl.position.set(0.3, 0.006, -4.0); fl.receiveShadow = true; SH.add(fl); }
  box(5.8, 3.4, 0.14, swall, 0.3, 1.7, -5.3, SH); box(0.14, 3.4, 2.5, swall, -2.6, 1.7, -4.05, SH); box(0.14, 3.4, 2.5, swall, 3.2, 1.7, -4.05, SH); box(5.9, 0.12, 0.2, strim, 0.3, 0.06, -5.2, SH);
  { const roofT = WD.canvasTex('roof-tiles-shop', 256, 256, (g, w, h) => { g.fillStyle = '#B4472A'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = r % 2 ? '#C45A38' : '#A23D22'; g.beginPath(); g.arc(c * 32 + (r % 2) * 16, r * 32 + 4, 17, 0, Math.PI); g.fill(); } }, [3, 1]);
    const roof = box(6.4, 0.1, 3.0, WD.mat({ map: roofT }), 0.3, 3.38, -4.0, SH); roof.rotation.x = 0.12; }
  box(6.0, 0.16, 0.16, sdark, 0.3, 3.04, -2.75, SH); box(0.16, 3.1, 0.16, sdark, -2.55, 1.55, -2.75, SH); box(0.16, 3.1, 0.16, sdark, 3.15, 1.55, -2.75, SH);
  box(5.2, 1.0, 0.7, WD.mat({ map: WD.T.planks('#A8693E', [3, 1]) }), 0.3, 0.5, -3.55, SH); box(5.3, 0.06, 0.82, sdark, 0.3, 1.03, -3.55, SH);
  { const cb = WD.canvasTex('counter-band-shop', 512, 128, (g, w, h) => { g.fillStyle = '#2E5CA8'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE9A8'; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(i * 44 + 22, 18); g.lineTo(i * 44 + 40, 64); g.lineTo(i * 44 + 22, 110); g.lineTo(i * 44 + 4, 64); g.closePath(); g.fill(); } }, [3, 1]);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.34), WD.mat({ map: cb })); band.position.set(0.3, 0.58, -3.198); SH.add(band); }
  { const sb = WD.signBoard('SHAJI STORES', { w: 2.9, h: 0.5, bg: '#2E5CA8', fg: '#FFE9A8' }); sb.position.set(0.3, 2.78, -2.8); SH.add(sb); [-1.2, 1.2].forEach((dx) => cyl(0.012, 0.012, 0.3, new THREE.MeshBasicMaterial({ color: '#3A2A2A' }), 0.3 + dx, 3.0, -2.8, SH, 4)); }
  { const bn = WD.signBoard('FREE CALENDAR', { w: 2.2, h: 0.42, bg: '#D8343F', fg: '#FFF6DC' }); bn.position.set(-1.45, 2.2, -2.78); bn.rotation.z = 0.04; SH.add(bn); [-0.9, 0.9].forEach((dx) => cyl(0.01, 0.01, 0.3, new THREE.MeshBasicMaterial({ color: '#3A2A2A' }), -1.45 + dx, 2.5, -2.78, SH, 4)); }
  // a garland of photo calendars with Shaji's grin hanging from the beam, shelves and jars, stacks of calendars on the counter
  const garland = [];
  { const tex = WD.canvasTex('shaji-cal-tex', 256, 332, (g, w, h) => { g.translate(w / 2, h / 2); drawFaceCard(g, w * 0.9, 'shaji', 'JAN', 2027); });
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.47), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false })); m.position.set(0.75 + i * 0.42, 2.4, -2.75); SH.add(m); garland.push(m);
      cyl(0.006, 0.006, 0.2, new THREE.MeshBasicMaterial({ color: '#3A2A2A' }), 0.75 + i * 0.42, 2.7, -2.75, SH, 4); } }
  [0, 1].forEach((r) => { box(4.6, 0.05, 0.3, swood, 0.3, 1.8 + r * 0.66, -5.1, SH);
    for (let i = 0; i < 8; i++) { const col = ['#C9603F', '#F2C230', '#7DB36A', '#3C6FB6', '#D8584A', '#F4EFE4'][(i + r * 2) % 6]; cyl(0.1, 0.1, 0.24, WD.mat({ color: col }), -1.75 + i * 0.52 + r * 0.2, 1.8 + r * 0.66 + 0.14, -5.08, SH, 12); } });
  [[1.6, 0], [-0.4, 1], [2.5, 2]].forEach(([x, s]) => { for (let i = 0; i < 9; i++) box(0.3, 0.025, 0.4, WD.mat({ color: ['#D8343F', '#F2C230', '#3C6FB6', '#FFF6DC'][(i + s) % 4] }), x + (i % 2) * 0.01, 1.07 + i * 0.027, -3.55 + (i % 3) * 0.01, SH); });
  [[-2.25, -4.6], [-2.0, -4.2]].forEach(([x, z], i) => { const sk = box(0.55, 0.7, 0.4, WD.mat({ color: ['#C9B48A', '#D9C595'][i] }), x, 0.35, z, SH); sk.rotation.y = 0.2 - i * 0.3; });
  { const pl = new THREE.PointLight('#FFC060', 2.0, 5, 1.6); pl.position.set(0.3, 2.4, -2.4); SH.add(pl); }

  // ── cast ─────────────────────────────────────────────────────────────────────────────────────────
  const A = person('appu'), U = person('unni', { height: 1.35 }), SJh = person('shaji');
  const A2 = person('appu'), SJs = person('shaji'), Q = ['q1', 'q2', 'q3', 'q4'].map((k) => person(k, k === 'q3' ? { height: 1.3 } : {}));
  H.add(A.group, U.group, SJh.group); SH.add(A2.group, SJs.group, ...Q.map((q) => q.group));
  const HS = { scene: H, people: [A, U, SJh] }, SS = { scene: SH, people: [A2, SJs, ...Q] };
  const placeH = (s) => [['A', A], ['U', U], ['J', SJh]].forEach(([k, p]) => put(p, s[k] || null));
  const placeS = (s) => { [['A', A2], ['J', SJs]].forEach(([k, p]) => put(p, s[k] || null)); Q.forEach((q, i) => put(q, s['Q' + i] || null)); };
  const appu = (t, mood, o = {}) => A.set({ mood, legs: 'stand', look: [0.2, 0.3], armL: [14, 8], armR: [14, 8], blink: blink(t, 1.1), ...o });
  const unni = (t, mood, o = {}) => U.set({ mood, legs: 'stand', armL: [14, 8], armR: [14, 8], look: [-0.5, 0.3], blink: blink(t, 0.4), ...o });
  const appu2 = (t, mood, o = {}) => A2.set({ mood, legs: 'stand', look: [0.6, 0], armL: [14, 8], armR: [14, 8], blink: blink(t, 0.5), ...o });
  const shajiS = (t, mood, o = {}) => SJs.set({ mood, legs: 'stand', armL: [14, 8], armR: [14, 8], look: [-0.4, 0.2], blink: blink(t, 0.8), ...o });
  const qp = (i, t, mood, o = {}) => Q[i].set({ mood, legs: 'stand', armL: [10, 8], armR: [10, 8], look: [0.6, 0.1], blink: blink(t, 0.3 + i * 0.7), ...o });
  const AP = [-0.6, 0, -3.7], UP = [0.95, 0, -3.3];
  const QX = [1.95, 0.85, -0.2, -1.2], QZ = -2.55;
  let CUR = HS, CURBLIT = null;
  const sh = (scn, id, at, note, fn) => add({ id, at, note, draw(lt, d, t, blit) { CUR = scn === 'H' ? HS : SS; CURBLIT = blit; fn(lt, d, t, eio(clamp(lt / d)), blit, clamp(lt / d)); } });
  const go = (sp, k, o = {}) => { shoot(CUR.scene, CUR.people, sp[0], sp[1], sp[2], sp[3], k, { ...LK, fov: sp[4] ?? 36, ...o }); CURBLIT(); };
  const wob = (t, i) => Math.sin(t * 9 + i * 1.7) * 3;

  // ── 1 · L0 "അപ്പൂപ്പന്റെ കയ്യിൽ അടുത്ത വർഷത്തെ കലണ്ടർ ഉണ്ട്": macro on the old wall calendar, pulling back to Appooppan ───
  { const w3 = W(0, 3);
    sh('H', 'S01', 0, 'hook: macro on the yellowed 2021 wall calendar (red ring on Friday 1), pulling back to reveal Appooppan posing beside it; 2027 chip', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'proud', { look: [-0.5, 0.3], armR: [96, -40], armL: [14, 8], talk: talk(t, t > 1.5 && t < 3.0) * 0.5 });
      go(CS([0.45, 1.78, -3.05], [0.1, 1.5, -0.4], [0.15, 1.74, -4.33], [-0.25, 1.25, -4.0], 42), k);
      chip('2027', 780, 300, BLUE, pop(t, w3 - 0.05, 0.28), 128);
    });
    cue(0.1, 'whoosh', { gain: 0.3 }); cue(w3 - 0.05, 'pop', { gain: 0.5 }); }

  // ── 2 · L0 "ആറു വർഷം പഴക്കമുള്ളത്!": 2021 -> 2027 with a big 6 ───────────────────────────────────────────
  { const st = wt(0, 6), w6 = W(0, 6), w7 = W(0, 7), w8 = W(0, 8);
    sh('H', 'S02', st, 'close on the calendar: pages 2021 and 2027 pop and a big 6 YEARS', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'smug', { look: [0.4, 0.4], armR: [96, -40] });
      go(CS([0.1, 1.6, -1.8], [-0.1, 1.55, -1.2], [-0.25, 1.45, -4.0], [-0.3, 1.45, -3.9], 46), k);
      monthCard(300, 560, 360, 2021, 0, pop(t, w6 - 0.05, 0.3), { aged: true, rot: -0.06 }); monthCard(780, 560, 360, 2027, 0, pop(t, w7 - 0.05, 0.3), { rot: 0.06 });
      shoutML('6', 440, 1020, pop(t, w7, 0.3), '#FFD43B', 260, -0.04); chip('\u0d35\u0d7c\u0d37\u0d02', 700, 1030, GREEN, pop(t, w8 - 0.1, 0.28), 90);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w6 - 0.05, 'pop', { gain: 0.5 }); cue(w7 - 0.05, 'pop', { gain: 0.5 }); cue(w7 + 0.05, 'boing', { gain: 0.5 }); cue(w8 + 0.2, 'sparkle', { gain: 0.5 }); }

  // ── 3 · L1 "ഷാജിയുടെ കടയിൽ സൗജന്യ കലണ്ടർ": wide on Shaji's store, the queue ─────────────────────────────────
  { const st = cut(1), wf = W(1, 2);
    sh('S', 'S03', st, 'wide on SHAJI STORES: a queue in front of the counter, calendars piled up, FREE banner', (lt, d, t, k) => {
      placeS({ J: [0.9, 0, -4.15], Q0: [QX[0], 0, QZ], Q1: [QX[1], 0, QZ], Q2: [QX[2], 0, QZ], Q3: [QX[3], 0, QZ] });
      shajiS(t, 'happy', { armR: [80 + Math.sin(t * 6) * 10, 40], look: [-0.3, 0.3], talk: talk(t, true) * 0.6 });
      Q.forEach((q, i) => qp(i, t, 'happy', { bob: wob(t, i), look: [0.7, 0.2] }));
      go(CS([-3.4, 1.6, 1.2], [-1.7, 1.5, 0.8], [0.2, 1.4, -3.4], [0.35, 1.35, -3.4], 44), k);
      chip('\u0d38\u0d57\u0d1c\u0d28\u0d4d\u0d2f\u0d02!', 540, 280, RED, pop(t, wf - 0.05, 0.3), 120);
    });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + 0.2, 'chirp', { gain: 0.25 }); cue(wf - 0.05, 'pop', { gain: 0.6 }); cue(wf + 0.05, 'sparkle', { gain: 0.5 }); }

  // ── 4 · L1 "എടുക്കാൻ വലിയ തിരക്ക്": the crowd pushes to the counter ──────────────────────────────────────
  { const st = wt(1, 4), wb = W(1, 5);
    sh('S', 'S04', st, 'closer: the queue jostles and reaches over the counter, Shaji hands calendars out', (lt, d, t, k) => {
      placeS({ J: [0.9, 0, -4.15], Q0: [QX[0], 0, QZ], Q1: [QX[1] - 0.1, 0, QZ], Q2: [QX[2] - 0.15, 0, QZ], Q3: [QX[3] - 0.1, 0, QZ] });
      shajiS(t, 'laugh', { armR: [70 + Math.sin(t * 9) * 14, 40], armL: [60, 30], talk: talk(t, true) * 0.5 });
      Q.forEach((q, i) => qp(i, t, i % 2 ? 'happy' : 'smug', { bob: -Math.abs(Math.sin(t * 8 + i)) * 8, armR: [120 + Math.sin(t * 7 + i) * 14, 20], look: [0.5, 0.3] }));
      go(CS([2.6, 1.3, -0.7], [1.0, 1.35, -0.9], [0.3, 1.2, -3.2], [0.0, 1.2, -3.2], 46), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wb, 'boing', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(wb + 0.2 + i * 0.25, 'tock', { gain: 0.2 }); }

  // ── 5 · L2 "ഓരോ കലണ്ടറിലും ഷാജിയുടെ വലിയ ഫോട്ടോ!": Shaji's grin on every page ───────────────────────────────
  { const st = cut(2), w1 = W(2, 1), w2 = W(2, 2), w4 = W(2, 4);
    sh('S', 'S05', st, 'Shaji grins at the counter; three photo calendars with his face pop in', (lt, d, t, k) => {
      placeS({ J: [0.9, 0, -4.15] });
      shajiS(t, 'proud', { armR: [100, -20], look: [-0.2, 0.2], bob: Math.sin(t * 5) * 3 });
      garland.forEach((m, i) => { m.rotation.z = Math.sin(t * 2.2 + i) * 0.08; });
      go(trk(0.9, 1.58, -4.15, 2.6, 2.1, 0.62, 36, -0.2, 0.1), k);
      faceCard(230, 330, 250, 'shaji', 'JAN', 2027, pop(t, w1 - 0.1, 0.3), -0.1); faceCard(540, 300, 270, 'shaji', 'FEB', 2027, pop(t, w2 - 0.05, 0.3), 0.03); faceCard(850, 330, 250, 'shaji', 'MAR', 2027, pop(t, W(2, 3) - 0.05, 0.3), 0.1);
      chip('SHAJI', 540, 640, '#2E5CA8', pop(t, w4 - 0.05, 0.28), 100);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w1 - 0.1, 'pop', { gain: 0.5 }); cue(w2 - 0.05, 'pop', { gain: 0.5 }); cue(W(2, 3) - 0.05, 'pop', { gain: 0.5 }); cue(w4, 'boing', { gain: 0.5 }); }

  // ── 6 · L3 "അപ്പൂപ്പൻ മാത്രം വരിയിൽ നിന്നില്ല": Appooppan strolls past the queue ────────────────────────────────
  { const st = cut(3);
    sh('S', 'S06', st, 'tracking: Appooppan strolls past the queue, hands behind his back; the queue stares', (lt, d, t, k, blit, kr) => {
      const x = lerp(-1.6, 2.6, eo(kr));
      placeS({ A: [x, 0, -1.7], J: [0.9, 0, -4.15], Q0: [QX[0], 0, QZ], Q1: [QX[1], 0, QZ], Q2: [QX[2], 0, QZ], Q3: [QX[3], 0, QZ] });
      appu2(t, 'smug', { legs: 'walk', phase: t * 8, look: [0.4, -0.2], armL: [-20, 10], armR: [-20, 10] });
      shajiS(t, 'neutral', { look: [0, 0.3] }); Q.forEach((q, i) => qp(i, t, 'shock', { look: [(x - QX[i]) * 0.2, 0.2] }));
      go(CS([-1.2, 1.15, 0.5], [2.4, 1.15, 0.5], [-1.1, 1.1, -1.9], [2.9, 1.1, -1.9], 42), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 5; i++) cue(st + 0.2 + i * 0.4, 'tock', { gain: 0.22 }); cue(st + 1.2, 'boing', { gain: 0.35 }); }

  // ── 7 · L4 "ഉണ്ണി ചുമരിലെ കലണ്ടർ നോക്കി": Unni looks up at the old calendar ──────────────────────────────────
  { const st = cut(4);
    sh('H', 'S07', st, 'Unni by the wall, eyes on the old calendar', (lt, d, t, k) => {
      placeH({ U: UP });
      unni(t, 'neutral', { look: [-0.8, 0.8], lean: -4 });
      go(trk(0.95, 1.2, -3.3, 2.8, 2.2, 0.62, 46, -0.4, -0.5), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(W(4, 3), 'tock', { gain: 0.35 }); }

  // ── 8 · L4 "ഇത് രണ്ടായിരത്തി ഇരുപത്തിയൊന്നിലേതല്ലേ?": Unni points, 2021? ──────────────────────────────────────
  { const st = wt(4, 4), w5 = W(4, 5), w6 = W(4, 6);
    sh('H', 'S08', st, 'Unni points at the calendar, a 2021? chip pops', (lt, d, t, k) => {
      placeH({ U: UP });
      unni(t, 'shock', { look: [-0.6, 0.6], armR: [110 + Math.sin(t * 9) * 4, 10], talk: talk(t, t < W(4, 6, 'e')) });
      go(trk(0.95, 1.2, -3.3, 2.4, 1.9, 0.6, 44, -0.35, -0.25), k);
      chip('2021', 540, 270, '#A8552E', pop(t, w5 - 0.05, 0.3), 130); shoutML('?', 790, 420, pop(t, w6 - 0.05, 0.3), '#FFD43B', 220, 0.15);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w5 - 0.05, 'pop', { gain: 0.6 }); cue(w6 - 0.05, 'boing', { gain: 0.5 }); }

  // ── 9 · L5 "അപ്പൂപ്പൻ ചിരിച്ചു": the calm, knowing smile ────────────────────────────────────────────────
  { const st = cut(5), wl = W(5, 1);
    sh('H', 'S09', st, 'close-up: Appooppan breaks into a calm, knowing smile', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, t > wl - 0.1 ? 'happy' : 'smug', { look: [0.2, 0.2], talk: talk(t, t > wl && t < W(5, 6, 'e')) * 0.7 });
      go(trk(AP[0], 1.58, -3.7, 2.2, 1.65, 0.5, 36, -0.1, 0.1), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wl, 'sparkle', { gain: 0.4 }); }

  // ── 10 · L5 "രണ്ടു വർഷവും ജനുവരി ഒന്ന് വെള്ളിയാഴ്ച!": JAN 2021 | JAN 2027, Friday ringed ───────────────────────
  { const st = wt(5, 2), w3 = W(5, 3), w5 = W(5, 5), w6 = W(5, 6);
    sh('H', 'S10', st, 'two January pages side by side, the Friday column glows, 1 is ringed in red: FRI', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'smug', { look: [0.2, 0.2], armR: [96, -40] });
      go(CS([0.4, 1.6, -2.2], [0.1, 1.65, -1.6], [0.15, 1.74, -4.33], [-0.2, 1.5, -4.0], 40), k, { aperture: 0.002, maxblur: 0.012 });
      monthCard(290, 640, 440, 2021, 0, pop(t, w3 - 0.15, 0.3), { aged: true, fri: true, rot: -0.04, ring: [1, R(w5, w5 + 0.45, t)] });
      monthCard(790, 640, 440, 2027, 0, pop(t, w3 - 0.05, 0.3), { fri: true, rot: 0.04, ring: [1, R(w5 + 0.15, w5 + 0.6, t)] });
      shoutML('FRI', 540, 1060, pop(t, w6 - 0.05, 0.3), '#FFD43B', 210, -0.03); sparkles(540, 1060, pop(t, w6, 0.3) * 0.9, t, 8, 330);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w3 - 0.15, 'pop', { gain: 0.5 }); cue(w3 - 0.05, 'pop', { gain: 0.5 }); cue(w5 + 0.1, 'tock', { gain: 0.5 }); cue(w5 + 0.3, 'tock', { gain: 0.5 }); cue(w6 - 0.05, 'stamp', { gain: 0.8 }); cue(w6 + 0.1, 'sparkle', { gain: 0.5 }); }

  // ── 11 · L6 "രണ്ടും അധിവർഷമല്ല": two Februaries, both stop at 28 ───────────────────────────────────
  { const st = cut(6), w0 = W(6, 0), w1 = W(6, 1);
    sh('H', 'S11', st, 'FEB 2021 and FEB 2027: both stop at 28 days; stamp: not a leap year', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'smug', { look: [0.2, 0.2] });
      go(trk(AP[0], 1.58, -3.7, 2.4, 2.0, 0.58, 40, 0.3, 0.2), k, { aperture: 0.002, maxblur: 0.012 });
      monthCard(290, 470, 380, 2021, 1, pop(t, w0 - 0.05, 0.3), { aged: true, rot: -0.04 }); monthCard(790, 470, 380, 2027, 1, pop(t, w0 + 0.05, 0.3), { rot: 0.04 });
      chip('28', 290, 800, GREEN, pop(t, w0 + 0.1, 0.28), 110); chip('28', 790, 800, GREEN, pop(t, w0 + 0.15, 0.28), 110);
      stampML('\u0d05\u0d27\u0d3f\u0d35\u0d7c\u0d37\u0d02 \u0d05\u0d32\u0d4d\u0d32', 540, 175, -0.05, pop(t, w1 - 0.05, 0.28), RED, 84);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w0 - 0.05, 'pop', { gain: 0.5 }); cue(w0 + 0.1, 'pop', { gain: 0.5 }); cue(w1 - 0.05, 'stamp', { gain: 0.8 }); }

  // ── 12 · L7 "അതുകൊണ്ട് ഓരോ തീയതിയും ഒരേ ദിവസം വരും!": the two pages slide together and match ───────────────
  { const st = cut(7), w3 = W(7, 3), w4 = W(7, 4);
    sh('H', 'S12', st, 'the two January pages slide into each other and match exactly: a big = sign, sparkles', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'happy', { look: [0.3, 0.2], armR: [96, -40], talk: talk(t, t < W(7, 5, 'e')) * 0.6 });
      go(trk(AP[0], 1.58, -3.7, 2.4, 2.0, 0.58, 40, 0.3, 0.2), k, { aperture: 0.002, maxblur: 0.012 });
      const m = eio(R(w3 - 0.3, w4 + 0.15, t));
      monthCard(lerp(290, 540, m), 450, 380, 2021, 0, 1, { aged: true, fri: true, rot: lerp(-0.04, 0, m) }); monthCard(lerp(790, 540, m), 450, 380, 2027, 0, 1, { fri: true, rot: lerp(0.04, 0, m) });
      equals(540, 800, pop(t, w4 + 0.1, 0.3), t); chip('\u0d12\u0d30\u0d47 \u0d26\u0d3f\u0d35\u0d38\u0d02', 540, 190, GREEN, pop(t, w3 - 0.05, 0.28), 90);
      sparkles(540, 450, pop(t, w4 + 0.2, 0.3) * 0.9, t, 9, 360);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w3 - 0.1, 'slide', { gain: 0.5 }); cue(w4 + 0.1, 'boing', { gain: 0.6 }); cue(w4 + 0.15, 'sparkle', { gain: 0.6 }); }

  // ── 13 · L8 "ഉണ്ണി ഓരോ മാസവും നോക്കി": Unni checks all twelve months ───────────────────────────────
  { const st = cut(8), wm = W(8, 1);
    sh('H', 'S13', st, 'Unni flips through the months comparing; two small month pages flip JAN..DEC with a tick', (lt, d, t, k) => {
      placeH({ U: UP });
      unni(t, 'neutral', { look: [Math.sin(t * 5) * 0.7, 0.4], lean: Math.sin(t * 5) * 4, armR: [100 + Math.sin(t * 9) * 8, 20] });
      go(trk(0.95, 1.2, -3.3, 2.4, 2.0, 0.64, 36, 0.1, -0.1), k);
      const mi = Math.min(11, Math.floor(Math.max(0, t - wm) / 0.15));
      if (t > wm - 0.1) { monthCard(300, 470, 330, 2021, mi, pop(t, wm - 0.1, 0.25), { aged: true, rot: -0.05 }); monthCard(780, 470, 330, 2027, mi, pop(t, wm - 0.05, 0.25), { rot: 0.05 }); tick(540, 470, 1.1, pop(t, wm + 0.1, 0.2)); }
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 12; i++) cue(wm + i * 0.15, 'tock', { gain: 0.22 }); }

  // ── 14 · L8 "ഒരു തീയതിയും തെറ്റിയില്ല!": a big green tick, 12 / 12 ───────────────────────────────────────────────
  { const st = wt(8, 4), w4 = W(8, 4), w6 = W(8, 6);
    sh('H', 'S14', st, 'Unni cheers, a huge tick and 12 / 12', (lt, d, t, k) => {
      placeH({ U: UP });
      unni(t, 'happy', { look: [0.3, 0.3], armL: [150, 10], armR: [150, 10], bob: -Math.abs(Math.sin((t - st) * 8)) * 10, talk: talk(t, true) * 0.5 });
      go(trk(0.95, 1.2, -3.3, 2.0, 1.7, 0.62, 36, 0.0, 0.0), k);
      tick(540, 450, 3.0, pop(t, w4, 0.3)); chip('12 / 12', 540, 760, GREEN, pop(t, w6 - 0.05, 0.28), 130); sparkles(540, 450, pop(t, w4 + 0.1, 0.3), t, 9, 330);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w4, 'ding', { gain: 0.7 }); cue(w6 - 0.05, 'pop', { gain: 0.5 }); cue(w6 + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 15 · L9 "വിശേഷദിവസങ്ങൾ മാത്രം പേന കൊണ്ട് തിരുത്തണം": a pen ring on a festival day ─────────────────────
  { const st = cut(9), w0 = W(9, 0), w2 = W(9, 2), w4 = W(9, 4);
    sh('H', 'S15', st, 'Appooppan with a red pen at the calendar; a page with a hand-drawn ring: festival days must be fixed by pen', (lt, d, t, k) => {
      placeH({ A: AP });
      const wr = t > w2 - 0.1;
      appu(t, 'smug', { look: [0.3, 0.5], armR: [wr ? 100 + Math.sin(t * 14) * 6 : 70, wr ? -50 : 20], holdR: penProp, v: 'pen' });
      go(CS([0.2, 1.4, -1.7], [0.0, 1.35, -1.3], [-0.2, 1.4, -3.9], [-0.3, 1.4, -3.8], 40), k, { aperture: 0.002, maxblur: 0.012 });
      chip('\u0d35\u0d3f\u0d36\u0d47\u0d37\u0d26\u0d3f\u0d35\u0d38\u0d02', 540, 280, '#7A2E2E', pop(t, w0 - 0.05, 0.3), 100);
      monthCard(540, 720, 420, 2027, 7, pop(t, w0 + 0.1, 0.3), { rot: 0.03, ring: [21, R(w2, w4, t)] });
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w0 - 0.05, 'pop', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(w2 + i * 0.15, 'tock', { gain: 0.18 }); cue(w4, 'ding', { gain: 0.4 }); }

  // ── 16 · L10 "അപ്പോഴേക്കും ഷാജി ഓടി വന്നു": Shaji sprints in with a rolled-up calendar ─────────────────────────────
  { const st = cut(10);
    sh('H', 'S16', st, 'low front: Shaji runs up the veranda with a rolled calendar, Appooppan and Unni startled behind', (lt, d, t, k, blit, kr) => {
      const x = lerp(4.2, 0.9, eo(clamp(kr * 1.3)));
      placeH({ A: [-1.0, 0, -3.7], U: [-0.2, 0, -3.5], J: [x, 0, -2.3] });
      appu(t, 'shock', { look: [0.7, 0] }); unni(t, 'shock', { look: [0.8, 0] });
      SJh.set({ mood: 'happy', legs: kr < 0.78 ? 'run' : 'stand', phase: t * 13, armL: [30, 30], armR: [100, 20], holdR: rollProp, v: 'roll', look: [-0.6, 0], talk: talk(t, true), blink: blink(t, 0.3) });
      go(CS([-0.3, 0.8, 0.6], [0.6, 1.0, 0.1], [1.4, 1.0, -2.3], [0.6, 1.1, -2.9], 46), k);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 5; i++) cue(st + 0.1 + i * 0.28, 'tock', { gain: 0.25 }); cue(st + 1.5, 'boing', { gain: 0.4 }); }

  // ── 17 · L11 "അപ്പൂപ്പാ, ഈ വർഷത്തെ കലണ്ടറിൽ": Shaji, beaming, about to unroll it ───────────────────────────────────
  { const st = cut(11);
    sh('H', 'S17', st, 'two-shot: Shaji beaming with the roll, Appooppan suspicious', (lt, d, t, k) => {
      placeH({ A: [-0.45, 0, -3.5], J: [0.5, 0, -3.3] });
      appu(t, 'worried', { look: [0.5, 0.2] });
      SJh.set({ mood: 'happy', legs: 'stand', armL: [14, 8], armR: [100, 20], holdR: rollProp, v: 'roll', look: [-0.5, 0.1], talk: talk(t, t < W(11, 4)), blink: blink(t, 0.8), bob: Math.sin(t * 6) * 3 });
      go(CS([0.05, 1.45, -0.3], [0.0, 1.45, -0.9], [0.0, 1.3, -3.5], [0.0, 1.3, -3.5], 52), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); }

  // ── 18 · L11 "അപ്പൂപ്പന്റെ ഫോട്ടോയാണ്!": the calendar opens: Appooppan's face on the page ────────────────────────────
  { const st = wt(11, 4), w4 = W(11, 4), w5 = W(11, 5);
    sh('H', 'S18', st, 'the reveal: a big photo calendar with Appooppan beaming; Appooppan stunned behind it', (lt, d, t, k) => {
      placeH({ A: [-0.45, 0, -3.5], J: [0.5, 0, -3.3] });
      appu(t, 'shock', { look: [0.2, 0.1], sweat: 1 }); SJh.set({ mood: 'laugh', legs: 'stand', armL: [14, 8], armR: [14, 8], look: [-0.5, 0.1], blink: 0, bob: Math.sin(t * 7) * 3 });
      go(CS([0.05, 1.45, -0.3], [0.0, 1.45, -0.7], [0.0, 1.3, -3.5], [0.0, 1.3, -3.5], 52), k);
      burst(540, 560, pop(t, w4, 0.3) * 0.9, t, '#FFE27A'); faceCard(540, 560, 560, 'appu', 'JAN', 2027, pop(t, w4 - 0.05, 0.32), -0.03 + Math.sin(t * 3) * 0.01);
      sparkles(540, 560, pop(t, w5, 0.3), t, 10, 420);
    });
    cue(st, 'whoosh', { gain: 0.35 }); cue(w4 - 0.05, 'boing', { gain: 0.7 }); cue(w4, 'sparkle', { gain: 0.7 }); cue(w5 + 0.1, 'ding', { gain: 0.5 }); }

  // ── 19 · L12 "നാല്പതു വർഷമായി എന്റെ കടയിലെ ഏറ്റവും പഴയ കസ്റ്റമർ!": Shaji, proud ──────────────────────────────────────
  { const st = cut(12), w0 = W(12, 0), w5 = W(12, 5);
    sh('H', 'S19', st, 'close on Shaji, hand on heart: 40 YEARS and an OLDEST CUSTOMER rosette pops', (lt, d, t, k) => {
      placeH({ J: [0.5, 0, -3.3] });
      SJh.set({ mood: 'proud', legs: 'stand', armL: [14, 8], armR: [88, 100], look: [-0.2, 0.2], blink: blink(t, 0.8), talk: talk(t, true) * 0.6, bob: Math.sin(t * 4) * 2 });
      go(trk(0.5, 1.58, -3.3, 2.3, 1.75, 0.58, 36, 0.1, -0.1), k);
      chip('40 \u0d35\u0d7c\u0d37\u0d02', 540, 200, '#2E5CA8', pop(t, w0 - 0.05, 0.3), 110);
      const kk = pop(t, w5, 0.3);
      if (kk > 0.01) { ctx.save(); ctx.translate(540, 1000); ctx.scale(kk, kk); ctx.rotate(-0.06); ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF6DC'; ctx.beginPath(); ctx.arc(0, 0, 112, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = ML(900, 54); ctx.fillText('\u0d2a\u0d34\u0d2f', 0, -34); ctx.fillText('\u0d15\u0d38\u0d4d\u0d31\u0d4d\u0d31\u0d2e\u0d7c', 0, 30); ctx.restore(); }
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w0 - 0.05, 'pop', { gain: 0.5 }); cue(w5, 'pop', { gain: 0.5 }); cue(w5 + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 20 · L13 "അപ്പൂപ്പൻ ഞെട്ടി": Appooppan's shock, a punch-in ────────────────────────────────────────────────────────
  { const st = cut(13), w1 = W(13, 1);
    sh('H', 'S20', st, 'close-up: Appooppan freezes in shock, sweat drops, a quick punch-in', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'shock', { look: [0, 0], sweat: 1 });
      go(trk(AP[0], 1.58, -3.7, 2.4, 1.6, 0.5, 36, 0, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w1, 'boing', { gain: 0.6 }); }

  // ── 21 · L13 "ഓരോ വീട്ടിലും ഞാൻ പന്ത്രണ്ടു മാസം തൂങ്ങുമല്ലോ!": twelve of him, one per month ─────────────────────────────────
  { const st = wt(13, 2), w5 = W(13, 5), w7 = W(13, 7);
    sh('H', 'S21', st, 'his nightmare: twelve photo calendars, one per month, all with Appooppan, pop onto the screen', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'worried', { look: [0.3, 0.2], sweat: 1, talk: talk(t, t < W(13, 7, 'e')) * 0.6 });
      go(trk(AP[0], 1.58, -3.7, 2.4, 2.0, 0.62, 36, 0, 0), k, { aperture: 0.002, maxblur: 0.012 });
      const m0 = w5 - 0.1;
      for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), t0 = m0 + i * 0.1; faceCard(150 + c * 260, 320 + r * 340, 220, 'appu', MN[i].slice(0, 3), 2027, pop(t, t0, 0.25), (rnd(i) - 0.5) * 0.12); }
      chip('12 \u0d2e\u0d3e\u0d38\u0d02', 540, 1180, RED, pop(t, w5, 0.3), 100);
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 12; i++) cue(w5 - 0.1 + i * 0.1, 'pop', { gain: 0.3 }); cue(w7, 'boing', { gain: 0.5 }); }

  // ── 22 · L14 "പിന്നെ പതുക്കെ ചോദിച്ചു": Appooppan leans in, sly ──────────────────────────────────────────────────────
  { const st = cut(14), wq = W(14, 2);
    sh('H', 'S22', st, 'close-up: Appooppan leans in sideways, eyes darting, sly and hopeful', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'sly', { look: [0.7 * Math.sin(t * 3), 0.2], lean: 6, talk: talk(t, t > wq - 0.1 && t < W(14, 2, 'e')) * 0.5 });
      go(trk(AP[0], 1.58, -3.7, 2.0, 1.5, 0.5, 36, 0.15, 0.05), k);
    });
    cue(st, 'whoosh', { gain: 0.25 }); }

  // ── 23 · L14 "ഫ്രീ അല്ലേ? ഒരെണ്ണം എടുക്കട്ടെ?": hand out, hopeful; Shaji bursts out laughing ───────────────────────────────
  { const st = wt(14, 3), w3 = W(14, 3), w5 = W(14, 5);
    sh('H', 'S23', st, 'two-shot: Appooppan holds out a hopeful hand: FREE? ; Shaji bursts out laughing', (lt, d, t, k) => {
      placeH({ A: [-0.45, 0, -3.5], J: [0.5, 0, -3.3] });
      appu(t, 'sly', { look: [0.6, 0.1], armR: [96 + Math.sin(t * 8) * 6, 10], talk: talk(t, t < W(14, 6, 'e')) * 0.7 });
      SJh.set({ mood: 'laugh', legs: 'stand', armL: [60, 40], armR: [60, 40], look: [-0.4, 0.2], blink: 0, bob: Math.sin(t * 15) * 4 });
      go(CS([0.05, 1.45, -0.3], [0.0, 1.45, -0.8], [0.0, 1.3, -3.5], [0.0, 1.3, -3.5], 52), k);
      chip('\u0d2b\u0d4d\u0d30\u0d40?', 540, 270, RED, pop(t, w3 - 0.05, 0.3), 130); sparkles(540, 600, pop(t, w5, 0.3) * 0.8, t, 8, 300);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w3 - 0.05, 'pop', { gain: 0.6 }); cue(w5 + 0.1, 'boing', { gain: 0.4 }); cue(w5 + 0.4, 'sparkle', { gain: 0.5 }); }

  // ── 24 · L15 "അടുത്ത വർഷത്തെ കലണ്ടർ ഇപ്പോൾ": loop of shot 1: macro on the wall calendar, pulling back ─────────────────────
  { const st = cut(15);
    sh('H', 'S24', st, 'loop of shot 1: macro on the old calendar, pulling back to Appooppan holding the NEW face calendar', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'proud', { look: [-0.3, 0.3], armR: [96, -40], armL: [90, -20], holdL: calNewProp, v: 'new' });
      go(CS([0.45, 1.78, -3.05], [0.1, 1.5, -0.4], [0.15, 1.74, -4.33], [-0.25, 1.25, -4.0], 42), k);
    });
    cue(st, 'whoosh', { gain: 0.35 }); }

  // ── 25 · L15 "അപ്പൂപ്പന്റെ കയ്യിൽ രണ്ടെണ്ണം!": two calendars held up, a big 2 ──────────────────────────────────────────────
  { const st = wt(15, 4), w6 = W(15, 6), we = W(15, 6, 'e');
    sh('H', 'S25', st, 'Appooppan holds the old one in his right hand and the new face calendar in his left, a big 2; pull back, warm light', (lt, d, t, k) => {
      placeH({ A: AP });
      appu(t, 'laugh', { look: [0.2, 0.2], armR: [100 + Math.sin(t * 5) * 4, -30], armL: [100 + Math.sin(t * 5 + 1) * 4, -30], holdR: calOldProp, holdL: calNewProp, v: 'two', bob: Math.sin(t * 9) * 2 });
      go(trk(AP[0], 1.45, -3.7, 2.4, 3.3, 0.55, 42, 0.2, 0.4), k);
      shoutML('2', 540, 320, pop(t, w6 - 0.05, 0.3), '#FFD43B', 300, -0.04); sparkles(540, 340, pop(t, w6, 0.3), t, 9, 380);
      warm(0.6 * clamp((t - st) / 2.0), '255,150,70');
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w6 - 0.05, 'boing', { gain: 0.7 }); cue(w6 + 0.05, 'sparkle', { gain: 0.7 }); cue(we + 0.1, 'ding', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
