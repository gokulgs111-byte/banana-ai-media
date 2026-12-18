// WHY REINDEER EYES TURN BLUE IN WINTER (lane A explainer, English, Tall Tale 3D look)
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

// ── eye colours: gold (summer) to blue (winter) ──
const hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixHex = (a, b, k) => { const A = hex2(a), B = hex2(b); return `rgb(${Math.round(lerp(A[0], B[0], k))},${Math.round(lerp(A[1], B[1], k))},${Math.round(lerp(A[2], B[2], k))})`; };
const GOLD = ['#FFF3B0', '#F2A81D'], BLUE = ['#C6F4FF', '#2F7FEA'];
const glowCols = (k) => [mixHex(GOLD[0], BLUE[0], k), mixHex(GOLD[1], BLUE[1], k)];
const rgba = (c, a) => c.replace('rgb', 'rgba').replace(')', ',' + a + ')');

// ── the reindeer: a flat cut-out like the people (ink outline, brown coat, cream neck, tan antlers) ──
const BR = '#8E6B4C', BRD = '#6E513A', CREAM = '#F3E8D4', PINK = '#E8A3A0', TAN = '#E3CD9F';
function drawDeerHead(g, cx, cy0, s, st = {}) {
  const { glow = false, k = 1, mood = 'neutral', neck = false } = st;
  g.save(); g.translate(cx, cy0); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 8;
  const smooth = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); } g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.stroke(); };
  const branch = (pts) => { g.strokeStyle = INK; g.lineWidth = 30; smooth(pts); g.strokeStyle = TAN; g.lineWidth = 15; smooth(pts); };
  [-1, 1].forEach((d) => {
    branch([[d * 50, -100], [d * 108, -190], [d * 96, -290], [d * 150, -385]]);
    branch([[d * 74, -150], [d * 38, -232], [d * 56, -292]]);
    branch([[d * 104, -218], [d * 172, -250], [d * 222, -228]]);
    branch([[d * 100, -308], [d * 68, -348], [d * 84, -404]]);
  });
  g.strokeStyle = INK; g.lineWidth = 8;
  if (neck) { g.fillStyle = BR; g.beginPath(); g.moveTo(-124, 60); g.lineTo(-200, 480); g.lineTo(200, 480); g.lineTo(124, 60); g.closePath(); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.moveTo(-70, 90); g.lineTo(-120, 480); g.lineTo(120, 480); g.lineTo(70, 90); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-124, 60); g.lineTo(-200, 480); g.moveTo(124, 60); g.lineTo(200, 480); g.stroke(); }
  [-1, 1].forEach((d) => { g.fillStyle = BR; g.beginPath(); g.ellipse(d * 134, -62, 58, 28, d * 0.55, 0, 7); g.fill(); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.ellipse(d * 132, -60, 36, 14, d * 0.55, 0, 7); g.fill(); });
  g.fillStyle = BR; g.beginPath(); g.ellipse(0, 0, 114, 124, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = BRD; g.beginPath(); g.ellipse(0, -88, 56, 26, 0, 0, 7); g.fill();
  g.fillStyle = CREAM; g.beginPath(); g.ellipse(0, 72, 70, 54, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 50, 28, 18, 0, 0, 7); g.fill();
  g.lineWidth = 7; g.beginPath(); g.moveTo(0, 68); g.lineTo(0, 86); g.moveTo(-26, 92); g.quadraticCurveTo(0, 112, 26, 92); g.stroke();
  g.fillStyle = 'rgba(240,110,110,0.35)'; [-1, 1].forEach((d) => { g.beginPath(); g.ellipse(d * 86, 34, 17, 10, 0, 0, 7); g.fill(); });
  const [c0, c1] = glowCols(k);
  [-1, 1].forEach((d) => {
    const x = d * 52, y = -16;
    if (mood === 'blink') { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 24, y + 4); g.lineTo(x + 24, y + 4); g.stroke(); return; }
    if (mood === 'happy') { g.lineWidth = 10; g.beginPath(); g.arc(x, y + 10, 24, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); return; }
    if (glow) {
      const halo = g.createRadialGradient(x, y, 10, x, y, 100); halo.addColorStop(0, rgba(c1, 0.55)); halo.addColorStop(1, rgba(c1, 0));
      g.fillStyle = halo; g.beginPath(); g.arc(x, y, 100, 0, TAU); g.fill();
      const gr = g.createRadialGradient(x - 6, y - 6, 2, x, y, 36); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.25, c0); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 36, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#2A1F1A'; g.beginPath(); g.ellipse(x, y + 2, 21, 9, 0, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - 14, y - 15, 6, 0, 7); g.fill();
    } else {
      g.fillStyle = '#FFFFFF'; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 26, 32, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.ellipse(x + 2, y + 2, 14, 21, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - 3, y - 6, 5, 0, 7); g.fill();
    }
  });
  g.restore();
}
const deerCache = {};
function deerCanvas(kind, st) {
  const key = kind + '|' + (st.glow ? 1 : 0) + '|' + Math.round((st.k ?? 1) * 8) + '|' + (st.mood || 'n');
  if (deerCache[key]) return deerCache[key];
  const body = kind === 'body';
  const c = document.createElement('canvas'); c.width = body ? 1024 : 640; c.height = body ? 820 : 640; const g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 9;
  if (!body) drawDeerHead(g, 320, 292, 1.0, { ...st, k: Math.round((st.k ?? 1) * 8) / 8, neck: true });
  else {
    g.fillStyle = CREAM; g.beginPath(); g.ellipse(112, 372, 40, 26, -0.5, 0, 7); g.fill(); g.stroke();
    [238, 566].forEach((x) => { g.fillStyle = BRD; g.beginPath(); g.roundRect(x, 500, 52, 270, 22); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.roundRect(x - 2, 736, 56, 36, [4, 4, 18, 18]); g.fill(); });
    [170, 498].forEach((x) => { g.fillStyle = BR; g.beginPath(); g.roundRect(x, 500, 56, 270, 22); g.fill(); g.stroke(); g.fillStyle = '#E9DCC4'; g.beginPath(); g.roundRect(x + 2, 640, 52, 90, 10); g.fill(); g.fillStyle = INK; g.beginPath(); g.roundRect(x - 2, 736, 60, 36, [4, 4, 18, 18]); g.fill(); });
    g.fillStyle = BR; g.beginPath(); g.ellipse(380, 440, 290, 150, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(380, 440, 290, 150, 0, 0, 7); g.clip(); g.fillStyle = CREAM; g.beginPath(); g.ellipse(380, 600, 300, 100, 0, 0, 7); g.fill(); g.restore();
    g.beginPath(); g.ellipse(380, 440, 290, 150, 0, 0, 7); g.stroke();
    g.fillStyle = CREAM; g.beginPath(); g.moveTo(590, 360); g.quadraticCurveTo(700, 270, 770, 330); g.lineTo(790, 520); g.quadraticCurveTo(700, 560, 620, 520); g.closePath(); g.fill(); g.stroke();
    drawDeerHead(g, 792, 392, 0.86, st);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; deerCache[key] = tex; return tex;
}
let blobT = null;
const blobTex = () => { if (blobT) return blobT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,30,70,0.7)'); gr.addColorStop(0.6, 'rgba(20,30,70,0.25)'); gr.addColorStop(1, 'rgba(20,30,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobT = new THREE.CanvasTexture(c); return blobT; };
function makeDeer({ scale = 1, head = false, size = 2.6 } = {}) {
  const kind = head ? 'head' : 'body';
  const W = head ? 640 : 1024, H = head ? 640 : 820, k = head ? size / 640 : (3.4 / 1024) * scale;
  const m = new THREE.MeshBasicMaterial({ map: deerCanvas(kind, { glow: true, k: 1 }), transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * k, H * k), m); mesh.position.y = head ? 0 : (770 - H / 2) * k; mesh.castShadow = !head;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.5 });
  const group = new THREE.Group(), pivot = new THREE.Group(); pivot.add(mesh); group.add(pivot);
  if (!head) { const blob = new THREE.Mesh(new THREE.PlaneGeometry(W * k * 0.8, 0.7 * scale), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.55 })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.01; group.add(blob); }
  const api = { group, pivot, mesh, k, W, H,
    set({ glow = true, ek = 1, mood = 'neutral', flip = 0, bob = 0, tilt = 0, tint = null } = {}) { const tex = deerCanvas(kind, { glow, k: ek, mood }); if (m.map !== tex) { m.map = tex; mesh.customDepthMaterial.map = tex; } mesh.scale.x = flip ? -1 : 1; pivot.position.y = bob; pivot.rotation.z = tilt; if (tint) m.color.set(tint); return api; },
    face(cam) { const p = new THREE.Vector3(); group.getWorldPosition(p); pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - group.rotation.y; return api; },
    at(x, y, z) { group.position.set(x, y, z); return api; },
    eyeWorld(side) { const v = V3(side * 52 / 640 * size, (320 - 276) / 640 * size, 0.02); mesh.updateWorldMatrix(true, false); return mesh.localToWorld(v); } };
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
const sunGlowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,170,110,0.95)'); gr.addColorStop(0.35, 'rgba(255,130,120,0.45)'); gr.addColorStop(1, 'rgba(255,120,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ── 2D drawing helpers ──
const pill = (txt, x, y, sc = 1, bg = '#FFFFFF', fg = INK, size = 54, padX = 40) => { if (sc <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + padX * 2, h = size * 1.7; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, h / 2); ctx.fill(); ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 3); ctx.restore(); };
const arrow = (x1, y1, x2, y2, col = '#FFFFFF', w = 22, head = 54) => { const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1), bl = Math.max(0, len - head); ctx.save(); ctx.translate(x1, y1); ctx.rotate(a); ctx.lineJoin = 'round'; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -w / 2); ctx.lineTo(bl, -w / 2); ctx.lineTo(bl, -head * 0.6); ctx.lineTo(len, 0); ctx.lineTo(bl, head * 0.6); ctx.lineTo(bl, w / 2); ctx.lineTo(0, w / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
const nightBg = (t, c0 = '#0F1B45', c1 = '#27488F') => { const gr = ctx.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, c0); gr.addColorStop(1, c1); ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1920); ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) { const x = rnd(i) * 1080, y = rnd(i * 3.1) * 1300, r = 2 + rnd(i * 7) * 3 * (0.6 + 0.4 * Math.sin(t * 2 + i)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } };
const snowFx = (t, n = 70, sp = 1) => { ctx.save(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < n; i++) { const x = ((rnd(i) * 1200 + Math.sin(t * 0.8 + i) * 40 - t * 30 * sp) % 1200 + 1200) % 1200 - 60, y = ((rnd(i * 2.3) * 2000 + t * (90 + rnd(i * 9) * 90) * sp) % 2000), r = 2 + rnd(i * 5.5) * 5; ctx.globalAlpha = 0.35 + rnd(i * 4) * 0.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } ctx.restore(); };
// little sparks of light flying in to a point
const motes = (t, cx, cy0, n, spread, t0, t1) => { ctx.save(); for (let i = 0; i < n; i++) { const p = (((t - t0) * 0.55 + i / n) % 1 + 1) % 1; const a = -2.4 + (i / n) * 1.6 + rnd(i) * 0.3; const sx = cx + Math.cos(a) * spread, sy = cy0 + Math.sin(a) * spread; const x = lerp(sx, cx, eo(p)), y = lerp(sy, cy0, eo(p)); const r = 14 * (1 - p * 0.5); ctx.globalAlpha = clamp(Math.min(p * 5, (1 - p) * 3)) * 0.95 * seg(t, t0, t0 + 0.3) * (1 - seg(t, t1, t1 + 0.3)); ctx.fillStyle = '#FFF6C8'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); for (let j = 0; j < 8; j++) { const aa = j / 8 * TAU, rr2 = j % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(aa) * rr2, y + Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); };

// a big cartoon reindeer eye (2D close-up): k 0 = gold, 1 = blue; pupil 0 = slit, 1 = wide open
function eyeCU(cx, cy0, W, { k = 0, pupil = 0, lid = 1, glow = 1, t = 0 } = {}) {
  const w = W / 2, h = W * 0.27 * lid;
  const [c0, c1] = glowCols(k);
  ctx.save(); ctx.translate(cx, cy0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const almond = (sx = 1, sy = 1) => { ctx.beginPath(); ctx.moveTo(-w * sx, 0); ctx.bezierCurveTo(-w * 0.5 * sx, -h * 1.3 * sy, w * 0.5 * sx, -h * 1.3 * sy, w * sx, 0); ctx.bezierCurveTo(w * 0.5 * sx, h * 1.2 * sy, -w * 0.5 * sx, h * 1.2 * sy, -w * sx, 0); ctx.closePath(); };
  almond(1.2, 1.55); ctx.fillStyle = BR; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.stroke();
  almond(1.08, 1.32); ctx.fillStyle = BRD; ctx.fill();
  almond(); ctx.fillStyle = '#2B1E19'; ctx.fill(); ctx.lineWidth = 16; ctx.stroke();
  ctx.save(); almond(); ctx.clip();
  const R = w * 0.98, gr = ctx.createRadialGradient(0, 0, 4, 0, 0, R);
  gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.12, c0); gr.addColorStop(0.5, c1); gr.addColorStop(1, '#1B1230');
  ctx.globalAlpha = 0.35 + 0.65 * glow; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, R * (1 + 0.02 * Math.sin(t * 3)), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  const pr = lerp(14, h * 0.62, pupil), px = w * 0.5;
  ctx.fillStyle = '#1A110F'; ctx.beginPath(); ctx.ellipse(0, 0, px, pr, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(-w * 0.42, -h * 0.55, w * 0.1, h * 0.16, -0.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 13; [-0.62, -0.34, -0.06, 0.22, 0.5].forEach((a) => { const x = lerp(-w, w, 0.5 + a * 0.5), y = -h * (0.95 + 0.25 * Math.sin((a + 0.8) * 2)); ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + a * 70, y - 52); ctx.stroke(); });
  ctx.restore();
}
// the same eye cut open: lens, retina and the gold/blue "mirror" at the back
function eyeSection(cx, cy0, R, { k = 0, pupil = 0.5, squeeze = 0, label = 0, rays = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(cx, cy0); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const [c0, c1] = glowCols(k);
  ctx.save(); ctx.scale(1 - 0.06 * squeeze, 1 + 0.03 * squeeze);
  ctx.fillStyle = '#F7F1E4'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill(); ctx.stroke();
  const gl = ctx.createRadialGradient(R * 0.7, 0, 10, R * 0.7, 0, R * 0.7); gl.addColorStop(0, rgba(c0, 0.7)); gl.addColorStop(1, rgba(c1, 0)); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, R - 6, 0, TAU); ctx.fill();
  const arcAt = (r, a0, a1, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, r, a0, a1); ctx.stroke(); };
  arcAt(R - 24, -0.98, 0.98, 50, INK); arcAt(R - 24, -0.95, 0.95, 32, c1); arcAt(R - 30, -0.92, 0.92, 12, c0);
  arcAt(R - 62, -0.88, 0.88, 22, INK); arcAt(R - 62, -0.86, 0.86, 12, '#E8798A');
  ctx.fillStyle = '#CDE9F7'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(-R * 0.38, 0, 38, R * 0.36, 0, 0, TAU); ctx.fill(); ctx.stroke();
  const gap = lerp(22, R * 0.5, pupil); ctx.fillStyle = BRD; ctx.strokeStyle = INK; ctx.lineWidth = 9;
  [-1, 1].forEach((d) => { ctx.beginPath(); ctx.roundRect(-R * 0.62 - 22, d < 0 ? -R * 0.9 : gap, 44, R * 0.9 - gap, 16); ctx.fill(); ctx.stroke(); });
  ctx.restore();
  if (squeeze > 0.01) { const o = 20 * Math.sin(t * 12) * squeeze, a = clamp(squeeze * 2); ctx.globalAlpha = a;
    arrow(-60, -R - 150 + o, -60, -R - 8, '#FFFFFF', 26, 60); arrow(-60, R + 150 - o, -60, R + 8, '#FFFFFF', 26, 60); arrow(R + 150 - o, 0, R + 12, 0, '#FFFFFF', 26, 60); ctx.globalAlpha = 1; }
  if (label > 0.01) { const px = Math.cos(-0.62) * (R - 24), py = Math.sin(-0.62) * (R - 24); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(R * 0.8, -R * 1.18); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(px, py, 12, 0, TAU); ctx.fill(); ctx.stroke(); pill('MIRROR', R * 0.8, -R * 1.18, eob(label), '#FFE27A', INK, 58); }
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { arc: { bloom: 0.45, aperture: 0.0006, maxblur: 0.006, vignette: 0.3 }, sum: { bloom: 0.3, aperture: 0.001, maxblur: 0.007 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const toScreen = (v) => { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * 1080, y: (-p.y * 0.5 + 0.5) * 1920 }; };
  const wide = (sc, bigR = 22) => { const k = sc.sun.key; Object.assign(k.shadow.camera, { left: -bigR, right: bigR, top: bigR, bottom: -bigR }); k.shadow.camera.updateProjectionMatrix(); };
  const TW = '#B9C8F2'; // cool tint for cut-outs in the polar twilight
  const glowTint = (p) => new THREE.Color().setRGB(0.82 + 0.18 * p, 0.86 + 0.14 * p, 1.0);

  // ── set 1: the polar twilight (snow, spruces, a pink glow on the horizon, stars) ──
  const ARC = (() => {
    const scene = new THREE.Scene();
    WD.sky(scene, { top: '#0B1A4A', horizon: '#4F68BE', ground: '#4F68BE' });
    const pts = []; for (let i = 0; i < 500; i++) { const a = rnd(i) * TAU, e = 0.12 + rnd(i * 3.3) * 1.3; pts.push(Math.cos(a) * Math.cos(e) * 350, Math.sin(e) * 350, Math.sin(a) * Math.cos(e) * 350); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#FFFFFF', size: 2.6, sizeAttenuation: false, toneMapped: false, fog: false, depthWrite: false })); stars.renderOrder = -9; scene.add(stars);
    const sun = WD.sunlight(scene, E, { col: '#A7BCFF', i: 1.8, pos: [-9, 9, 8], target: [0, 0, 0], box: 14, sky: '#8FA8E8', ground: '#D6E2FA', hemi: 1.2, env: 0.22 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(320, 64), mat({ map: WD.T.grass('#EAF1FF', [140, 140]), color: '#E4ECFB' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    const hm = mat({ color: '#D9E4FA' });
    [[-70, -100, 55, 15], [15, -125, 80, 20], [95, -105, 50, 13], [-150, -120, 70, 17], [150, -135, 70, 16]].forEach(([x, z, r, h], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), hm); m.scale.set(r, h, r * 0.6); m.position.set(x, -h * 0.25, z); scene.add(m); for (let j = 0; j < 7; j++) { const tr = spruce(2.4); const a = rnd(i * 9 + j) * 2 - 1; tr.position.set(x + a * r * 0.6, h * (0.7 - Math.abs(a) * 0.45), z + r * 0.2); scene.add(tr); } });
    [[-5, -7], [6, -9], [-9, -13], [10, -16], [-3, -19], [14, -6], [-14, -6], [4, -24], [-12, -26], [18, -22]].forEach(([x, z], i) => { const tr = spruce(1.1 + rnd(i) * 0.7); tr.position.set(x, 0, z); scene.add(tr); });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunGlowTex(), toneMapped: false, depthWrite: false, fog: false })); glow.position.set(-60, 8, -150); glow.scale.set(170, 90, 1); scene.add(glow);
    const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: '#FFD36B', toneMapped: false })); sunDisc.position.set(-60, 36, -140); sunDisc.visible = false; scene.add(sunDisc);
    return { scene, sun, sunDisc, glow };
  })();
  wide(ARC, 18);
  const xmas = spruce(1.8); xmas.position.set(1.7, 0, -2.0); ARC.scene.add(xmas);
  { const cols = ['#FF4D4D', '#FFD34D', '#4DD2FF', '#7CFF8A', '#FF8AE6']; const sc = 1.8;
    [[1.05, 1.5, 0.55], [0.82, 1.3, 1.3], [0.56, 1.1, 2.0]].forEach(([r, h, y], j) => { const base = (y + 0.35) * sc - (h * sc) / 2; for (let i = 0; i < 9; i++) { const f = 0.12 + (i / 9) * 0.7, a = Math.PI / 2 + (rnd(j * 20 + i) - 0.5) * 2.4, rad = r * sc * (1 - f) + 0.06;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: cols[(i + j) % 5], toneMapped: false })); b.position.set(Math.cos(a) * rad, base + f * h * sc, Math.sin(a) * rad); xmas.add(b); } });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), new THREE.MeshBasicMaterial({ color: '#FFE27A', toneMapped: false })); star.position.y = 4.55; xmas.add(star); xmas.star = star; }
  xmas.visible = false;

  // ── set 2: a bright green summer meadow ──
  const SUM = WD.meadow(E, { fenceOn: false, treesOn: true }); SUM.sun.key.position.set(8, 12, 6); SUM.sun.key.target.position.set(0, 0, 0); wide(SUM, 18);

  // ── cast: Ida (red parka, scarf), a herd, close-up heads ──
  const ida = new Toon({ body: '#D8343F', hat: 'beanie', hatCol: '#F4EFE4', band: '#D8343F', neck: 'scarf', neckCol: '#F2C230', kid: true, extra: ['freckles'] }, { height: 1.4 });
  ARC.scene.add(ida.group);
  const herd = [makeDeer({ scale: 0.85 }), makeDeer({ scale: 0.8 }), makeDeer({ scale: 0.9 }), makeDeer({ scale: 0.78 }), makeDeer({ scale: 0.85 })];
  herd.forEach((d) => ARC.scene.add(d.group));
  const placeHerd = () => { [[-3.6, -6.5, 0], [3.4, -8.5, 1], [-0.8, -11.5, 0], [6.2, -5.0, 1], [-7.0, -10.0, 0]].forEach(([x, z, f], i) => { herd[i].at(x, 0, z).set({ glow: true, ek: 1, flip: f, tint: TW }); }); };
  const placeHerdNear = () => { [[-2.2, -3.5, 0], [0.9, -5.5, 1], [3.4, -3.2, 0], [-4.8, -7, 1], [5.8, -8, 0]].forEach(([x, z, f], i) => { herd[i].at(x, 0, z).set({ glow: true, ek: 1, flip: f, tint: TW }); }); };
  placeHerd();
  const headA = makeDeer({ head: true, size: 2.6 }); headA.at(0, 1.0, 0); ARC.scene.add(headA.group);
  const headS = makeDeer({ head: true, size: 2.6 }); headS.at(0, 1.0, 0); SUM.scene.add(headS.group);

  const hideAll = () => { herd.forEach((d) => (d.group.visible = false)); headA.group.visible = false; ida.group.visible = false; xmas.visible = false; ARC.sunDisc.visible = false; };
  const idaSet = (t, o = {}) => { ida.group.visible = true; ida.set({ mood: o.mood || 'neutral', look: o.look || [0, 0], blink: blink(t, 0.7), talk: 0, legs: o.legs || 'stand', phase: o.phase || 0, armL: o.armL || [8, 6], armR: o.armR || [8, 6], bob: o.bob || 0 }); ida.tint(TW); };

  // ═══════════════════════════ the shots ═══════════════════════════
  const tBlue = Wd('blue', 0), tCat = Wd('cat', 1), tSunW = Wd('sun', 2), tBelow = Wd('below', 2), tFor = Wd('for', 2);
  const tNoon = Wd('noon', 3), tOpen = Wd('open', 4), tLight = Wd('catch', 4);
  const tSq = Wd('squeezes', 5), tMirror = Wd('mirror', 5), tFib = Wd('tiny', 6), tClose = Wd('closer', 6), tGold = Wd('gold', 6), tBlue6 = Wd('blue', 6);
  const tSens = Wd('sensitive', 7), tFuzz = Wd('fuzzier', 8), tMove = Wd('movement', 8), tXmas = Wd('christmas', 9);

  // 01 · HOOK: extreme close-up of a reindeer's face, blue eyes glowing, camera pulls back (loops with the last shot)
  add({ id: 'S01', at: 0, note: 'hook: close-up reindeer face with glowing blue eyes in the polar twilight, slow pull back', draw(lt, d, t, blit) {
    hideAll(); headA.group.visible = true; const k = eio(clamp(lt / d));
    const pulse = 0.5 + 0.5 * Math.sin(t * 5); headA.set({ glow: true, ek: 1, mood: blink(t, 1.4) ? 'blink' : 'neutral', tint: glowTint(pulse) });
    shoot(ARC.scene, [headA], V3(0.1, 1.4, 4.4), V3(-0.15, 1.7, 6.3), V3(0, 1.3, 0), V3(0, 1.45, 0), k, LOOKS.arc, 5);
    blit(); snowFx(t, 50);
  } });
  cue(0.05, 'whoosh', { gain: 0.5 }); cue(tBlue + 0.02, 'sparkle', { gain: 0.6, dur: 1.2 });

  // 02 · "In summer, their eyes glow gold, like a cat's": bright meadow, gold eyes, a cat pops in
  function catFace(t) {
    const r = 200; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = '#16224A'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, r + 10, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    ctx.fillStyle = '#E8A15A'; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.moveTo(s * 40, -70); ctx.lineTo(s * 150, -190); ctx.lineTo(s * 140, -20); ctx.closePath(); ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.ellipse(0, 40, 170, 150, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF2DC'; ctx.beginPath(); ctx.ellipse(0, 100, 70, 52, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#E96B7B'; ctx.beginPath(); ctx.moveTo(-14, 62); ctx.lineTo(14, 62); ctx.lineTo(0, 80); ctx.closePath(); ctx.fill();
    [-1, 1].forEach((s) => { const x = s * 62, y = 6; const gr = ctx.createRadialGradient(x, y, 2, x, y, 40); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.3, '#FFF3B0'); gr.addColorStop(1, '#F2A81D'); ctx.fillStyle = gr; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, 40, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2A1F1A'; ctx.beginPath(); ctx.ellipse(x, y, 8, 30, 0, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = INK; ctx.lineWidth = 6; [-1, 1].forEach((s) => [-12, 8, 28].forEach((o) => { ctx.beginPath(); ctx.moveTo(s * 80, 90 + o); ctx.lineTo(s * 190, 70 + o * 2); ctx.stroke(); }));
    ctx.restore();
  }
  add({ id: 'S02', at: cut(1), note: 'bright summer meadow, the reindeer face with glowing GOLD eyes; a cat face with gold eyes pops in on "cat\'s"', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d));
    headS.set({ glow: true, ek: 0, mood: blink(t, 0.5) ? 'blink' : 'neutral' });
    shoot(SUM.scene, [headS], V3(1.6, 1.5, 4.6), V3(0.2, 1.35, 3.6), V3(0, 1.2, 0), V3(0, 1.22, 0), k, LOOKS.sum, 3.8);
    blit();
    const p = eob(clamp((t - tCat + 0.08) / 0.35)); if (p > 0) { ctx.save(); ctx.translate(800, 470); ctx.scale(p, p); catFace(t); ctx.restore(); }
  } });
  cue(cut(1) + 0.02, 'whoosh', { gain: 0.5 }); cue(Wd('gold', 1) + 0.02, 'sparkle', { gain: 0.5, dur: 1.0 }); cue(tCat - 0.05, 'pop', { gain: 0.9 });

  // 03a · "Then, in the far north": a herd on a snowy plain, camera tracks across
  add({ id: 'S03a', at: cut(2), note: 'far north: herd of reindeer with glowing blue eyes on a snow plain, pink glow on the horizon, stars, camera tracks sideways', draw(lt, d, t, blit) {
    hideAll(); herd.forEach((h) => (h.group.visible = true)); placeHerdNear(); herd.forEach((h, i) => h.set({ glow: true, ek: 1, flip: i % 2, bob: Math.abs(Math.sin(t * 1.5 + i)) * 0.015, tint: TW }));
    const k = eio(clamp(lt / d));
    shoot(ARC.scene, herd, V3(-4.5, 1.3, 4.5), V3(3.5, 1.6, 4.5), V3(-2.4, 1.5, -6), V3(2.6, 1.6, -6), k, { ...LOOKS.arc, fov: 44 });
    blit(); snowFx(t, 70);
  } });
  cue(cut(2) + 0.02, 'whoosh', { gain: 0.5 });

  // 03b · "the Sun stays below the horizon": the sun sinks behind the hills and is gone
  add({ id: 'S03b', at: tSunW - 0.1, note: 'low camera on the horizon glow: the sun sinks behind the snowy hills and does not come back', draw(lt, d, t, blit) {
    hideAll(); ARC.sunDisc.visible = true; const sy = lerp(36, 4, eio(seg(t, tSunW + 0.1, tBelow + 0.6))); ARC.sunDisc.position.set(-60, sy, -140);
    const k = eio(clamp(lt / d));
    shoot(ARC.scene, [], V3(-14, 1.2, 6), V3(-15, 1.4, 5), V3(-60, 17, -140), V3(-60, 14, -140), k, { ...LOOKS.arc, fov: 30 }, 60);
    blit(); snowFx(t, 40, 0.6);
  } });
  cue(tSunW, 'slide', { gain: 0.6 });

  // 03c · "for weeks": a calendar fills up with moons, no sunrise
  add({ id: 'S03c', at: tFor - 0.1, note: 'calendar card header NO SUNRISE; the cells fill with little moons one by one over the twilight', draw(lt, d, t, blit) {
    hideAll(); const k = clamp(lt / d);
    shoot(ARC.scene, [], V3(-15, 1.4, 5), V3(-16, 1.6, 4), V3(-60, 14, -140), V3(-60, 12, -140), k, { ...LOOKS.arc, fov: 30 }, 60);
    blit(); snowFx(t, 40, 0.6);
    const p = eob(clamp((t - tFor) / 0.4)); ctx.save(); ctx.translate(540, 700); ctx.scale(p, p);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-366, -300, 760, 640, 40); ctx.fill();
    ctx.fillStyle = '#F7F1E4'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-380, -320, 760, 640, 40); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1B2F6B'; ctx.beginPath(); ctx.roundRect(-380, -320, 760, 130, [40, 40, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE27A'; ctx.font = '900 76px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NO SUNRISE', 0, -255);
    const nCells = 28; for (let i = 0; i < nCells; i++) { const cx0 = -300 + (i % 7) * 100, cy0 = -130 + Math.floor(i / 7) * 112; const on = clamp((t - (tFor + 0.15 + i * 0.03)) / 0.12);
      ctx.fillStyle = '#E4DCCB'; ctx.beginPath(); ctx.roundRect(cx0 - 40, cy0 - 40, 80, 84, 14); ctx.fill();
      if (on > 0) { ctx.save(); ctx.translate(cx0, cy0 + 2); ctx.scale(on, on); ctx.fillStyle = '#1B2F6B'; ctx.beginPath(); ctx.roundRect(-40, -42, 80, 84, 14); ctx.fill(); ctx.fillStyle = '#FFE27A'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, TAU); ctx.fill(); ctx.fillStyle = '#1B2F6B'; ctx.beginPath(); ctx.arc(10, -6, 18, 0, TAU); ctx.fill(); ctx.restore(); } }
    ctx.restore();
  } });
  cue(tFor + 0.1, 'pop', { gain: 0.8 }); for (let i = 0; i < 8; i++) cue(tFor + 0.3 + i * 0.1, 'tock', { gain: 0.5 });

  // 04 · "Even noon is only a dim, blue twilight": Ida looks up, a clock says 12:00
  add({ id: 'S04', at: cut(3), note: 'Ida in the blue twilight looks up at the dim sky; a 12:00 NOON clock pops on', draw(lt, d, t, blit) {
    hideAll(); idaSet(t, { mood: lt > 1.5 ? 'worried' : 'neutral', look: [0.2, -0.6] }); ida.at(-0.2, 0, 0.8);
    herd[0].group.visible = herd[1].group.visible = true; herd[0].at(1.5, 0, -2.2).set({ glow: true, ek: 1, flip: 0, tint: TW }); herd[1].at(-2.6, 0, -4.5).set({ glow: true, ek: 1, flip: 1, tint: TW });
    const k = eio(clamp(lt / d));
    shoot(ARC.scene, [ida, herd[0], herd[1]], V3(1.0, 0.8, 6.0), V3(0.4, 0.9, 5.0), V3(-0.2, 1.7, 0), V3(-0.2, 2.1, 0), k, { ...LOOKS.arc, fov: 44 }, 5);
    blit(); snowFx(t, 70);
    const p = eob(clamp((t - tNoon + 0.1) / 0.35)); if (p > 0) { ctx.save(); ctx.translate(540, 330); ctx.scale(p, p); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-290, -130, 600, 280, 40); ctx.fill(); ctx.fillStyle = '#F7F1E4'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-300, -140, 600, 280, 40); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 190px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('12:00', 0, 10); ctx.font = '900 42px Inter'; ctx.fillStyle = '#C0392B'; ctx.fillText('NOON', 0, -98); ctx.restore(); }
  } });
  cue(cut(3) + 0.02, 'whoosh', { gain: 0.5 }); cue(tNoon, 'ding', { gain: 0.7 });

  // 05a · "So a reindeer's pupils": a face in the dim light
  add({ id: 'S05a', at: cut(4), note: 'close on the reindeer face, push in toward the eyes', draw(lt, d, t, blit) {
    hideAll(); headA.group.visible = true; headA.set({ glow: true, ek: 1, mood: 'neutral', tint: TW });
    const k = eio(clamp(lt / d));
    shoot(ARC.scene, [headA], V3(-0.9, 1.5, 5.4), V3(0.1, 1.4, 3.4), V3(0, 1.3, 0), V3(0, 1.28, 0), k, LOOKS.arc, 4);
    blit(); snowFx(t, 50);
  } });
  cue(cut(4) + 0.02, 'whoosh', { gain: 0.5 });

  // 05b · "open wide, to catch every bit of light": a giant 2D eye, the pupil opens, light motes fly in
  add({ id: 'S05b', at: tOpen - 0.45, note: '2D close-up of a cartoon reindeer eye: the pupil opens wide, little light sparks stream into it', draw(lt, d, t, blit) {
    nightBg(t); const pupil = eio(seg(t, tOpen - 0.1, tOpen + 1.0)), zoom = 1 + 0.06 * seg(t, tOpen, tLight + 1.6);
    ctx.save(); ctx.translate(540, 700); ctx.scale(zoom, zoom); ctx.translate(-540, -700); eyeCU(540, 700, 860, { k: 0, pupil, t }); ctx.restore();
    motes(t, 540, 700, 10, 520, tLight - 0.1, Wd('light', 4) + 0.5);
    snowFx(t, 30);
  } });
  cue(tOpen, 'inhale', { gain: 0.45, dur: 1.0 }); cue(tLight, 'sparkle', { gain: 0.5, dur: 1.4 });

  // 06 · "Scientists think that squeezes a mirror at the back of the eye": cross-section with squeeze arrows and a MIRROR label
  add({ id: 'S06', at: cut(5), note: 'eye cut open: white arrows squeeze the eyeball, the glowing gold MIRROR layer at the back is labelled', draw(lt, d, t, blit) {
    nightBg(t, '#14235A', '#2D4F9A'); const sq = eio(seg(t, tSq - 0.1, tSq + 0.6)), lb = seg(t, tMirror - 0.1, tMirror + 0.4);
    const z = 1 + 0.05 * seg(lt, 0, d); ctx.save(); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700);
    eyeSection(500, 720, 310, { k: 0, pupil: 0.9, squeeze: sq * (0.6 + 0.4 * Math.sin(t * 6)), label: lb, t }); ctx.restore();
    pill('SCIENTISTS THINK', 540, 250, eob(clamp(lt / 0.35)), '#FFFFFF', INK, 52);
  } });
  cue(cut(5) + 0.02, 'whoosh', { gain: 0.5 }); cue(tSq, 'boing', { gain: 0.6 }); cue(tMirror, 'pop', { gain: 0.8 });

  // 07a · "packing its tiny fibres closer,": the mirror zoomed in, fibres slide together
  add({ id: 'S07a', at: cut(6), note: 'zoom into the mirror: rows of tiny fibres slide closer together', draw(lt, d, t, blit) {
    nightBg(t, '#14235A', '#2D4F9A'); const sp = lerp(104, 44, eio(seg(t, tFib, tClose + 0.5)));
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(100, 490, 900, 540, 36); ctx.fill();
    const [c0, c1] = glowCols(0); const gr = ctx.createLinearGradient(0, 470, 0, 1010); gr.addColorStop(0, c0); gr.addColorStop(1, c1); ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(90, 470, 900, 540, 36); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(90, 470, 900, 540, 36); ctx.clip();
    for (let r = 0; r < 3; r++) for (let i = -2; i < 14; i++) { const x = 540 + (i - 5.5 + (r % 2) * 0.5) * sp; ctx.fillStyle = '#FFF8E0'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(x - 11, 520 + r * 150, 22, 130, 11); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.restore();
    pill('TINY FIBRES', 540, 360, eob(clamp((t - tFib + 0.1) / 0.35)), '#FFE27A', INK, 66);
    const ap = clamp((t - tClose + 0.2) / 0.3) * (1 - seg(t, tClose + 0.9, tClose + 1.2)); if (ap > 0) { ctx.globalAlpha = ap; const o = 16 * Math.sin(t * 10); arrow(130 - o, 1090, 330, 1090, '#FFFFFF', 24, 56); arrow(950 + o, 1090, 750, 1090, '#FFFFFF', 24, 56); ctx.globalAlpha = 1; }
  } });
  cue(cut(6) + 0.02, 'whoosh', { gain: 0.5 }); cue(tFib, 'pop', { gain: 0.7 }); cue(tClose, 'slide', { gain: 0.6 });

  // 07b · "and the gold turns deep blue": the big eye, gold fading to blue
  add({ id: 'S07b', at: tClose + 0.7, note: 'the giant 2D eye again: the glow turns from gold to deep blue on the words', draw(lt, d, t, blit) {
    nightBg(t); const kk = eio(seg(t, tGold, tBlue6 + 0.2));
    eyeCU(540, 700, 860, { k: kk, pupil: 1, t });
    const pp = seg(t, tBlue6, tBlue6 + 0.9); if (pp > 0 && pp < 1) { ctx.save(); ctx.globalAlpha = 1 - pp; ctx.strokeStyle = '#C6F4FF'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(540, 700, 160 + pp * 380, 0, TAU); ctx.stroke(); ctx.restore(); }
    snowFx(t, 30);
  } });
  cue(tGold, 'inhale', { gain: 0.4, dur: 1.0 }); cue(tBlue6, 'sparkle', { gain: 0.7, dur: 1.4 }); cue(tBlue6, 'ding', { gain: 0.6 });

  // 08 · "Blue makes the eye more sensitive to dim light": blue-eyed face, sparks of light flowing into the eyes
  add({ id: 'S08', at: cut(7), note: 'reindeer face with glowing blue eyes in the dark; sparks of dim light stream into both eyes on "sensitive"', draw(lt, d, t, blit) {
    hideAll(); headA.group.visible = true; const k = eio(clamp(lt / d)); headA.set({ glow: true, ek: 1, mood: blink(t, 0.3) ? 'blink' : 'neutral', tint: glowTint(0.6 + 0.4 * Math.sin(t * 6)) });
    shoot(ARC.scene, [headA], V3(1.3, 1.15, 3.6), V3(-0.4, 1.45, 3.9), V3(0, 1.2, 0), V3(0, 1.26, 0), k, LOOKS.arc, 3.6);
    blit(); snowFx(t, 60);
    const eL = toScreen(headA.eyeWorld(-1)), eR = toScreen(headA.eyeWorld(1)); motes(t, eL.x, eL.y, 6, 330, tSens - 0.15, tSens + 1.6); motes(t + 0.3, eR.x, eR.y, 6, 330, tSens - 0.15, tSens + 1.6);
  } });
  cue(cut(7) + 0.02, 'whoosh', { gain: 0.5 }); cue(tSens, 'sparkle', { gain: 0.6, dur: 1.4 });

  // 09a · "The picture gets fuzzier,": the whole view blurs
  add({ id: 'S09a', at: cut(8), note: 'the herd and Ida seen through a blur that gets stronger', draw(lt, d, t, blit) {
    hideAll(); herd.forEach((h) => (h.group.visible = true)); placeHerdNear(); herd.forEach((h, i) => h.set({ glow: true, ek: 1, flip: i % 2, tint: TW })); idaSet(t, { mood: 'worried' }); ida.at(-0.7, 0, 2.0);
    const k = eio(clamp(lt / d)); shoot(ARC.scene, [ida, ...herd], V3(0.3, 1.4, 7.0), V3(0.1, 1.5, 6.4), V3(0, 1.2, -3), V3(0, 1.3, -3), k, { ...LOOKS.arc, fov: 46 });
    const b = lerp(0, 16, eio(seg(t, tFuzz - 0.3, tFuzz + 0.9))); ctx.filter = `blur(${b.toFixed(1)}px)`; blit(); ctx.filter = 'none'; snowFx(t, 60);
    const p = eob(clamp((t - tFuzz + 0.1) / 0.35)); pill('FUZZIER', 540, 300, p, '#FFFFFF', INK, 72);
  } });
  cue(cut(8) + 0.02, 'whoosh', { gain: 0.5 }); cue(tFuzz, 'pop', { gain: 0.6 });

  // 09b · "but in the dark, movement beats detail": still blurry, but a moving figure pops out
  add({ id: 'S09b', at: tFuzz + 0.95, note: 'same blurry view: something moves across the snow and a ring pops around it - movement is easy to spot', draw(lt, d, t, blit) {
    hideAll(); herd.forEach((h) => (h.group.visible = true)); placeHerdNear(); herd.forEach((h, i) => h.set({ glow: true, ek: 1, flip: i % 2, tint: TW }));
    const run = clamp((t - (tFuzz + 1.0)) / 2.4), rx = lerp(-0.95, 0.9, run); idaSet(t, { mood: 'laugh', legs: 'run', phase: t * 11, armL: [60 * Math.sin(t * 11), 10], armR: [-60 * Math.sin(t * 11), 10], bob: Math.abs(Math.sin(t * 11)) * 0.08 }); ida.at(rx, 0, 2.0);
    const k = clamp(lt / d); shoot(ARC.scene, [ida, ...herd], V3(0.3, 1.4, 7.0), V3(0.1, 1.5, 6.8), V3(0, 1.2, -3), V3(0, 1.3, -3), k, { ...LOOKS.arc, fov: 46 });
    ctx.filter = 'blur(14px)'; blit(); ctx.filter = 'none'; snowFx(t, 60);
    const sp = toScreen(V3(rx, 0.9, 2.0)); const rp = eob(clamp((t - tMove) / 0.3)); if (rp > 0) { ctx.save(); ctx.translate(sp.x, sp.y); ctx.scale(rp, rp); ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 16 + 4 * Math.sin(t * 10); ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 166, 0, TAU); ctx.stroke(); ctx.restore(); }
    pill('MOVEMENT', 540, 300, eob(clamp((t - tMove + 0.1) / 0.35)), '#FFE27A', INK, 72);
  } });
  cue(tMove, 'pop', { gain: 0.8 }); cue(tMove + 0.1, 'whoosh', { gain: 0.4 });

  // 10 · "And Christmas falls in that darkest stretch.": a lit Christmas tree in the blue dusk, Ida and a reindeer beside it
  add({ id: 'S10', at: cut(9), note: 'a decorated spruce with bright lights, Ida and a reindeer beside it in the blue dusk; a 25 DEC tag pops on', draw(lt, d, t, blit) {
    hideAll(); xmas.visible = true; xmas.star.rotation.y = t * 2; idaSet(t, { mood: 'happy', armL: [100 + 20 * Math.sin(t * 6), 20], bob: Math.abs(Math.sin(t * 5)) * 0.03 }); ida.at(-1.0, 0, 1.8);
    herd[0].group.visible = true; herd[0].at(0.3, 0, 0.8).set({ glow: true, ek: 1, flip: 1, mood: 'neutral', tint: TW, bob: Math.sin(t * 2) * 0.01 });
    const k = eio(clamp(lt / d)); shoot(ARC.scene, [ida, herd[0]], V3(-0.8, 1.0, 8.5), V3(0.4, 1.8, 7.4), V3(0.6, 1.9, -1), V3(0.8, 2.1, -1), k, { ...LOOKS.arc, bloom: 0.4, fov: 46 }, 9);
    blit(); snowFx(t, 70);
    const p = eob(clamp((t - tXmas + 0.1) / 0.4)); if (p > 0) { ctx.save(); ctx.translate(780, 330); ctx.rotate(-0.06); ctx.scale(p, p); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-210 + 8, -110 + 12, 420, 220, 30); ctx.fill(); ctx.fillStyle = '#D8343F'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-210, -110, 420, 220, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('25', 0, 6); ctx.font = '900 60px Inter'; ctx.fillStyle = '#FFE27A'; ctx.fillText('DEC', 0, -84); ctx.restore(); }
  } });
  cue(cut(9) + 0.02, 'whoosh', { gain: 0.5 }); cue(tXmas, 'ding', { gain: 0.7 }); cue(tXmas + 0.05, 'sparkle', { gain: 0.6, dur: 1.4 });

  // 11a · "So yes, a reindeer's eyes really do turn blue": Ida beside a reindeer, camera pushes toward its face
  add({ id: 'S11a', at: cut(10), note: 'a reindeer with blue eyes beside Ida in the twilight, camera pushes toward the face', draw(lt, d, t, blit) {
    hideAll(); idaSet(t, { mood: 'happy', look: [-0.3, 0], armL: [30, 20] }); ida.at(-0.45, 0, 3.0);
    herd[2].group.visible = true; herd[2].at(1.1, 0, 0.0).set({ glow: true, ek: 1, flip: 1, mood: blink(t, 1.2) ? 'blink' : 'neutral', tint: TW, bob: Math.sin(t * 2) * 0.01 });
    const k = eio(clamp(lt / d)); shoot(ARC.scene, [ida, herd[2]], V3(0.1, 1.2, 8.4), V3(0.2, 1.4, 6.4), V3(0.1, 1.2, 0), V3(0.0, 1.5, 0), k, { ...LOOKS.arc, fov: 50 }, 7);
    blit(); snowFx(t, 70);
  } });
  cue(cut(10) + 0.02, 'whoosh', { gain: 0.5 });

  // 11b · "... turn blue every winter.": back to the opening close-up (loop)
  { const tEv = Wd('every', 10) - 0.15; add({ id: 'S11b', at: tEv, note: 'loop: the opening close-up again, blue eyes glowing, slow push in', draw(lt, d, t, blit) {
    hideAll(); headA.group.visible = true; const k = eio(clamp(lt / d)); headA.set({ glow: true, ek: 1, mood: blink(t, 0.9) ? 'blink' : 'neutral', tint: glowTint(0.5 + 0.5 * Math.sin(t * 5)) });
    shoot(ARC.scene, [headA], V3(-0.15, 1.7, 6.3), V3(0.1, 1.4, 4.4), V3(0, 1.45, 0), V3(0, 1.3, 0), k, LOOKS.arc, 5);
    blit(); snowFx(t, 50);
  } }); cue(tEv, 'sparkle', { gain: 0.6, dur: 1.4 }); }

  return { shots: S, cues: CUES };
}
