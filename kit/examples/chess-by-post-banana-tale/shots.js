// THE CARD THAT PLAYS CHESS: a Malayalam lane-B Banana Tale (Tall Tale 3D look). Original fiction.
// Appooppan and his friend Mathachan have played one chess game by New Year card for thirty years, one move a year; Appooppan has a winning move and never plays it.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i; W(i, k) = start of the k-th word of line i.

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
function heart(x, y, s, col = '#E8466B') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(0, 30); ctx.bezierCurveTo(-70, -10, -40, -70, 0, -30); ctx.bezierCurveTo(40, -70, 70, -10, 0, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function hearts(cx, cy, k, t, n = 7) {
  if (k <= 0.01) return; for (let i = 0; i < n; i++) { const u = (t * 0.55 + i / n) % 1, x = cx + Math.sin(i * 2.7 + t) * 230 + (i - n / 2) * 18, y = cy - u * 520; ctx.globalAlpha = k * (1 - u * 0.8); heart(x, y, 0.5 + (i % 3) * 0.2, i % 2 ? '#E8466B' : '#FF8FA8'); } ctx.globalAlpha = 1;
}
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


// ── fonts and ink colours ────────────────────────────────────────────────────────────────────────────
const ML = (wt, s) => `${wt} ${s}px NotoML, Inter`;
const INKB = '#1F3C94', INKG = '#1B7A4A', INKR = '#B0262E';
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MOVES = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O', 'h3', 'Nb8', 'd4', 'Nbd7', 'c4', 'c6', 'cxb5', 'axb5', 'Nc3', 'Bb7', 'Bg5', 'b4', 'Nb1', 'h6'];

function starPath(r, inner = 0.45) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * inner : r, a = (i / 10) * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
// text that is "written" by a left-to-right wipe (safe for Malayalam, no half letters)
function wipeText(text, x, y, font, col, f) {
  if (f <= 0.001) return; ctx.save(); ctx.font = font; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; const w = ctx.measureText(text).width;
  ctx.beginPath(); ctx.rect(x - 8, y - 90, (w + 16) * clamp(f), 150); ctx.clip(); ctx.fillStyle = col; ctx.fillText(text, x, y + Math.sin(x * 0.7 + y) * 1.2); ctx.restore();
}
function shoutML(text, x, y, k, col = '#FFD43B', size = 150, rot = 0) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.font = ML(900, size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 0); ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
}
// the red New Year card, front face (glitter, gold border, big star)
function cardFront(cx, cy, w, h, rot, k, t = 0) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 20, w, h, 22); ctx.fill();
  const gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#DE3C4C'); gr.addColorStop(1, '#A81E32');
  ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#F2C230'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2 + 26, -h / 2 + 26, w - 52, h - 52, 14); ctx.stroke();
  for (let i = 0; i < 28; i++) { const a = rnd(i * 3.1), b = rnd(i * 7.7), tw = 0.5 + 0.5 * Math.sin(t * 6 + i * 2.1); ctx.globalAlpha = 0.3 + 0.7 * tw; ctx.fillStyle = i % 3 ? '#FFE27A' : '#FFFFFF'; ctx.beginPath(); ctx.arc(-w / 2 + 50 + a * (w - 100), -h / 2 + 50 + b * (h - 100), 4 + (i % 3) * 2, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.save(); ctx.translate(0, -h * 0.14); ctx.rotate(Math.sin(t * 2) * 0.05); starPath(h * 0.2); ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${w * 0.17}px Inter`; ctx.strokeText('HAPPY', 0, h * 0.2); ctx.fillText('HAPPY', 0, h * 0.2);
  ctx.font = `900 ${w * 0.145}px Inter`; ctx.strokeText('NEW YEAR', 0, h * 0.2 + w * 0.2); ctx.fillText('NEW YEAR', 0, h * 0.2 + w * 0.2);
  ctx.restore();
}
// the inside of the card: thirty years of moves, blue = Appooppan, green = Mathachan; rows = how many rows are written (fractions allowed);
// o.msg = [r0, r1] reveal of Mathachan's last message in the box at the bottom
function cardBack(cx, cy, w, h, rot, k, o = {}) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -h / 2 + 20, w, h, 22); ctx.fill();
  ctx.fillStyle = '#FBF4DF'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,120,60,0.45)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -h / 2 + 100); ctx.lineTo(0, -h / 2 + 100 + 15 * 46); ctx.stroke();
  ctx.fillStyle = '#C8283A'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 84, [22, 22, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFE27A'; ctx.font = '900 48px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1996  \u2192  2025', 0, -h / 2 + 44);
  const rows = o.rows ?? 30;
  for (let i = 0; i < 30; i++) {
    const f = clamp(rows - i); if (f <= 0) continue; const col = i % 2 ? INKG : INKB, x = -w / 2 + 34 + (i < 15 ? 0 : w / 2), y = -h / 2 + 140 + (i % 15) * 46;
    wipeText(`${1996 + i}  ${MOVES[i]}`, x, y, 'italic 700 31px Caladea, Inter, serif', col, f);
  }
  if (o.msg) {                        // the box at the bottom: Mathachan's last line
    const by = -h / 2 + 100 + 15 * 46 + 26, bh = h / 2 - 28 - by;
    ctx.strokeStyle = INKR; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.roundRect(-w / 2 + 30, by, w - 60, bh, 16); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = INKR; ctx.font = '900 32px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; if (o.msg[0] > 0) ctx.fillText('2026', -w / 2 + 52, by + 40);
    const l1 = '\u0d1e\u0d3e\u0d7b \u0d35\u0d46\u0d31\u0d41\u0d24\u0d46 \u0d24\u0d4b\u0d31\u0d4d\u0d31\u0d41\u0d24\u0d28\u0d4d\u0d28\u0d24\u0d3e\u0d23\u0d46\u0d28\u0d4d\u0d28\u0d4d';
    const l2 = '\u0d28\u0d3f\u0d28\u0d15\u0d4d\u0d15\u0d31\u0d3f\u0d2f\u0d3e\u0d02, \u0d05\u0d32\u0d4d\u0d32\u0d47?  ;)';
    wipeText(l1, -w / 2 + 52, by + bh * 0.52, ML(700, 50), INKR, o.msg[0]); wipeText(l2, -w / 2 + 52, by + bh * 0.82, ML(700, 50), INKR, o.msg[1]);
  } else if (o.newRow) {              // a single new line being written below the filled rows (S05)
    const i = Math.floor(rows); const x = -w / 2 + 34 + (i < 15 ? 0 : w / 2), y = -h / 2 + 140 + (i % 15) * 46;
    wipeText(`2026  ${o.newRow[0]}`, x, y, 'italic 700 31px Caladea, Inter, serif', INKB, o.newRow[1]);
  }
  ctx.restore();
}
// flip between front (fp 0) and back (fp 1) of the card: a quick scale-X turn
function cardFlip(cx, cy, w, h, rot, k, fp, t, o) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k);
  const sx = Math.max(0.03, Math.abs(Math.cos(clamp(fp) * Math.PI))); ctx.scale(sx, 1);
  if (fp < 0.5) cardFront(0, 0, w, h, 0, 1, t); else cardBack(0, 0, w, h, 0, 1, o);
  ctx.restore();
}
// a wall calendar whose leaves flip from DEC 2026 to DEC 2027 (p 0..1)
function calFlip(cx, cy, p, k = 1) {
  if (k <= 0.01) return; const n = 13, idx = Math.min(n - 1, Math.floor(clamp(p) * n)), fr = clamp(p) * n - idx, bi = idx < n - 1 ? idx + 1 : idx, mi = (11 + bi) % 12, yr = 2026 + Math.floor((11 + bi) / 12), lmi = (11 + idx) % 12, lyr = 2026 + Math.floor((11 + idx) / 12);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-300 + 14, -330 + 20, 600, 700, 26); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-300, -330, 600, 700, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#C0392B'; ctx.beginPath(); ctx.roundRect(-300, -330, 600, 170, [26, 26, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(MONTHS[mi], 0, -245);
  ctx.fillStyle = INK; ctx.font = '900 200px Inter'; ctx.fillText(String(yr), 0, 40);
  ctx.fillStyle = '#9B958A'; ctx.font = '900 44px Inter'; ctx.fillText(idx === n - 1 ? 'ONE YEAR LATER' : '...', 0, 230);
  // the leaf being torn off: hinged at the top, shrinking downwards
  if (idx < n - 1) { ctx.save(); ctx.translate(0, -330); ctx.scale(1, Math.max(0.02, 1 - fr)); ctx.fillStyle = '#F7EEDA'; ctx.beginPath(); ctx.roundRect(-300, 0, 600, 700, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C0392B'; ctx.beginPath(); ctx.roundRect(-300, 0, 600, 170, [26, 26, 0, 0]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(MONTHS[lmi], 0, 85); ctx.fillStyle = INK; ctx.font = '900 200px Inter'; ctx.fillText(String(lyr), 0, 370); ctx.restore(); }
  ctx.restore();
}
// a small year leaf (S14: "three years")
function yearLeaf(cx, cy, yr, k, rot = 0) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k); ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-150 + 8, -110 + 12, 300, 240, 18); ctx.fill();
  ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-150, -110, 300, 240, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#C0392B'; ctx.beginPath(); ctx.roundRect(-150, -110, 300, 70, [18, 18, 0, 0]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = '900 118px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(yr), 0, 50);
  ctx.restore();
}
// dotted route from home to Kottayam with the card riding along it (p 0..1)
function routeMap(p, t) {
  const x0 = 200, y0 = 470, x1 = 880, y1 = 470, cx = 540, cy = 170, at = (u) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1];
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 12; ctx.setLineDash([2, 26]);
  ctx.beginPath(); for (let i = 0; i <= 40 * clamp(p); i++) { const [x, y] = at(i / 40); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  chip('\u0d07\u0d35\u0d3f\u0d1f\u0d46', 240, 560, '#3C8FD9', 1, 70); chip('\u0d15\u0d4b\u0d1f\u0d4d\u0d1f\u0d2f\u0d02', 850, 560, GREEN, clamp((p - 0.7) / 0.3), 70);
  const [sx, sy] = at(clamp(p)); ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.3 + p * 0.6 + Math.sin(t * 8) * 0.06); ctx.lineJoin = 'round';
  ctx.fillStyle = '#C8283A'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-40, -54, 80, 108, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F2C230'; ctx.save(); ctx.translate(0, -4); starPath(24); ctx.fill(); ctx.restore(); ctx.restore();
}
// "no card any more": a little pillar box with a red slash
function noPostbox(x, y, s, k) {
  if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(8, 14, 130, 0, 7); ctx.fill(); ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#C8282A'; ctx.beginPath(); ctx.roundRect(-44, -66, 88, 130, [44, 44, 8, 8]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1B1722'; ctx.fillRect(-26, -30, 52, 10);
  ctx.strokeStyle = RED; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 0, 118, -2.4, 3.9); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-84, -84); ctx.lineTo(84, 84); ctx.stroke(); ctx.restore();
}
// big arrow between two screen points (p 0..1 how far it has been drawn)
function arrow(x0, y0, x1, y1, p, col = '#FF3B3B', wd = 34) {
  if (p <= 0.01) return; const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx), L2 = len * clamp(p);
  ctx.save(); ctx.translate(x0, y0); ctx.rotate(a); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  [[INK, wd + 20], [col, wd]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(0, L2 - 40), 0); ctx.stroke(); });
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(L2 + 18, 0); ctx.lineTo(L2 - 62, -52); ctx.lineTo(L2 - 62, 52); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}
function ring(x, y, r, k, col = '#FFD43B') { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore(); }
const warm = (a, col = '255,170,60') => { if (a <= 0.01) return; ctx.save(); ctx.fillStyle = `rgba(${col},${0.22 * a})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };

// ── held props ───────────────────────────────────────────────────────────────────────────────────────
const cardProp = function cardProp(g, x, y) {
  g.save(); g.translate(x, y - 64); g.rotate(-0.12); g.fillStyle = '#C8283A'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-52, -70, 104, 140, 6); g.fill(); g.stroke();
  g.strokeStyle = '#F2C230'; g.lineWidth = 4; g.beginPath(); g.roundRect(-42, -60, 84, 120, 4); g.stroke();
  g.fillStyle = '#F2C230'; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 11 : 25, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * rr, -6 + Math.sin(a) * rr); } g.closePath(); g.fill(); g.restore();
};
const penProp = function penProp(g, x, y) {
  g.save(); g.translate(x, y - 30); g.rotate(-0.6); g.fillStyle = INKB; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-7, -78, 14, 104, 5); g.fill(); g.stroke();
  g.fillStyle = '#E8E4D6'; g.beginPath(); g.moveTo(-7, 26); g.lineTo(7, 26); g.lineTo(0, 46); g.closePath(); g.fill(); g.stroke(); g.restore();
};
const sackProp = function sackProp(g, x, y) {
  g.save(); g.translate(x, y); g.fillStyle = '#8F7C54'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-74, -128, 148, 128, 16); g.fill(); g.stroke();
  g.fillStyle = '#A8946A'; g.beginPath(); g.roundRect(-74, -128, 148, 52, [16, 16, 4, 4]); g.fill(); g.stroke(); g.fillStyle = '#F2C230'; g.fillRect(-12, -90, 24, 20);
  g.fillStyle = '#FFFDF4'; [[-30, -48], [8, -52], [34, -44]].forEach(([ex, ey], i) => { g.save(); g.translate(ex, ey); g.rotate(-0.2 + i * 0.2); g.fillRect(-14, -9, 28, 18); g.strokeRect(-14, -9, 28, 18); g.restore(); }); g.restore();
};

// ── the cast (original; recorded in kit/posted.json "cast") ──────────────────────────────────────────
const SLIP = '#2F6FD0';
const LOOK = {
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'], mustacheCol: '#B8B8C2', head: '#EDBF93', shoeCol: SLIP },
  unni: { body: '#F4F1E8', hat: 'crop', hatCol: '#1B1722', kid: true, neck: 'tie', neckCol: '#2E5CA8', extra: ['blush'], head: '#E8B58A' },
  mathu: { body: '#F1E8D2', pattern: 'vest', patCol: '#7A2E2E', hat: 'cap', hatCol: '#5E4630', neck: 'bowtie', neckCol: '#2E7D5A', extra: ['mustache', 'blush'], mustacheCol: '#F4F1E8', head: '#DDA77C' },
  post: { body: '#B8A57C', hat: 'mailcap', hatCol: '#8F7A52', neck: 'collar', neckCol: '#F2E6CF', extra: ['mustache', 'blush'], mustacheCol: '#1B1722', head: '#D9A079' },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// ── chess pieces (lathe-turned, cartoon sized) ───────────────────────────────────────────────────────
const lathe = (pts, m) => { const me = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 16), m); me.castShadow = me.receiveShadow = true; return me; };
function piece(type, white) {
  const m = WD.mat({ color: white ? '#F6EBCB' : '#3B2A26', roughness: 0.55 }), g = new THREE.Group();
  const add = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const sph = (r, y, sy = 1) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); s.scale.y = sy; return add(s, 0, y); };
  const bx = (w, h, d, x, y, z, rot = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.rotation.z = rot; return add(b, x, y, z); };
  if (type === 'p') { g.add(lathe([[0, 0], [0.032, 0], [0.034, 0.008], [0.026, 0.016], [0.014, 0.034], [0.019, 0.046], [0.026, 0.05], [0, 0.05]], m)); sph(0.023, 0.064); }
  if (type === 'r') { g.add(lathe([[0, 0], [0.034, 0], [0.036, 0.01], [0.026, 0.022], [0.024, 0.058], [0.034, 0.064], [0.034, 0.088], [0, 0.088]], m)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => bx(0.014, 0.016, 0.014, a * 0.022, 0.096, b * 0.022)); }
  if (type === 'b') { g.add(lathe([[0, 0], [0.034, 0], [0.036, 0.01], [0.024, 0.022], [0.014, 0.05], [0.026, 0.058], [0.02, 0.066], [0, 0.066]], m)); sph(0.02, 0.088, 1.45); sph(0.007, 0.118); }
  if (type === 'n') { g.add(lathe([[0, 0], [0.034, 0], [0.036, 0.01], [0.026, 0.02], [0.024, 0.036], [0, 0.036]], m)); bx(0.03, 0.062, 0.034, 0, 0.066, 0, -0.18); bx(0.028, 0.022, 0.04, 0, 0.08, white ? -0.03 : 0.03, 0); bx(0.01, 0.02, 0.01, 0, 0.1, 0.0); }
  if (type === 'q') { g.add(lathe([[0, 0], [0.036, 0], [0.038, 0.01], [0.026, 0.022], [0.014, 0.06], [0.026, 0.07], [0.032, 0.086], [0, 0.086]], m)); const cr = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.03, 8), m); add(cr, 0, 0.102); sph(0.011, 0.124); }
  if (type === 'k') { g.add(lathe([[0, 0], [0.036, 0], [0.038, 0.01], [0.026, 0.022], [0.014, 0.06], [0.026, 0.07], [0.032, 0.09], [0, 0.09]], m)); bx(0.009, 0.034, 0.009, 0, 0.11, 0); bx(0.026, 0.009, 0.009, 0, 0.114, 0); }
  g.scale.setScalar(1.25); return g;
}
const SQ = 0.08;
const sqLocal = (f, r) => [(3.5 - f) * SQ, (r - 3.5) * SQ];            // file a..h = 0..7 (a is on the camera's right), rank 1..8 = 0..7 (rank 1 is the far side)
const FILES = 'abcdefgh';
const START = { Kg1: ['k', 1, 'g1'], Qd1: ['q', 1, 'd1'], Re1: ['r', 1, 'e1'], Bc4: ['b', 1, 'c4'], Nf3: ['n', 1, 'f3'], a2: ['p', 1, 'a2'], b2: ['p', 1, 'b2'], f2: ['p', 1, 'f2'], g2: ['p', 1, 'g2'], h2: ['p', 1, 'h2'],
  kg8: ['k', 0, 'g8'], nc6: ['n', 0, 'c6'], bc8: ['b', 0, 'c8'], a7: ['p', 0, 'a7'], b6: ['p', 0, 'b6'], f7: ['p', 0, 'f7'], g7: ['p', 0, 'g7'], h7: ['p', 0, 'h7'] };
const sqName = (s) => [FILES.indexOf(s[0]), +s[1] - 1];

// ── a Kerala veranda with a chess table; o.postbox adds the red pillar box at the gate ───────────────
const BX = 0, BY = 0.73, BZ = -2.75;               // board centre (world)
function veranda(E, P, o = {}) {
  const sc = new THREE.Scene();
  WD.sky(sc, { top: P.skyTop, horizon: P.skyHor });
  WD.sunlight(sc, E, { col: P.sun, i: 2.6, pos: P.sunPos, target: [0, 0, -2.4], box: 7.5, sky: '#CFE6FF', ground: '#D9A070', hemi: 1.25 });
  WD.clouds(sc, [[-30, 24, -90, 15], [25, 30, -100, 18], [60, 20, -80, 11], [-60, 28, -70, 12]], P.cloud);
  WD.hills(sc, { z: -62 });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), WD.mat({ map: WD.T.grass(P.grass, [60, 60]) })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; sc.add(grass);
  const lane = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), WD.mat({ map: WD.T.dirt(P.lane, [8, 1], false) })); lane.rotation.x = -Math.PI / 2; lane.position.set(0, 0.0, 3.6); lane.receiveShadow = true; sc.add(lane);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.6), WD.mat({ map: WD.T.dirt('#D9B07A', [1, 2], false) })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.003, -0.35); path.receiveShadow = true; sc.add(path);
  P.trees.forEach(([x, z, h, l, s], i) => { if (P.kind === 'palm' || i % 2 === 0) { const p = palm(h, l, s); p.position.set(x, 0, z); sc.add(p); } else { const tr = WD.tree(1.3 + (i % 3) * 0.2, P.leaf); tr.position.set(x, 0, z); sc.add(tr); } });
  const wallM = WD.mat({ color: P.wall }), trimM = WD.mat({ color: P.trim }), darkM = WD.mat({ color: P.wood }), floorM = WD.mat({ color: P.floor, roughness: 0.6 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.0), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.006, -2.85); floor.receiveShadow = true; sc.add(floor);
  box(6.4, 3.4, 0.14, wallM, 0, 1.7, -4.4, sc);                                             // back wall
  box(0.14, 0.95, 2.9, wallM, -3.1, 0.475, -2.85, sc); box(0.14, 0.95, 2.9, wallM, 3.1, 0.475, -2.85, sc);   // half walls at the sides
  box(0.2, 0.06, 2.9, trimM, -3.1, 0.97, -2.85, sc); box(0.2, 0.06, 2.9, trimM, 3.1, 0.97, -2.85, sc);
  box(6.5, 0.12, 0.2, trimM, 0, 0.06, -4.3, sc);
  box(1.0, 2.1, 0.08, darkM, 2.15, 1.05, -4.31, sc); { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), WD.mat({ color: '#D9B34A', metalness: 0.5 })); kn.position.set(2.51, 1.0, -4.25); sc.add(kn); }
  [-2.0, 2.0].forEach((x) => { box(0.95, 1.05, 0.06, WD.mat({ color: '#243A55' }), x, 1.55, -4.31, sc); box(0.46, 1.05, 0.05, WD.mat({ color: P.shutter }), x - 0.7, 1.55, -4.28, sc); box(0.46, 1.05, 0.05, WD.mat({ color: P.shutter }), x + 0.7, 1.55, -4.28, sc); });
  const roofT = WD.canvasTex('roof-tiles-' + P.roof, 256, 256, (g, w, h) => { g.fillStyle = P.roof; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = r % 2 ? '#00000022' : '#FFFFFF18'; g.beginPath(); g.arc(c * 32 + (r % 2) * 16, r * 32 + 4, 17, 0, Math.PI); g.fill(); } }, [3, 1]);
  const roof = box(6.9, 0.1, 3.5, WD.mat({ map: roofT }), 0, 3.38, -2.9, sc); roof.rotation.x = 0.1;
  box(6.6, 0.18, 0.18, darkM, 0, 3.06, -1.35, sc); [-3.0, 3.0].forEach((x) => box(0.2, 3.1, 0.2, P.pillar ? WD.mat({ color: P.pillar }) : darkM, x, 1.55, -1.35, sc));
  box(6.4, 0.1, 0.4, trimM, 0, 0.05, -1.15, sc);                                             // step
  // table, board
  const tm = WD.mat({ map: WD.T.planks(P.table, [1, 1]) });
  box(1.25, 0.06, 0.95, tm, 0, 0.7, BZ, sc); [[-0.56, -0.4], [0.56, -0.4], [-0.56, 0.4], [0.56, 0.4]].forEach(([dx, dz]) => box(0.07, 0.67, 0.07, darkM, dx, 0.335, BZ + dz, sc)); box(1.1, 0.1, 0.03, darkM, 0, 0.62, BZ + 0.43, sc);
  box(0.56, 0.06, 0.5, WD.mat({ color: P.chair }), 0, 0.40, -3.5, sc); box(0.56, 0.62, 0.06, WD.mat({ color: P.chair }), 0, 0.72, -3.77, sc); [[-0.24, -3.3], [0.24, -3.3], [-0.24, -3.72], [0.24, -3.72]].forEach(([x, z]) => box(0.05, 0.4, 0.05, darkM, x, 0.2, z, sc));
  const bd = new THREE.Group(); bd.position.set(BX, BY, BZ); sc.add(bd);
  box(0.72, 0.03, 0.72, WD.mat({ color: '#5A3A22' }), 0, 0.015, 0, bd);
  const bt = WD.canvasTex('chess-board', 512, 512, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const dark = ((7 - c) + r) % 2 === 0; g.fillStyle = dark ? '#A8683C' : '#EAD6A6'; g.fillRect(c * 64, r * 64, 64, 64); } });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.7 })); top.rotation.x = -Math.PI / 2; top.position.y = 0.031; top.receiveShadow = true; bd.add(top);
  const PC = {};
  Object.entries(START).forEach(([id, [ty, wh, sq]]) => { const pc = piece(ty, !!wh), [f, r] = sqName(sq), [lx, lz] = sqLocal(f, r); pc.position.set(lx, 0.031, lz); pc.userData.home = [lx, lz]; bd.add(pc); PC[id] = pc; });
  // a New Year card and a pen on the table, a hanging star lantern, a wall calendar
  const cardTex = WD.canvasTex('card-top', 256, 192, (g, w, h) => { g.fillStyle = '#C8283A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F2C230'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#F2C230'; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 22 : 50, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } g.fill(); });
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.15), [WD.mat({ color: '#C8283A' }), WD.mat({ color: '#C8283A' }), new THREE.MeshStandardMaterial({ map: cardTex }), WD.mat({ color: '#EFE6CC' }), WD.mat({ color: '#C8283A' }), WD.mat({ color: '#C8283A' })]);
  card.position.set(0.5, 0.737, -2.35); card.rotation.y = 0.35; card.castShadow = true; sc.add(card);
  const star = xmasStar(0.3); star.position.set(-2.1, 2.5, -1.5); sc.add(star); cyl(0.01, 0.01, 0.6, new THREE.MeshBasicMaterial({ color: '#8A6A4A' }), -2.1, 3.0, -1.5, sc, 4);
  { const pl = new THREE.PointLight('#FFC060', 1.8, 4.5, 1.6); pl.position.set(-2.1, 2.3, -1.9); sc.add(pl); }
  { const cal = WD.canvasTex('wall-cal-' + P.name, 256, 320, (g, w, h) => { g.fillStyle = '#FBF4DF'; g.fillRect(0, 0, w, h); g.fillStyle = '#C0392B'; g.fillRect(0, 0, w, 90); g.fillStyle = '#FFFFFF'; g.font = '900 54px Inter'; g.textAlign = 'center'; g.fillText('DEC', w / 2, 66); g.fillStyle = '#1B1722'; g.font = '900 150px Inter'; g.fillText('29', w / 2, 232); g.fillStyle = '#2E7D5A'; g.font = '900 34px Inter'; g.fillText('2026', w / 2, 290); });
    const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), WD.mat({ map: cal })); cm.position.set(1.1, 1.6, -4.22); sc.add(cm); }
  let postbox = null;
  if (o.postbox) {                                   // the red pillar box at the gate
    postbox = new THREE.Group(); postbox.position.set(...o.postbox); sc.add(postbox);
    const red = WD.mat({ color: '#C8282A', roughness: 0.45 });
    cyl(0.23, 0.25, 1.0, red, 0, 0.5, 0, postbox, 20); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.position.y = 1.0; dome.castShadow = true; postbox.add(dome);
    cyl(0.26, 0.26, 0.05, WD.mat({ color: '#1B1722' }), 0, 0.03, 0, postbox, 20);
    box(0.26, 0.05, 0.05, WD.mat({ color: '#1B1722' }), 0, 0.82, 0.235, postbox);
    const lab = WD.canvasTex('post-label', 256, 128, (g, w, h) => { g.fillStyle = '#FFFDF4'; g.fillRect(0, 0, w, h); g.fillStyle = '#C8282A'; g.font = '900 62px NotoML, Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('\u0d24\u0d2a\u0d3e\u0d7d', w / 2, h / 2 + 4); });
    const lm = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), WD.mat({ map: lab })); lm.position.set(0, 0.55, 0.255); postbox.add(lm);
  }
  return { scene: sc, PC, bd, star, card, postbox };
}


export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const W = (i, k, w = 's') => WI(i, k, w);
  const wt = (i, k) => W(i, k) - 0.08;                          // a cut just before word k of line i
  const cam = camera(36);
  const LK = { bloom: 0.12, aperture: 0.001, maxblur: 0.008 };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mixc(from, to, k)); cam.lookAt(at2 ? mixc(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mixc(at, at2, k) : at) });
  };
  const scr = (x, y, z) => { cam.updateMatrixWorld(); const v = V3(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 }; };

  // ── two verandas: Appooppan's (with the red post box at the gate) and Mathachan's in Kottayam ─────────
  const PALA = { name: 'a', skyTop: '#4F9BE0', skyHor: '#FFE6B4', sun: '#FFD9A0', sunPos: [-5, 6, 5], cloud: '#FFF1DC', grass: '#79C25A', lane: '#C98A52', kind: 'palm', leaf: '#4E9A3C',
    trees: [[-6.5, -9, 10, 0.22, 1], [7.5, -10, 11, -0.2, 2], [-11, -15, 10, 0.18, 3], [11.5, -17, 12, -0.15, 4], [3.5, -14, 9, 0.1, 5]],
    wall: '#F2E2B8', trim: '#FFF6DC', wood: '#7A4A2A', floor: '#B4533A', shutter: '#2E7D6B', roof: '#B4472A', pillar: '#8A5A36', table: '#9A6337', chair: '#8A5A36' };
  const PALM = { name: 'm', skyTop: '#5BA6E6', skyHor: '#FFF0C8', sun: '#FFEBB8', sunPos: [5, 6, 5], cloud: '#FFFFFF', grass: '#6FBF5A', lane: '#B97A46', kind: 'mixed', leaf: '#3E8A3A',
    trees: [[-7, -9, 8, 0.15, 6], [6, -8, 9, -0.2, 7], [-12, -14, 10, 0.2, 8], [10, -13, 11, -0.12, 9], [0, -16, 9, 0.1, 10], [-3.5, -7, 9, 0.2, 11]],
    wall: '#F5DC8E', trim: '#FFFFFF', wood: '#4A3A2E', floor: '#9E8F7E', shutter: '#3C6FB6', roof: '#9C4A2E', pillar: '#FFFFFF', table: '#B07A48', chair: '#6B4A2A' };
  const VA = veranda(E, PALA, { postbox: [2.35, 0, -0.8] }), VM = veranda(E, PALM);
  const sc = VA.scene, sc2 = VM.scene, PC = VA.PC, PBX = [2.35, 0, -0.8];

  // ── cast ─────────────────────────────────────────────────────────────────────────────────────────
  const A = person('appu'), U = person('unni', { height: 1.35 }), P1 = person('post'), M = person('mathu'), P2 = person('post');
  sc.add(A.group, U.group, P1.group); sc2.add(M.group, P2.group);
  const PA = [A, U, P1], PMS = [M, P2];
  const placeA = (spec) => [['A', A], ['U', U], ['P', P1]].forEach(([k, p]) => put(p, spec[k] || null));
  const placeM = (spec) => [['M', M], ['P', P2]].forEach(([k, p]) => put(p, spec[k] || null));
  const AS = [0, 0, -3.5], US = [-1.05, 0, -2.55], MS = [0, 0, -3.5];
  const appu = (t, mood, o = {}) => A.set({ mood, legs: 'sit', look: [0.15, 0.5], armL: [30, 50], armR: [30, 50], blink: blink(t, 1.1), ...o });
  const unni = (t, mood, o = {}) => U.set({ mood, legs: 'stand', armL: [14, 8], armR: [14, 8], look: [0.5, 0.3], blink: blink(t, 0.4), ...o });
  const matt = (t, mood, o = {}) => M.set({ mood, legs: 'sit', look: [0, 0.5], armL: [30, 50], armR: [30, 50], blink: blink(t, 0.7), ...o });
  const pman = (P, t, mood, o = {}) => P.set({ mood, legs: 'stand', armL: [12, 8], armR: [12, 8], blink: blink(t, 0.9), look: [0.3, 0], ...o });
  // the board: b2 steps to b3 on "move" (line 1), a2 steps to a3 on "moved" (line 11); everything else stays home
  const sqW = (f, r) => { const [lx, lz] = sqLocal(f, r); return [BX + lx, BZ + lz]; };
  const hop = (id, to, t, t0, dur = 0.5) => { const pc = PC[id], [hx, hz] = pc.userData.home, [tx, tz] = sqLocal(...sqName(to)), u = clamp((t - t0) / dur); if (u > 0) { pc.position.x = lerp(hx, tx, eio(u)); pc.position.z = lerp(hz, tz, eio(u)); pc.position.y = 0.031 + Math.sin(Math.PI * u) * 0.09; } };
  const setBoard = (t) => {
    Object.values(PC).forEach((p) => { p.position.set(p.userData.home[0], 0.031, p.userData.home[1]); p.scale.setScalar(1.25); });
    hop('b2', 'b3', t, W(1, 3) - 0.12); hop('a2', 'a3', t, W(11, 5) - 0.12);
  };
  const setup = (t) => { VA.star.rotation.z = Math.sin(t * 1.6) * 0.07; setBoard(t); VM.star.rotation.z = Math.sin(t * 1.5 + 1) * 0.07; };
  let CURBLIT = null;
  const sh = (id, at, note, fn) => add({ id, at, note, draw(lt, d, t, blit) { CURBLIT = blit; setup(t); fn(lt, d, t, eio(clamp(lt / d)), blit, clamp(lt / d)); } });
  const go = (sp, k, o = {}) => { shoot(sc, PA, sp[0], sp[1], sp[2], sp[3], k, { ...LK, fov: sp[4] ?? 36, ...o }); CURBLIT(); };
  const goM = (sp, k, o = {}) => { shoot(sc2, PMS, sp[0], sp[1], sp[2], sp[3], k, { ...LK, fov: sp[4] ?? 36, ...o }); CURBLIT(); };
  const R = (a, b, t) => clamp((t - a) / Math.max(0.05, b - a));
  const TOP = (x = 0, z = -2.45) => ({ from: [x, 2.7, z + 0.12], at: [0, 0.73, BZ] });        // a near-top-down camera over the board

  // ── 1 · L0 "ഈ രണ്ടു" hook: Appooppan hunched over his chessboard ──────────────────────────────────────
  sh('S01', 0, 'hook: Appooppan on his veranda, chin on hand, studying the chessboard (a push-in)', (lt, d, t, k) => {
    placeA({ A: AS });
    appu(t, 'smug', { look: [0.1, 0.7], armR: [58 + Math.sin(t * 2) * 2, -116] });
    go(trk(0, 1.12, -3.5, 2.6, 2.1, 0.40, 36, 0.3, 0), k);
    chip('\u0d05\u0d2a\u0d4d\u0d2a\u0d42\u0d2a\u0d4d\u0d2a\u0d7b', 360, 1160, '#2E7D5A', pop(t, 0.2), 76);
  });
  cue(0.05, 'whoosh', { gain: 0.3 }); cue(0.2, 'pop', { gain: 0.4 });

  // ── 2 · L0 "അപ്പൂപ്പന്മാർ" the second grandfather, in Kottayam ───────────────────────────────────────
  { const st = wt(0, 2);
    sh('S02', st, 'cut to Mathachan on his own veranda in Kottayam, same pose: the second grandfather', (lt, d, t, k) => {
      placeM({ M: MS });
      matt(t, 'smug', { look: [-0.1, 0.7], armR: [58 + Math.sin(t * 2 + 1) * 2, -116] });
      goM(trk(0, 1.12, -3.5, 2.6, 2.1, 0.40, 36, -0.3, 0), k);
      chip('\u0d2e\u0d3e\u0d24\u0d4d\u0d24\u0d1a\u0d4d\u0d1a\u0d7b', 720, 1160, '#7A2E2E', pop(t, st + 0.15), 76);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + 0.15, 'pop', { gain: 0.4 }); }

  // ── 3 · L0 "മുപ്പതു വർഷമായി ഒരേ ചെസ്സ് കളി": crane down onto the board, the year counter rolls 1996 -> 2026 ─
  { const st = wt(0, 3), wy = W(0, 3), wy2 = W(0, 4, 'e'), wc = W(0, 6);
    sh('S03', st, 'crane from table level to a near-top-down view of the board; counter 1996 -> 2026; 30 YEARS', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, 'smug', { look: [0.1, 0.7], armR: [58, -116] });
      go(CS([0.5, 1.05, -1.3], [0.0, 2.55, -2.62], [0, 0.78, BZ], [0, 0.73, BZ], 34), k);
      const yr = Math.round(lerp(1996, 2026, eio(R(wy, wy2, t))));
      chip('30 \u0d35\u0d7c\u0d37\u0d02', 540, 250, '#2E7D5A', pop(t, wy, 0.28), 112);
      shoutML(String(yr), 540, 450, pop(t, wy + 0.1, 0.25), '#FFD43B', 190, -0.03);
      sparkles(540, 960, pop(t, wc, 0.3) * 0.9, t, 8, 360);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wy, 'pop', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(wy + 0.1 + i * 0.13, 'tock', { gain: 0.22 }); cue(wc, 'sparkle', { gain: 0.5 }); }

  // ── 4 · L1 "വർഷത്തിൽ ഒരേ ഒരു നീക്കം!" low angle across the board, one pawn steps one square ──────────
  { const st = cut(1), wv = W(1, 0), wo = W(1, 2), wm = W(1, 3);
    sh('S04', st, 'low across the board: ONE YEAR / ONE MOVE; the b2 pawn hops to b3', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, 'smug', { look: [0.1, 0.8], armR: [58, -116] });
      go(CS([1.2, 0.98, -1.75], [0.55, 0.92, -2.05], [0, 0.78, -2.85], [0.05, 0.8, -2.8], 34), k);
      chip('\u0d12\u0d30\u0d41 \u0d35\u0d7c\u0d37\u0d02', 320, 330, '#3C6FB6', pop(t, wv, 0.25), 96); chip('\u0d12\u0d30\u0d41 \u0d28\u0d40\u0d15\u0d4d\u0d15\u0d02', 760, 470, RED, pop(t, wo, 0.25), 96);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wv, 'pop', { gain: 0.4 }); cue(wo, 'pop', { gain: 0.5 }); cue(wm - 0.1, 'slide', { gain: 0.4 }); cue(wm + 0.35, 'tock', { gain: 0.7 }); }

  // ── 5 · L2 "ഒരു ന്യൂ ഇയർ കാർഡിൽ നീക്കം എഴുതി" the card, front then back, Appooppan writes the move ───────
  { const st = cut(2), wc = W(2, 1), wb = W(2, 4), ww = W(2, 5);
    sh('S05', st, 'Appooppan writes with a pen; the red New Year card pops up, flips, the move is written', (lt, d, t, k) => {
      placeA({ A: AS });
      const wr = t > wb;
      appu(t, 'smug', { look: [0.1, 0.8], armR: [wr ? 66 + Math.sin(t * 14) * 5 : 30, wr ? 40 : 50], holdR: penProp, v: 'pen' });
      go(trk(0, 1.12, -3.5, 2.7, 2.35, 0.27, 36, 0, 0), k);
      cardFlip(540, 960, 540, 680, -0.04, pop(t, wc - 0.1, 0.3), R(wb - 0.2, wb + 0.25, t), t, { rows: 8, newRow: ['e2\u2013e4', R(ww, ww + 0.9, t)] });
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wc - 0.1, 'pop', { gain: 0.5 }); cue(wc, 'sparkle', { gain: 0.5 }); cue(wb - 0.1, 'slide', { gain: 0.5 }); for (let i = 0; i < 5; i++) cue(ww + i * 0.17, 'tock', { gain: 0.2 }); }

  // ── 6 · L2 "തപാലിൽ അയക്കും" Appooppan posts the card in the red pillar box ──────────────────────────
  { const st = wt(2, 6), wp = W(2, 7);
    sh('S06', st, 'Appooppan at the red post box slides the card into the slot', (lt, d, t, k) => {
      placeA({ A: [1.6, 0, -0.8] });
      const holding = t < wp + 0.25, reach = eio(R(wp - 0.35, wp + 0.1, t)) * (1 - eio(R(wp + 0.4, wp + 0.9, t)));
      appu(t, 'happy', { legs: 'stand', look: [0.7, 0], armR: [60 + 38 * reach, 20 - 8 * reach], ...(holding ? { holdR: cardProp, v: 'card' } : {}) });
      go(CS([0.2, 1.15, 2.3], [0.9, 1.2, 1.9], [1.9, 1.1, -0.8], [2.0, 1.05, -0.8], 42), k);
      sparkles(scr(2.35, 0.84, -0.55).x, scr(2.35, 0.84, -0.55).y, pop(t, wp + 0.1, 0.3) * (1 - R(wp + 0.5, wp + 0.9, t)), t, 6, 90);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wp + 0.05, 'slide', { gain: 0.6 }); cue(wp + 0.3, 'ding', { gain: 0.7 }); }

  // ── 7 · L3 "കോട്ടയത്തെ" the postman walks the card down the lane; dotted route to Kottayam ──────────
  { const st = cut(3), wk = W(3, 0), wm = W(3, 1);
    sh('S07', st, 'the postman with his bag walks along the lane; a dotted route from home to Kottayam', (lt, d, t, k, blit, kr) => {
      placeA({ P: [lerp(-1.9, 1.6, eo(kr)), 0, 2.1] });
      pman(P1, t, 'happy', { legs: 'walk', phase: t * 11, armR: [20, 10], holdL: sackProp, v: 'sack', look: [0.6, 0] });
      go(CS([-2.6, 0.95, 6.0], [1.0, 1.0, 6.0], [-1.9, 1.0, 2.1], [1.6, 1.0, 2.1], 44), k);
      routeMap(clamp((t - st) / (d + 0.3)), t);
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 4; i++) cue(st + 0.15 + i * 0.32, 'tock', { gain: 0.25 }); cue(wk, 'ding', { gain: 0.35 }); cue(wm, 'sparkle', { gain: 0.4 }); }

  // ── 8 · L3 "അടുത്ത വർഷം മറുനീക്കം തിരിച്ചയക്കും" Mathachan reads, writes his reply move, sends it back ─
  { const st = wt(3, 2), wn = W(3, 3), wr = W(3, 4), wb = W(3, 5);
    sh('S08', st, 'Mathachan receives the card, writes his reply move with a pen, holds it up to send it back', (lt, d, t, k) => {
      placeM({ M: MS });
      const writing = t > wr - 0.2 && t < wb - 0.1;
      matt(t, writing ? 'sly' : 'happy', { look: [0, writing ? 0.8 : 0.4], armL: [30, 50], armR: [writing ? 66 + Math.sin(t * 14) * 5 : 40, writing ? 40 : 30], ...(writing ? { holdR: penProp, v: 'pen' } : t >= wb - 0.1 ? { holdR: cardProp, v: 'card', armR: [110, -20] } : {}) });
      goM(trk(0, 1.12, -3.5, 2.6, 2.0, 0.40, 36, 0.2, 0), k);
      chip('\u0d05\u0d1f\u0d41\u0d24\u0d4d\u0d24 \u0d35\u0d7c\u0d37\u0d02', 540, 280, '#3C6FB6', pop(t, wn - 0.05, 0.3), 92);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wn - 0.05, 'pop', { gain: 0.5 }); for (let i = 0; i < 5; i++) cue(wr + i * 0.16, 'tock', { gain: 0.2 }); cue(wb, 'ding', { gain: 0.5 }); }

  // ── 9 · L4 "അങ്ങനെ മുപ്പതു വർഷം, മുപ്പതു നീക്കം" the card fills with thirty lines ──────────────────
  { const st = cut(4), w1 = W(4, 1), w3 = W(4, 3), we = W(4, 4, 'e');
    sh('S09', st, 'the inside of the card fills with thirty moves, one per year (blue = Appooppan, green = Mathachan)', (lt, d, t, k) => {
      placeA({});
      go(CS([0.4, 2.45, -2.3], [-0.2, 2.65, -2.5], [0, 0.73, BZ], [0, 0.73, BZ], 34), k, { aperture: 0.002, maxblur: 0.012 });
      cardBack(540, 800, 860, 1020, 0.015, pop(t, st + 0.02, 0.3), { rows: 30 * eio(R(W(4, 0), we, t)) });
      chip('30 \u0d35\u0d7c\u0d37\u0d02', 300, 190, '#2E7D5A', pop(t, w1, 0.25), 84); chip('30 \u0d28\u0d40\u0d15\u0d4d\u0d15\u0d02', 790, 190, RED, pop(t, w3, 0.25), 84);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.05, 'pop', { gain: 0.5 }); for (let i = 0; i < 14; i++) cue(W(4, 0) + i * 0.14, 'tock', { gain: 0.2 }); cue(w1, 'pop', { gain: 0.4 }); cue(w3, 'pop', { gain: 0.4 }); cue(we, 'ding', { gain: 0.6 }); }

  // ── 10 · L5 "ഈ ഡിസംബറിൽ ഉണ്ണി ബോർഡിലേക്ക് നോക്കി" Unni walks in and studies the board ─────────────────
  { const st = cut(5), wd = W(5, 1), wb = W(5, 3);
    sh('S10', st, 'Unni walks to the table and leans over the board; chip 29 DECEMBER 2026', (lt, d, t, k) => {
      const wk = clamp(lt / 1.2); placeA({ A: AS, U: [lerp(-3.2, US[0], eo(wk)), 0, US[2]] });
      appu(t, 'smug', { look: [-0.5, 0.6], armR: [58, -116] });
      unni(t, 'neutral', { legs: wk < 0.98 ? 'walk' : 'stand', phase: t * 10, look: [0.7, 0.8], lean: wk > 0.98 ? 8 : 0 });
      go(CS([-0.8, 1.1, -0.2], [0.2, 1.05, -0.8], [-0.7, 0.95, -2.7], [-0.1, 0.9, -2.8], 44), k);
      chip('29 \u0d21\u0d3f\u0d38\u0d02\u0d2c\u0d7c 2026', 540, 260, '#C0392B', pop(t, wd - 0.05, 0.28), 84);
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 3; i++) cue(st + 0.2 + i * 0.36, 'tock', { gain: 0.25 }); cue(wd - 0.05, 'ding', { gain: 0.5 }); }

  // ── 11 · L6 "ഒരൊറ്റ നീക്കം മതി, അപ്പൂപ്പന് ജയിക്കാം!" top-down: the rook can mate in one ─────────────────
  { const st = cut(6), wm = W(6, 0), wd = W(6, 2), wj = W(6, 4);
    sh('S11', st, 'top-down on the board: a red arrow from the rook (e1) to e8; CHECKMATE stamp', (lt, d, t, k) => {
      placeA({});
      go(CS([0.0, 2.7, -2.62], [0.04, 2.35, -2.66], [0, 0.73, BZ], [0, 0.73, BZ], 34), k);
      const e1 = sqW(4, 0), e8 = sqW(4, 7), a = scr(e1[0], BY + 0.06, e1[1]), b = scr(e8[0], BY + 0.06, e8[1]);
      PC.Re1.scale.setScalar(1.25 * (1 + 0.28 * Math.max(0, Math.sin(R(wm, wd + 0.5, t) * Math.PI * 3))));
      ring(a.x, a.y, 66, pop(t, wm, 0.25));
      arrow(a.x, a.y - 40, b.x, b.y + 30, eio(R(wm + 0.1, wd, t)));
      ring(b.x, b.y, 66, pop(t, wd, 0.25), '#FF3B3B');
      stampWord('CHECKMATE', 540, 1130, -0.08, pop(t, wj - 0.05, 0.25), RED, 100); sparkles(540, 1060, pop(t, wj, 0.3), t, 8, 380);
    });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wm, 'pop', { gain: 0.5 }); cue(wm + 0.1, 'slide', { gain: 0.5 }); cue(wd, 'tock', { gain: 0.6 }); cue(wj - 0.05, 'stamp', { gain: 0.9 }); cue(wj + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 12 · L7 "അപ്പൂപ്പാ, ഇതാ ആ നീക്കം!" Unni points excitedly at the board ─────────────────────────────
  { const st = cut(7), wi = W(7, 1);
    sh('S12', st, 'two-shot: Unni bounces and points at the board, Appooppan calm behind it', (lt, d, t, k) => {
      placeA({ A: AS, U: [-0.95, 0, -2.45] });
      appu(t, 'smug', { look: [-0.4, 0.6], armR: [58, -116] });
      unni(t, 'happy', { legs: 'stand', bob: -Math.abs(Math.sin((t - st) * 9)) * 10, look: [0.7, 0.5], talk: talk(t, t < W(7, 3, 'e')), armR: [96 + Math.sin(t * 12) * 6, 8], armL: [20, 10] });
      go(CS([-0.2, 1.1, -0.3], [0.35, 1.1, -0.9], [-0.45, 1.0, -2.8], [-0.05, 1.0, -2.9], 46), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wi, 'boing', { gain: 0.5 }); cue(W(7, 3), 'pop', { gain: 0.5 }); }

  // ── 13 · L8 "അപ്പൂപ്പൻ ചിരിച്ചു" Appooppan's calm, knowing smile ───────────────────────────────────────
  { const st = cut(8), wl = W(8, 1);
    sh('S13', st, 'close-up: Appooppan breaks into a calm, knowing smile', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, t > wl ? 'happy' : 'smug', { look: [0.2, 0.2], armR: [30, 50], talk: talk(t, t > wl + 0.5 && t < W(8, 2)) });
      go(trk(0, 1.12, -3.5, 2.1, 1.6, 0.42, 36, -0.15, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wl, 'sparkle', { gain: 0.4 }); }

  // ── 14 · L8 "മൂന്നു വർഷമായി എനിക്കത് അറിയാം" three year leaves pop up: 2024, 2025, 2026 ──────────────
  { const st = wt(8, 2), w3 = W(8, 2), wy = W(8, 3), wk = W(8, 5);
    sh('S14', st, 'Appooppan taps his temple: I have known for three years; leaves 2024, 2025, 2026 pop up', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, 'smug', { look: [0.3, 0.1], armR: [120, -140], talk: talk(t, t < W(8, 5, 'e')) });
      go(trk(0, 1.12, -3.5, 1.9, 2.4, 0.5, 36, 0.1, -0.1), k);
      yearLeaf(250, 330, 2024, pop(t, w3, 0.28), -0.08); yearLeaf(540, 250, 2025, pop(t, wy, 0.28), 0.03); yearLeaf(830, 330, 2026, pop(t, W(8, 4), 0.28), 0.09);
      shoutML('3 \u0d35\u0d7c\u0d37\u0d02', 540, 1090, pop(t, wk - 0.1, 0.3), '#FFD43B', 120, -0.04);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w3, 'pop', { gain: 0.5 }); cue(wy, 'pop', { gain: 0.5 }); cue(W(8, 4), 'pop', { gain: 0.5 }); cue(wk - 0.1, 'ding', { gain: 0.6 }); }

  // ── 15 · L9 "കളി തീർന്നാൽ പിന്നെ കാർഡ് അയക്കാൻ ഒരു കാരണവുമില്ലല്ലോ" holding the card, fondly ───────────
  { const st = cut(9), wn = W(9, 6);
    sh('S15', st, 'Appooppan holds the old card and looks at it fondly; a crossed-out post box: no reason to send', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, t < W(9, 3) ? 'proud' : 'neutral', { look: [0.3, 0.7], armR: [70, 60], holdR: cardProp, v: 'card', talk: talk(t, t < W(9, 6, 'e')) * 0.5 });
      go(trk(0, 1.1, -3.5, 2.0, 1.55, 0.42, 36, 0.1, -0.1), k);
      noPostbox(780, 330, 1.0, pop(t, wn - 0.15, 0.3));
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wn - 0.15, 'boing', { gain: 0.4 }); cue(wn, 'pop', { gain: 0.4 }); }

  // ── 16 · L10 "ഉണ്ണി ഒന്നും മിണ്ടിയില്ല" Unni is silent, a soft smile grows ─────────────────────────────
  { const st = cut(10);
    sh('S16', st, 'close-up: Unni says nothing; his worry turns into a soft smile', (lt, d, t, k) => {
      placeA({ U: US });
      unni(t, lt > 0.9 ? 'happy' : 'neutral', { look: [0.2, 0.3], armL: [14, 8], armR: [14, 8] });
      go(trk(-1.05, 0.98, -2.55, 2.1, 1.55, 0.45, 36, 0.2, 0.0), k, { aperture: 0.003, maxblur: 0.015 });
    });
    cue(st, 'whoosh', { gain: 0.25 }); cue(st + 0.95, 'sparkle', { gain: 0.35 }); }

  // ── 17 · L11 "അപ്പൂപ്പൻ ഒരു കാലാളെ ഒരു കളം നീക്കി" low angle: the a-pawn steps one square ────────────────
  { const st = cut(11), wp = W(11, 2), wm = W(11, 5);
    sh('S17', st, 'low angle over the board: Appooppan reaches in and moves the a-pawn one square (a2 to a3)', (lt, d, t, k) => {
      placeA({ A: AS });
      const reach = eio(R(wm - 0.7, wm - 0.15, t)) * (1 - eio(R(wm + 0.5, wm + 1.0, t)));
      appu(t, 'smug', { look: [-0.2, 0.9], armR: [58 + 52 * reach, -116 + 100 * reach], armL: [30, 50] });
      go(CS([0.75, 1.0, -1.5], [0.5, 0.97, -1.85], [0.15, 0.98, -3.1], [0.18, 0.98, -3.15], 40), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wp, 'pop', { gain: 0.35 }); cue(wm - 0.12, 'slide', { gain: 0.45 }); cue(wm + 0.38, 'tock', { gain: 0.75 }); }

  // ── 18 · L11 "കാർഡ് പോസ്റ്റ് ചെയ്തു" Appooppan posts the card, Unni beside him ───────────────────────
  { const st = wt(11, 6), wp = W(11, 7);
    sh('S18', st, 'at the post box from the side: Appooppan drops the card in, Unni smiles up at him', (lt, d, t, k) => {
      placeA({ A: [1.6, 0, -0.8], U: [0.95, 0, -0.75] });
      const holding = t < wp + 0.15, reach = eio(R(wp - 0.3, wp + 0.1, t)) * (1 - eio(R(wp + 0.4, wp + 0.9, t)));
      appu(t, 'happy', { legs: 'stand', look: [0.7, 0], armR: [60 + 38 * reach, 20 - 8 * reach], ...(holding ? { holdR: cardProp, v: 'card' } : {}) });
      unni(t, 'happy', { look: [0.7, -0.2], armL: [14, 8], armR: [14, 8] });
      go(CS([3.7, 1.0, 0.9], [3.2, 1.1, 0.5], [1.8, 1.1, -0.8], [1.9, 1.1, -0.8], 44), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wp + 0.1, 'slide', { gain: 0.55 }); cue(wp + 0.35, 'ding', { gain: 0.75 }); }

  // ── 19 · L12 "ഒരു വർഷം കഴിഞ്ഞു" a calendar flips from DEC 2026 to DEC 2027 ─────────────────────────────
  { const st = cut(12), wy = W(12, 1), wk = W(12, 2, 'e');
    sh('S19', st, 'time passes: day and night flicker over the empty lane while a calendar flips to DEC 2027', (lt, d, t, k, blit, kr) => {
      placeA({});
      go(CS([-0.6, 1.25, 5.6], [0.6, 1.3, 5.2], [2.0, 1.0, -0.5], [1.6, 1.0, -0.6], 44), k);
      ctx.save(); ctx.fillStyle = `rgba(20,30,90,${0.34 * (0.5 + 0.5 * Math.sin(kr * Math.PI * 9))})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
      calFlip(540, 740, eio(R(wy - 0.15, wk + 0.1, t)), pop(t, st + 0.02, 0.25));
    });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 12; i++) cue(wy - 0.1 + i * 0.1, 'tock', { gain: 0.22 }); cue(wk + 0.1, 'ding', { gain: 0.6 }); }

  // ── 20 · L12 "ഡിസംബറിൽ കാർഡ് തിരിച്ചെത്തി" the postman brings the card to Appooppan's gate ───────────────
  { const st = wt(12, 3), wc = W(12, 4), wb = W(12, 5);
    sh('S20', st, 'the postman walks up the garden path and hands Appooppan the returned card; Unni cheers', (lt, d, t, k, blit, kr) => {
      const wk = eo(clamp(lt / 1.25));
      placeA({ A: [-0.45, 0, -0.9], U: [-1.25, 0, -0.85], P: [lerp(3.4, 0.55, wk), 0, -0.7] });
      pman(P1, t, 'happy', { legs: wk < 0.98 ? 'walk' : 'stand', phase: t * 11, armL: [12, 8], armR: [t > wc + 0.2 ? 96 : 20, 8], holdL: sackProp, v: 'sack', ...(t < wc + 0.5 ? { holdR: cardProp } : {}), look: [-0.6, 0] });
      appu(t, 'happy', { legs: 'stand', look: [0.7, 0], armR: [t > wc + 0.4 ? 40 : 96, 10], ...(t > wc + 0.6 ? { holdR: cardProp, v: 'card' } : {}) });
      unni(t, 'happy', { bob: -Math.abs(Math.sin(t * 8)) * 8, look: [0.7, 0], armR: [150, 10] });
      go(CS([-0.9, 1.0, 2.6], [0.3, 1.1, 2.2], [0.1, 1.0, -0.7], [0.3, 1.0, -0.7], 46), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 4; i++) cue(st + 0.1 + i * 0.3, 'tock', { gain: 0.25 }); cue(st + 0.2, 'ding', { gain: 0.5 }); cue(wc + 0.4, 'pop', { gain: 0.5 }); cue(wb, 'sparkle', { gain: 0.6 }); }

  // ── 21 · L13 "മാത്തച്ചൻ എഴുതിയ ഒരൊറ്റ വരി" (a year ago) Mathachan writes his one line, grinning ──────────
  { const st = cut(13), wl = W(13, 2);
    sh('S21', st, 'warm-tinted flashback: Mathachan grins slyly and writes one line on the card', (lt, d, t, k) => {
      placeM({ M: MS });
      matt(t, 'sly', { look: [0, 0.9], armR: [66 + Math.sin(t * 14) * 5, 40], holdR: penProp, v: 'pen' });
      goM(trk(0, 1.12, -3.5, 2.5, 1.85, 0.42, 36, -0.2, 0), k);
      warm(1);
    });
    cue(st, 'whoosh', { gain: 0.3 }); for (let i = 0; i < 6; i++) cue(st + 0.3 + i * 0.22, 'tock', { gain: 0.2 }); cue(wl, 'pop', { gain: 0.4 }); }

  // ── 22 · L13 "അപ്പൂപ്പൻ ഉറക്കെ വായിച്ചു" Appooppan reads aloud, Unni peeks ────────────────────────────────
  { const st = wt(13, 4), wr = W(13, 6);
    sh('S22', st, 'Appooppan holds the card out and reads aloud, Unni peeking over the table', (lt, d, t, k) => {
      placeA({ A: AS, U: US });
      appu(t, 'happy', { look: [0.2, 0.5], armR: [70, 60], holdR: cardProp, v: 'card', talk: talk(t, t > wr - 0.2) });
      unni(t, 'neutral', { look: [0.6, -0.2], lean: -5 });
      go(CS([-0.6, 1.1, -0.5], [0.2, 1.15, -1.0], [-0.3, 1.05, -3.0], [0.0, 1.05, -3.0], 46), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wr, 'pop', { gain: 0.35 }); }

  // ── 23 · L14 "ഞാൻ വെറുതെ തോറ്റുതന്നതാണെന്ന്" the card with Mathachan's line, written out ──────────────────
  { const st = cut(14), w0 = W(14, 0), w2e = W(14, 2, 'e'), w3 = W(14, 3), we = W(14, 4, 'e');
    sh('S23', st, 'the full card with the red box at the bottom: Mathachan\'s line is written, Malayalam, two lines', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, 'happy', { look: [0.2, 0.5], armR: [70, 60], holdR: cardProp, v: 'card' });
      go(trk(0, 1.12, -3.5, 2.4, 2.0, 0.2, 36, 0, 0), k, { aperture: 0.003, maxblur: 0.014 });
      cardBack(540, 800, 860, 1020, -0.012, pop(t, st + 0.02, 0.28), { rows: 30, msg: [R(w0, w2e, t), R(w3, we, t)] });
    });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + 0.05, 'pop', { gain: 0.5 }); for (let i = 0; i < 9; i++) cue(w0 + i * 0.2, 'tock', { gain: 0.2 }); cue(w3 - 0.05, 'pop', { gain: 0.4 }); cue(we, 'ding', { gain: 0.5 }); }

  // ── 24 · L14 "നിനക്കറിയാം, അല്ലേ?" Mathachan winks ───────────────────────────────────────────────────────
  { const st = wt(14, 3), wk = W(14, 4);
    sh('S24', st, 'Mathachan, a year ago, winks slyly at the camera', (lt, d, t, k) => {
      placeM({ M: MS });
      matt(t, 'sly', { look: [0, 0.1], blink: t > wk - 0.3 && t < wk + 0.25 ? 1 : 0, armR: [30, 50] });
      goM(trk(0, 1.12, -3.5, 2.0, 1.45, 0.42, 36, 0, 0), k);
      sparkles(780, 520, pop(t, wk, 0.3), t, 7, 150); warm(0.6);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wk, 'sparkle', { gain: 0.6 }); cue(wk + 0.05, 'pop', { gain: 0.4 }); }

  // ── 25 · L15 "ഉണ്ണിയും അപ്പൂപ്പനും പൊട്ടിച്ചിരിച്ചു" both laugh out loud ─────────────────────────────────
  { const st = cut(15), wl = W(15, 2);
    sh('S25', st, 'two-shot: Appooppan and Unni burst out laughing, the camera shakes with them', (lt, d, t, k) => {
      placeA({ A: AS, U: [-0.8, 0, -2.5] });
      appu(t, 'laugh', { look: [0.2, 0.3], armL: [30, 50], armR: [30, 50], bob: Math.sin(t * 16) * 4 });
      unni(t, 'laugh', { bob: -Math.abs(Math.sin(t * 11)) * 12, look: [0.3, 0.1], armL: [60, 40], armR: [60, 40] });
      const sx = Math.sin(t * 27) * 0.02, sy = Math.sin(t * 31) * 0.015;
      go(CS([-0.3 + sx, 1.1 + sy, -0.2], [0.2 + sx, 1.1 + sy, -0.8], [-0.35, 1.0, -2.9], [-0.15, 1.0, -2.9], 46), k);
      shoutML('\u0d39 \u0d39 \u0d39!', 540, 330, pop(t, wl - 0.1, 0.3), '#FFD43B', 150, -0.05); hearts(540, 1000, clamp((t - wl) / 0.4), t, 5);
    });
    cue(st, 'whoosh', { gain: 0.3 }); cue(wl - 0.1, 'boing', { gain: 0.5 }); cue(wl, 'sparkle', { gain: 0.5 }); }

  // ── 26 · L16 "അങ്ങനെ ആ കളി" the board again, the a-pawn on a3 ───────────────────────────────────────────────
  { const st = cut(16);
    sh('S26', st, 'the board from above again, the a-pawn now on a3, the camera drifts', (lt, d, t, k) => {
      placeA({});
      go(CS([0.15, 2.6, -2.5], [-0.1, 2.35, -2.6], [0, 0.73, BZ], [0, 0.73, BZ], 34), k);
    });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + 0.5, 'tock', { gain: 0.35 }); }

  // ── 27 · L16 "മുപ്പത്തിയൊന്നാം വർഷത്തിലേക്ക്" the thirty-first year ────────────────────────────────────────
  { const st = wt(16, 3), wy = W(16, 3), wk = W(16, 4);
    sh('S27', st, 'pull back from the table to the whole veranda; a big 31st YEAR pops with sparkles', (lt, d, t, k) => {
      placeA({ A: AS, U: US });
      appu(t, 'happy', { look: [0.2, 0.6], armR: [30, 50] }); unni(t, 'happy', { look: [0.6, 0.4], armR: [14, 8], armL: [14, 8] });
      go(CS([0.2, 1.4, -1.2], [0.0, 1.25, 1.4], [0, 0.95, -2.9], [0, 1.1, -3.0], 42), k);
      shoutML('31', 540, 380, pop(t, wy, 0.3), '#FFD43B', 300, -0.03); chip('\u0d35\u0d7c\u0d37\u0d02', 540, 620, '#2E7D5A', pop(t, wk - 0.1, 0.28), 100); sparkles(540, 380, pop(t, wy, 0.3), t, 9, 330);
    });
    cue(st, 'whoosh', { gain: 0.35 }); cue(wy, 'boing', { gain: 0.6 }); cue(wy + 0.05, 'sparkle', { gain: 0.7 }); cue(wk - 0.1, 'pop', { gain: 0.5 }); }

  // ── 28 · L17 "രണ്ടു അപ്പൂപ്പന്മാർ" loop: Appooppan at his board ───────────────────────────────────────────
  { const st = cut(17);
    sh('S28', st, 'loop of shot 1: Appooppan hunched over the board, now smiling', (lt, d, t, k) => {
      placeA({ A: AS });
      appu(t, 'happy', { look: [0.1, 0.7], armR: [58, -116] });
      go(trk(0, 1.12, -3.5, 2.5, 2.1, 0.40, 36, 0.3, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); }

  // ── 29 · L17 "ഒരു കളി" loop: Mathachan at his board ─────────────────────────────────────────────────────────
  { const st = wt(17, 2);
    sh('S29', st, 'loop of shot 2: Mathachan at his own board, chin on hand, smiling', (lt, d, t, k) => {
      placeM({ M: MS });
      matt(t, 'happy', { look: [-0.1, 0.7], armR: [58, -116] });
      goM(trk(0, 1.12, -3.5, 2.5, 2.1, 0.40, 36, -0.3, 0), k);
    });
    cue(st, 'whoosh', { gain: 0.3 }); }

  // ── 30 · L17 "ഇപ്പോഴും തീർന്നിട്ടില്ല!" final: pull out of the board to the whole veranda ───────────────────
  { const st = wt(17, 4), we = W(17, 5, 'e');
    sh('S30', st, 'last: the camera floats up from the board to a wide view of the veranda; the game is still on', (lt, d, t, k) => {
      placeA({ A: AS, U: US });
      appu(t, 'happy', { look: [0.2, 0.6], armR: [58, -116] }); unni(t, 'happy', { look: [0.6, 0.4] });
      go(CS([0.1, 2.5, -2.55], [0.0, 1.6, 1.8], [0, 0.73, BZ], [0, 1.0, -3.0], 40), k);
      warm(0.6 * clamp((t - st) / 2.0), '255,150,70'); sparkles(540, 960, pop(t, we, 0.3) * 0.7, t, 7, 420);
    });
    cue(st, 'whoosh', { gain: 0.35 }); cue(we - 0.05, 'ding', { gain: 0.7 }); cue(we + 0.2, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
