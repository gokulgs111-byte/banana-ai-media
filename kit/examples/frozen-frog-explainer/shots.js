// WHAT HAPPENS WHEN A FROG FREEZES SOLID (lane A explainer, English, Tall Tale 3D look)
// A shot: { id, at, note, draw(lt, d, t, blit) }. Times come from the voice: cut(i) = just before line i, Wd('word', i) = when it is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon, INK } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const { mat } = WD;
const cy = (r1, r2, h, m, x = 0, y = 0, z = 0, p, sg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };

// ── the wood frog: a flat cut-out like the people (ink outline, tan-brown back, dark eye mask, cream belly) ──
const FB = '#B4824F', FBD = '#8C5E36', FBELLY = '#F3E3BC', FMASK = '#3A271B';
const BODY = [[500, 400, 330, 190], [780, 385, 190, 135]];            // two blobs that make the body + snout
function drawFrog(g, st) {
  const { ice = 0, eye = 'open', leg = 0 } = st;
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9;
  const union = new Path2D(); BODY.forEach(([x, y, rx, ry]) => union.ellipse(x, y, rx, ry, 0, 0, TAU));
  // far front leg
  g.fillStyle = FBD; g.beginPath(); g.ellipse(720, 540, 36, 66, 0.25, 0, TAU); g.fill(); g.stroke();
  // body silhouette: thick stroke first, then fill (leaves one clean outer outline)
  g.lineWidth = 18; BODY.forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke(); });
  g.fillStyle = FB; g.fill(union);
  g.save(); g.clip(union);
  g.fillStyle = FBELLY; g.beginPath(); g.ellipse(620, 585, 470, 130, 0, 0, TAU); g.fill();
  g.fillStyle = FBD; [[380, 262, 70, 26, -0.2], [510, 240, 82, 24, 0], [630, 262, 58, 22, 0.25], [300, 330, 46, 20, -0.5]].forEach(([x, y, rx, ry, r]) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill(); });
  g.fillStyle = FMASK; g.beginPath(); g.ellipse(780, 318, 175, 56, 0.12, 0, TAU); g.fill();       // the dark mask
  g.restore();
  g.lineWidth = 9; g.beginPath(); g.moveTo(955, 395); g.quadraticCurveTo(840, 452, 690, 418); g.stroke();      // mouth
  g.fillStyle = INK; g.beginPath(); g.ellipse(930, 336, 9, 6, 0, 0, TAU); g.fill();                            // nostril
  g.fillStyle = FBD; g.beginPath(); g.arc(655, 340, 28, 0, TAU); g.fill(); g.lineWidth = 6; g.stroke();         // ear drum
  // eye bump + eye
  g.lineWidth = 9; g.fillStyle = FB; g.beginPath(); g.arc(770, 268, 64, 0, TAU); g.fill(); g.stroke();
  if (eye === 'open' || eye === 'wideL') {
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(770, 268, 48, 0, TAU); g.fill(); g.lineWidth = 7; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(784, 272, 25, 29, 0, 0, TAU); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(776, 260, 8, 0, TAU); g.fill();
  } else if (eye === 'happy') {
    g.lineWidth = 12; g.beginPath(); g.arc(770, 290, 36, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
  } else {                                                               // closed: a heavy sleepy lid
    g.fillStyle = FBD; g.beginPath(); g.arc(770, 268, 50, 0, Math.PI); g.fill(); g.lineWidth = 10; g.beginPath(); g.moveTo(718, 272); g.quadraticCurveTo(770, 300, 822, 272); g.stroke();
  }
  // hind leg: thigh, then shin+foot that can twitch about the ankle
  g.save(); g.translate(262, 572); g.rotate(-leg * 0.7); g.translate(-262, -572);
  g.lineWidth = 9; g.fillStyle = FB; g.beginPath(); g.ellipse(402, 572, 152, 30, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = FBD; [0, 1, 2].forEach((i) => { g.beginPath(); g.ellipse(548 + i * 20, 566 + i * 7, 30, 15, 0.2, 0, TAU); g.fill(); g.stroke(); });
  g.restore();
  g.fillStyle = FB; g.beginPath(); g.ellipse(352, 450, 150, 106, -0.5, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = FBD; g.beginPath(); g.ellipse(330, 420, 70, 34, -0.5, 0, TAU); g.fill();
  // near front leg
  g.fillStyle = FB; g.beginPath(); g.ellipse(680, 530, 38, 66, 0.2, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = FB; g.beginPath(); g.ellipse(742, 580, 58, 20, 0, 0, TAU); g.fill(); g.stroke();
  // ice: a cool tint, frost patches, then crystals standing on the back
  if (ice > 0.02) {
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(200,238,255,${0.74 * ice})`; g.fillRect(0, 0, 1024, 640);
    g.fillStyle = `rgba(255,255,255,${0.62 * ice})`; for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(180 + rnd(i) * 740, 230 + rnd(i * 3.1) * 340, 24 + rnd(i * 7) * 38, 12 + rnd(i * 5) * 22, rnd(i * 2) * 3, 0, TAU); g.fill(); }
    g.restore();
    const n = Math.floor(ice * 7);
    for (let i = 0; i < n; i++) {
      const a = -2.7 + (i / 6) * 2.3 + (rnd(i * 2.2) - 0.5) * 0.25, bx = 500 + Math.cos(a) * 322, by = 400 + Math.sin(a) * 186, len = (20 + rnd(i * 4.4) * 30) * Math.min(1, ice * 1.3);
      const nx = Math.cos(a), ny = Math.sin(a), px = -ny, py = nx;
      g.fillStyle = '#F2FBFF'; g.lineWidth = 6; g.beginPath(); g.moveTo(bx + px * 20, by + py * 20); g.lineTo(bx + nx * len * 0.55 + px * 12, by + ny * len * 0.55 + py * 12); g.lineTo(bx + nx * len, by + ny * len); g.lineTo(bx + nx * len * 0.55 - px * 12, by + ny * len * 0.55 - py * 12); g.lineTo(bx - px * 20, by - py * 20); g.closePath(); g.fill(); g.stroke();
    }
    for (let i = 0; i < Math.floor(ice * 5); i++) { const x = 330 + i * 120, h = 26 + rnd(i * 9) * 24; g.fillStyle = '#DDF2FF'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 14, 597); g.lineTo(x, 597 + h); g.lineTo(x + 14, 597); g.closePath(); g.fill(); g.stroke(); }
  }
}
const frogCache = {};
function frogCanvas(st) {
  const key = Math.round((st.ice || 0) * 10) + '|' + (st.eye || 'open') + '|' + Math.round((st.leg || 0) * 8);
  if (frogCache[key]) return frogCache[key];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 680; drawFrog(c.getContext('2d'), st);
  frogCache[key] = c; return c;
}
const frogTexCache = new Map();
const frogTex = (st) => { const c = frogCanvas(st); if (frogTexCache.has(c)) return frogTexCache.get(c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; frogTexCache.set(c, t); return t; };
let blobT = null;
const blobTex = () => { if (blobT) return blobT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,30,70,0.7)'); gr.addColorStop(0.6, 'rgba(20,30,70,0.25)'); gr.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobT = new THREE.CanvasTexture(c); return blobT; };
function makeFrog({ size = 1.1 } = {}) {
  const k = size / 1024, W = 1024, H = 680, base = 597;
  const m = new THREE.MeshBasicMaterial({ map: frogTex({ ice: 0, eye: 'open', leg: 0 }), transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * k, H * k), m); mesh.position.y = (base - H / 2) * k; mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.5 });
  const group = new THREE.Group(), pivot = new THREE.Group(); pivot.add(mesh); group.add(pivot);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.0, size * 0.42), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; group.add(blob);
  const api = { group, pivot, mesh, size, k,
    set({ ice = 0, eye = 'open', leg = 0, flip = 0, tilt = 0, sx = 1, sy = 1, tint = null } = {}) {
      const tex = frogTex({ ice, eye, leg }); if (m.map !== tex) { m.map = tex; mesh.customDepthMaterial.map = tex; }
      pivot.scale.set(flip ? -sx : sx, sy, 1); pivot.rotation.z = tilt; if (tint) m.color.set(tint); else m.color.set('#FFFFFF'); return api;
    },
    face(cam) { const p = new THREE.Vector3(); group.getWorldPosition(p); pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - group.rotation.y; return api; },
    at(x, y, z) { group.position.set(x, y, z); return api; },
    eyeWorld() { return V3(group.position.x + (770 - 512) * k, group.position.y + (base - 268) * k, group.position.z); } };
  return api;
}

// ── small 3D bits ──
function spruce(s = 1) {
  const g = new THREE.Group();
  cy(0.08 * s, 0.1 * s, 0.6 * s, mat({ color: '#5A4030' }), 0, 0.3 * s, 0, g, 6);
  [[1.05, 1.5, 0.55], [0.82, 1.3, 1.3], [0.56, 1.1, 2.0]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s, 9), mat({ color: '#2F5D50' })); c.position.y = (y + 0.35) * s; c.castShadow = true; g.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78 * s, h * 0.62 * s, 9), mat({ color: '#F4F8FF' })); cap.position.y = (y + 0.35 + h * 0.2) * s + 0.03; g.add(cap);
  });
  return g;
}
function leafPatch(scene, x, z, r = 0.9, seed = 1) {
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(r, 28), mat({ color: '#6B4A33' })); dirt.rotation.x = -Math.PI / 2; dirt.position.set(x, 0.006, z); dirt.receiveShadow = true; scene.add(dirt);
  const cols = ['#A8693E', '#C98A4B', '#8A5A36', '#D9A34A', '#B5553C'];
  for (let i = 0; i < 16; i++) { const a = rnd(seed * 31 + i) * TAU, d = Math.sqrt(rnd(seed * 17 + i * 3.3)) * r * 0.88; const lf = new THREE.Mesh(new THREE.CircleGeometry(0.13, 6), mat({ color: cols[i % 5] })); lf.scale.set(1.7, 1, 1); lf.rotation.set(-Math.PI / 2, 0, rnd(i * 5 + seed) * TAU); lf.position.set(x + Math.cos(a) * d, 0.012 + i * 0.0006, z + Math.sin(a) * d); lf.receiveShadow = true; scene.add(lf); }
}
const sunGlowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.35, 'rgba(255,240,200,0.4)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ── 2D drawing helpers ──
const pill = (txt, x, y, sc = 1, bg = '#FFFFFF', fg = INK, size = 54, padX = 40) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + padX * 2, h = size * 1.7; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, h / 2); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 3); ctx.restore(); };
const bg = (c0 = '#173A7A', c1 = '#3C7BD6') => { const gr = ctx.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, c0); gr.addColorStop(1, c1); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); };
const snowFx = (t, n = 70, sp = 1) => { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.88)'; for (let i = 0; i < n; i++) { const x = ((rnd(i) * 1200 + Math.sin(t * 0.8 + i) * 40 - t * 30 * sp) % 1200 + 1200) % 1200 - 60, y = ((rnd(i * 2.3) * 2000 + t * (90 + rnd(i * 9) * 90) * sp) % 2000), r = 2 + rnd(i * 5.5) * 5; ctx.globalAlpha = 0.35 + rnd(i * 4) * 0.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.restore(); };
const star = (x, y, r, rot = 0, pts = 6, fill = '#EAF8FF', lw = 5) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath(); for (let j = 0; j < pts * 2; j++) { const a = (j / (pts * 2)) * TAU, rr = j % 2 ? r * 0.42 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
const heart = (x, y, s, fill = '#E8434F', lw = 8) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = lw / s; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 60); ctx.bezierCurveTo(-120, -20, -70, -100, 0, -40); ctx.bezierCurveTo(70, -100, 120, -20, 0, 60); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
const ecgV = (p) => p < 0.12 ? 0.12 * Math.sin(p / 0.12 * Math.PI) : p < 0.20 ? 0 : p < 0.24 ? -0.15 * ((p - 0.20) / 0.04) : p < 0.30 ? lerp(-0.15, 1.0, (p - 0.24) / 0.06) : p < 0.36 ? lerp(1.0, -0.3, (p - 0.30) / 0.06) : p < 0.40 ? lerp(-0.3, 0, (p - 0.36) / 0.04) : p < 0.62 ? 0.2 * Math.sin((p - 0.40) / 0.22 * Math.PI) : 0;
const ecgAt = (tau, beats) => { let v = 0; for (const b of beats) { const p = (tau - b) / 0.62; if (p >= 0 && p < 1) v += ecgV(p); } return v; };
function monitor(t, beats, { y = 760, h = 470, col = '#46F08A', flat = false, label = '' } = {}) {
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(70 + 8, y - h / 2 + 12, 940, h, 44); ctx.fill();
  ctx.fillStyle = '#0B1B2E'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(70, y - h / 2, 940, h, 44); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(70,240,138,0.13)'; ctx.lineWidth = 3; for (let x = 110; x < 1000; x += 60) { ctx.beginPath(); ctx.moveTo(x, y - h / 2 + 28); ctx.lineTo(x, y + h / 2 - 28); ctx.stroke(); } for (let yy = y - h / 2 + 40; yy < y + h / 2 - 20; yy += 60) { ctx.beginPath(); ctx.moveTo(100, yy); ctx.lineTo(980, yy); ctx.stroke(); }
  ctx.save(); ctx.beginPath(); ctx.rect(100, y - h / 2 + 20, 880, h - 40); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.beginPath();
  for (let x = 110; x <= 980; x += 5) { const tau = t - (980 - x) / 330; const v = ecgAt(tau, beats); const yy = y + 40 - v * 190; if (x === 110) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); } ctx.stroke(); ctx.restore();
  if (label) { ctx.fillStyle = flat ? '#FF5C5C' : col; ctx.font = '900 70px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, 130, y - h / 2 + 70); }
  ctx.restore();
}
// cells: round bags with a nucleus; f = how much sugar (0 pink, 1 gold)
const hexc = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, k) => { const A = hexc(a), B = hexc(b); return `rgb(${Math.round(lerp(A[0], B[0], k))},${Math.round(lerp(A[1], B[1], k))},${Math.round(lerp(A[2], B[2], k))})`; };
function cell(x, y, r, f = 0, t = 0, seed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  if (f > 0.05) { const gl = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.5); gl.addColorStop(0, `rgba(255,222,90,${0.5 * f})`); gl.addColorStop(1, 'rgba(255,222,90,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, TAU); ctx.fill(); }
  const wob = 1 + 0.02 * Math.sin(t * 3 + seed * 2); ctx.scale(wob, 1 / wob);
  ctx.fillStyle = mixc('#F6A5B0', '#FFD54A', f); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = mixc('#C7516A', '#E08A00', f); ctx.beginPath(); ctx.arc(r * 0.18, -r * 0.1, r * 0.3, 0, TAU); ctx.fill(); ctx.lineWidth = r * 0.06; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r * 0.4, -r * 0.5, r * 0.16, r * 0.1, -0.6, 0, TAU); ctx.fill();
  ctx.restore();
}
const sugarCube = (x, y, s, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#FFF6D0'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, s * 0.22); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,200,60,0.7)'; ctx.beginPath(); ctx.arc(-s * 0.12, -s * 0.12, s * 0.12, 0, TAU); ctx.fill(); ctx.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { win: { bloom: 0.18, aperture: 0.0009, maxblur: 0.007, vignette: 0.15 }, spr: { bloom: 0.25, aperture: 0.0009, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const wide = (sc, bigR = 22) => { const k = sc.sun.key; Object.assign(k.shadow.camera, { left: -bigR, right: bigR, top: bigR, bottom: -bigR }); k.shadow.camera.updateProjectionMatrix(); };

  // ── set 1: a sunny winter forest floor (snow, spruces, a fallen log, a patch of leaves where the frog sits) ──
  const WIN = (() => {
    const scene = new THREE.Scene();
    WD.sky(scene, { top: '#5F9BE0', horizon: '#E6F1FF', ground: '#E6F1FF' });
    WD.clouds(scene, [[-40, 26, -110, 16], [30, 34, -120, 20], [70, 22, -100, 12]], '#FFFFFF');
    const sun = WD.sunlight(scene, E, { col: '#FFF1DA', i: 2.5, pos: [7, 10, 7], target: [0, 0, 0], box: 14, sky: '#BFD8FF', ground: '#E8F0FF', hemi: 1.35, env: 0.3 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(320, 64), mat({ map: WD.T.grass('#F2F7FF', [140, 140]), color: '#F6FAFF' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const hm = mat({ color: '#EAF1FF' });
    [[-70, -100, 55, 15], [15, -125, 80, 20], [95, -105, 50, 13], [-150, -120, 70, 17], [150, -135, 70, 16]].forEach(([x, z, r, h], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), hm); m.scale.set(r, h, r * 0.6); m.position.set(x, -h * 0.25, z); scene.add(m); for (let j = 0; j < 7; j++) { const tr = spruce(2.4); const a = rnd(i * 9 + j) * 2 - 1; tr.position.set(x + a * r * 0.6, h * (0.7 - Math.abs(a) * 0.45), z + r * 0.2); scene.add(tr); } });
    [[-5, -7], [6, -9], [-9, -13], [10, -16], [-3, -19], [14, -6], [-14, -6], [4, -24], [-12, -26], [18, -22], [-6, -4], [8, -4]].forEach(([x, z], i) => { const tr = spruce(1.1 + rnd(i) * 0.7); tr.position.set(x, 0, z); scene.add(tr); });
    leafPatch(scene, 0.0, 0, 0.95, 1);
    const bark = mat({ color: '#7A5236', map: WD.T.planks('#7A5236', [3, 1]) }), ring = mat({ color: '#D9B27A' });
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 3.4, 20), [bark, ring, ring]); log.rotation.z = Math.PI / 2; log.rotation.y = 0.0; log.position.set(-2.0, 0.42, -2.7); log.rotation.y = 0.3; log.castShadow = log.receiveShadow = true; scene.add(log);
    const snowTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.55), mat({ color: '#FFFFFF' })); snowTop.position.set(-2.0, 0.85, -2.7); snowTop.rotation.y = -0.3; scene.add(snowTop);
    [[2.4, -1.0, 0.5], [-3.4, -0.4, 0.4], [3.4, -3.0, 0.7]].forEach(([x, z, s]) => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat({ color: '#9AA5B5' })); r.scale.y = 0.65; r.position.set(x, s * 0.35, z); r.castShadow = true; scene.add(r); const c = new THREE.Mesh(new THREE.SphereGeometry(s * 0.8, 14, 8), mat({ color: '#FFFFFF' })); c.scale.set(1, 0.38, 0.9); c.position.set(x, s * 0.72, z); scene.add(c); });
    return { scene, sun };
  })();
  wide(WIN, 18);

  // ── set 2: a bright green spring meadow with a stone to sit on and a little pond ──
  const SPR = WD.meadow(E, { fenceOn: false, treesOn: true }); SPR.sun.key.position.set(8, 12, 6); SPR.sun.key.target.position.set(1, 0, 0); wide(SPR, 18);
  { const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), mat({ color: '#9AA5B5' })); st.scale.set(1.5, 0.42, 1.0); st.position.set(-1.5, 0.1, 0); st.castShadow = st.receiveShadow = true; SPR.scene.add(st);
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 8), mat({ color: '#5DA83E' })); moss.scale.set(1.2, 0.2, 0.8); moss.position.set(-1.7, 0.2, 0.05); SPR.scene.add(moss);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(1.8, 36), new THREE.MeshStandardMaterial({ color: '#58B4F2', roughness: 0.15, metalness: 0.1 })); pond.rotation.x = -Math.PI / 2; pond.position.set(5.6, 0.02, -0.4); pond.receiveShadow = true; SPR.scene.add(pond);
    [[5.0, -0.9], [6.1, 0.1], [5.7, -1.4]].forEach(([x, z]) => { const lp = new THREE.Mesh(new THREE.CircleGeometry(0.32, 14), mat({ color: '#3F9A3F' })); lp.rotation.x = -Math.PI / 2; lp.position.set(x, 0.03, z); SPR.scene.add(lp); }); }
  const drops = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#9BD8FF', toneMapped: false })); m.visible = false; SPR.scene.add(m); drops.push(m); }

  // ── cast: Theo (teal parka, yellow cap) and the wood frog (one in each set) ──
  const THEO = { body: '#3FA7A0', hat: 'cap', hatCol: '#F2C230', neck: 'scarf', neckCol: '#D8343F', kid: true, extra: ['freckles'] };
  const theoW = new Toon({ ...THEO, extra: ['freckles'] }, { height: 1.4 }), theoS = new Toon({ ...THEO, extra: ['freckles'] }, { height: 1.4 });
  WIN.scene.add(theoW.group); SPR.scene.add(theoS.group);
  const frogW = makeFrog({ size: 1.15 }), frogS = makeFrog({ size: 1.15 });
  WIN.scene.add(frogW.group); SPR.scene.add(frogS.group);
  frogW.at(0, 0.02, 0); frogS.at(-1.5, 0.2, 0);
  const theoPose = (th, t, o = {}) => { th.group.visible = true; th.set({ mood: o.mood || 'neutral', look: o.look || [0, 0], blink: blink(t, 0.7), talk: 0, legs: o.legs || 'stand', phase: o.phase || 0, lean: o.lean || 0, armL: o.armL || [8, 6], armR: o.armR || [8, 6], bob: o.bob || 0 }); };

  // ═══════════════════════════ the shots ═══════════════════════════
  const tHeart0 = Wd('heart', 0), tStopped0 = Wd('stopped', 0), tFrozen0 = Wd('frozen', 0);
  const tWood = Wd('wood', 2), tWinter = Wd('winter', 3), tIce3 = Wd('ice', 3), tUnder = Wd('under', 3);
  const tTwo = Wd('two', 4), tIce4 = Wd('ice', 4), tHb = Wd('heartbeat', 5), tBr = Wd('breathing', 5);
  const tWhy = Wd('why', 6), tLiver = Wd('liver', 7), tSugar = Wd('sugar', 7), tAnti = Wd('antifreeze', 8);
  const tOut = Wd('outside', 9), tCells = Wd('cells', 9), tSafe = Wd('safe', 9);
  const tWeeks = Wd('weeks', 10), tMonths = Wd('months', 10), tSpring = Wd('spring', 11), tMelts = Wd('melts', 11);
  const tHeartR = Wd('heart', 12), tRestarts = Wd('restarts', 12), tLegs = Wd('legs', 12), tTwitch = Wd('twitch', 12);
  const tHops = Wd('hops', 13), tAway = Wd('away', 13), tFz14 = Wd('frozen', 14), tHb14 = Wd('heartbeat', 14), tTot = Wd('totally', 14), tFine = Wd('fine', 14);

  // 01a · HOOK: extreme macro of the frozen wood frog's face, camera pulls back to show Theo kneeling beside it (loops with the last shot)
  add({ id: 'S01a', at: 0, note: 'hook: macro of a frost-covered wood frog, eyes shut, snow falling; pull back to Theo crouched beside it', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d));
    frogW.at(0, 0.02, 0).set({ ice: 1, eye: 'closed' }); theoPose(theoW, t, { mood: 'worried', look: [0.7, 0.2], lean: 8, armL: [40, 70], armR: [8, 6] }); theoW.at(-1.15, 0, 0.5);
    shoot(WIN.scene, [theoW, frogW], V3(0.75, 0.5, 1.55), V3(-0.2, 1.1, 5.6), V3(0.27, 0.36, 0), V3(-0.5, 0.72, 0), k, { ...LOOKS.win, fov: 40 });
    blit(); snowFx(t, 40, 0.8);
  } });
  cue(0.05, 'whoosh', { gain: 0.5 }); cue(tFrozen0 + 0.05, 'sparkle', { gain: 0.6, dur: 1.2 });

  // 01b · "and its heart has stopped": a heart monitor: two beats, then a flat line
  { const beats = [tHeart0 - 0.28, tHeart0 + 0.2]; const tEnd = tStopped0 + 0.12;
    add({ id: 'S01b', at: tHeart0 - 0.3, note: 'dark heart-monitor card: green line with two beats, then it goes flat on "stopped"; the red heart turns grey', draw(lt, d, t, blit) {
      bg('#13294B', '#2A5C9E'); const flat = t > tEnd;
      const hs = flat ? 1 : 1 + 0.16 * Math.max(0, Math.sin((t - beats[0]) * 10)) * (t < beats[1] + 0.3 ? 1 : 0) + 0.12 * (t > beats[1] && t < beats[1] + 0.3 ? 1 : 0);
      monitor(t, beats, { y: 900, h: 520, col: flat ? '#FF5C5C' : '#46F08A', flat, label: flat ? 'NO PULSE' : 'HEART' });
      heart(540, 420, 2.3 * hs * eob(clamp(lt / 0.3)), flat ? '#8C97A6' : '#E8434F', 8);
      if (flat) { const p = eob(clamp((t - tEnd) / 0.3)); ctx.save(); ctx.translate(540, 420); ctx.scale(p, p); ctx.strokeStyle = '#FF5C5C'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(90, 90); ctx.moveTo(90, -90); ctx.lineTo(-90, 90); ctx.stroke(); ctx.restore(); }
      snowFx(t, 25, 0.6);
    } });
    cue(tHeart0 - 0.22, 'heartbeat', { gain: 0.9 }); cue(tHeart0 + 0.26, 'heartbeat', { gain: 0.9 }); cue(tEnd, 'thud', { gain: 0.8 }); cue(tEnd + 0.05, 'alarm', { gain: 0.35, dur: 0.8 }); }

  // 02 · "But it's going to be just fine.": Theo taps the frozen frog, thumbs up
  add({ id: 'S02', at: cut(1), note: 'Theo taps the icy frog with one finger, then smiles and gives a thumbs-up', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const tap = lt > 0.35 && lt < 0.7 ? Math.sin((lt - 0.35) / 0.35 * Math.PI) : 0;
    frogW.at(0, 0.02, 0).set({ ice: 1, eye: 'closed', sy: 1 - 0.03 * tap });
    theoPose(theoW, t, { mood: lt > 0.9 ? 'happy' : 'smug', look: lt > 0.9 ? [0, 0] : [0.7, 0.4], lean: lt > 0.9 ? 6 : 9, armL: lt > 0.9 ? [150, 10] : [40 + 14 * tap, 40], armR: [8, 6] }); theoW.at(-1.0, 0, 0.5);
    shoot(WIN.scene, [theoW, frogW], V3(-0.2, 0.9, 5.3), V3(0.0, 1.0, 4.6), V3(-0.4, 0.78, 0), V3(-0.35, 0.8, 0), k, { ...LOOKS.win, fov: 40 });
    blit(); snowFx(t, 35, 0.7);
  } });
  cue(cut(1) + 0.02, 'whoosh', { gain: 0.5 }); cue(cut(1) + 0.5, 'tock', { gain: 0.8 }); cue(Wd('fine', 1) - 0.1, 'ding', { gain: 0.6 });

  // 03 · "Meet the wood frog.": a lively brown frog on the leaves, name tag
  add({ id: 'S03', at: cut(2), note: 'a lively tan-brown wood frog with a dark eye mask on a bed of leaves, a WOOD FROG tag pops on', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const bob = Math.sin(t * 5) * 0.012;
    frogW.at(0, 0.02 + bob * 0.5, 0).set({ ice: 0, eye: blink(t, 0.4) ? 'closed' : 'open', sy: 1 + bob * 3, sx: 1 - bob * 2 }); theoW.group.visible = false;
    shoot(WIN.scene, [frogW], V3(-0.9, 0.55, 3.0), V3(0.5, 0.5, 2.1), V3(0.1, 0.32, 0), V3(0.25, 0.34, 0), k, { ...LOOKS.win, fov: 34 });
    blit(); snowFx(t, 25, 0.6);
    pill('WOOD FROG', 540, 300, eob(clamp((t - tWood + 0.15) / 0.35)), '#FFE27A', INK, 78);
  } });
  cue(cut(2) + 0.02, 'whoosh', { gain: 0.5 }); cue(tWood - 0.05, 'pop', { gain: 0.9 }); cue(Wd('frog', 2) + 0.05, 'chirp', { gain: 0.5 });

  // 04 · "When winter hits, ice starts forming under its skin.": snow thickens, ice creeps over the frog
  add({ id: 'S04', at: cut(3), note: 'snow falls harder, frost and ice crystals grow over the frog while its eyes close; ICE UNDER ITS SKIN tag', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const ic = eio(seg(t, tWinter + 0.1, Wd('skin', 3) + 0.2));
    frogW.at(0, 0.02, 0).set({ ice: ic * 0.8, eye: ic > 0.45 ? 'closed' : 'open', tint: null }); theoW.group.visible = false;
    shoot(WIN.scene, [frogW], V3(1.7, 0.7, 3.6), V3(0.6, 0.55, 2.2), V3(0.1, 0.34, 0), V3(0.2, 0.36, 0), k, { ...LOOKS.win, fov: 36 });
    blit(); snowFx(t, 110 * (0.5 + ic), 1.4);
    const a = eob(clamp((t - tWinter + 0.1) / 0.35)), b = eob(clamp((t - tUnder + 0.1) / 0.35)); if (b < 0.2) pill('WINTER', 540, 300, a, '#FFFFFF', INK, 76); else pill('ICE UNDER ITS SKIN', 540, 300, b, '#BFE8FF', INK, 62);
  } });
  cue(cut(3) + 0.02, 'whoosh', { gain: 0.5 }); cue(tIce3, 'sparkle', { gain: 0.7, dur: 1.2 }); cue(tUnder, 'pop', { gain: 0.7 });

  // 05 · "Up to two thirds of its body water turns to ice.": a pie, two thirds turns to ice
  add({ id: 'S05', at: cut(4), note: 'big pie chart of BODY WATER: the blue circle turns to white ice across two thirds, label 2/3', draw(lt, d, t, blit) {
    bg('#173A7A', '#3C7BD6'); const sw = eio(seg(t, tTwo + 0.05, tIce4 + 0.1)), cxp = 540, cyp = 860, R = 330;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(cxp + 8, cyp + 14, R, 0, TAU); ctx.fill();
    ctx.fillStyle = '#47A8FF'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(cxp, cyp, R, 0, TAU); ctx.fill(); ctx.stroke();
    const a1 = -Math.PI / 2 + TAU * (2 / 3) * sw; if (sw > 0.001) { ctx.fillStyle = '#EAF8FF'; ctx.beginPath(); ctx.moveTo(cxp, cyp); ctx.arc(cxp, cyp, R, -Math.PI / 2, a1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cxp, cyp, R, 0, TAU); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 7; i++) { const aa = -Math.PI / 2 + TAU * (2 / 3) * (0.1 + i * 0.13), r2 = R * 0.62; if (sw > 0.2 + i * 0.1) star(cxp + Math.cos(aa) * r2, cyp + Math.sin(aa) * r2, 28, t * 0.8 + i, 6, '#FFFFFF', 4); }
    const p = eob(clamp((t - tTwo + 0.05) / 0.35)); if (p > 0) { ctx.save(); ctx.translate(cxp, cyp - 6); ctx.scale(p, p); ctx.fillStyle = INK; ctx.font = '900 190px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 22; ctx.lineJoin = 'round'; ctx.strokeText('2/3', 0, 0); ctx.fillText('2/3', 0, 0); ctx.restore(); }
    pill('BODY WATER', 540, 330, eob(clamp(lt / 0.3)), '#FFFFFF', INK, 70);
    const pi = eob(clamp((t - tIce4 + 0.1) / 0.35)); pill('ICE', 540, 1330, pi, '#EAF8FF', INK, 80);
    ctx.save(); ctx.translate(880, 1200); ctx.scale(0.22, 0.22); ctx.drawImage(frogCanvas({ ice: sw, eye: 'closed' }), -512, -597); ctx.restore();
    snowFx(t, 30, 0.6);
  } });
  cue(cut(4) + 0.02, 'whoosh', { gain: 0.5 }); cue(tTwo, 'pop', { gain: 0.8 }); cue(tTwo + 0.2, 'slide', { gain: 0.6 }); cue(tIce4, 'sparkle', { gain: 0.7, dur: 1.2 });

  // 06 · "No heartbeat. No breathing.": the frozen frog up close, two labels pop
  add({ id: 'S06', at: cut(5), note: 'slow push-in on the frozen frog; NO HEARTBEAT then NO BREATHING tags; a still breath cloud that does not appear', draw(lt, d, t, blit) {
    const k = clamp(lt / d); frogW.at(0, 0.02, 0).set({ ice: 1, eye: 'closed' }); theoW.group.visible = false;
    shoot(WIN.scene, [frogW], V3(-1.3, 0.45, 2.9), V3(-0.4, 0.4, 2.0), V3(0.05, 0.32, 0), V3(0.2, 0.34, 0), k, { ...LOOKS.win, fov: 34 });
    blit(); snowFx(t, 28, 0.5);
    pill('NO HEARTBEAT', 540, 270, eob(clamp((t - tHb + 0.25) / 0.35)), '#FF7A7A', INK, 70);
    pill('NO BREATHING', 540, 420, eob(clamp((t - tBr + 0.25) / 0.35)), '#BFE8FF', INK, 70);
  } });
  cue(cut(5) + 0.02, 'whoosh', { gain: 0.5 }); cue(tHb - 0.2, 'pop', { gain: 0.8 }); cue(tBr - 0.2, 'pop', { gain: 0.8 });

  // 07 · "So why does it survive?": Theo scratches his head, big question mark
  add({ id: 'S07', at: cut(6), note: 'Theo puzzled, hand on chin, a big question mark pops over the icy frog', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); frogW.at(0, 0.02, 0).set({ ice: 1, eye: 'closed' });
    theoPose(theoW, t, { mood: 'worried', look: [0.4, -0.3], lean: 6, armL: [150 + 6 * Math.sin(t * 4), 130], armR: [8, 6] }); theoW.at(-1.0, 0, 0.5);
    shoot(WIN.scene, [theoW, frogW], V3(0.6, 1.1, 5.4), V3(0.1, 1.15, 4.7), V3(-0.45, 0.85, 0), V3(-0.4, 0.9, 0), k, { ...LOOKS.win, fov: 40 });
    blit(); snowFx(t, 30, 0.6);
    const p = eob(clamp((t - tWhy + 0.2) / 0.4)); if (p > 0) { ctx.save(); ctx.translate(760, 420); ctx.rotate(0.12 + 0.05 * Math.sin(t * 5)); ctx.scale(p, p); ctx.font = '900 380px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFE27A'; ctx.fillText('?', 0, 0); ctx.restore(); }
  } });
  cue(cut(6) + 0.02, 'whoosh', { gain: 0.5 }); cue(tWhy, 'pop', { gain: 0.8 }); cue(tWhy + 0.05, 'boing', { gain: 0.4 });

  // 08 · "Because its liver floods every cell with sugar,": cutaway body, the liver sends sugar to every cell
  const CELLS = []; for (let r = -2; r <= 2; r++) for (let c = -3; c <= 3; c++) { const x = 540 + (c + (r % 2 ? 0.5 : 0)) * 118, y = 840 + r * 106; if (((x - 540) / 430) ** 2 + ((y - 840) / 320) ** 2 < 0.92 && !(x < 420 && Math.abs(y - 860) < 90)) CELLS.push([x, y]); }
  function bodyCut(t, tStart, k = 1) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(548, 862, 470, 350, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#F4DDBB'; ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(540, 840, 470, 350, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    CELLS.forEach(([x, y], i) => cell(x, y, 42, eio(seg(t, tStart + 0.35 + i * 0.045, tStart + 0.75 + i * 0.045)), t, i));
    const lv = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#A8402F'; ctx.strokeStyle = INK; ctx.lineWidth = 8 / s; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.bezierCurveTo(-90, -70, 10, -90, 80, -40); ctx.bezierCurveTo(110, -10, 70, 60, 10, 66); ctx.bezierCurveTo(-40, 76, -90, 60, -90, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#C45A46'; ctx.beginPath(); ctx.ellipse(-20, -20, 40, 16, -0.3, 0, TAU); ctx.fill(); ctx.restore(); };
    lv(330, 860, 1.25 * (1 + 0.04 * Math.sin(t * 6)));
    for (let i = 0; i < CELLS.length; i += 1) { const p = ((t - tStart) * 0.9 + i * 0.137) % 1; if (t < tStart || p < 0) continue; const [x, y] = CELLS[i]; const e = eo(p); sugarCube(lerp(330, x, e), lerp(860, y, e) - Math.sin(p * Math.PI) * 60, 22, p * 6 + i); }
  }
  add({ id: 'S08', at: cut(7), note: 'cartoon cutaway of the frog: a liver (red-brown) on the left sends little sugar cubes out to every cell; the cells turn golden', draw(lt, d, t, blit) {
    bg('#173A7A', '#3C7BD6'); bodyCut(t, tLiver - 0.1);
    pill('LIVER', 330, 1230, eob(clamp((t - tLiver + 0.2) / 0.35)), '#FF9F8A', INK, 62);
    pill('SUGAR', 750, 1230, eob(clamp((t - tSugar + 0.2) / 0.35)), '#FFE27A', INK, 62);
    pill('INSIDE THE FROG', 540, 300, eob(clamp(lt / 0.3)), '#FFFFFF', INK, 58);
  } });
  cue(cut(7) + 0.02, 'whoosh', { gain: 0.5 }); cue(tLiver, 'pop', { gain: 0.8 }); cue(tSugar, 'sparkle', { gain: 0.7, dur: 1.4 });

  // 09 · "which works like antifreeze.": one giant golden cell; ice shards bounce off
  add({ id: 'S09', at: cut(8), note: 'zoom to one giant golden cell full of sugar: ice shards from outside bounce off it; ANTIFREEZE tag', draw(lt, d, t, blit) {
    bg('#173A7A', '#3C7BD6'); const R = 270 + 14 * Math.sin(t * 4), z = eio(clamp(lt / 0.5));
    ctx.save(); ctx.translate(540, 840); ctx.scale(lerp(0.4, 1, z), lerp(0.4, 1, z));
    cell(0, 0, R, 1, t, 3);
    for (let i = 0; i < 14; i++) { const a = rnd(i) * TAU + t * 0.5, rr = R * (0.2 + rnd(i * 3) * 0.6); ctx.fillStyle = '#FFF6D0'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(Math.cos(a + t) * rr, Math.sin(a * 1.3 + t) * rr, 12, 0, TAU); ctx.fill(); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { const ph = ((t * 0.9 + i / 6) % 1), ang = -0.4 + i * 1.05, dist = lerp(760, R + 70, eo(Math.min(1, ph * 1.6))) + (ph > 0.625 ? (ph - 0.625) * 380 : 0); const sx = Math.cos(ang) * dist, sy = Math.sin(ang) * dist; star(sx, sy, 46 * (ph > 0.9 ? 1 - (ph - 0.9) * 10 : 1), t * 2 + i, 6, '#EAF8FF', 5); if (ph > 0.6 && ph < 0.72) { ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(Math.cos(ang) * (R + 30), Math.sin(ang) * (R + 30), 40 + (ph - 0.6) * 300, 0, TAU); ctx.stroke(); } }
    ctx.restore();
    pill('ANTIFREEZE', 540, 300, eob(clamp((t - tAnti + 0.25) / 0.35)), '#FFE27A', INK, 84);
  } });
  cue(cut(8) + 0.02, 'whoosh', { gain: 0.5 }); cue(tAnti - 0.1, 'ding', { gain: 0.7 }); for (let i = 0; i < 4; i++) cue(tAnti + 0.25 + i * 0.22, 'tock', { gain: 0.5 });

  // 10 · "So the ice stays outside, and the cells stay safe.": ice grows between the cells, cells stay golden, ticks pop
  const CL = [[540, 800, 118], [540, 545, 100], [765, 672, 100], [765, 928, 100], [540, 1055, 100], [315, 928, 100], [315, 672, 100]];
  function cluster(t, iceK, safeK) {
    const R0 = 450 * iceK; ctx.save(); ctx.translate(540, 800); ctx.fillStyle = '#DFF3FF'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let j = 0; j < 36; j++) { const a = (j / 36) * TAU, r = (j % 2 ? 0.78 : 1.0) * R0 * (0.94 + 0.08 * rnd(j)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.12); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    CL.forEach(([x, y, r], i) => { cell(x, y, r, 1, t, i + 5); const p = eob(clamp((safeK * 8 - i) * 0.9)); if (p > 0) { ctx.save(); ctx.translate(x + r * 0.55, y - r * 0.6); ctx.scale(p, p); ctx.fillStyle = '#3CC46A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-3, 14); ctx.lineTo(16, -12); ctx.stroke(); ctx.restore(); } });
  }
  add({ id: 'S10a', at: cut(9), note: 'a cluster of golden cells; pale ice crystals grow in the gaps around them (outside the cells); ICE OUTSIDE tag', draw(lt, d, t, blit) {
    bg('#173A7A', '#3C7BD6'); cluster(t, eio(seg(t, cut(9) + 0.05, tOut + 0.5)), 0);
    pill('ICE OUTSIDE', 540, 300, eob(clamp((t - tOut + 0.25) / 0.35)), '#EAF8FF', INK, 76);
    ctx.save(); for (let i = 0; i < 8; i++) star(120 + rnd(i) * 840, 420 + rnd(i * 3) * 900, 20 + rnd(i * 5) * 16, t + i, 6, '#EAF8FF', 4); ctx.restore();
  } });
  cue(cut(9) + 0.02, 'whoosh', { gain: 0.5 }); cue(tOut, 'sparkle', { gain: 0.6, dur: 1.2 });
  add({ id: 'S10b', at: tCells - 0.12, note: 'green ticks pop on every golden cell; CELLS SAFE tag', draw(lt, d, t, blit) {
    bg('#173A7A', '#3C7BD6'); cluster(t, 1, seg(t, tSafe - 0.35, tSafe + 0.9));
    pill('CELLS SAFE', 540, 300, eob(clamp((t - tSafe + 0.45) / 0.35)), '#8CF0A8', INK, 80);
  } });
  for (let i = 0; i < 6; i++) cue(tSafe - 0.3 + i * 0.12, 'tock', { gain: 0.6 }); cue(tSafe, 'ding', { gain: 0.8 });

  // 11 · "It can stay like this for weeks, even months.": the frozen frog under a fast day/night, a calendar fills up
  add({ id: 'S11', at: cut(10), note: 'frozen frog slowly orbited while days flash by (light flickers day/night); a calendar of snowflakes fills up: WEEKS, then MONTHS', draw(lt, d, t, blit) {
    const k = clamp(lt / d); frogW.at(0, 0.02, 0).set({ ice: 1, eye: 'closed' }); theoW.group.visible = false;
    shoot(WIN.scene, [frogW], V3(1.2, 0.8, 3.4), V3(-1.0, 0.8, 3.2), V3(0.1, 0.34, 0), V3(0.2, 0.36, 0), k, { ...LOOKS.win, fov: 36 });
    blit(); const n = 0.5 + 0.5 * Math.sin(t * 5.5); ctx.fillStyle = `rgba(14,26,70,${0.5 * n})`; ctx.fillRect(0, 0, 1080, 1920); snowFx(t, 60, 1.6);
    const mo = t > tMonths - 0.05, p = eob(clamp(lt / 0.35)); ctx.save(); ctx.translate(540, 640); ctx.scale(p, p);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-380 + 8, -270 + 12, 760, 560, 40); ctx.fill();
    ctx.fillStyle = '#F7F1E4'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-380, -280, 760, 560, 40); ctx.fill(); ctx.stroke();
    ctx.fillStyle = mo ? '#2B3FA3' : '#1B2F6B'; ctx.beginPath(); ctx.roundRect(-380, -280, 760, 126, [40, 40, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE27A'; ctx.font = '900 80px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(mo ? 'MONTHS' : 'WEEKS', 0, -215);
    const cells = 28; for (let i = 0; i < cells; i++) { const cx0 = -300 + (i % 7) * 100, cy0 = -90 + Math.floor(i / 7) * 104; const on = clamp((t - (cut(10) + 0.3 + i * 0.065)) / 0.1); ctx.fillStyle = '#E4DCCB'; ctx.beginPath(); ctx.roundRect(cx0 - 40, cy0 - 40, 80, 82, 14); ctx.fill(); if (on > 0) { ctx.save(); ctx.translate(cx0, cy0); ctx.scale(on, on); ctx.fillStyle = '#BFE8FF'; ctx.beginPath(); ctx.roundRect(-40, -40, 80, 82, 14); ctx.fill(); star(0, 0, 26, 0.3, 6, '#FFFFFF', 4); ctx.restore(); } }
    ctx.restore();
  } });
  cue(cut(10) + 0.02, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 9; i++) cue(cut(10) + 0.4 + i * 0.22, 'tock', { gain: 0.45 }); cue(tMonths, 'ding', { gain: 0.7 });

  // 12 · "Then spring comes, and the ice melts.": bright meadow, the ice drips away from the frog
  add({ id: 'S12', at: cut(11), note: 'bright spring meadow: the frog on a mossy stone, the ice melts off in drips, flowers, Theo smiling; SPRING tag', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const ic = 1 - eio(seg(t, tSpring + 0.15, tMelts + 0.55)); frogS.at(-1.5, 0.2, 0).set({ ice: ic, eye: ic > 0.35 ? 'closed' : 'open' });
    theoPose(theoS, t, { mood: 'happy', look: [0.4, 0.1], lean: 8, armL: [30, 20] }); theoS.at(-2.75, 0, 0.5);
    drops.forEach((m, i) => { const ph = ((t * 1.3 + i * 0.29) % 1); m.visible = ic > 0.05 && ic < 0.96; m.position.set(-1.5 + (i - 3) * 0.12, 0.62 - ph * ph * 0.55, 0.15 + (i % 2) * 0.1); });
    shoot(SPR.scene, [theoS, frogS], V3(0.2, 1.0, 6.6), V3(-0.8, 0.8, 5.0), V3(-2.1, 0.5, 0), V3(-2.05, 0.5, 0), k, { ...LOOKS.spr, fov: 36 });
    blit(); pill('SPRING', 540, 300, eob(clamp((t - tSpring + 0.15) / 0.35)), '#FFE27A', INK, 84);
  } });
  cue(cut(11) + 0.02, 'whoosh', { gain: 0.5 }); cue(tSpring, 'chirp', { gain: 0.7 }); cue(tSpring + 0.05, 'sparkle', { gain: 0.6, dur: 1.4 }); for (let i = 0; i < 5; i++) cue(tMelts - 0.4 + i * 0.28, 'plop', { gain: 0.45 });

  // 13a · "First the heart restarts,": the heart monitor comes back to life
  { const beats = []; for (let b = tRestarts - 0.45; b < tRestarts + 2.2; b += 0.55) beats.push(b);
    add({ id: 'S13a', at: cut(12), note: 'the dark heart monitor again: a grey heart wakes up, turns red and beats, the green line starts to spike; HEART RESTARTS tag', draw(lt, d, t, blit) {
      bg('#13294B', '#2A5C9E'); const live = t > beats[0]; const idx = beats.filter((b) => b <= t).length - 1; const since = idx >= 0 ? t - beats[idx] : 9;
      monitor(t, beats.filter((b) => b <= t + 0.01), { y: 800, h: 500, col: '#46F08A', label: live ? 'HEART' : 'NO PULSE', flat: !live });
      heart(540, 360, 2.3 * (1 + 0.2 * Math.max(0, 1 - since * 5)), live ? '#E8434F' : '#8C97A6', 8);
      pill('HEART RESTARTS', 540, 1160, eob(clamp((t - tRestarts + 0.25) / 0.35)), '#FFE27A', INK, 70);
    } });
    for (const b of beats) if (b > cut(12) && b < tLegs - 0.3) cue(b + 0.02, 'heartbeat', { gain: 0.85 }); cue(cut(12) + 0.02, 'whoosh', { gain: 0.4 }); }

  // 13b · "then the legs start to twitch.": the frog's back leg kicks, Theo gasps
  add({ id: 'S13b', at: tLegs - 0.2, note: 'close on the thawed frog on the stone: the back foot twitches (kick, kick); Theo gasps with joy', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const tw = t > tLegs ? Math.max(0, Math.sin((t - tLegs) * 22)) * (1 - seg(t, tTwitch + 0.5, tTwitch + 0.9)) : 0;
    frogS.at(-1.5, 0.2, 0).set({ ice: 0, eye: t > tLegs - 0.1 ? 'open' : 'closed', leg: tw, sy: 1 + 0.02 * tw }); theoPose(theoS, t, { mood: 'shock', look: [0.4, 0.2], lean: 6, armL: [60, 40], armR: [60, 40] }); theoS.at(-2.65, 0, 0.5);
    shoot(SPR.scene, [theoS, frogS], V3(-0.2, 0.7, 5.9), V3(-0.7, 0.6, 5.1), V3(-1.95, 0.45, 0), V3(-1.9, 0.42, 0), k, { ...LOOKS.spr, fov: 36 });
    blit();
  } });
  for (let i = 0; i < 3; i++) cue(tLegs + 0.12 + i * 0.28, 'boing', { gain: 0.45 }); cue(tTwitch, 'pop', { gain: 0.6 });

  // 14 · "And the frog hops away like nothing happened.": three hops across the meadow toward the pond, Theo waves
  const XS = [-1.5, -0.05, 1.4, 2.85];
  add({ id: 'S14', at: cut(13), note: 'the frog does three big squash-and-stretch hops across the meadow toward the pond, Theo waves goodbye', draw(lt, d, t, blit) {
    const t0 = tHops - 0.25, n = clamp((t - t0) / 0.62, 0, 3); const i = Math.min(Math.floor(n), 2), p = n >= 3 ? 1 : n - i;
    const x = lerp(XS[i], XS[i + 1], eio(p)), baseY = i === 0 ? lerp(0.2, 0.02, p) : 0.02, y = baseY + (n > 0 && n < 3 ? Math.sin(p * Math.PI) * 0.65 : 0);
    const pre = n === 0 ? clamp((t0 - t) / 0.2, 0, 1) : 0, land = n < 3 ? Math.max(0, 1 - Math.abs(p - (p < 0.5 ? 0 : 1)) * 6) : Math.max(0, 1 - (t - (t0 + 3 * 0.62)) * 3);
    frogS.at(x, y, 0).set({ ice: 0, eye: 'open', tilt: 0.5 * Math.cos(p * Math.PI) * (n > 0 && n < 3 ? 1 : 0), sx: 1 + 0.12 * land, sy: 1 - 0.14 * land + 0.18 * Math.sin(p * Math.PI) * (n > 0 && n < 3 ? 1 : 0) });
    theoPose(theoS, t, { mood: 'laugh', look: [0.5, 0], lean: 4, armL: [8, 6], armR: [140 + 18 * Math.sin(t * 11), 30] }); theoS.at(-2.55, 0, 0.5);
    const cx = lerp(-1.95, 2.4, clamp((x + 1.5) / 4.35));
    shoot(SPR.scene, [theoS, frogS], V3(cx + 0.1, 1.0, 6.6), V3(cx + 0.1, 1.0, 6.6), V3(cx, 0.5, 0), null, 0, { ...LOOKS.spr, fov: 38 });
    blit();
  } });
  cue(cut(13) + 0.02, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 3; i++) cue(tHops - 0.25 + i * 0.62 + 0.04, 'boing', { gain: 0.55 }); cue(tHops - 0.25 + 3 * 0.62, 'plop', { gain: 0.6 });

  // 15a · "So yes: frozen solid, no heartbeat," : back to the opening macro (loop), tags pop
  add({ id: 'S15a', at: cut(14), note: 'loop: the opening macro of the frozen frog again, FROZEN SOLID and NO HEARTBEAT tags', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); frogW.at(0, 0.02, 0).set({ ice: 1, eye: 'closed' }); theoW.group.visible = false;
    shoot(WIN.scene, [frogW], V3(0.6, 0.55, 2.2), V3(0.55, 0.5, 1.5), V3(0.22, 0.36, 0), V3(0.2, 0.35, 0), k, { ...LOOKS.win, fov: 36 });
    blit(); snowFx(t, 40, 0.8);
    pill('FROZEN SOLID', 540, 270, eob(clamp((t - tFz14 + 0.15) / 0.35)), '#BFE8FF', INK, 70);
    pill('NO HEARTBEAT', 540, 420, eob(clamp((t - tHb14 + 0.15) / 0.35)), '#FF7A7A', INK, 70);
  } });
  cue(cut(14) + 0.02, 'whoosh', { gain: 0.5 }); cue(tFz14 - 0.1, 'pop', { gain: 0.7 }); cue(tHb14 - 0.1, 'pop', { gain: 0.7 });

  // 15b · "and totally fine.": the ice melts off in a flash, the frog opens one eye and winks
  add({ id: 'S15b', at: tTot - 0.2, note: 'payoff: the same macro, the ice pops off in sparkles, the frog opens its eyes and smiles; TOTALLY FINE tag', draw(lt, d, t, blit) {
    const k = clamp(lt / d); const ic = 1 - eio(seg(t, tTot + 0.1, tFine + 0.25)); const fine = seg(t, tFine + 0.2, tFine + 0.5);
    frogW.at(0, 0.02 + 0.05 * Math.max(0, Math.sin(seg(t, tFine + 0.25, tFine + 0.65) * Math.PI)), 0).set({ ice: ic, eye: fine > 0.5 ? 'happy' : ic < 0.4 ? 'open' : 'closed', sy: 1 + 0.05 * Math.sin(seg(t, tFine + 0.25, tFine + 0.65) * Math.PI) }); theoW.group.visible = false;
    shoot(WIN.scene, [frogW], V3(0.6, 0.5, 1.5), V3(0.45, 0.48, 1.2), V3(0.2, 0.35, 0), V3(0.22, 0.36, 0), k, { ...LOOKS.win, fov: 36 });
    blit(); snowFx(t, 25, 0.6);
    pill('TOTALLY FINE', 540, 300, eob(clamp((t - tTot + 0.1) / 0.35)), '#8CF0A8', INK, 82);
    const sp = seg(t, tTot + 0.1, tFine + 0.9); if (sp > 0 && sp < 1) { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.3, r = 120 + sp * 360; ctx.globalAlpha = 1 - sp; star(540 + Math.cos(a) * r, 880 + Math.sin(a) * r * 0.9, 26 * (1 - sp * 0.5), t * 3 + i, 4, '#FFF6C8', 5); } ctx.globalAlpha = 1; }
  } });
  cue(tTot - 0.1, 'sparkle', { gain: 0.8, dur: 1.5 }); cue(tFine + 0.2, 'ding', { gain: 0.8 }); cue(tFine + 0.3, 'boing', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
