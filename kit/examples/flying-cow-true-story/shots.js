// THE COW THAT WAS MILKED IN THE SKY (Elm Farm Ollie, 18 Feb 1930) · Malayalam · Tall Tale 3D
// A shot: { id, at, note, draw(lt, d, t, blit) }. Times come from the voice: cut(i) = just before line i, Wd('word', i) = when it is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS, INK } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const { mat } = WD;
const bx = (w, h, d, m, x = 0, y = 0, z = 0, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (p) p.add(b); return b; };
const cy = (r1, r2, h, m, x = 0, y = 0, z = 0, p, sg = 20) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, sg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (p) p.add(c); return c; };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── the cast: original people in the Tall Tale recipe ──
const LOOK = {
  farmer: { body: '#E8A93C', pattern: 'overalls', patCol: '#3E5FA8', hat: 'cap', hatCol: '#8A5A36', extra: ['mustache'] },
  wife: { body: '#D8606E', hat: 'bun', hatCol: '#5A3A2A', pattern: 'apron', patCol: '#FFF4E0', extra: ['blush'] },
  kid1: { body: '#4FB3A9', hat: 'bow', hatCol: '#F2C230', hairCol: '#5A3A2A', kid: true, extra: ['freckles'] },
  kid2: { body: '#B98ACF', hat: 'beanie', hatCol: '#D8343F', kid: true },
  c: [
    { body: '#6FA35A', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', pattern: 'vest', patCol: '#3E5FA8', extra: ['mustache'] },
    { body: '#E58A6A', hat: 'bun', hatCol: '#7A4A2E', pattern: 'apron', patCol: '#FFF4E0' },
    { body: '#3E5FA8', hat: 'bowler', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#E2B33C', extra: ['glasses'] },
    { body: '#F2C230', hat: 'flower', hatCol: '#D8343F', pattern: 'stripes', patCol: '#FFFFFF' },
    { body: '#4A4560', hat: 'tophat', hatCol: '#2A2638', neck: 'tie', neckCol: '#D8343F', extra: ['monocle', 'mustache'] },
    { body: '#4FB3A9', hat: 'visor', hatCol: '#2F8F5B', pattern: 'check', patCol: '#FFFFFF' },
    { body: '#D8606E', hat: 'beanie', hatCol: '#F2C230', kid: true, extra: ['freckles'] },
    { body: '#7FC8E8', hat: 'bow', hatCol: '#D8343F', hairCol: '#3A2A22', kid: true },
    { body: '#B98ACF', hat: 'cap', hatCol: '#3C6FB6', neck: 'scarf', neckCol: '#F2E6CF' },
    { body: '#E2B33C', hat: 'boater', hatCol: '#F4EFE4', band: '#3C6FB6', extra: ['glasses', 'mustache'] },
  ],
};
const person = (look, opts) => new Toon({ ...look, extra: [...(look.extra || [])] }, opts);

// ── the cow: a flat cut-out like the people (ink outline, cream and fawn, big friendly head) ──
const cowTexCache = {};
function headDraw(g, cx, cy0, s, mood = 'neutral', chew = 0) {
  const FAWN = '#D9904A', CREAM = '#FFF6E4', PINK = '#F4A5A8';
  g.save(); g.translate(cx, cy0); g.scale(s, s); g.lineWidth = 8; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round';
  [-1, 1].forEach((d) => { g.fillStyle = FAWN; g.beginPath(); g.ellipse(d * 148, -52, 64, 34, d * 0.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.ellipse(d * 146, -50, 38, 17, d * 0.5, 0, 7); g.fill(); });
  [-1, 1].forEach((d) => { g.fillStyle = '#F6E7BE'; g.beginPath(); g.moveTo(d * 58, -108); g.quadraticCurveTo(d * 104, -150, d * 84, -206); g.quadraticCurveTo(d * 62, -164, d * 28, -118); g.closePath(); g.fill(); g.stroke(); });
  g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 0, 134, 124, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(0, 0, 134, 124, 0, 0, 7); g.clip();
  g.fillStyle = FAWN; g.beginPath(); g.ellipse(-80, -46, 74, 70, 0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(14, -128, 66, 44, 0, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.ellipse(0, 0, 134, 124, 0, 0, 7); g.stroke();
  const open = (x, big = 1) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(x, -6, 25 * big, 31 * big, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(x + 2, big > 1 ? -4 : 2, big > 1 ? 7 : 12, big > 1 ? 9 : 17, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - 3, big > 1 ? -8 : -6, 5, 0, 7); g.fill(); };
  const arc = (x) => { g.lineWidth = 10; g.beginPath(); g.arc(x, 8, 24, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); g.lineWidth = 8; };
  const line = (x) => { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 24, 6); g.lineTo(x + 24, 6); g.stroke(); g.lineWidth = 8; };
  if (mood === 'happy') { arc(-54); arc(54); } else if (mood === 'shock') { open(-54, 1.25); open(54, 1.25); } else if (mood === 'blink') { line(-54); line(54); } else if (mood === 'wink') { arc(-54); open(54); } else { open(-54); open(54); }
  g.fillStyle = 'rgba(240,110,110,0.35)'; [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * 100, 36, 18, 10, 0, 0, 7); g.fill(); });
  g.fillStyle = PINK; g.beginPath(); g.ellipse(0, 62, 92, 60, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * 30, 50, 10, 15, 0, 0, 7); g.fill(); });
  if (mood === 'shock') { g.fillStyle = '#7A2E3A'; g.beginPath(); g.ellipse(0, 98, 22, 27, 0, 0, 7); g.fill(); g.stroke(); }
  else if (mood === 'happy' || chew) { g.fillStyle = '#7A2E3A'; g.beginPath(); g.ellipse(0, 94, 36, chew ? 18 : 22, 0, 0, Math.PI); g.fill(); g.stroke(); g.fillStyle = '#E8707A'; g.beginPath(); g.ellipse(0, 108, 18, 8, 0, 0, 7); g.fill(); }
  else { g.lineWidth = 7; g.beginPath(); g.arc(0, 62, 34, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
  g.restore();
}
function cowCanvas(kind, mood, chew) {
  const key = kind + mood + chew; if (cowTexCache[key]) return cowTexCache[key];
  const W = kind === 'head' ? 640 : 1024, H = kind === 'head' ? 640 : 820;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9;
  if (kind === 'head') headDraw(g, 320, 350, 1.25, mood, chew);
  else {
    const FAWN = '#D9904A', CREAM = '#FFF6E4', PINK = '#F4A5A8';
    g.beginPath(); g.moveTo(110, 330); g.bezierCurveTo(40, 340, 30, 430, 60, 520); g.lineWidth = 12; g.stroke(); g.lineWidth = 9;
    g.fillStyle = FAWN; g.beginPath(); g.ellipse(60, 530, 26, 40, 0.2, 0, 7); g.fill(); g.stroke();
    [150, 235, 500, 590].forEach((x, i) => { g.fillStyle = i % 2 ? '#F3E4C6' : CREAM; g.beginPath(); g.roundRect(x, 500, 72, 270, 26); g.fill(); g.stroke(); g.fillStyle = '#5A3A2A'; g.beginPath(); g.roundRect(x, 724, 72, 46, [4, 4, 22, 22]); g.fill(); g.stroke(); });
    g.fillStyle = PINK; g.beginPath(); g.ellipse(305, 575, 64, 46, 0, 0, 7); g.fill(); g.stroke();
    [268, 305, 342].forEach((x) => { g.fillStyle = PINK; g.beginPath(); g.roundRect(x - 9, 590, 18, 38, 9); g.fill(); g.stroke(); });
    g.fillStyle = CREAM; g.beginPath(); g.ellipse(400, 400, 306, 188, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(400, 400, 306, 188, 0, 0, 7); g.clip(); g.fillStyle = FAWN;
    [[230, 320, 112, 82, 0.4], [480, 480, 96, 70, 0.2], [400, 240, 80, 54, -0.3], [150, 450, 70, 60, 0], [600, 330, 60, 80, 0.3]].forEach(([x, y, rx, ry, r]) => { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); });
    g.restore(); g.beginPath(); g.ellipse(400, 400, 306, 188, 0, 0, 7); g.stroke();
    g.fillStyle = '#C0392B'; g.beginPath(); g.ellipse(690, 470, 44, 84, 0.25, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#F2C230'; g.beginPath(); g.arc(716, 560, 26, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(716, 572, 7, 0, 7); g.fill();
    headDraw(g, 792, 338, 1.0, mood, chew);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; cowTexCache[key] = tex; return tex;
}
let blobT = null;
const blobTex = () => { if (blobT) return blobT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,20,40,0.75)'); gr.addColorStop(0.6, 'rgba(30,20,40,0.25)'); gr.addColorStop(1, 'rgba(30,20,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobT = new THREE.CanvasTexture(c); return blobT; };
function makeCow({ scale = 1 } = {}) {
  const k = (3.4 / 1024) * scale, W = 1024, H = 820;
  const m = new THREE.MeshBasicMaterial({ map: cowCanvas('body', 'neutral', 0), transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * k, H * k), m); mesh.position.y = (770 - H / 2) * k; mesh.castShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.5 });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(W * k * 0.8, 0.7 * scale), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.01;
  const group = new THREE.Group(), pivot = new THREE.Group(); pivot.add(mesh); group.add(pivot, blob);
  const api = { group, pivot, mesh, k,
    set({ mood = 'neutral', chew = 0, flip = 0, bob = 0, tilt = 0 } = {}) { const tex = cowCanvas('body', mood, chew ? 1 : 0); if (m.map !== tex) { m.map = tex; mesh.customDepthMaterial.map = tex; } mesh.scale.x = flip ? -1 : 1; pivot.position.y = bob; pivot.rotation.z = tilt; return api; },
    face(cam) { const p = new THREE.Vector3(); group.getWorldPosition(p); pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - group.rotation.y; return api; },
    at(x, y, z) { group.position.set(x, y, z); return api; } };
  return api;
}

// ── the plane: a three-engine silver Ford Trimotor with a big window for Ollie ──
function ford() {
  const g = new THREE.Group();
  const corr = WD.canvasTex('corr', 256, 64, (c, w, h) => { c.fillStyle = '#D6DBE4'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(70,80,100,0.20)'; c.fillRect(x, 0, 5, h); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 7, 0, 4, h); } }, [3, 1]);
  const silver = mat({ map: corr, roughness: 0.55, metalness: 0.15 }), dark = mat({ color: '#3A3A48', roughness: 0.5 }), red = mat({ color: '#C0392B' }), steel = mat({ color: '#4A4A55', metalness: 0.5, roughness: 0.4 }), rubber = mat({ color: '#25242B' }), frameM = mat({ color: '#2A2A33' });
  const fus = cy(1.25, 1.25, 10, silver, 0, 2.6, 0, g, 32); fus.rotation.z = Math.PI / 2;
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 20), silver); nose.scale.x = 1.1; nose.position.set(5, 2.6, 0); nose.castShadow = true; g.add(nose);
  const tail = cy(0.25, 1.25, 6, silver, -8, 2.6, 0, g, 28); tail.rotation.z = Math.PI / 2;
  const band = cy(1.27, 1.27, 0.55, red, -3.3, 2.6, 0, g, 32); band.rotation.z = Math.PI / 2;
  bx(3.6, 0.6, 19, silver, 1.2, 4.2, 0, g); bx(3.4, 0.5, 2.2, silver, 1.2, 3.92, 0, g);
  [-1, 1].forEach((s) => { const tp = cy(0.3, 0.3, 3.6, silver, 1.2, 4.2, s * 9.5, g, 16); tp.rotation.z = Math.PI / 2; });
  bx(2.2, 2.4, 0.2, silver, -10.0, 4.0, 0, g); bx(1.9, 0.16, 5.4, silver, -9.8, 2.9, 0, g);
  // three engines with spinning propellers
  const props = [], discs = [];
  [[6.7, 2.6, 0], [3.2, 3.5, -3.6], [3.2, 3.5, 3.6]].forEach(([x, y, z]) => {
    const n = cy(0.5, 0.5, 1.6, dark, x, y, z, g, 20); n.rotation.z = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), dark); cap.scale.x = 0.7; cap.position.set(x + 0.8, y, z); cap.castShadow = true; g.add(cap);
    const pg = new THREE.Group(); pg.position.set(x + 1.2, y, z); g.add(pg);
    bx(0.08, 2.9, 0.26, mat({ color: '#8A5A36' }), 0, 0, 0, pg); pg.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), mat({ color: '#C9A13B', metalness: 0.6, roughness: 0.3 })));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 28), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.y = Math.PI / 2; disc.position.set(x + 1.22, y, z); g.add(disc);
    props.push(pg); discs.push(disc);
  });
  // landing gear
  [-1, 1].forEach((s) => { cy(0.08, 0.08, 3.1, steel, 2.5, 2.05, s * 3.6, g, 8); const w = cy(0.62, 0.62, 0.36, rubber, 2.5, 0.62, s * 3.6, g, 24); w.rotation.x = Math.PI / 2; const hub = cy(0.22, 0.22, 0.4, mat({ color: '#C9A13B' }), 2.5, 0.62, s * 3.6, g, 12); hub.rotation.x = Math.PI / 2; });
  cy(0.05, 0.05, 2.3, steel, -9.5, 1.45, 0, g, 8); const tw = cy(0.22, 0.22, 0.16, rubber, -9.5, 0.25, 0, g, 12); tw.rotation.x = Math.PI / 2;
  // windows on both sides, a big one for the cow on the +z side, a door and ramp
  const glass = new THREE.MeshBasicMaterial({ color: '#8EC8F0' });
  [-1, 1].forEach((s) => [-3.1, -2.0, 1.9, 3.0, 4.0].forEach((x) => { bx(0.9, 0.72, 0.08, frameM, x, 2.9, s * 1.22, g); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), glass); w.position.set(x, 2.9, s * 1.265); if (s < 0) w.rotation.y = Math.PI; g.add(w); }));
  bx(1.4, 1.25, 0.1, frameM, 0.6, 2.85, 1.2, g); const cg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.05), new THREE.MeshBasicMaterial({ color: '#9ED0F4' })); cg.position.set(0.6, 2.85, 1.262); g.add(cg);
  const head = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: cowCanvas('head', 'neutral', 0), transparent: true, alphaTest: 0.04, toneMapped: false })); head.position.set(0.6, 2.8, 1.29); head.visible = false; g.add(head);
  bx(0.95, 1.7, 0.1, mat({ color: '#2A2330' }), -4.4, 2.45, 1.22, g); bx(1.1, 0.12, 0.14, red, -4.4, 3.35, 1.24, g);
  const ramp = bx(1.3, 0.08, 2.7, mat({ color: '#A8693E' }), -4.4, 0.66, 2.45, g); ramp.rotation.x = 0.47;
  g.props = props; g.discs = discs; g.head = head; g.ramp = ramp;
  g.setHead = (mood, chew = 0) => { const tex = cowCanvas('head', mood, chew ? 1 : 0); if (head.material.map !== tex) head.material.map = tex; };
  g.update = (t, spin = 1) => { props.forEach((p, i) => { p.rotation.x = t * 40 * spin + i; }); discs.forEach((d) => { d.material.opacity = 0.05 + 0.13 * spin; }); };
  g.engines = [V3(7.4, 2.9, 0), V3(4.4, 3.8, -3.6), V3(4.4, 3.8, 3.6)];
  g.update(0); return g;
}

// ── milk carton on a little parachute ──
function milkChute(pal = 0) {
  const g = new THREE.Group();
  const lab = WD.canvasTex('milklab', 128, 160, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 128, 160); c.fillStyle = '#3C6FB6'; c.fillRect(0, 0, 128, 30); c.fillRect(0, 130, 128, 30); c.fillStyle = INK; c.font = '900 34px Inter'; c.textAlign = 'center'; c.fillText('MILK', 64, 96); c.fillStyle = '#F2C230'; c.beginPath(); c.arc(64, 54, 12, 0, 7); c.fill(); });
  const wm = mat({ color: '#FFFFFF' });
  bx(0.4, 0.52, 0.32, [wm, wm, wm, wm, mat({ map: lab }), wm], 0, 0, 0, g);
  bx(0.4, 0.14, 0.16, wm, 0, 0.32, 0, g);
  const cols = [['#D8343F', '#FFFFFF'], ['#3C6FB6', '#F2C230'], ['#2E9E5B', '#FFFFFF']][pal % 3];
  const st = WD.canvasTex('chute' + (pal % 3), 256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = cols[i % 2]; c.fillRect(i * 32, 0, 32, h); } });
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat({ map: st, side: THREE.DoubleSide, roughness: 0.9 })); canopy.scale.y = 0.62; canopy.position.y = 1.55; canopy.castShadow = true; g.add(canopy);
  const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pts.push(V3(Math.cos(a) * 0.95, 1.55, Math.sin(a) * 0.95), V3(0, 0.3, 0)); }
  const strings = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2A2A33' })); g.add(strings);
  g.setOpen = (k) => { const s = Math.max(k, 0.01); canopy.visible = k > 0.02; strings.visible = k > 0.9; canopy.scale.set(s, 0.62 * s, s); canopy.position.y = lerp(0.5, 1.55, k); };
  g.canopy = canopy; g.setOpen(1); return g;
}

// ── overlays (2D, drawn on top of the 3D frame) ──
const badge = (x, y, txt, sc = 1, col = '#F2C230') => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4); ctx.restore(); };
const bigWord = (txt, x, y, sc, size = 200, rot = 0, fill = '#FFFFFF') => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText(txt, 6, 14); ctx.lineWidth = size * 0.16; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore(); };
const rosette = (x, y, sc) => { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.strokeStyle = INK; ctx.lineWidth = 8; [-1, 1].forEach((d) => { ctx.fillStyle = d < 0 ? '#2E4E8A' : '#D8343F'; ctx.beginPath(); ctx.moveTo(d * 20, 40); ctx.lineTo(d * 78, 190); ctx.lineTo(d * 40, 170); ctx.lineTo(d * 6, 196); ctx.lineTo(d * -6, 50); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.fillStyle = '#3C6FB6'; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 92 : 110; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#F4EFE4'; ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 50px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1ST', 0, 4); ctx.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 }, field: { bloom: 0.25, aperture: 0.001, maxblur: 0.007 }, sky: { bloom: 0.22, aperture: 0.0003, maxblur: 0.004 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const toScreen = (v) => { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * 1080, y: (-p.y * 0.5 + 0.5) * 1920 }; };
  const wide = (sc, bigR = 22) => { const k = sc.sun.key; Object.assign(k.shadow.camera, { left: -bigR, right: bigR, top: bigR, bottom: -bigR }); k.shadow.camera.updateProjectionMatrix(); };

  // ── sky flight set: the Trimotor over the Missouri fields ──
  const SK = WD.meadow(E, { fenceOn: false, treesOn: true }); wide(SK);
  WD.clouds(SK.scene, [[-50, 16, -34, 13], [10, 34, -44, 15], [60, 20, -30, 11], [110, 30, -46, 16], [-10, 40, -66, 20], [40, 12, -52, 14], [90, 14, -58, 15]]);
  const pSK = ford(); SK.scene.add(pSK); pSK.head.visible = true;
  const skPlane = (t, x, y, bank = 0, pitch = 0) => { pSK.position.set(x, y, 0); pSK.rotation.set(bank, 0, pitch); pSK.update(t); SK.sun.key.target.position.set(x, y, 0); SK.sun.key.position.set(x + 8, y + 24, 14); };

  // ── cabin: inside the plane, clouds streaming past the big window ──
  const cloudCv = document.createElement('canvas'); cloudCv.width = 1024; cloudCv.height = 640; const cg = cloudCv.getContext('2d');
  const cloudTex = new THREE.CanvasTexture(cloudCv); cloudTex.colorSpace = THREE.SRGBColorSpace;
  const CL = [[0, 330, 1.0], [260, 120, 0.8], [430, 420, 1.2], [640, 200, 0.9], [820, 470, 0.7], [960, 90, 1.1], [120, 520, 0.8]];
  const drawClouds = (t) => {
    const gr = cg.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, '#3D8EE0'); gr.addColorStop(1, '#CBEAF8'); cg.fillStyle = gr; cg.fillRect(0, 0, 1024, 640);
    CL.forEach(([x0, y, s], i) => { const x = ((x0 - t * (160 + i * 18)) % 1300 + 1300) % 1300 - 140; cg.fillStyle = 'rgba(255,255,255,0.95)'; [[0, 0, 70], [70, -20, 90], [160, 0, 70], [60, 24, 60], [120, 26, 56]].forEach(([dx, dy, r]) => { cg.beginPath(); cg.arc(x + dx * s, y + dy * s, r * s, 0, 7); cg.fill(); }); });
    cloudTex.needsUpdate = true;
  };
  drawClouds(0);
  const CB = WD.interior(E, { w: 6.6, depth: 8, h: 3.4, wall: '#8C97A6', motif: '#7F8A99', floor: '#8A6A48', ceiling: '#6E7886', signText: null, picture: false, counterOn: false, litter: false, bulbs: true });
  CB.window.material.map = cloudTex; CB.window.material.color.set('#FFFFFF'); CB.window.material.needsUpdate = true; CB.window.scale.set(0.5, 0.5, 1);
  { const hay = new THREE.MeshStandardMaterial({ color: '#E2C060', roughness: 1 });
    [[-2.5, -5.8, 0], [-2.6, -5.0, 0.45], [2.6, -5.9, 0]].forEach(([x, z, y], i) => { bx(1.0, 0.5, 0.6, hay, x, 0.25 + y, z, CB.scene).rotation.y = i * 0.3; });
    const crate = WD.crate(0.8); crate.position.set(2.5, 0, -2.6); CB.scene.add(crate); }
  cy(0.2, 0.2, 0.42, mat({ color: '#7A5236' }), 0.2, 0.21, -3.2, CB.scene, 12);
  const pail = cy(0.24, 0.19, 0.3, mat({ color: '#C9CED6', metalness: 0.5, roughness: 0.35 }), 0.85, 0.15, -3.5, CB.scene, 18);
  cy(0.225, 0.225, 0.02, mat({ color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.3 }), 0.85, 0.27, -3.5, CB.scene, 18);
  const streams = [0, 1].map((i) => cy(0.03, 0.03, 1, mat({ color: '#FFFFFF', emissive: '#FFFFFF', emissiveIntensity: 0.5 }), 0.85 + (i - 0.5) * 0.14, 0.33, -3.55, CB.scene, 6));
  const cbCow = makeCow({ scale: 0.8 }); cbCow.at(1.4, 0, -3.9); CB.scene.add(cbCow.group);
  const cbFarmer = person(LOOK.farmer); cbFarmer.at(0.2, 0.0, -3.2); CB.scene.add(cbFarmer.group);
  const cbCart = [0, 1, 2, 3].map((i) => { const c = milkChute(i); c.position.set(-2.2 + i * 0.42, 1.0, -4.6); c.scale.setScalar(0.9); c.visible = false; CB.scene.add(c); return c; });
  const cbPeople = [cbCow, cbFarmer];
  const cabinCam = (t, o = 0.012) => V3(Math.sin(t * 7.3) * o, Math.sin(t * 5.1 + 1) * o, 0);

  // ── airfield: the air show at St. Louis ──
  const AF = WD.meadow(E, { fenceOn: false, treesOn: false }); AF.sun.key.position.set(9, 16, 10); AF.sun.key.target.position.set(0, 0, -4); wide(AF, 26);
  { const pl = WD.pole(7); [-6, 6].forEach((x) => { const q = pl.clone(); q.position.set(x, 0, -9); AF.scene.add(q); });
    const bn = WD.signBoard('INTERNATIONAL AIR EXPOSITION', { w: 10.4, h: 1.3, bg: '#B5372E', fg: '#F6E7BE', font: 'Inter' }); bn.position.set(0, 5.5, -9); AF.scene.add(bn);
    const bn2 = WD.signBoard('ST. LOUIS · 1930', { w: 5, h: 0.8, bg: '#2E4E8A', fg: '#F6E7BE', font: 'Inter' }); bn2.position.set(0, 4.45, -9); AF.scene.add(bn2);
    AF.scene.add(WD.bunting(V3(-6, 6.4, -9), V3(-13, 3.4, -6))); AF.scene.add(WD.bunting(V3(6, 6.4, -9), V3(12, 3.4, -6)));
    const tent = (c1, c2) => { const t = new THREE.Group(); const st = WD.canvasTex('tent' + c1 + c2, 256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? c1 : c2; c.fillRect(i * 32, 0, 32, h); } }); cy(1.7, 1.7, 1.3, mat({ map: st }), 0, 0.65, 0, t, 16); const r = new THREE.Mesh(new THREE.ConeGeometry(2.0, 1.2, 16), mat({ map: st })); r.position.y = 1.9; r.castShadow = true; t.add(r); return t; };
    [[-10, -13, '#D8343F', '#FFFFFF'], [11, -15, '#3C6FB6', '#F2C230'], [-3, -17, '#2E9E5B', '#FFFFFF']].forEach(([x, z, a, b]) => { const t = tent(a, b); t.position.set(x, 0, z); AF.scene.add(t); });
    [[-8, -5], [8.5, -4]].forEach(([x, z]) => { bx(0.9, 0.5, 0.6, new THREE.MeshStandardMaterial({ color: '#E2C060', roughness: 1 }), x, 0.25, z, AF.scene).rotation.y = 0.4; }); }
  const pAF = ford(); AF.scene.add(pAF);
  const crowdSpots = [[-5.2, 1.0, 0], [-3.9, 2.0, 1], [-2.6, 0.6, 2], [-1.2, 1.8, 3], [0.2, 0.7, 4], [1.5, 2.0, 5], [2.9, 0.8, 6], [4.1, 1.9, 7], [5.4, 0.6, 8], [-4.4, -1.0, 9], [-0.6, -0.8, 1], [3.5, -1.0, 4]];
  const crowd = crowdSpots.map(([x, z, k]) => { const lk = LOOK.c[k % LOOK.c.length]; const p = person(lk, { height: lk.kid ? 1.25 : 1.7, res: 1 }); p.at(x, 0, z); AF.scene.add(p.group); return p; });
  const nChutes = 20; const chutes = Array.from({ length: nChutes }, (_, i) => { const c = milkChute(i); c.visible = false; AF.scene.add(c); return c; });
  const t0drop = Wd('താഴെ', 8) - 0.3, planeAFx = (t) => -28 + (t - 28.4) * 11.5;
  const chuteState = (t) => chutes.forEach((c, i) => {
    const ts = t0drop + i * 0.17, dt = t - ts; if (dt < 0 || dt > 8.5) { c.visible = false; return; }
    const y = 10.0 - 1.55 * dt, x = planeAFx(ts) + 4 * (1 - Math.exp(-0.9 * dt)) + (rnd(i) - 0.5) * 3, z = -3 + (rnd(i * 3) - 0.5) * 12 + 3;
    c.visible = true; if (y < 0.5) { c.position.set(x, 0.5, z); c.rotation.set(0, 0, 0); c.canopy.visible = false; return; }
    c.canopy.visible = true; c.setOpen(clamp(dt / 0.35)); c.position.set(x, y, z); c.rotation.z = Math.sin(t * 2 + i) * 0.09; c.rotation.x = Math.cos(t * 1.7 + i * 2) * 0.07;
  });

  // ── the farm: Ollie's home, the landed plane, the ramp ──
  const FM = WD.meadow(E, { fenceOn: false, treesOn: true }); FM.sun.key.position.set(9, 15, 10); FM.sun.key.target.position.set(4, 0, 2); wide(FM, 26);
  const barn = PR.house({ wall: '#B5372E', roof: '#4A3A32', trim: '#FFFFFF', door: '#F4EFE4' }); barn.position.set(-8, 0, -9); barn.rotation.y = 0.25; barn.scale.setScalar(1.3); FM.scene.add(barn);
  const hseF = PR.house({ wall: '#F2E6CF', roof: '#3E5FA8', trim: '#FFFFFF', door: '#D8343F' }); hseF.position.set(6, 0, -12); hseF.rotation.y = -0.3; FM.scene.add(hseF);
  { const f = WD.fence(14); f.position.set(-11, 0, -2); FM.scene.add(f); const f2 = WD.fence(8); f2.position.set(8, 0, -4.5); FM.scene.add(f2);
    const hs = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 12), mat({ color: '#E2C060' })); hs.position.set(-3.5, 0.9, -7); hs.castShadow = true; FM.scene.add(hs); }
  const pFM = ford(); pFM.position.set(6, 0, 4); FM.scene.add(pFM);
  const fmCow = makeCow(); fmCow.at(-2.2, 0, 1.0); FM.scene.add(fmCow.group);
  const fmFarmer = person(LOOK.farmer), fmWife = person(LOOK.wife), fmKid1 = person(LOOK.kid1, { height: 1.3 }), fmKid2 = person(LOOK.kid2, { height: 1.2 });
  [fmFarmer, fmWife, fmKid1, fmKid2].forEach((p) => FM.scene.add(p.group));
  const fmPail = cy(0.2, 0.16, 0.3, mat({ color: '#C9CED6', metalness: 0.5, roughness: 0.35 }), 0, 0, 0, FM.scene, 14); fmPail.visible = false;
  const fmPeople = [fmCow, fmFarmer, fmWife, fmKid1, fmKid2];
  const rampY = (z) => clamp((7.66 - z) / 2.41, 0, 1) * 1.2;

  // ── a Wisconsin main street on Ollie Day ──
  const SHOPS = [['DINER', '#E58A6A', 'wood', '#2E4E3F'], ['CHEESE SHOP', '#E3C16F', 'wood', '#3C6FB6'], ['BAKERY', '#C9603F', 'brick', '#D8343F'], ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['MUSEUM', '#6FA3B8', 'wood', null], ['CAFE', '#7FA36A', 'brick', '#2E4E8A'], ['MARKET', '#B98ACF', 'wood', '#2E4E3F'], ['BOOKS', '#9E4A3A', 'brick', null]];
  const WI = WD.mainStreet(E, { shops: SHOPS, cars: false }); WI.sun.key.target.position.set(0, 0, -8); WI.sun.key.position.set(9, 13, 0);
  { const bn = WD.signBoard('ELM FARM OLLIE DAY', { w: 6.8, h: 1.0, bg: '#2E4E8A', fg: '#F6E7BE', font: 'Inter' }); bn.position.set(0, 4.7, -7.2); WI.scene.add(bn);
    const bn2 = WD.signBoard('FEBRUARY 18', { w: 3.4, h: 0.6, bg: '#D8343F', fg: '#FFFFFF', font: 'Inter' }); bn2.position.set(0, 3.8, -7.2); WI.scene.add(bn2); }
  const wiKids = [person(LOOK.kid1, { height: 1.3 }), person(LOOK.kid2, { height: 1.2 }), person(LOOK.c[0]), person(LOOK.c[1])];
  wiKids.forEach((p, i) => { p.at([-1.8, 1.4, -0.4, 0.9][i], 0, 1.0 - (i % 2) * 1.2); WI.scene.add(p.group); });
  const wiPeople = [...WI.people, ...wiKids];

  // ═══════════════════════════ the shots ═══════════════════════════
  const tYear = Wd('ആയിരത്തി', 0), tCow = Wd('പശുവിനെ', 0), tSky = Wd('ആകാശത്തുവെച്ച്', 0);

  // 01 · HOOK "1930 ... a cow": close-up of the cow in the plane window, pulling back (opening shot)
  add({ id: 'S01', at: 0, note: 'extreme close-up: a cow looks out of an aeroplane window, camera pulls back; 1930 pops on', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / (tCow - 0.12))); const px = t * 6; skPlane(t, px, 25, Math.sin(t * 1.4) * 0.03, 0.02);
    pSK.setHead(blink(t, 0.4) ? 'blink' : 'neutral', Math.floor(t * 4) % 2);
    const P = V3(px, 25, 0), w = P.clone().add(V3(0.6, 2.8, 1.3));
    shoot(SK.scene, [], P.clone().add(V3(0.9, 3.0, 5.0)), P.clone().add(V3(-8.5, 5.5, 24)), w, P.clone().add(V3(0.4, 2.6, 0)), k, LOOKS.sky, 6);
    blit();
    const pop = eob(clamp((t - tYear) / 0.3)); if (pop > 0) bigWord('1930', 540, 380, pop * (1 + 0.04 * Math.sin(t * 3)), 230, -0.05, '#FFE27A');
  } });
  cue(0.05, 'whoosh', { gain: 0.5 }); cue(tYear + 0.05, 'ding', { gain: 0.7 });

  // 02 · "a cow into an aeroplane": the whole Trimotor flying over fields
  add({ id: 'S02', at: tCow - 0.12, note: 'wide: the silver three-engine plane flies across the sky, props spinning', draw(lt, d, t, blit) {
    const k = clamp(lt / d); const px = t * 6; skPlane(t, px, 25, Math.sin(t * 1.4) * 0.05, 0.02);
    pSK.setHead(blink(t, 1.1) ? 'blink' : 'happy', Math.floor(t * 4) % 2);
    shoot(SK.scene, [], V3(px + 22, 19, 26), V3(px + 8, 23, 24), V3(px + 0.5, 27.2, 0), V3(px - 2, 27.6, 0), eio(k), { ...LOOKS.sky, fov: 40 }, 26);
    blit();
    if (tYear + 3.2 > t) bigWord('1930', 540, 380, 1, 230, -0.05, '#FFE27A');
  } });
  cue(tCow - 0.1, 'whoosh', { gain: 0.6 });

  // 03 · "... milked in the sky!": inside, the milk streams into the pail
  const cabinSet = (t, o = {}) => {
    drawClouds(t);
    cbCow.at(1.4, 0, -3.9); cbCow.set({ mood: o.cow || 'neutral', chew: Math.floor(t * 4) % 2, bob: Math.sin(t * 9) * 0.01 });
    cbFarmer.at(0.2, 0.0, -3.2);
  };
  const milking = (t, rate) => {
    const sq = Math.sin(t * rate);
    cbFarmer.set({ mood: 'happy', legs: 'sit', armL: [40 + sq * 8, -60], armR: [40 - sq * 8, -60], look: [0.6, 0.3], blink: blink(t) });
    streams.forEach((s, i) => { const on = (sq > 0) === (i === 0); s.visible = true; s.scale.y = on ? 0.16 : 0.01; s.position.y = 0.33; });
  };
  add({ id: 'S03', at: tSky - 0.12, note: 'inside the plane: farmer milks Ollie, milk squirts into the pail, clouds streak past the window', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); cabinSet(t, { cow: 'happy' }); milking(t, 22);
    shoot(CB.scene, cbPeople, V3(0.45, 0.95, -0.9).add(cabinCam(t)), V3(0.5, 0.95, -1.6).add(cabinCam(t)), V3(0.5, 0.85, -3.4), null, k, { ...LOOKS.room, fov: 55 }, 2.2);
    blit();
  } });
  for (let i = 0; i < 6; i++) cue(tSky + i * 0.2, 'plop', { gain: 0.45 }); cue(tSky - 0.1, 'whoosh', { gain: 0.5 });

  // 04 · "an air show in St. Louis"
  add({ id: 'S04', at: cut(1), note: 'airfield: bunting, big banner INTERNATIONAL AIR EXPOSITION, crowd cheering, crane down', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); pAF.position.set(-15, 0, -6); pAF.rotation.set(0, 0.35, 0); pAF.update(t, 0.15); pAF.head.visible = false;
    chuteState(0);
    crowd.forEach((p, i) => p.set({ mood: i % 3 === 0 ? 'laugh' : 'happy', armL: [20 + Math.abs(Math.sin(t * 5 + i)) * 130, 10], armR: [10, 10], blink: blink(t, i * 0.37), legs: i % 4 === 0 && Math.sin(t * 8 + i) > 0.4 ? 'jump' : 'stand' }));
    shoot(AF.scene, crowd, V3(0, 6.5, 17), V3(0.4, 2.0, 10.5), V3(0, 3.2, -9), V3(0, 2.4, -6), k, { ...LOOKS.field, fov: 42 });
    blit();
  } });
  cue(cut(1) + 0.02, 'whoosh', { gain: 0.6 }); cue(Wd('പ്രദർശനം', 1), 'ding', { gain: 0.6 }); cue(cut(1) + 0.4, 'sparkle', { gain: 0.3, dur: 1.0 });

  // 05a · "a farm in Missouri": the farm wide
  const fmSet = (t, o = {}) => {
    pFM.visible = !o.noPlane; pFM.rotation.set(0, 0, 0); pFM.update(t, 0.1); pFM.ramp.visible = true; pFM.head.visible = false; pFM.position.set(6, 0, 4);
    [fmWife, fmKid1, fmKid2, fmFarmer, fmCow].forEach((p) => (p.group.visible = true)); fmPail.visible = false;
    fmCow.at(-2.2, 0, 1.0); fmFarmer.at(-4.6, 0, 1.6); fmWife.at(-5.8, 0, 0.8); fmKid1.at(-0.6, 0, 3.6); fmKid2.at(0.4, 0, 3.0);
    fmCow.set({ mood: 'neutral', chew: Math.floor(t * 4) % 2, bob: Math.sin(t * 2) * 0.01 });
    fmFarmer.set({ mood: 'happy', armL: [20, 10], armR: [20, 10], blink: blink(t) }); fmWife.set({ mood: 'happy', armL: [20, 10], armR: [20, 10], blink: blink(t, 1) });
    fmKid1.set({ mood: 'laugh', armL: [120 + Math.sin(t * 6) * 20, 10], blink: blink(t, 0.5) }); fmKid2.set({ mood: 'happy', armR: [110 + Math.sin(t * 6 + 1) * 20, 10], legs: Math.sin(t * 7) > 0.5 ? 'jump' : 'stand' });
  };
  { const t5b = Wd('ഓളി', 2) - 0.2;
    add({ id: 'S05a', at: cut(2), note: 'Missouri farm: red barn, house, fence, the family; camera glides right', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); fmSet(t, { noPlane: true });
      shoot(FM.scene, fmPeople, V3(-12, 2.6, 14), V3(-6, 2.0, 11), V3(-3, 1.8, -4), V3(-1.5, 1.5, -3), k, { ...LOOKS.field, fov: 42 });
      blit();
    } });
    cue(cut(2) + 0.02, 'whoosh', { gain: 0.6 }); cue(Wd('ഫാമിൽ', 2), 'chirp', { gain: 0.5, dur: 1.4 });

    // 05b · "a cow named Ollie": push in on Ollie chewing, a name tag pops on her name
    add({ id: 'S05b', at: t5b, note: 'close-up on Ollie chewing; name tag OLLIE pops on her name', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); fmSet(t, { noPlane: true }); fmKid1.group.visible = fmKid2.group.visible = fmWife.group.visible = false; fmCow.set({ mood: lt > 1.2 ? 'happy' : 'neutral', chew: Math.floor(t * 5) % 2, bob: Math.sin(t * 2) * 0.01 });
      shoot(FM.scene, fmPeople, V3(-0.6, 1.5, 6.3), V3(-1.1, 1.65, 4.3), V3(-1.3, 1.45, 1.0), V3(-1.3, 1.5, 1.0), k, { ...LOOKS.field, fov: 38 }, 5);
      blit();
      const pop = eob(clamp((t - Wd('ഓളി', 2)) / 0.25)); if (pop > 0) { ctx.save(); ctx.translate(380, 520); ctx.rotate(-0.08); ctx.scale(pop, pop); ctx.fillStyle = '#F4EFE4'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-210, -70, 420, 140, 26); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D8343F'; ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OLLIE', 0, 6); ctx.restore(); }
    } });
    cue(t5b - 0.05, 'whoosh', { gain: 0.5 }); cue(Wd('ഓളി', 2), 'pop', { gain: 0.8 }); }

  // 06a · "three engines": the plane waits in the field, 1-2-3 stickers pop on the engines
  { const w3 = Wd('മൂന്ന്', 3);
    add({ id: 'S06a', at: cut(3), note: 'plane wide in the field, camera orbits the nose; stickers 1 2 3 pop on the three engines', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); fmSet(t); pFM.update(t, 0.9);
      [fmCow, fmFarmer, fmWife, fmKid1, fmKid2].forEach((p) => (p.group.visible = false));
      shoot(FM.scene, [], V3(26, 3.0, 15), V3(21, 5.0, 18), V3(6, 3.0, 4), V3(8, 3.6, 4), k, { ...LOOKS.field, fov: 44 }, 20);
      blit();
      pFM.engines.forEach((e, i) => { const p = toScreen(pFM.localToWorld(e.clone())); const a = eob(clamp((t - w3 - 0.05 - i * 0.2) / 0.22)); if (a > 0) badge(p.x, p.y - 10, String(i + 1), a * 1.1, ['#F2C230', '#7FC8E8', '#E58A6A'][i]); });
    } });
    cue(cut(3) + 0.02, 'whoosh', { gain: 0.6 }); [0, 1, 2].forEach((i) => cue(w3 + 0.05 + i * 0.2, 'pop', { gain: 0.8 })); cue(cut(3), 'chug', { dur: 2.0, gain: 0.35 }); }

  // 06b · "put her in an aeroplane": Ollie walks up the ramp, the farmer behind her
  const tBoard = Wd('ഒരു', 3) - 0.1;
  add({ id: 'S06b', at: tBoard, note: 'Ollie climbs the ramp into the plane door, farmer following with the pail', draw(lt, d, t, blit) {
    const k = clamp(lt / d), w = eio(clamp(lt / (d * 0.9))); fmSet(t); pFM.update(t, 0.4);
    fmWife.group.visible = fmKid1.group.visible = fmKid2.group.visible = false;
    const rz = lerp(9.4, 5.1, w);
    fmCow.at(1.6, rampY(rz), rz); fmCow.set({ mood: w > 0.5 ? 'neutral' : 'happy', chew: Math.floor(t * 5) % 2, bob: Math.abs(Math.sin(t * 7)) * 0.05, tilt: -rampY(rz) * 0.1 + Math.sin(t * 7) * 0.02 });
    const fz = lerp(11.8, 7.4, w); fmFarmer.at(2.4, rampY(fz), fz); fmFarmer.set({ legs: 'walk', phase: t * 7, mood: 'proud', armL: [30, -40], armR: [20, 10], blink: blink(t) });
    fmPail.visible = true; fmPail.position.set(2.0, fmFarmer.group.position.y + 0.55, fz + 0.05);
    shoot(FM.scene, [fmCow, fmFarmer], V3(11, 2.6, 21), V3(9.5, 2.4, 19.5), V3(1.8, 1.6, 6.8), V3(1.7, 1.7, 6.2), eio(k), { ...LOOKS.field, fov: 40 }, 17);
    blit();
  } });
  cue(tBoard, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 5; i++) cue(tBoard + 0.3 + i * 0.28, 'tock', { gain: 0.5 });

  // 07 · "a farmer climbed in with a milk pail": he waves at the door
  add({ id: 'S07', at: cut(4), note: 'the farmer reaches the plane door with his pail, waves, steps in', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); fmSet(t); pFM.update(t, 0.6);
    fmWife.at(0.0, 0, 8.4); fmKid1.at(-0.9, 0, 8.9); fmKid2.at(1.1, 0, 9.3);
    fmCow.group.visible = false; pFM.head.visible = true; pFM.setHead('happy', Math.floor(t * 4) % 2);
    const wv = clamp((t - Wd('കൂടെ', 4)) / 0.3); const fz = lerp(7.9, 5.4, eio(clamp(lt / (d * 0.7)))); fmFarmer.at(1.8, rampY(fz), fz);
    fmFarmer.set({ legs: lt < d * 0.7 ? 'walk' : 'stand', phase: t * 7, mood: 'happy', armR: [30 + wv * 120 + Math.sin(t * 10) * 10 * wv, 10], armL: [40, -40], blink: blink(t) });
    fmPail.visible = true; fmPail.position.set(1.4, fmFarmer.group.position.y + 0.55, fz + 0.05);
    fmWife.set({ mood: 'happy', armL: [150, 0], armR: [20, 10] }); fmKid1.set({ mood: 'laugh', armL: [140, 10] }); fmKid2.set({ mood: 'laugh', armR: [140, 10] });
    shoot(FM.scene, [fmFarmer, fmWife, fmKid1, fmKid2], V3(9, 2.2, 17), V3(6.5, 2.0, 14.5), V3(1.0, 1.6, 6.4), V3(0.8, 1.7, 6.0), k, { ...LOOKS.field, fov: 40 }, 11);
    blit();
  } });
  cue(cut(4) + 0.02, 'whoosh', { gain: 0.5 }); cue(Wd('കൂടെ', 4), 'boing', { gain: 0.5 });

  // 08 · "the plane rose into the sky": take-off
  add({ id: 'S08', at: cut(5), note: 'take-off: the plane rolls across the field and climbs, camera pans with it', draw(lt, d, t, blit) {
    const k = clamp(lt / d); fmSet(t); [fmCow, fmFarmer, fmWife, fmKid1, fmKid2].forEach((p) => (p.group.visible = false));
    const x = 6 + 5 * lt + 7.5 * lt * lt, y = Math.max(0, lt - 0.95) ** 1.7 * 5.5, pitch = clamp((lt - 0.85) / 0.5) * 0.2;
    pFM.position.set(x, y, 4); pFM.rotation.set(0, 0, pitch); pFM.update(t, 1.2); pFM.head.visible = true; pFM.setHead('shock'); pFM.ramp.visible = lt < 0.05;
    shoot(FM.scene, [], V3(20, 1.4, 18), V3(26, 2.4, 18), V3(lerp(8, x - 2, 0.8), 2.0 + y * 0.7, 4), V3(x + 4, 2.4 + y * 0.8, 4), eio(k), { ...LOOKS.field, fov: 42 }, 14);
    blit();
  } });
  cue(cut(5) + 0.02, 'whoosh', { gain: 0.7 }); cue(cut(5), 'chug', { dur: 2.2, gain: 0.55 }); cue(cut(5) + 1.3, 'slide', { dur: 0.9, gain: 0.5 });

  // 09 · "while flying he milked Ollie": cabin wide, farmer milking, camera drifts back
  add({ id: 'S09', at: cut(6), note: 'cabin wide: clouds stream past the big window, the farmer milks Ollie on his stool', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); cabinSet(t, { cow: lt > 1.2 ? 'happy' : 'neutral' }); milking(t, 20);
    shoot(CB.scene, cbPeople, V3(-0.4, 1.2, 1.2).add(cabinCam(t)), V3(0.6, 1.3, 2.2).add(cabinCam(t)), V3(0.7, 0.95, -3.8), V3(0.6, 1.0, -3.8), k, { ...LOOKS.room, fov: 56 });
    blit();
  } });
  cue(cut(6), 'whoosh', { gain: 0.5 }); for (let i = 0; i < 8; i++) cue(cut(6) + 0.3 + i * 0.3, 'plop', { gain: 0.35 });

  // 10a · "the milk went into paper cartons": a row of cartons, they pop up one by one
  const hideCabinPeople = (on) => { cbCow.group.visible = on; cbFarmer.group.visible = on; streams.forEach((s) => (s.visible = false)); };
  add({ id: 'S10a', at: cut(7), note: 'close-up: paper milk cartons pop up in a row on the hay', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); cabinSet(t, { cow: 'happy' }); hideCabinPeople(false);
    cbCart.forEach((c, i) => { const a = eob(clamp((t - cut(7) - 0.35 - i * 0.22) / 0.2)); c.visible = a > 0; c.position.set(-1.2 + i * 0.5, 0.45 + 0.2 * Math.abs(Math.sin(t * 6 + i)) * (1 - clamp(a)), -4.5); c.scale.setScalar(0.85 * (a || 0.001)); c.setOpen(0.0); });
    shoot(CB.scene, [], V3(-1.8, 1.3, -1.8), V3(-0.5, 1.1, -2.6), V3(-0.4, 0.6, -4.5), V3(0.1, 0.7, -4.5), k, { ...LOOKS.room, fov: 46 });
    blit(); hideCabinPeople(true);
  } });
  cue(cut(7), 'whoosh', { gain: 0.4 }); for (let i = 0; i < 4; i++) cue(cut(7) + 0.4 + i * 0.22, 'pop', { gain: 0.6 });

  // 10b · "tied on parachutes": the chute pops open on the word
  { const wp = Wd('പാരച്യൂട്ട്', 7);
    add({ id: 'S10b', at: wp - 0.12, note: 'one carton in close-up: the parachute pops open on the word', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); cabinSet(t, { cow: 'happy' }); hideCabinPeople(false);
      cbCart.forEach((c, i) => { c.visible = i === 1; }); const c = cbCart[1]; c.position.set(0.4, 0.8, -3.4); c.scale.setScalar(1.0); c.setOpen(eob(clamp((t - wp) / 0.4)));
      shoot(CB.scene, [], V3(0.4, 1.4, 0.8), V3(0.4, 1.5, 0.2), V3(0.4, 1.4, -3.4), V3(0.4, 1.6, -3.4), k, { ...LOOKS.room, fov: 56 });
      blit(); hideCabinPeople(true);
    } });
    cue(wp - 0.12, 'whoosh', { gain: 0.4 }); cue(wp + 0.05, 'pop', { gain: 0.9 }); cue(wp + 0.08, 'boing', { gain: 0.5 }); }

  // 11 · "dropped among the crowd below": from the crowd's view, the plane flies over and cartons float down
  add({ id: 'S11', at: cut(8), note: 'ground view: crowd looks up as the plane passes and the first parachute cartons drop', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const x = planeAFx(t); pAF.position.set(x, 10, -4); pAF.rotation.set(Math.sin(t) * 0.03, 0, 0); pAF.update(t, 1.0); pAF.head.visible = true; pAF.setHead('happy', Math.floor(t * 4) % 2); chuteState(t);
    crowd.forEach((p, i) => p.set({ mood: 'shock', look: [0, -0.8], armL: [150, 10 + Math.sin(t * 6 + i) * 10], armR: i % 2 ? [150, 10] : [20, 10], blink: 0 }));
    shoot(AF.scene, crowd, V3(-3, 1.1, 6.5), V3(1.5, 1.2, 6.5), V3(x + 2, 8.5, -4), V3(x + 9, 7.5, -4), k, { ...LOOKS.sky, fov: 46 }, 16);
    blit();
  } });
  cue(cut(8), 'whoosh', { gain: 0.5 }); cue(cut(8), 'chug', { dur: 3.0, gain: 0.45 }); [0, 0.6, 1.2, 1.8].forEach((o) => cue(t0drop + 0.3 + o, 'boing', { gain: 0.35 }));

  // 12 · "that day it rained milk": wide, many cartons over the crowd
  add({ id: 'S12', at: cut(9), note: 'wide: dozens of striped parachute cartons float over the cheering crowd, camera cranes down', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const x = planeAFx(t); pAF.position.set(x, 10, -4); pAF.update(t, 1.0); pAF.head.visible = true; pAF.setHead('happy', Math.floor(t * 4) % 2); chuteState(t);
    crowd.forEach((p, i) => p.set({ mood: i % 2 ? 'laugh' : 'happy', look: [0, -0.5], armL: [150, 10 + Math.sin(t * 7 + i) * 12], armR: [150, 10 - Math.sin(t * 7 + i) * 12], legs: Math.sin(t * 9 + i) > 0.5 ? 'jump' : 'stand' }));
    shoot(AF.scene, crowd, V3(1, 8.2, 12), V3(2.5, 1.6, 9.5), V3(1.5, 4.5, -4), V3(1.5, 2.8, -3), k, { ...LOOKS.field, fov: 52 }, 14);
    blit();
  } });
  cue(cut(9), 'whoosh', { gain: 0.5 }); cue(Wd('പെയ്തു', 9), 'sparkle', { gain: 0.8, dur: 1.4 }); [0, 0.25, 0.5].forEach((o) => cue(Wd('പെയ്തു', 9) + o, 'pop', { gain: 0.5 }));

  // 13 · "Ollie became the first flying cow": proud Ollie with a 1ST rosette, family cheering
  add({ id: 'S13', at: cut(10), note: 'Ollie proud at the farm, a 1ST rosette pops on, the family cheers', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); fmSet(t); pFM.visible = false;
    fmCow.at(0.2, 0, 3.6); fmCow.set({ mood: 'happy', chew: 0, bob: Math.abs(Math.sin(t * 5)) * 0.03 }); fmFarmer.at(-2.3, 0, 4.4); fmWife.at(2.7, 0, 4.5); fmKid1.at(-1.0, 0, 5.8); fmKid2.at(1.2, 0, 6.0);
    fmFarmer.set({ mood: 'laugh', armL: [150, 0], armR: [150, 0], legs: Math.sin(t * 8) > 0.4 ? 'jump' : 'stand' }); fmWife.set({ mood: 'laugh', armL: [150, 0], armR: [20, 10] }); fmKid1.set({ mood: 'laugh', armL: [150, 0], armR: [150, 0] }); fmKid2.set({ mood: 'laugh', armR: [150, 0], armL: [150, 0], legs: Math.sin(t * 9) > 0.3 ? 'jump' : 'stand' });
    shoot(FM.scene, fmPeople, V3(-0.5, 1.7, 18.5), V3(0.2, 1.7, 16.5), V3(0.4, 1.4, 4.6), V3(0.5, 1.5, 4.6), k, { ...LOOKS.field, fov: 44 }, 13);
    blit();
    const wf = Wd('ആദ്യത്തെ', 10); const pop = eob(clamp((t - wf) / 0.3)); if (pop > 0) { const rp = toScreen(V3(0.2 + 0.4, 1.75, 3.7)); rosette(rp.x - 40, rp.y - 50, pop * 0.9); }
  } });
  cue(cut(10), 'whoosh', { gain: 0.5 }); cue(Wd('ആദ്യത്തെ', 10), 'pop', { gain: 0.9 }); cue(Wd('ആദ്യത്തെ', 10) + 0.05, 'sparkle', { gain: 0.8, dur: 1.4 });

  // 14a · "in Wisconsin ... still": the town street with the OLLIE DAY banner
  add({ id: 'S14a', at: cut(11), note: 'Wisconsin main street: banner ELM FARM OLLIE DAY, kids and neighbours cheer', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); wiPeople.forEach((p, i) => p.set({ mood: 'happy', armL: [20 + (i % 2) * 120 + Math.sin(t * 6 + i) * 14, 10], armR: [20, 10], blink: blink(t, i * 0.5) }));
    shoot(WI.scene, wiPeople, V3(0, 2.6, 12.5), V3(0, 3.0, 8.5), V3(0, 3.6, -7.2), V3(0, 4.2, -7.2), k, { ...LOOKS.street, fov: 46 }, 18); blit();
  } });
  cue(cut(11) + 0.02, 'whoosh', { gain: 0.5 });

  // 14b · "February 18": a calendar page pops over the street
  { const tf = Wd('ഫെബ്രുവരി', 11);
    add({ id: 'S14b', at: tf - 0.15, note: 'calendar page FEB 18 with a cow sticker pops over the street', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); wiPeople.forEach((p, i) => p.set({ mood: 'laugh', armL: [150, 10], armR: [150 - (i % 2) * 120, 10], legs: Math.sin(t * 8 + i) > 0.5 ? 'jump' : 'stand' }));
      shoot(WI.scene, wiPeople, V3(0, 3.0, 8.5), V3(0, 3.8, 6.0), V3(0, 4.2, -7.2), V3(0, 4.6, -7.2), k, { ...LOOKS.street, fov: 46 }, 16); blit();
      const pop = eob(clamp((t - tf) / 0.3)); if (pop > 0) {
        ctx.save(); ctx.translate(540, 640); ctx.rotate(-0.06); ctx.scale(pop, pop);
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-250 + 14, -300 + 18, 500, 600);
        ctx.fillStyle = '#F8F3E4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.fillRect(-250, -300, 500, 600); ctx.strokeRect(-250, -300, 500, 600);
        ctx.fillStyle = '#D8343F'; ctx.fillRect(-250, -300, 500, 130); ctx.strokeRect(-250, -300, 500, 130);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('FEB', 0, -232);
        ctx.fillStyle = INK; ctx.font = '900 250px Inter'; ctx.fillText('18', 0, -18);
        ctx.drawImage(cowCanvas('head', 'happy', 0).image, -90, 62, 180, 180);
        ctx.fillStyle = '#B5372E'; ctx.font = '900 56px Inter'; ctx.fillText('OLLIE DAY', 0, 262); ctx.restore();
      }
    } });
    cue(tf - 0.15, 'whoosh', { gain: 0.5 }); cue(tf + 0.02, 'pop', { gain: 0.9 }); cue(tf + 0.05, 'sparkle', { gain: 0.6, dur: 1.2 }); }

  // 15a · "yes, in the sky": the plane again, wide (loops to the opening)
  add({ id: 'S15a', at: cut(12), note: 'the Trimotor over the fields once more, from the front, camera swings round', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); const px = 40 + (t - 41) * 6; skPlane(t, px, 25, Math.sin(t * 1.4) * 0.05, 0.02); pSK.setHead(blink(t, 0.9) ? 'blink' : 'happy', Math.floor(t * 4) % 2);
    shoot(SK.scene, [], V3(px + 26, 22, 14), V3(px + 16, 26, 22), V3(px + 1, 27.4, 0), V3(px - 1, 27.4, 0), k, { ...LOOKS.sky, fov: 42 }, 24);
    blit();
  } });
  cue(cut(12) + 0.02, 'whoosh', { gain: 0.6 }); cue(Wd('കറന്നു', 12), 'plop', { gain: 0.5 });

  // 15b · "a cow milked in the sky, truly!": back to the window, Ollie winks at us
  { const tw = Wd('സത്യമായും', 12), t15 = Wd('ഒരു', 12) - 0.12;
    add({ id: 'S15b', at: t15, note: 'close-up on Ollie in the window again; she winks on "truly"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const px = 40 + (t - 41) * 6; skPlane(t, px, 25, Math.sin(t * 1.4) * 0.03, 0.02);
      pSK.setHead(t > tw ? 'wink' : blink(t, 0.2) ? 'blink' : 'happy', t > tw ? 0 : Math.floor(t * 4) % 2);
      const P = V3(px, 25, 0), w = P.clone().add(V3(0.6, 2.8, 1.3));
      shoot(SK.scene, [], P.clone().add(V3(-6.5, 5.0, 19)), P.clone().add(V3(0.9, 3.0, 5.0)), P.clone().add(V3(0.4, 2.6, 0)), w, k, LOOKS.sky, 6);
      blit();
    } });
    cue(t15, 'whoosh', { gain: 0.5 }); cue(tw + 0.02, 'pop', { gain: 0.8 }); cue(tw + 0.1, 'sparkle', { gain: 0.6, dur: 1.2 }); }

  return { shots: S, cues: CUES };
}
