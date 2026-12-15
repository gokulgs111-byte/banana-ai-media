// TWO TIMES, BOTH WRONG: a Malayalam lane-B Banana Tale (Tall Tale 3D look).
// Appooppan's watch is 10 minutes fast, Ammamma's wall clock 10 minutes slow; Unni, on his Christmas-exam morning,
// works out the real time (8:40) and reaches school exactly as the bell rings.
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

// ── the cast (original, recorded in kit/posted.json "cast") ─────────────────────────────────────────
const LOOK = {
  unni: { body: '#F4F1E8', hat: 'crop', hatCol: '#1B1722', kid: true, neck: 'tie', neckCol: '#2E5CA8', extra: ['blush'], head: '#E8B58A' },
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'], mustacheCol: '#B8B8C2', head: '#EDBF93' },
  amma: { body: '#F2E9D2', pattern: 'kasavu', patCol: '#D9A93A', hat: 'bun', hatCol: '#C6C6D0', extra: ['glasses', 'blush'], head: '#E7B98F' },
  peon: { body: '#B79F74', hat: 'cap', hatCol: '#7A6A48', extra: ['mustache'], mustacheCol: '#2A2022', head: '#DDAA7E' },
  kid1: { body: '#4FB3A9', hat: 'bow', hatCol: RED, hairCol: '#2A1E22', kid: true, extra: ['blush'], head: '#E3B088' },
  kid2: { body: '#D8343F', hat: 'crop', hatCol: '#2A2024', kid: true, neck: 'tie', neckCol: '#2E5CA8', head: '#E9BC93' },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);
// a gold wrist-watch drawn on the raised hand
const watchProp = function watch(g, x, y) {
  g.fillStyle = '#7A4A2A'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(x - 17, y + 8, 34, 54, 8); g.fill(); g.stroke();
  g.fillStyle = GOLD; g.beginPath(); g.arc(x, y + 36, 28, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#FFF8E6'; g.beginPath(); g.arc(x, y + 36, 19, 0, 7); g.fill(); g.lineWidth = 3.5; g.stroke();
  g.beginPath(); g.moveTo(x, y + 36); g.lineTo(x, y + 22); g.moveTo(x, y + 36); g.lineTo(x + 10, y + 42); g.stroke();
};
// a brass hand bell
const bellProp = function bell(g, x, y) {
  g.strokeStyle = INK; g.lineWidth = 5; g.fillStyle = '#7A4A2A'; g.beginPath(); g.roundRect(x - 8, y - 52, 16, 56, 6); g.fill(); g.stroke();
  g.fillStyle = '#E8B84A'; g.beginPath(); g.moveTo(x - 20, y - 54); g.quadraticCurveTo(x - 24, y - 112, x, y - 120); g.quadraticCurveTo(x + 24, y - 112, x + 20, y - 54); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#FFE9A6'; g.beginPath(); g.ellipse(x - 8, y - 92, 5, 16, 0.2, 0, 7); g.fill();
};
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
// Ammamma's pendulum wall clock (3D). g.setTime(h, m); g.pend swings
function wallClock(r = 0.42) {
  const g = new THREE.Group();
  const ink = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.095, r + 0.095, 0.06, 44), new THREE.MeshBasicMaterial({ color: INK })); ink.rotation.x = Math.PI / 2; ink.position.z = -0.012; g.add(ink);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.07, r + 0.07, 0.09, 44), WD.mat({ color: WOOD })); rim.rotation.x = Math.PI / 2; rim.castShadow = true; g.add(rim);
  const c = document.createElement('canvas'); c.width = c.height = 512; const k = c.getContext('2d');
  k.fillStyle = '#FFF8E6'; k.beginPath(); k.arc(256, 256, 256, 0, 7); k.fill(); k.strokeStyle = INK; k.fillStyle = INK; k.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.lineWidth = i % 3 ? 8 : 16; k.beginPath(); k.moveTo(256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); k.lineTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); k.stroke(); }
  k.font = '900 70px Inter'; k.textAlign = 'center'; k.textBaseline = 'middle'; [[12, 0, -150], [3, 150, 0], [6, 0, 150], [9, -150, 0]].forEach(([n, dx, dy]) => k.fillText(String(n), 256 + dx, 262 + dy));
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 44), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.z = 0.05; g.add(face);
  const hand = (len, w, z) => { const p = new THREE.Group(); p.position.z = z; const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.012), new THREE.MeshBasicMaterial({ color: INK, toneMapped: false })); m.position.y = len / 2 - len * 0.1; p.add(m); g.add(p); return p; };
  const hh = hand(r * 0.55, 0.04, 0.062), mh = hand(r * 0.8, 0.028, 0.07);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 14), new THREE.MeshBasicMaterial({ color: INK })); cap.rotation.x = Math.PI / 2; cap.position.z = 0.078; g.add(cap);
  g.setTime = (h, m) => { mh.rotation.z = -m / 60 * Math.PI * 2; hh.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  const pend = new THREE.Group(); pend.position.set(0, -r - 0.08, 0.0); g.add(pend);
  box(0.025, 0.55, 0.02, WD.mat({ color: '#C9A13B', metalness: 0.6 }), 0, -0.27, 0, pend);
  const disc = cyl(0.1, 0.1, 0.03, WD.mat({ color: '#E6B850', metalness: 0.6, roughness: 0.35 }), 0, -0.58, 0, pend); disc.rotation.x = Math.PI / 2; g.pend = pend;
  g.setTime(8, 30); return g;
}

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

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const view = (scene, from, look, people = []) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); people.forEach((p) => p.face(c)); const t = WD.snapshot(E, scene, c); t.wrapS = THREE.RepeatWrapping; return t; };

  // ── set 1: the Kerala street (also the view from the kitchen window) ─────────────────────────────
  const SHOP_ORDER = [['GOVT SCHOOL', '#E8C26A', 'brick', '#2E8A5A'], ['TEA SHOP', '#6FA3B8', 'wood', RED], ['PROVISION STORE', '#C9603F', 'brick', null], ['TAILOR', '#B98ACF', 'wood', '#2E4E3F'],
    ['BAKERY', '#E58A6A', 'wood', BLUE], ['STATIONERY', '#7FA36A', 'brick', null], ['PHARMACY', '#5FA39A', 'wood', RED], ['BARBER', '#E3C16F', 'wood', BLUE],
    ['TEXTILES', '#A3485A', 'brick', '#F2C230'], ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['CAFE', '#C7B79A', 'wood', '#2E4E3F'], ['MEDICALS', '#9E4A3A', 'brick', null]];
  const ST = WD.mainStreet(E, { shops: SHOP_ORDER });
  ST.sun.key.target.position.set(4, 0, 0); ST.sun.key.position.set(10, 13, 8);
  const SCH = ST.buildings.find((b) => b.name === 'GOVT SCHOOL');
  const pillar = (x, z) => { const g = new THREE.Group(); box(0.45, 2.0, 0.45, WD.mat({ color: '#F2EAD6' }), 0, 1.0, 0, g); box(0.6, 0.18, 0.6, WD.mat({ color: '#E6B850' }), 0, 2.05, 0, g); g.position.set(x, 0.18, z); ST.scene.add(g); };
  pillar(4.2, SCH.z - 2.1); pillar(4.2, SCH.z + 2.1);
  const sUnni = person('unni', { height: 1.35 }), sPeon = person('peon');
  [sUnni, sPeon].forEach((p) => ST.scene.add(p.group));
  const sPeople = () => [...ST.people, sUnni, sPeon];

  // ── set 2: the kitchen ────────────────────────────────────────────────────────────────────────────
  const KT = WD.interior(E, { w: 8, depth: 7, wall: '#F1D58C', motif: '#F7E2A6', floor: '#B0623C', ceiling: '#D8B070', signText: null, picture: false, counterOn: false, litter: false,
    view: view(ST.scene, V3(0, 2.6, 12), V3(0, 2.4, -30)) });
  KT.sun.key.position.set(-3, 7, 4); KT.sun.key.target.position.set(0, 0, -3);
  const wood = WD.mat({ map: WD.T.planks('#8A5A36', [1, 1]) }), STEEL = WD.mat({ color: '#C9CED6', metalness: 0.5, roughness: 0.35 });
  const table = new THREE.Group(); table.position.set(0.2, 0, -3.8); KT.scene.add(table);
  box(1.9, 0.07, 0.95, wood, 0, 0.76, 0, table); [[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]].forEach(([x, z]) => box(0.07, 0.74, 0.07, wood, x, 0.37, z, table)); box(1.8, 0.14, 0.04, wood, 0, 0.67, 0.44, table);
  cyl(0.2, 0.2, 0.02, STEEL, 0.4, 0.81, 0.1, table, 28);
  [[0.33, 0.13], [0.47, 0.06], [0.4, 0.2]].forEach(([x, z]) => { const idli = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), WD.mat({ color: '#FFFDF2' })); idli.scale.y = 0.55; idli.position.set(x, 0.855, z); idli.castShadow = true; table.add(idli); });
  cyl(0.055, 0.045, 0.12, STEEL, -0.25, 0.85, 0.15, table); cyl(0.2, 0.2, 0.02, STEEL, -0.45, 0.81, -0.1, table, 28);
  const stove = new THREE.Group(); stove.position.set(2.7, 0, -5.9); KT.scene.add(stove);
  box(1.6, 0.9, 0.9, WD.mat({ color: '#B8B2A6' }), 0, 0.45, 0, stove); box(1.66, 0.05, 0.96, WD.mat({ color: '#6C6C74' }), 0, 0.92, 0, stove);
  cyl(0.27, 0.3, 0.34, STEEL, -0.25, 1.12, 0, stove, 28); cyl(0.28, 0.28, 0.04, STEEL, -0.25, 1.31, 0, stove, 28); cyl(0.04, 0.04, 0.06, STEEL, -0.25, 1.36, 0, stove);
  cyl(0.2, 0.2, 0.46, STEEL, 0.4, 1.17, 0, stove, 28);
  box(1.3, 0.05, 0.3, wood, 2.85, 2.35, -6.74, KT.scene); [[2.35, 0.1], [2.65, 0.14], [2.95, 0.11], [3.25, 0.09]].forEach(([x, r], i) => cyl(r, r * 0.85, 0.2 + i * 0.03, STEEL, x, 2.48 + i * 0.015, -6.72, KT.scene, 24));
  const cal = PR.poster(['DEC 2026', '!EXAM WEEK', 'CHRISTMAS', '9 - 17'], { w: 0.8, h: 1.1 }); cal.position.set(-3.86, 2.2, -3.4); cal.rotation.y = Math.PI / 2; KT.scene.add(cal);
  const wclock = wallClock(0.42); wclock.position.set(-2.5, 2.6, -6.8); KT.scene.add(wclock);
  const star = xmasStar(0.42); star.position.set(0.1, 2.5, -6.3); KT.scene.add(star);
  { cyl(0.01, 0.01, 1.2, new THREE.MeshBasicMaterial({ color: '#8A6A4A' }), 0.1, 3.5, -6.3, KT.scene, 4); const pl = new THREE.PointLight('#FFC060', 2.2, 5, 1.6); pl.position.set(0.1, 2.5, -5.9); KT.scene.add(pl); }
  const kApu = person('appu'), kAma = person('amma', { height: 1.62 }), kUnni = person('unni', { height: 1.35 });
  [kApu, kAma, kUnni].forEach((p) => KT.scene.add(p.group)); const kPeople = [kApu, kAma, kUnni];

  // ── set 3: the classroom ──────────────────────────────────────────────────────────────────────────
  const CL = WD.interior(E, { w: 8, depth: 7, wall: '#A9D1C0', motif: '#B8DDCD', floor: '#C79A66', ceiling: '#E8DCC0', signText: null, picture: false, counterOn: false, litter: false });
  CL.sun.key.position.set(-3, 7, 4); CL.sun.key.target.position.set(0, 0, -3);
  { const bt = WD.canvasTex('board-ml', 1024, 620, (g, w, h) => { g.fillStyle = '#2F5A48'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8A5A36'; g.lineWidth = 26; g.strokeRect(13, 13, w - 26, h - 26);
      g.fillStyle = '#F4F1E8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 100px NotoML'; g.fillText('ക്രിസ്മസ് പരീക്ഷ', w / 2, 190, 860); g.font = '700 84px Inter'; g.fillText('8:40', w / 2, 360);
      g.strokeStyle = '#F4F1E8'; g.lineWidth = 8; g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 26 : 62, a = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(w / 2 + Math.cos(a) * rr, 500 + Math.sin(a) * rr); } g.closePath(); g.stroke(); });
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.33), WD.mat({ map: bt })); bd.position.set(-2.2, 2.3, -6.8); CL.scene.add(bd); }
  const desk = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); CL.scene.add(g); box(1.7, 0.06, 0.55, wood, 0, 0.7, 0, g); box(1.6, 0.34, 0.04, wood, 0, 0.5, 0.25, g); [[-0.78, -0.2], [0.78, -0.2], [-0.78, 0.2], [0.78, 0.2]].forEach(([a, b]) => box(0.06, 0.68, 0.06, wood, a, 0.34, b, g)); return g; };
  desk(-2.2, -2.6); desk(-3.2, -4.1); desk(-1.1, -4.1);
  const cUnni = person('unni', { height: 1.35 }), cKid1 = person('kid1', { height: 1.3 }), cKid2 = person('kid2', { height: 1.3 });
  [cUnni, cKid1, cKid2].forEach((p) => CL.scene.add(p.group)); const cPeople = [cUnni, cKid1, cKid2];

  // ── 1 · hook (L0): "ഈ വീട്ടിൽ രണ്ടു സമയമുണ്ട്." kitchen wide, push in ───────────────────────────────────
  const KIT_WIDE = [V3(-1.2, 1.95, 2.1), V3(-1.3, 1.8, 0.9), V3(-1.25, 1.62, -4.7), V3(-1.25, 1.62, -4.7)];
  const wideKitchen = (t) => {
    put(kApu, [-0.55, 0, -4.3]); put(kAma, [-1.9, 0, -5.2]); put(kUnni, null);
    kApu.set({ mood: 'neutral', armR: [60, -60], holdR: PROPS.paper('NEWS'), look: [0, 0.4], blink: blink(t), v: 'paper' });
    kAma.set({ mood: 'happy', armR: [70 + Math.sin(t * 3) * 10, -55], armL: [20, 10], look: [-0.3, 0.3], blink: blink(t, 1.2) });
    wclock.setTime(8, 30); wclock.pend.rotation.z = Math.sin(t * 4) * 0.25;
  };
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'kitchen wide, push in: Appooppan reads the paper, Ammamma stirs, the wall clock on the left', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); wideKitchen(t);
      shoot(KT.scene, kPeople, KIT_WIDE[0], KIT_WIDE[1], KIT_WIDE[2], KIT_WIDE[3], k, LOOKS.room);
      blit();
    } });
    cue(0.5, 'tock', { gain: 0.5 }); cue(1.5, 'tock', { gain: 0.5 }); cue(WI(0, 3), 'ding', { gain: 0.6 }); }

  // ── 2 · L1: "രണ്ടും തെറ്റാണ്!" two-shot, two red crosses ───────────────────────────────────────────────
  { const st = cut(1), w0 = WI(1, 0), w1 = WI(1, 1);
    add({ id: 'S02', at: st, note: 'Appooppan and Ammamma side by side, each gets a red cross', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.55, 0, -3.4]); put(kAma, [0.55, 0, -3.4]); put(kUnni, null);
      kApu.set({ mood: t > w0 ? 'shock' : 'proud', armL: [20, 10], armR: [100, 70], holdR: watchProp, blink: blink(t) });
      kAma.set({ mood: t > w1 ? 'shock' : 'smug', armL: [20, 10], armR: [20, 10], look: [-0.4, 0.2], blink: blink(t, 1) });
      shoot(KT.scene, kPeople, ...track(0, 1.38, -3.4, 5.3, 4.9, 0.5), k, LOOKS.room);
      blit();
      crossX(250, 560, 1.4, pop(t, w0)); crossX(830, 560, 1.4, pop(t, w1));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w0, 'stamp', { gain: 0.8 }); cue(w1, 'stamp', { gain: 0.8 }); }

  // ── 3 · L2: "അപ്പൂപ്പന്റെ വാച്ച് പത്തു മിനിറ്റ് ഫാസ്റ്റാണ്." watch card with +10 ──────────────────────────────
  { const st = cut(2), w0 = WI(2, 1), w1 = WI(2, 2);
    add({ id: 'S03', at: st, note: 'Appooppan proudly shows his watch; watch card 8:50 and a +10 chip', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.2, 0, -3.4]); put(kAma, null); put(kUnni, null);
      kApu.set({ mood: 'proud', armL: [20, 10], armR: [100, 75], holdR: watchProp, blink: blink(t), talk: talk(t, t > st + 0.1 && t < WI(2, 4, 'e')) });
      shoot(KT.scene, kPeople, ...track(-0.2, 1.43, -3.4, 4.8, 4.0, 0.62, 0.1, 0), k, LOOKS.room);
      blit();
      const a = pop(t, w0); if (a > 0) { ctx.save(); ctx.translate(540, 470); ctx.scale(a, a); ctx.rotate((1 - a) * 0.4); dial(0, 0, 165, 8, lerp(38, 50, eo(clamp((t - w0) / 0.5))), { gold: true, strap: true }); ctx.restore(); }
      chip('+10', 540, 930, '#E58A1A', pop(t, w1), 110);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w0, 'pop', { gain: 0.8 }); cue(w1, 'ding', { gain: 0.7 }); }

  // ── 4 · L3: "അമ്മൂമ്മയുടെ ക്ലോക്ക് പത്തു മിനിറ്റ് സ്ലോയാണ്." wall-clock card with −10 ──────────────────────────
  { const st = cut(3), w0 = WI(3, 1), w1 = WI(3, 2);
    add({ id: 'S04', at: st, note: 'Ammamma under her wall clock; wall-clock card 8:30 and a -10 chip', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kAma, [-2.4, 0, -4.8]); put(kApu, null); put(kUnni, null);
      kAma.set({ mood: 'happy', armL: [30, 20], armR: [20, 10], look: [-0.5, -0.5], blink: blink(t), talk: talk(t, t > st + 0.1 && t < WI(3, 4, 'e')) });
      wclock.setTime(8, 30); wclock.pend.rotation.z = Math.sin(t * 3) * 0.3;
      shoot(KT.scene, kPeople, ...track(-2.4, 1.33, -4.8, 4.8, 4.0, 0.62, 0.6, 0.2), k, LOOKS.room);
      blit();
      const a = pop(t, w0); if (a > 0) { ctx.save(); ctx.translate(540, 470); ctx.scale(a, a); ctx.rotate((1 - a) * -0.4); dial(0, 0, 165, 8, lerp(40, 30, eo(clamp((t - w0) / 0.5))), {}); ctx.restore(); }
      chip('−10', 540, 930, '#3C6FB6', pop(t, w1), 110);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w0, 'pop', { gain: 0.8 }); cue(w1, 'ding', { gain: 0.7 }); cue(st + 0.4, 'tock', { gain: 0.5 }); cue(st + 1.4, 'tock', { gain: 0.5 }); }

  // ── 5 · L4: "അപ്പൂപ്പന് വൈകുന്നത് ഇഷ്ടമല്ല." LATE with a slash ────────────────────────────────────────────
  { const st = cut(4), w1 = WI(4, 1), w2 = WI(4, 2);
    add({ id: 'S05', at: st, note: 'Appooppan taps his watch, sweating; LATE stamp then a no-sign', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [0.0, 0, -3.4]); put(kAma, null); put(kUnni, null);
      kApu.set({ mood: 'worried', sweat: 1, armL: [20, 10], armR: [100, 75 + Math.sin(t * 14) * 8], holdR: watchProp, legs: 'walk', phase: t * 11, look: [0.3, 0.2], blink: blink(t) });
      shoot(KT.scene, kPeople, V3(0.9, 1.85, -0.2), V3(0.4, 1.9, -0.9), V3(0, 1.7, -3.4), null, k, LOOKS.room);
      blit();
      stampWord('LATE!', 540, 640, -0.1, pop(t, w1), RED, 150); slash(540, 640, 260, clamp((t - w2) / 0.35));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w1, 'stamp', { gain: 0.9 }); cue(w2, 'zip', { gain: 0.6 }); }

  // ── 6 · L5: "അമ്മൂമ്മയ്ക്ക് ധൃതി ഇഷ്ടമല്ല." a snail, no rush ─────────────────────────────────────────────
  { const st = cut(5), w1 = WI(5, 1), w2 = WI(5, 2);
    add({ id: 'S06', at: st, note: 'Ammamma sips tea, eyes closed, a snail crawls past; RUSH stamp with a no-sign', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kAma, [0.0, 0, -3.4]); put(kApu, null); put(kUnni, null);
      kAma.set({ mood: 'happy', blink: 1, armL: [30, 20], armR: [50, -110], holdR: PROPS.cup, v: 'cup', bob: Math.sin(t * 2) * 3, lean: Math.sin(t * 1.5) * 2 });
      shoot(KT.scene, kPeople, V3(-0.9, 1.6, -0.2), V3(-0.4, 1.65, -0.9), V3(0, 1.45, -3.4), null, k, LOOKS.room);
      blit();
      snail(lerp(230, 640, (t - st) / d), 1215, 0.9, t);
      stampWord('RUSH', 540, 640, 0.08, pop(t, w1), '#E58A1A', 150); slash(540, 640, 250, clamp((t - w2) / 0.35));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w1, 'stamp', { gain: 0.9 }); cue(w2, 'zip', { gain: 0.6 }); }

  // ── 7 · L6: "ഇന്ന് ഉണ്ണിയുടെ ക്രിസ്മസ് പരീക്ഷയാണ്." Unni at the table, calendar card ───────────────────────
  { const st = cut(6), w0 = WI(6, 2);
    add({ id: 'S07', at: st, note: 'Unni at the breakfast table under the glowing star, yawning; exam calendar card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kUnni, [0.3, 0, -3.4]); put(kApu, null); put(kAma, null);
      kUnni.set({ mood: t < st + 0.9 ? 'tired' : 'happy', talk: t < st + 0.9 ? 0.9 : 0, armL: [20, 10], armR: [40, -80], look: [0.2, 0.3], blink: blink(t) });
      shoot(KT.scene, kPeople, ...track(0.3, 1.11, -3.4, 4.8, 4.1, 0.55), k, LOOKS.room);
      blit();
      const a = pop(t, w0); if (a > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(a * 0.9, a * 0.9); ctx.rotate((1 - a) * 0.3 - 0.04);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-290, -300, 600, 640, 30); ctx.fill(); ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-300, -320, 600, 640, 30); ctx.fill(); ctx.stroke();
        ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-300, -320, 600, 150, [30, 30, 0, 0]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 90px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DEC 15', 0, -242);
        ctx.fillStyle = INK; ctx.font = '900 250px Inter'; ctx.fillText('15', 0, -20); ctx.font = '700 62px NotoML'; ctx.fillStyle = '#B5372E'; ctx.fillText('ക്രിസ്മസ് പരീക്ഷ', 0, 200, 540);
        ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w0, 'pop', { gain: 0.9 }); cue(w0 + 0.1, 'sparkle', { gain: 0.5 }); }

  // ── 8 · L7: "അടുക്കളയിലെ ക്ലോക്കിൽ എട്ടരയേ ആയുള്ളൂ." Unni looks at the wall clock: 8:30 ─────────────────────────
  { const st = cut(7), w0 = WI(7, 1), w2 = WI(7, 2);
    add({ id: 'S08', at: st, note: 'Unni glances up at the wall clock; wall-clock card shows 8:30', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kUnni, [-0.6, 0, -3.4]); put(kApu, null); put(kAma, null);
      kUnni.set({ mood: 'neutral', look: [-0.8, -0.8], armL: [20, 10], armR: [30, -60], blink: blink(t), talk: talk(t, t > st + 0.2 && t < WI(7, 3, 'e')) });
      wclock.setTime(8, 30); wclock.pend.rotation.z = Math.sin(t * 3) * 0.3;
      shoot(KT.scene, kPeople, ...track(-0.6, 1.11, -3.4, 4.6, 4.0, 0.55, 0.3, 0), k, LOOKS.room);
      blit();
      const a = pop(t, w0); if (a > 0) { ctx.save(); ctx.translate(540, 480); ctx.scale(a, a); dial(0, 0, 165, 8, 30, {}); ctx.restore(); }
      chip('8:30', 540, 880, '#3C6FB6', pop(t, w2), 110);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w0, 'pop', { gain: 0.8 }); cue(w2, 'ding', { gain: 0.6 }); }

  // ── 9 · L8: "ഹായ്, ധാരാളം സമയമുണ്ട്!" Unni relaxes ──────────────────────────────────────────────────────
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'Unni stretches and lounges happily with an idli; camera pulls back', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kUnni, [0.3, 0, -3.4]); put(kApu, null); put(kAma, null);
      const up = eob(seg(lt, 0.15, 0.6));
      kUnni.set({ mood: 'laugh', armL: [lerp(20, 150, up), 10], armR: [lerp(20, 150, up), 10], lean: Math.sin(t * 3) * 3, bob: Math.sin(t * 6) * 3, blink: blink(t) });
      shoot(KT.scene, kPeople, ...track(0.3, 1.11, -3.4, 3.4, 4.8, 0.52), k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.3, 'boing', { gain: 0.6 }); }

  // ── 10 · L9: "പക്ഷേ അപ്പൂപ്പന്റെ വാച്ചിൽ ഒമ്പതാകാൻ പത്തു മിനിറ്റ് മാത്രം!" watch 8:50 ──────────────────────────
  { const st = cut(9), w0 = WI(9, 2), w3 = WI(9, 3);
    add({ id: 'S10', at: st, note: 'Appooppan bursts in holding up his watch; Unni shocked; watch card 8:50', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.45, 0, -3.4]); put(kUnni, [0.45, 0, -3.5]); put(kAma, null);
      kApu.set({ mood: 'worried', sweat: 1, armL: [20, 10], armR: [100, 75], holdR: watchProp, talk: talk(t, t < WI(9, 6, 'e')), blink: blink(t) });
      kUnni.set({ mood: t > w0 ? 'shock' : 'happy', armL: [60, 20], armR: [60, 20], look: [-0.7, 0], blink: blink(t, 1) });
      shoot(KT.scene, kPeople, ...track(0.0, 1.11, -3.4, 5.4, 4.9, 0.57), k, LOOKS.room);
      blit();
      const a = pop(t, w0); if (a > 0) { ctx.save(); ctx.translate(540, 450); ctx.scale(a, a); ctx.rotate((1 - a) * 0.4); dial(0, 0, 160, 8, 50, { gold: true, strap: true }); ctx.restore(); }
      chip('8:50', 540, 900, '#E58A1A', pop(t, w3), 110);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w0, 'pop', { gain: 0.8 }); cue(WI(9, 6), 'boing', { gain: 0.8 }); }

  // ── 11 · L10: "ഉണ്ണി ആകെ കുഴങ്ങി!" Unni dizzy between the two clocks ───────────────────────────────────────
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'Unni dizzy, head turning between the wall clock and the watch', draw(lt, d, t, blit) {
      const k = clamp(lt / d); put(kUnni, [0.3, 0, -3.4]); put(kApu, null); put(kAma, null);
      const sw = Math.sin(t * 7);
      kUnni.set({ mood: lt > 0.5 ? 'dizzy' : 'worried', sweat: 1, look: [sw, -0.2], armL: [60, 80], armR: [60, 80], lean: sw * 6, blink: 0 });
      shoot(KT.scene, kPeople, ...track(0.3, 1.11, -3.4, 4.6, 3.9, 0.55, Math.sin(t * 5) * 0.05, 0), eio(k), LOOKS.room);
      blit();
      const on = sw > 0;
      ctx.save(); ctx.translate(250, 470); ctx.scale(on ? 0.82 : 1.05, on ? 0.82 : 1.05); dial(0, 0, 130, 8, 30, {}); ctx.restore();
      ctx.save(); ctx.translate(830, 470); ctx.scale(on ? 1.05 : 0.82, on ? 1.05 : 0.82); dial(0, 0, 130, 8, 50, { gold: true, strap: true }); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(st + 0.2 + i * 0.45, 'tock', { gain: 0.5 }); }

  // ── 12 · L11: "ആരുടേതാണ് ശരി?" three-shot with a question mark ────────────────────────────────────────────
  { const st = cut(11), w1 = WI(11, 1);
    add({ id: 'S12', at: st, note: 'Appooppan, Unni, Ammamma in a row, big question mark', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.66, 0, -3.4]); put(kUnni, [0.0, 0, -3.4]); put(kAma, [0.66, 0, -3.4]);
      kApu.set({ mood: 'smug', armR: [100, 75], holdR: watchProp, armL: [20, 10], blink: blink(t) }); kUnni.set({ mood: 'worried', sweat: 1, look: [Math.sin(t * 4), 0], armL: [30, 30], armR: [30, 30] });
      kAma.set({ mood: 'smug', armL: [20, 10], armR: [20, 10], look: [-0.5, 0], blink: blink(t, 1) });
      shoot(KT.scene, kPeople, ...track(0, 1.11, -3.4, 6.2, 5.6, 0.57), k, LOOKS.room);
      blit();
      const a = pop(t, w1 - 0.1); if (a > 0) { ctx.save(); ctx.translate(540, 560); ctx.rotate(Math.sin(t * 6) * 0.08); ctx.scale(a * 1.3, a * 1.3); ctx.font = '900 420px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFD43B'; ctx.fillText('?', 0, 0); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w1, 'boing', { gain: 0.8 }); }

  // ── 13 · L12: "അപ്പൂപ്പൻ പറഞ്ഞു, എന്റേത്!" ────────────────────────────────────────────────────────────────────
  { const st = cut(12), w2 = WI(12, 2);
    add({ id: 'S13', at: st, note: 'Appooppan thumps his chest: mine!', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [0.0, 0, -3.4]); put(kAma, null); put(kUnni, null);
      const th = t > w2 ? Math.abs(Math.sin((t - w2) * 14)) : 0;
      kApu.set({ mood: t > w2 ? 'proud' : 'neutral', talk: talk(t, t > st + 0.15 && t < WI(12, 2, 'e')), armL: [20, 10], armR: [60 + th * 10, -120 + th * 20], blink: blink(t), bob: th * -4 });
      shoot(KT.scene, kPeople, ...track(0, 1.43, -3.4, 3.8, 3.2, 0.5), k, LOOKS.room);
      blit();
      const a = pop(t, w2) || 0.001; ctx.save(); ctx.translate(830, 520); ctx.scale(a, a); dial(0, 0, 120, 8, 50, { gold: true, strap: true }); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 3; i++) cue(w2 + 0.1 + i * 0.22, 'thud', { gain: 0.5 }); }

  // ── 14 · L13: "അമ്മൂമ്മ പറഞ്ഞു, അല്ല, എന്റേത്!" ──────────────────────────────────────────────────────────────
  { const st = cut(13), w2 = WI(13, 2), w3 = WI(13, 3);
    add({ id: 'S14', at: st, note: 'Ammamma shakes her head, hand on hip: no, mine!', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kAma, [0.0, 0, -3.4]); put(kApu, null); put(kUnni, null);
      kAma.set({ mood: t > w2 ? 'angry' : 'smug', talk: talk(t, t > st + 0.15 && t < WI(13, 3, 'e')), armL: [60, -100], armR: [lerp(20, 80, seg(t, w2, w3)), -90], lean: t > w2 ? Math.sin((t - w2) * 9) * 3 : 0, blink: blink(t, 1) });
      shoot(KT.scene, kPeople, ...track(0, 1.33, -3.4, 3.8, 3.2, 0.5), k, LOOKS.room);
      blit();
      const a = pop(t, w3) || 0.001; ctx.save(); ctx.translate(230, 520); ctx.scale(a, a); dial(0, 0, 120, 8, 30, {}); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w2, 'boing', { gain: 0.6 }); cue(w3, 'thud', { gain: 0.5 }); }

  // ── 15 · L14: "ഉണ്ണി ഒരു നിമിഷം ആലോചിച്ചു." thinking, then a light bulb ─────────────────────────────────────────
  { const st = cut(14), w3 = WI(14, 3);
    add({ id: 'S15', at: st, note: 'Unni thinks, hand on chin, camera creeps in; a bulb lights up at the end', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kUnni, [0.3, 0, -3.4]); put(kApu, null); put(kAma, null);
      kUnni.set({ mood: 'neutral', look: [0.6, -0.8], armL: [20, 10], armR: [100, -150], blink: blink(t) });
      shoot(KT.scene, kPeople, ...track(0.3, 1.11, -3.4, 4.2, 3.3, 0.54), k, LOOKS.room);
      blit();
      [0, 1, 2].forEach((i) => { const a = pop(t, st + 0.3 + i * 0.35); if (a > 0) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(640 + i * 70, 560 - i * 50, 20 * a, 0, 7); ctx.fill(); } });
      bulb(790, 380, 1.0, pop(t, w3 - 0.1), t);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 3; i++) cue(st + 0.3 + i * 0.35, 'pop', { gain: 0.5 }); cue(w3 - 0.1, 'ding', { gain: 0.9 }); cue(w3 - 0.05, 'sparkle', { gain: 0.6 }); }

  // ── 16 · L15: "ഒന്ന് പത്തു കൂടുതൽ, ഒന്ന് പത്തു കുറവ്." the arithmetic ─────────────────────────────────────────────
  { const st = cut(15), wa = WI(15, 2), wb = WI(15, 5), wc = WI(16, 0) - 0.4;
    add({ id: 'S16', at: st, note: 'two dials, +10 and -10, then = 0', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kUnni, [0.3, 0, -3.4]); put(kApu, null); put(kAma, null);
      kUnni.set({ mood: 'proud', look: [0.2, -0.6], armL: [20, 10], armR: [150, 20], blink: blink(t), talk: talk(t, t < WI(15, 5, 'e')) });
      shoot(KT.scene, kPeople, ...track(0.3, 1.11, -3.4, 4.6, 4.2, 0.58), k, LOOKS.room);
      blit();
      ctx.save(); ctx.fillStyle = 'rgba(20,16,34,0.35)'; ctx.fillRect(0, 230, 1080, 760); ctx.restore();
      const p1 = pop(t, st + 0.15) || 0.001, p2 = pop(t, st + 0.3) || 0.001;
      ctx.save(); ctx.translate(290, 480); ctx.scale(p1, p1); dial(0, 0, 130, 8, 50, { gold: true, strap: true }); ctx.restore();
      ctx.save(); ctx.translate(790, 480); ctx.scale(p2, p2); dial(0, 0, 130, 8, 30, {}); ctx.restore();
      chip('+10', 290, 780, '#E58A1A', pop(t, wa), 100); chip('−10', 790, 780, '#3C6FB6', pop(t, wb), 100);
      chip('+10 −10 = 0', 540, 930, GREEN, pop(t, wc), 92);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wa, 'pop', { gain: 0.8 }); cue(wb, 'pop', { gain: 0.8 }); cue(wc, 'ding', { gain: 0.8 }); }

  // ── 17 · L16: "അപ്പോൾ ശരിക്കുള്ള സമയം എട്ടേ നാൽപ്പത്!" the real time: 8:40 ────────────────────────────────────────
  { const st = cut(16), w3 = WI(16, 3), w4 = WI(16, 4);
    add({ id: 'S17', at: st, note: 'big golden dial 8:40 between the two small ones; Unni cheers below', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kUnni, [0.3, 0, -3.4]); put(kApu, null); put(kAma, null);
      kUnni.set({ mood: 'laugh', armL: [150, 10], armR: [150, 10], bob: Math.abs(Math.sin(t * 8)) * 6, blink: blink(t) });
      shoot(KT.scene, kPeople, ...track(0.3, 1.11, -3.4, 4.8, 4.3, 0.58), k, LOOKS.room);
      blit();
      ctx.save(); ctx.fillStyle = 'rgba(20,16,34,0.35)'; ctx.fillRect(0, 160, 1080, 860); ctx.restore();
      ctx.save(); ctx.translate(150, 300); ctx.scale(0.8, 0.8); dial(0, 0, 100, 8, 50, { gold: true, strap: true }); ctx.restore();
      ctx.save(); ctx.translate(930, 300); ctx.scale(0.8, 0.8); dial(0, 0, 100, 8, 30, {}); ctx.restore();
      const a = pop(t, w3 - 0.05); if (a > 0) { ctx.save(); ctx.translate(540, 500); ctx.scale(a, a); dial(0, 0, 200, 8, lerp(30, 40, eo(clamp((t - w3) / 0.5))), { gold: true, glow: true }); ctx.restore(); }
      chip('8:40', 540, 880, GREEN, pop(t, w4), 140);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w3, 'pop', { gain: 0.9 }); cue(w4, 'ding', { gain: 1 }); cue(w4 + 0.05, 'sparkle', { gain: 0.7 }); }

  // ── 18 · L17: "ഉണ്ണി ഓടി." Unni sprints down the street ────────────────────────────────────────────────────────
  { const st = cut(17);
    add({ id: 'S18', at: st, note: 'street: Unni sprints, camera tracks low in front', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const z = SCH.z + 9 - k * 5.4;
      put(sUnni, [3.2, 0, z]); put(sPeon, null);
      sUnni.set({ mood: 'laugh', legs: 'run', phase: t * 20, armL: [50 + Math.sin(t * 20) * 40, 40], armR: [50 - Math.sin(t * 20) * 40, 40], bob: Math.abs(Math.sin(t * 20)) * 6 });
      shoot(ST.scene, sPeople(), V3(1.4, 1.0, z + 5.2), V3(1.6, 1.1, z + 4.4), V3(3.2, 1.0, z), V3(3.2, 1.1, z - 1.0), k, { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.8 }); for (let i = 0; i < 4; i++) cue(st + 0.1 + i * 0.25, 'tock', { gain: 0.4 }); }

  // ── 19 · L18 first word: "ബെല്ലടിച്ചതും" bell rings as Unni skids in at the gate ─────────────────────────────────
  const w18u = WI(18, 1) - 0.04;
  { const st = cut(18), bellAt = st + 0.28;
    add({ id: 'S19', at: st, note: 'school gate: Unni skids in exactly as the peon rings the bell', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const run = eo(clamp(lt / 0.3));
      put(sUnni, [lerp(3.2, 4.9, run), lerp(0, 0.18, clamp((run - 0.7) * 3)), SCH.z + lerp(2.6, -0.2, run)]); put(sPeon, [4.9, 0.18, SCH.z - 1.05]);
      const ring = t > bellAt ? Math.sin((t - bellAt) * 40) : 0;
      sUnni.set({ mood: run < 1 ? 'laugh' : 'proud', legs: run < 1 ? 'run' : 'stand', phase: t * 20, armL: run < 1 ? [60, 40] : [150, 10], armR: run < 1 ? [30, 40] : [150, 10], lean: run < 1 ? -8 : 0 });
      sPeon.set({ mood: 'happy', armR: [t > bellAt ? 120 + ring * 25 : 80, -50], holdR: bellProp, armL: [20, 10], blink: blink(t) });
      shoot(ST.scene, sPeople(), V3(2.8, 1.35, SCH.z + 0.8), V3(3.1, 1.3, SCH.z + 0.5), V3(4.9, 1.0, SCH.z - 0.55), null, k, { ...LOOKS.street, fov: 60 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(st + 0.28, 'ding', { gain: 1 }); cue(st + 0.4, 'ding', { gain: 0.9 }); cue(st + 0.52, 'ding', { gain: 0.8 }); cue(st + 0.3, 'thud', { gain: 0.4 }); }

  // ── 20 · L18 last words: "ഉണ്ണി ക്ലാസ്സിൽ!" Unni at his desk ───────────────────────────────────────────────────
  { const st = w18u, w2 = WI(18, 2);
    add({ id: 'S20', at: st, note: 'classroom: Unni at his desk, arm up; 8:40 on the board', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      put(cUnni, [-2.2, 0, -3.3]); put(cKid1, [-3.2, 0, -4.8]); put(cKid2, [-1.1, 0, -4.8]);
      cUnni.set({ mood: 'proud', armL: [20, 10], armR: [150, 10], bob: Math.sin(t * 12) * 2, blink: blink(t) });
      cKid1.set({ mood: 'shock', look: [0.6, 0.2], armL: [20, 10], armR: [20, 10] }); cKid2.set({ mood: 'laugh', armL: [20, 10], armR: [20, 10] });
      shoot(CL.scene, cPeople, ...track(-2.2, 1.11, -3.3, 5.6, 5.0, 0.52, 0.1, 0.1), k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w2, 'sparkle', { gain: 0.8 }); }

  // ── 21 · L19: "അമ്പത് വർഷമായി അവർ സമയത്തെച്ചൊല്ലി വഴക്കിടുന്നു." bickering, 50 years counter ───────────────────────
  { const st = cut(19), w0 = WI(19, 0);
    add({ id: 'S21', at: st, note: 'Appooppan and Ammamma bicker, pointing at their own clocks; a year counter runs up to 50', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.52, 0, -3.4]); put(kAma, [0.52, 0, -3.4]); put(kUnni, null);
      const a1 = Math.sin(t * 9) > 0, a2 = Math.sin(t * 9 + 2) > 0;
      kApu.set({ mood: 'angry', talk: a1 ? 0.9 : 0.1, armL: [20, 10], armR: [100, 75], holdR: watchProp, lean: Math.sin(t * 9) * 3, blink: 0 });
      kAma.set({ mood: 'angry', talk: a2 ? 0.9 : 0.1, armL: [20, 10], armR: [90, -40 + Math.sin(t * 9) * 20], lean: Math.sin(t * 9 + 2) * -3, blink: 0 });
      shoot(KT.scene, kPeople, ...track(0, 1.33, -3.4, 5.4, 4.9, 0.56, -0.15, 0.15), k, LOOKS.room);
      blit();
      const n = Math.round(lerp(1, 50, eo(clamp((t - w0) / 0.5)))); const a = pop(t, w0);
      if (a > 0) { ctx.save(); ctx.translate(540, 470); ctx.scale(a, a); ctx.font = '900 300px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 36; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.strokeText(String(n), 0, 0); ctx.fillStyle = '#FFD43B'; ctx.fillText(String(n), 0, 0);
        ctx.font = '700 96px NotoML'; ctx.strokeText('വർഷം', 0, 190); ctx.fillStyle = '#FFFFFF'; ctx.fillText('വർഷം', 0, 190); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(w0 + i * 0.08, 'tock', { gain: 0.35 }); cue(w0 + 0.5, 'ding', { gain: 0.7 }); }

  // ── 22 · L20: "എന്നിട്ടും ഒരിക്കലും വൈകിയിട്ടില്ല." the three together, a big green check ─────────────────────────────
  { const st = cut(20), w2 = WI(20, 2);
    add({ id: 'S22', at: st, note: 'the family together, smiling; green check', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.68, 0, -3.4]); put(kUnni, [0.0, 0, -3.3]); put(kAma, [0.68, 0, -3.4]);
      kApu.set({ mood: 'happy', armL: [20, 10], armR: [30, 20], blink: blink(t) }); kUnni.set({ mood: 'happy', armL: [40, 20], armR: [40, 20], bob: Math.sin(t * 5) * 3, blink: blink(t, 1) }); kAma.set({ mood: 'happy', armL: [20, 10], armR: [30, 20], blink: blink(t, 2) });
      shoot(KT.scene, kPeople, ...track(0, 1.11, -3.4, 6.0, 6.6, 0.57), k, LOOKS.room);
      blit();
      tick(540, 520, 2.2, pop(t, w2 - 0.1));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(w2 - 0.1, 'ding', { gain: 0.9 }); cue(w2, 'sparkle', { gain: 0.7 }); }

  // ── 23 · L21: "ഈ വീട്ടിൽ രണ്ടു സമയമുണ്ട്." back to the opening kitchen (loop) ──────────────────────────────────────
  { const st = cut(21);
    add({ id: 'S23', at: st, note: 'the opening kitchen wide again, slowly pulling back', draw(lt, d, t, blit) {
      const k = clamp(lt / d); wideKitchen(t);
      shoot(KT.scene, kPeople, KIT_WIDE[1], KIT_WIDE[0], KIT_WIDE[2], KIT_WIDE[3], k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.6, 'tock', { gain: 0.5 }); cue(st + 1.6, 'tock', { gain: 0.5 }); }

  // ── 24 · L22: "രണ്ടും തെറ്റാണ്, പക്ഷേ ഒന്നിച്ചാൽ ശരിയാണ്!" the two dials merge into one, 8:40 ───────────────────────────
  { const st = cut(22), wm = WI(22, 3), wk = WI(22, 4);
    add({ id: 'S24', at: st, note: 'both dials slide together into one golden 8:40 with a check mark; the couple smile below', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); put(kApu, [-0.55, 0, -3.4]); put(kAma, [0.55, 0, -3.4]); put(kUnni, null);
      kApu.set({ mood: 'happy', armL: [20, 10], armR: [30, 20], blink: blink(t) }); kAma.set({ mood: 'happy', armL: [20, 10], armR: [30, 20], blink: blink(t, 1.5) });
      shoot(KT.scene, kPeople, ...track(0, 1.33, -3.4, 5.2, 4.7, 0.6), k, LOOKS.room);
      blit();
      ctx.save(); ctx.fillStyle = 'rgba(20,16,34,0.30)'; ctx.fillRect(0, 280, 1080, 760); ctx.restore();
      const m = eio(clamp((t - wm) / 0.6)), a = pop(t, st + 0.1) || 0.001;
      if (m < 1) {
        ctx.save(); ctx.globalAlpha = 1 - clamp(m * 1.6); ctx.translate(lerp(290, 540, m), 640); ctx.scale(a, a); dial(0, 0, 150, 8, 50, { gold: true, strap: true }); ctx.restore();
        ctx.save(); ctx.globalAlpha = 1 - clamp(m * 1.6); ctx.translate(lerp(790, 540, m), 640); ctx.scale(a, a); dial(0, 0, 150, 8, 30, {}); ctx.restore();
      }
      const big = pop(t, wm + 0.35); if (big > 0) { ctx.save(); ctx.translate(540, 640); ctx.scale(big, big); dial(0, 0, 240, 8, 40, { gold: true, glow: true }); ctx.restore(); }
      tick(830, 400, 1.2, pop(t, wk));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wm, 'slide', { dur: 0.6, gain: 0.5 }); cue(wm + 0.4, 'pop', { gain: 0.9 }); cue(wk, 'ding', { gain: 1 }); cue(wk + 0.05, 'sparkle', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
