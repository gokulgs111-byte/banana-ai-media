// THE PLANET FOUND ON NEW YEAR'S DAY AND LOST (English lane-A true story, Tall Tale 3D look).
// Piazzi finds Ceres on 1 Jan 1801, follows it six weeks, loses it in the Sun's glare; 24-year-old Gauss calculates where it will be from
// three sightings; in December von Zach points a telescope there and it is back. Today Ceres is a dwarf planet.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const D2R = Math.PI / 180;
const INK = '#1F1C33';
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const dirOf = (az, el, r = 300) => V3(Math.sin(az * D2R) * Math.cos(el * D2R) * r, Math.sin(el * D2R) * r, -Math.cos(az * D2R) * Math.cos(el * D2R) * r);

const mkTex = (w, h, draw, rep) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
};
const glowTex = mkTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
const dotTex = mkTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const glow = (scene, color, size, pos) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
  s.scale.set(size, size, 1); if (pos) s.position.copy(pos); s.renderOrder = -5; scene.add(s); return s;
};
const mkStars = (scene, n = 900, full = false, size = 3.2) => {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * TAU, e = (full ? -80 + rnd(i * 7.7) * 160 : 2 + rnd(i * 7.7) * 84) * D2R; pos.set([Math.sin(a) * Math.cos(e) * 320, Math.sin(e) * 320, -Math.cos(a) * Math.cos(e) * 320], i * 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size, map: dotTex, alphaTest: 0.02, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false })); p.renderOrder = -9; scene.add(p); return p;
};

// the cast (original cartoon people in the Tall Tale recipe)
const LOOK = {
  piazzi: { body: '#3A3552', hat: 'bowler', hatCol: '#1F1C33', band: '#1F1C33', neck: 'collar', neckCol: '#FFFFFF', extra: ['glasses'] },
  gauss: { body: '#3E6FB5', hat: 'beanie', hatCol: '#D8343F', band: '#F4EFE4', pattern: 'vest', patCol: '#7A4A2E', neck: 'bowtie', neckCol: '#E2B33C', extra: ['pencil'] },
  zach: { body: '#8A4A5C', hat: 'tophat', hatCol: '#2A2638', neck: 'tie', neckCol: '#E2B33C', extra: ['mustache', 'monocle'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = {
    night: { bloom: 0.5, aperture: 0.0011, maxblur: 0.008, exposure: 1.2, vignette: 0.3 },
    study: { bloom: 0.35, aperture: 0.001, maxblur: 0.008, exposure: 1.1 },
    eye: { bloom: 0.7, aperture: 0, vignette: 0, grain: 0.004, bloomThreshold: 0.7 },
    space: { bloom: 0.55, aperture: 0, vignette: 0.25 },
  };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    const fov = look.fov || 36; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const scr = (v) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (-p.y * 0.5 + 0.5) * 1920]; };
  const view = (scene, from, look) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); const t = WD.snapshot(E, scene, c); t.wrapS = THREE.RepeatWrapping; return t; };

  // ── 2D helpers ───────────────────────────────────────────────────────
  const star4 = (x, y, r, a = 1, c = '#FFE27A') => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, an = (i / 8) * TAU - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const sparkles = (cx, cy, k, t, R = 200) => { [[-1, -0.6, 62], [0.9, -0.9, 48], [1.1, 0.2, 38], [-0.7, 0.5, 34], [0.1, -1.2, 40]].forEach(([dx, dy, r], i) => star4(cx + dx * R, cy + dy * R + Math.sin(t * 6 + i) * 8, r * eob(clamp(k * 1.4 - i * 0.12)), clamp(2 - k * 1.2, 0, 1))); };
  const pop = (x, y, k, draw, rot = 0) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = lerp(0.2, 1, eob(clamp(k))); ctx.scale(s, s); ctx.globalAlpha = clamp(k * 3); draw(); ctx.restore(); };
  const card = (w, h, fill = '#F4EBD6') => { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 12, w, h, 26); ctx.fill(); ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.stroke(); };
  const txt = (s, x, y, size, fill = INK, weight = 900) => { ctx.font = `${weight} ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fill; ctx.fillText(s, x, y); };
  const calendar = (month, day, year) => () => {
    card(430, 470, '#FFFDF4'); ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.roundRect(-215, -235, 430, 120, [26, 26, 0, 0]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-215, -235, 430, 470, 26); ctx.stroke();
    txt(month, 0, -176, 70, '#FFFFFF'); txt(String(day), 0, -20, 210); txt(String(year), 0, 150, 92, '#B5372E');
    ctx.fillStyle = INK; [-110, 110].forEach((x) => { ctx.beginPath(); ctx.arc(x, -240, 16, 0, TAU); ctx.fill(); });
  };
  const tagCard = (title, sub, w = 800) => () => { card(w, 190); txt(title, 0, -32, 58); txt(sub, 0, 42, 36, '#6B4A3A', 800); };
  const eyepiece = (k = 1) => {
    const cx = 540, cy = 820, R = 450 * k;
    ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, 1100, 1940); ctx.arc(cx, cy, R, 0, TAU, true); ctx.fillStyle = '#0A0912'; ctx.fill('evenodd');
    ctx.lineWidth = 34; ctx.strokeStyle = '#B8862F'; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, TAU); ctx.stroke();
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, R + 33, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, TAU); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = '#E8CB7A'; ctx.beginPath(); ctx.arc(cx, cy, R + 12, -2.6, -1.7); ctx.stroke();
    ctx.restore();
  };

  // ── cast ─────────────────────────────────────────────────────────────
  // THE TERRACE: the observatory roof at night ──────────────────────────
  const TR = new THREE.Scene();
  WD.sky(TR, { top: '#060A22', horizon: '#2B3470', ground: '#0B0E22' });
  const trSun = WD.sunlight(TR, E, { col: '#A9BEFF', i: 1.5, pos: [-6, 11, 7], target: [0, 0, 0], box: 12, sky: '#4A5CB0', ground: '#1B1B38', hemi: 1.15, env: 0.12 });
  const trStars = mkStars(TR, 1100, false, 3.6);
  const stoneTex = mkTex(512, 512, (g, w, h) => {
    g.fillStyle = '#5C5A78'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = ['#66647F', '#5A5873', '#6D6B88', '#605E7B'][(x + y * 2) % 4]; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
  }, [10, 8]);
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 32), WD.mat({ map: stoneTex })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -4); fl.receiveShadow = true; TR.add(fl); }
  { const stoneM = WD.mat({ color: '#77759A' }); // low parapet, corner pillars
    const box = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneM); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; TR.add(m); return m; };
    box(30, 0.9, 0.5, 0, 0.45, -5.4); box(0.5, 0.9, 12, -9.6, 0.45, 0.6); box(0.5, 0.9, 12, 9.6, 0.45, 0.6);
    [-7, -3.5, 0, 3.5, 7].forEach((x) => box(0.7, 1.15, 0.7, x, 0.58, -5.4)); }
  { // observatory dome behind, hills and a sleepy town with lit windows
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.9, 2.6, 28), WD.mat({ color: '#B9B6D2' })); drum.position.set(-6.2, 1.3, -11); drum.castShadow = true; TR.add(drum);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.75, 28, 14, 0, TAU, 0, Math.PI / 2), WD.mat({ color: '#5C7AB8', metalness: 0.2, roughness: 0.5 })); dome.position.set(-6.2, 2.6, -11); dome.castShadow = true; TR.add(dome);
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.6, 0.2), WD.mat({ color: '#1B2040' })); slit.position.set(-6.2, 3.7, -8.3); slit.rotation.x = 0.55; TR.add(slit);
    [[-60, -60, 46, 12], [10, -70, 58, 15], [70, -62, 44, 11], [-120, -55, 40, 10]].forEach(([x, z, r, h], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), WD.mat({ color: ['#0F1431', '#121838', '#0D112B', '#141A3E'][i] })); m.scale.set(r, h, r * 0.5); m.position.set(x, -h * 0.35, z); TR.add(m); });
    const win = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.45, 0.1), new THREE.MeshBasicMaterial({ color: '#FFC56B', toneMapped: false }), 90), m4 = new THREE.Matrix4();
    for (let i = 0; i < 90; i++) { const x = -34 + rnd(i * 2.3) * 70, y = 0.2 + rnd(i * 5.1) * 3.4; m4.makeTranslation(x, y, -32 - rnd(i * 1.7) * 6); win.setMatrixAt(i, m4); } TR.add(win);
  }
  // the lantern on the parapet
  { const lg = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 10), new THREE.MeshStandardMaterial({ color: '#3A2F2A', roughness: 0.7 })); body.position.y = 0.21; lg.add(body);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: '#FFE3A0', toneMapped: false })); flame.position.y = 0.5; lg.add(flame);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 10), new THREE.MeshStandardMaterial({ color: '#2A2426' })); cap.position.y = 0.72; lg.add(cap);
    lg.position.set(3.4, 0.9, -5.4); TR.add(lg); const pl = new THREE.PointLight('#FFB866', 9, 9, 1.5); pl.position.set(3.4, 1.7, -4.9); TR.add(pl); glow(TR, '#FFB866', 1.6, V3(3.4, 1.4, -5.3)); }

  // the telescope (brass tube on a wooden tripod). scope.pivot = the tube: rotation.z leans it, rotation.y turns it.
  const telescope = (s = 1) => {
    const g = new THREE.Group(), wood = WD.mat({ color: '#7A5234' }), brass = new THREE.MeshStandardMaterial({ color: '#C79A3C', metalness: 0.55, roughness: 0.38 });
    const PY = 1.75 * s;
    [0, 1, 2].forEach((i) => { const a = i / 3 * TAU + 0.4, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 1.95 * s, 8), wood); leg.position.set(Math.sin(a) * 0.38 * s, 0.95 * s, Math.cos(a) * 0.38 * s); leg.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); leg.castShadow = true; g.add(leg); });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 14, 10), brass); head.position.y = PY; g.add(head);
    const pivot = new THREE.Group(); pivot.position.y = PY; g.add(pivot);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.12 * s, 2.5 * s, 20), brass); tube.position.y = 0.95 * s; tube.castShadow = true; pivot.add(tube);
    [0.2, 1.1, 2.0].forEach((y) => { const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 0.07 * s, 20), new THREE.MeshStandardMaterial({ color: '#7A5A22', metalness: 0.5, roughness: 0.5 })); ring.position.y = y * s; pivot.add(ring); });
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 0.1 * s, 20), new THREE.MeshStandardMaterial({ color: '#223A7A', metalness: 0.3, roughness: 0.2, emissive: '#10204A', emissiveIntensity: 0.5 })); lens.position.y = 2.22 * s; pivot.add(lens);
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.06 * s, 0.26 * s, 12), new THREE.MeshStandardMaterial({ color: '#15131F' })); eye.position.y = -0.4 * s; pivot.add(eye);
    const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.035 * s, 0.9 * s, 10), brass); finder.position.set(0.2 * s, 0.7 * s, 0); pivot.add(finder);
    g.pivot = pivot; return g;
  };
  const scopeP = telescope(); TR.add(scopeP); scopeP.pivot.rotation.z = 0.5; scopeP.pivot.rotation.y = 0;
  const trRow = [-2.3, 2.4].map((x, i) => { const s = telescope(0.85); s.position.set(x, 0, -0.9 - i * 0.4); TR.add(s); return s; });
  const trPiazzi = person('piazzi'), trZach = person('zach');
  [trPiazzi, trZach].forEach((p) => { TR.add(p.group); p.tint('#C9D3F5'); });
  // the comet (glow head + tail of sprites), only shown in its shot
  const comet = new THREE.Group(); { glow(comet, '#FFF6D0', 14, V3(0, 0, 0)); for (let i = 1; i < 16; i++) glow(comet, i % 2 ? '#BFE6FF' : '#FFF0C0', 10 * (1 - i / 17), V3(i * 2.4, -i * 0.9, 0)); comet.visible = false; TR.add(comet); }

  // THE STUDY: Gauss's room at night, a star chart on the wall ──────────
  const nightView = view(TR, V3(0, 1.8, 14), V3(0, 6, -40));
  const IN = WD.interior(E, { w: 6, depth: 6, h: 3.6, wall: '#2B3A5E', motif: '#34456E', floor: '#5C3C28', ceiling: '#1E1A2C', signText: null, picture: false, counterOn: false, litter: false, view: nightView });
  IN.sun.key.color.set('#8FA8FF'); IN.sun.key.intensity = 0.7;
  IN.scene.traverse((o) => { if (o.isHemisphereLight) { o.intensity = 0.4; o.color.set('#9AA6D8'); o.groundColor.set('#2A1A22'); } });
  const dk = PR.desk(2.4); dk.position.set(0.7, 0, -3.7); IN.scene.add(dk);
  const paperM = WD.mat({ color: '#F4EBD6' });
  const papers = []; for (let i = 0; i < 9; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.36), paperM); p.position.set(1.35 + (i % 3) * 0.02, 0.9 + i * 0.013, -3.6); p.rotation.y = (rnd(i) - 0.5) * 0.5; p.visible = false; IN.scene.add(p); papers.push(p); }
  { const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.26, 10), WD.mat({ color: '#F2E6CF' })); cm.position.set(-0.1, 1.0, -3.55); IN.scene.add(cm);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE08A', toneMapped: false })); fl.position.set(-0.1, 1.17, -3.55); fl.scale.y = 1.5; IN.scene.add(fl); glow(IN.scene, '#FFB866', 0.9, V3(-0.1, 1.17, -3.5));
    const cl = new THREE.PointLight('#FFC070', 6, 7, 1.5); cl.position.set(-0.1, 1.5, -3.3); IN.scene.add(cl); }
  const chartCv = document.createElement('canvas'); chartCv.width = 768; chartCv.height = 512; const chartTex = new THREE.CanvasTexture(chartCv); chartTex.colorSpace = THREE.SRGBColorSpace;
  const CHART_DOTS = [[250, 330], [330, 292], [412, 262]], CHART_X = [575, 205];
  const drawChart = (dots, xk) => {
    const g = chartCv.getContext('2d'), w = 768, h = 512; g.clearRect(0, 0, w, h);
    g.fillStyle = '#0E1740'; g.fillRect(0, 0, w, h); g.strokeStyle = '#F4EBD6'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.35 + rnd(i * 4) * 0.6})`; g.beginPath(); g.arc(24 + rnd(i) * (w - 48), 24 + rnd(i * 3.7) * (h - 48), 1.5 + rnd(i * 9) * 2.4, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 20); g.lineTo(i * w / 6, h - 20); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(20, i * h / 4); g.lineTo(w - 20, i * h / 4); g.stroke(); }
    CHART_DOTS.forEach(([x, y], i) => { const a = clamp(dots - i); if (a <= 0) return; g.fillStyle = '#FFD25A'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 18 * eob(a), 0, TAU); g.fill(); g.stroke(); });
    if (xk > 0) { const [x, y] = CHART_X, s = 46 * eob(xk); g.strokeStyle = '#FF4B4B'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); g.strokeStyle = '#FFF4F0'; g.lineWidth = 8; g.stroke(); }
    chartTex.needsUpdate = true;
  };
  drawChart(0, 0);
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), new THREE.MeshBasicMaterial({ map: chartTex, toneMapped: false })); chart.position.set(-2.86, 2.15, -3.2); chart.rotation.y = Math.PI / 2; IN.scene.add(chart);
  const inGauss = person('gauss'); inGauss.at(0.7, 0, -4.55); IN.scene.add(inGauss.group);
  inGauss.tint('#E6E8FF');

  // THE EYEPIECE: a patch of sky with a gold wandering dot, the Sun's glow and an X for Gauss's spot ──
  const SK = new THREE.Scene(); SK.background = new THREE.Color('#070B26');
  mkStars(SK, 1700, true, 4.6);
  const AZ0 = 0, EL0 = 20;            // the patch we look at
  { const n = 1000, pos = new Float32Array(n * 3);   // a dense local star field around the patch
    for (let i = 0; i < n; i++) pos.set(dirOf(AZ0 + (rnd(i * 3.7 + 1) - 0.5) * 20, EL0 + (rnd(i * 5.9 + 2) - 0.5) * 30, 320).toArray(), i * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 6.5, map: dotTex, alphaTest: 0.02, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false })); pts.renderOrder = -9; SK.add(pts); }
  for (let i = 0; i < 70; i++) glow(SK, ['#FFFFFF', '#CFE0FF', '#FFE9C0'][i % 3], 1.4 + rnd(i * 7) * 4.2, dirOf(AZ0 + (rnd(i * 2.9) - 0.5) * 16, EL0 + (rnd(i * 6.1) - 0.5) * 26));
  const dot = glow(SK, '#FFB52E', 13, dirOf(AZ0, EL0)); const dotCore = glow(SK, '#FFF6D6', 7, dirOf(AZ0, EL0));
  const setDot = (az, el, s = 1, o = 1) => { const p = dirOf(az, el); dot.position.copy(p); dotCore.position.copy(p); dot.scale.set(13 * s, 13 * s, 1); dotCore.scale.set(7 * s, 7 * s, 1); dot.material.opacity = dotCore.material.opacity = o; dot.visible = dotCore.visible = o > 0.01 && s > 0.01; };
  const trail = []; for (let i = 0; i < 14; i++) { const s = glow(SK, '#FFD66B', 5, dirOf(AZ0, EL0)); s.visible = false; trail.push(s); }
  const sunGlow = glow(SK, '#FFF1B0', 60, dirOf(-70, 0)); sunGlow.visible = false;
  const eyeCam = (k, drift = 1, az = AZ0, el = EL0) => { cam.fov = 20; cam.updateProjectionMatrix(); cam.position.set(0, 0, 0); cam.lookAt(dirOf(az + Math.sin(k * 3.1) * 0.8 * drift + k * 1.2, el + Math.cos(k * 2.3) * 0.6 * drift + k * 0.4)); };
  const eyeShot = (look, dotState, extra) => { eyeCam(dotState.k ?? 0, dotState.drift ?? 1, dotState.cx ?? AZ0, dotState.cy ?? EL0); E.render(SK, cam, look); };

  // THE SPACE SCENE: Sun, three sighting dots and the orbit ──────────────
  const SP = new THREE.Scene(); SP.background = new THREE.Color('#050818'); mkStars(SP, 900, true, 3);
  SP.add(new THREE.HemisphereLight('#B9CCFF', '#241A3A', 0.9)); { const dl = new THREE.DirectionalLight('#FFF1D0', 2.2); dl.position.set(3, 5, 6); SP.add(dl); }
  const sunM = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 18), new THREE.MeshBasicMaterial({ color: '#FFD54A', toneMapped: false })); SP.add(sunM); glow(SP, '#FFC44A', 4.2, V3(0, 0, 0));
  const OA = 3.6, OB = 2.7, ecc = 0.35;   // orbit ellipse (focus = Sun)
  const orbitPt = (th) => V3(Math.cos(th) * OA - OA * ecc * 0.9, 0, Math.sin(th) * OB);
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 96 }, (_, i) => orbitPt(i / 96 * TAU)), true);
  const orbit = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.028, 6, true), new THREE.MeshBasicMaterial({ color: '#7FD0FF', toneMapped: false })); SP.add(orbit);
  const orbitIdx = orbit.geometry.index.count; orbit.geometry.setDrawRange(0, 0);
  const spDots = [3.6, 3.9, 4.2].map((th) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), new THREE.MeshBasicMaterial({ color: '#FFD25A', toneMapped: false })); m.position.copy(orbitPt(th)); m.visible = false; SP.add(m); return m; });
  const spPlanet = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), new THREE.MeshStandardMaterial({ color: '#D9B98A', roughness: 0.8 })); spPlanet.visible = false; SP.add(spPlanet); const spPlanetGlow = glow(SP, '#FFD25A', 1.1, V3(0, 0, 0)); spPlanetGlow.visible = false;

  // CERES: a cratered grey-brown ball turning in the dark ──────────────
  const CE = new THREE.Scene(); CE.background = new THREE.Color('#050818'); mkStars(CE, 900, true, 3);
  CE.add(new THREE.HemisphereLight('#9FB4FF', '#2A1F22', 0.7)); { const dl = new THREE.DirectionalLight('#FFF1D0', 3.2); dl.position.set(-4, 3, 5); CE.add(dl); const rl = new THREE.DirectionalLight('#7FA0FF', 1.2); rl.position.set(5, -1, -3); CE.add(rl); }
  const ceresTex = mkTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#8D8478'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${70 + rnd(i) * 50},${64 + rnd(i) * 44},${56 + rnd(i) * 40},0.45)`; g.beginPath(); g.ellipse(rnd(i * 2.1) * w, rnd(i * 3.3) * h, 8 + rnd(i * 5) * 40, 6 + rnd(i * 7) * 30, rnd(i) * 3, 0, TAU); g.fill(); }
    for (let i = 0; i < 70; i++) { const x = rnd(i * 4.7) * w, y = 40 + rnd(i * 8.9) * (h - 80), r = 6 + rnd(i * 6) * 30; for (let k = -1; k <= 1; k++) { g.fillStyle = 'rgba(50,46,42,0.55)'; g.beginPath(); g.arc(x + k * w, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(190,182,170,0.7)'; g.beginPath(); g.arc(x + k * w - r * 0.12, y - r * 0.12, r * 0.82, 0, TAU); g.fill(); } }
  });
  const ceres = new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 32), new THREE.MeshStandardMaterial({ map: ceresTex, roughness: 0.95 })); ceres.position.set(0, 0.35, 0); CE.add(ceres);
  const rocks = []; for (let i = 0; i < 16; i++) { const r = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + rnd(i) * 0.12, 0), new THREE.MeshStandardMaterial({ color: '#7A7268', flatShading: true })); r.position.set((rnd(i * 3) - 0.5) * 9, (rnd(i * 5) - 0.5) * 7, -2 - rnd(i * 7) * 6); r.userData.sp = 0.2 + rnd(i * 9) * 0.5; CE.add(r); rocks.push(r); }

  // ── shot helpers ─────────────────────────────────────────────────────
  const piazziAtScope = (t, o = {}) => {
    trPiazzi.group.visible = true; trPiazzi.at(0.95, 0, 0.35); trPiazzi.set({ mood: o.mood || 'happy', legs: 'stand', lean: o.lean ?? -4, armL: [100, -80], armR: [80, -70], look: o.look || [-0.7, 0.5], blink: blink(t), bob: o.bob || 0, talk: o.talk || 0, sweat: o.sweat || 0 });
  };
  const trPeople = () => [trPiazzi, trZach];
  const hide = (...ps) => ps.forEach((p) => (p.group.visible = false));
  const scopes = () => { trRow.forEach((s) => (s.visible = false)); };

  // ═════ 0 · "On New Year's Day 1801," (night terrace, crane in on Piazzi at his telescope) ═════
  const w1801 = Wd('1801', 0);
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'night observatory terrace, crane in on Piazzi at the telescope; JANUARY 1 1801 calendar pops on "1801"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); trStars.rotation.y = 0; comet.visible = false; scopes(); hide(trZach);
      scopeP.pivot.rotation.set(0, 0, 0.5); piazziAtScope(t);
      shoot(TR, trPeople(), V3(3.4, 3.4, 12.5), V3(1.5, 2.1, 6.6), V3(0, 2.4, 0), V3(0.5, 1.9, 0), k, LOOKS.night);
      blit();
      pop(300, 470, (t - w1801 + 0.1) / 0.3, calendar('JANUARY', 1, 1801), -0.07);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(w1801, 'pop', { gain: 0.8 }); cue(st + 0.2, 'sparkle', { gain: 0.35 }); }

  // ═════ 0b · "an astronomer found a planet." (through the eyepiece: a gold dot blooms) ═════
  const wFound = Wd('found', 0), wPlanet = Wd('planet', 0);
  { const st = Wd('astronomer', 0) - 0.12;
    add({ id: 'S02', at: st, note: 'eyepiece view of the starry sky; a gold dot blooms on "found", sparkles on "planet"', draw(lt, d, t, blit) {
      const a = eob(clamp((t - wFound) / 0.35)), k = clamp(lt / d);
      setDot(AZ0 + 0.4, EL0 + 0.2, a, 1); trail.forEach((s) => (s.visible = false)); sunGlow.visible = false;
      eyeShot(LOOKS.eye, { k: k * 0.5 }); blit(); eyepiece(1.04 - 0.04 * eo(clamp(lt / 0.4)));
      const sp = clamp((t - wPlanet + 0.05) / 0.5); if (sp > 0 && sp < 1.4) sparkles(540, 820, sp, t, 260);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wFound, 'ding', { gain: 0.7 }); cue(wPlanet, 'sparkle', { gain: 0.7 }); }

  // ═════ 1 · "Giuseppe Piazzi was mapping stars in Sicily" (close on Piazzi with his notebook) ═════
  const wPiaz = Wd('Piazzi', 1);
  { const st = cut(1);
    add({ id: 'S03', at: st, note: 'close on Piazzi at the telescope, name tag pops on "Piazzi"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); scopes(); hide(trZach); scopeP.pivot.rotation.set(0, 0, 0.5); trStars.rotation.y = 0.1;
      piazziAtScope(t, { mood: 'happy', talk: 0, look: [-0.8, 0.7], bob: Math.sin(t * 2) * 2 });
      shoot(TR, trPeople(), V3(1.45, 1.75, 3.5), V3(1.2, 1.75, 2.7), V3(0.9, 1.5, 0.35), V3(0.7, 1.6, 0.3), k, LOOKS.night);
      blit();
      pop(540, 430, (t - wPiaz + 0.1) / 0.3, tagCard('GIUSEPPE PIAZZI', 'ASTRONOMER · PALERMO, SICILY', 860), 0.03);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(wPiaz, 'pop', { gain: 0.8 }); }

  // ═════ 1b · "when one moved." (eyepiece: one star slides; a ring marks it) ═════
  const wMoved = Wd('moved', 1);
  { const st = Wd('mapping', 1) - 0.1;
    add({ id: 'S04', at: st, note: 'eyepiece: a field of stars, one gold star slides sideways on "moved", a ring marks it', draw(lt, d, t, blit) {
      const k = clamp(lt / d), mv = eio(clamp((t - wMoved + 0.35) / 0.9));
      setDot(AZ0 + 0.6 + mv * 1.4, EL0 - 0.1 - mv * 0.5, 1, 1); sunGlow.visible = false; trail.forEach((s) => (s.visible = false));
      eyeShot(LOOKS.eye, { k: 0.5 + k * 0.6 }); blit(); eyepiece();
      const [sx, sy] = scr(dot.position); const ring = clamp((t - wMoved + 0.1) / 0.25);
      if (ring > 0) { ctx.save(); ctx.strokeStyle = '#FF5A5A'; ctx.lineWidth = 10; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.arc(sx, sy, 90 * lerp(1.8, 1, eo(ring)), 0, TAU); ctx.stroke(); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wMoved, 'boing', { gain: 0.6 }); cue(wMoved + 0.05, 'pop', { gain: 0.6 }); }

  // ═════ 2 · "Stars don't move," (Piazzi puzzled, ? mark) ═════
  const wDont = Wd("don't", 2);
  { const st = cut(2);
    add({ id: 'S05', at: st, note: 'Piazzi scratches his head under the stars, ? pops on "move"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); scopes(); hide(trZach); scopeP.pivot.rotation.set(0, 0, 0.5); trStars.rotation.y = 0.15;
      trPiazzi.group.visible = true; trPiazzi.at(0.2, 0, 0.8); trPiazzi.set({ mood: lt > 0.5 ? 'worried' : 'neutral', talk: talk(t, lt < 0.9), armL: [150, -60 + Math.sin(t * 9) * 12], armR: [20, 10], look: [0, 0.8], blink: blink(t), sweat: lt > 0.7 ? 1 : 0 });
      shoot(TR, trPeople(), V3(-1.6, 1.6, 4.6), V3(-0.7, 1.8, 3.7), V3(0.2, 1.85, 0.8), null, k, LOOKS.night);
      blit();
      pop(740, 560, (t - Wd('move', 2) + 0.05) / 0.3, () => { txt('?', 0, 0, 280, '#FFD25A'); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.font = '900 280px Inter'; ctx.strokeText('?', 0, 0); ctx.fillStyle = '#FFD25A'; ctx.fillText('?', 0, 0); }, 0.15);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(Wd('move', 2), 'boing', { gain: 0.6 }); }

  // ═════ 2b · "so he guessed it was a comet." (a comet streaks over the terrace) ═════
  { const st = Wd('comet', 2) - 0.45;
    add({ id: 'S06', at: st, note: 'a comet with a long tail sweeps across the night sky above the terrace', draw(lt, d, t, blit) {
      const k = clamp(lt / d); scopes(); hide(trZach, trPiazzi); trStars.rotation.y = 0.2;
      comet.visible = true; const e = eio(k); comet.position.set(lerp(70, -60, e), lerp(18, 80, e), -130); comet.rotation.z = 0.06;
      shoot(TR, [], V3(0, 1.8, 6), V3(0, 2.4, 5), V3(0, 22, -60), V3(-4, 30, -60), k, { ...LOOKS.night, fov: 52, aperture: 0 });
      blit(); comet.visible = false;
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.9 }); cue(Wd('comet', 2), 'sparkle', { gain: 0.6, dur: 1.0 }); }

  // ═════ 3 · "For six weeks he followed it," (time-lapse: the sky wheels, week counter) ═════
  const wWeeks = Wd('weeks', 3), wNight = Wd('night', 3);
  { const st = cut(3);
    add({ id: 'S07', at: st, note: 'time-lapse around Piazzi: the stars wheel overhead, a week counter ticks to 6', draw(lt, d, t, blit) {
      const k = clamp(lt / d); scopes(); hide(trZach); comet.visible = false; scopeP.pivot.rotation.set(0, lt * 0.05, 0.5 + Math.sin(lt * 2.2) * 0.02);
      trStars.rotation.y = 0.2 + lt * 0.35; piazziAtScope(t, { mood: 'proud', look: [-0.8, 0.6], bob: Math.sin(t * 3) * 2 });
      const az = lerp(-0.6, 0.55, eio(k)); shoot(TR, trPeople(), V3(Math.sin(az) * 5.2, 2.2, Math.cos(az) * 5.2), V3(Math.sin(az + 0.1) * 4.8, 2.2, Math.cos(az + 0.1) * 4.8), V3(0.3, 2.0, 0), null, k, LOOKS.night);
      blit();
      const wk = Math.min(6, Math.floor(seg(t, st + 0.15, wWeeks + 0.15) * 6) + 1);
      pop(540, 450, (t - st - 0.1) / 0.3, () => { card(560, 180, '#FFFDF4'); txt('WEEK ' + wk, 0, 0, 110, '#B5372E'); });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(lerp(st + 0.3, wWeeks + 0.1, i / 5), 'tock', { gain: 0.5 }); }

  // ═════ 3b · "night after night." (eyepiece: dots stack up as dates tick from JAN 1 to FEB 11) ═════
  { const st = wNight - 0.28;
    add({ id: 'S08', at: st, note: 'eyepiece: the gold dot drifts across, leaving a trail, a date ticker runs JAN 1 → FEB 11', draw(lt, d, t, blit) {
      const k = clamp(lt / d), pr = eio(k); const n = Math.floor(pr * 13);
      const pos = (i) => [AZ0 - 1.9 + i * 0.3, EL0 + 0.7 - i * 0.13];
      trail.forEach((s, i) => { s.visible = i <= n; if (i <= n) s.position.copy(dirOf(...pos(i))); });
      const [pa, pe] = pos(pr * 13); setDot(pa, pe, 1, 1); sunGlow.visible = false;
      eyeShot(LOOKS.eye, { k: 0.2 + k * 0.2, drift: 0.5 }); blit(); eyepiece();
      const day = Math.round(lerp(1, 42, pr)), mo = day <= 31 ? 'JAN ' + day : 'FEB ' + (day - 31);
      pop(540, 1195, (t - st) / 0.3, () => { card(380, 100, '#FFFDF4'); txt(mo, 0, 2, 66, '#B5372E'); });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); for (let i = 0; i < 9; i++) cue(st + 0.15 + i * 0.27, 'tock', { gain: 0.35 }); }

  // ═════ 4 · "Then it slid toward the Sun and vanished in the glare." ═════
  const wSun = Wd('Sun', 4), wVan = Wd('vanished', 4), wGlare = Wd('glare', 4);
  { const st = cut(4);
    add({ id: 'S09', at: st, note: "eyepiece: the dot slides toward the lower left, the Sun's glow rises and whites out the view on 'glare'", draw(lt, d, t, blit) {
      const k = clamp(lt / d), mv = eio(clamp((t - st) / (wGlare - st)));
      trail.forEach((s) => (s.visible = false));
      setDot(AZ0 + 0.1 - mv * 1.6, EL0 - 0.1 - mv * 1.9, 1 - 0.25 * mv, 1);
      sunGlow.visible = true; const up = eo(clamp((t - wSun + 0.35) / 1.4)); sunGlow.position.copy(dirOf(AZ0 - 7 + up * 3.4, EL0 - 14 + up * 7.8)); sunGlow.scale.set(40 + up * 190, 40 + up * 190, 1);
      eyeShot(LOOKS.eye, { k: 0.5 + k * 0.2, drift: 0.4 }); blit(); eyepiece();
      const w = clamp((t - wVan + 0.1) / 0.55); ctx.save(); ctx.globalAlpha = w * 0.97; const cx = 540, cy = 820; const gr = ctx.createRadialGradient(cx - 120, cy + 150, 20, cx - 120, cy + 150, 700); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, '#FFF2B8'); gr.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx, cy, 440, 0, TAU); ctx.fill(); ctx.restore();
      if (w > 0.2) { ctx.save(); ctx.lineWidth = 34; ctx.strokeStyle = '#B8862F'; ctx.beginPath(); ctx.arc(540, 820, 464, 0, TAU); ctx.stroke(); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wSun, 'slide', { dur: 1.4, gain: 0.5 }); cue(wVan, 'whoosh', { gain: 0.9 }); cue(wGlare, 'sizzle', { dur: 0.9, gain: 0.35 }); }

  // ═════ 5 · "Piazzi's planet was lost," (empty eyepiece, Piazzi worried) ═════
  const wLost = Wd('lost', 5);
  { const st = cut(5);
    add({ id: 'S10', at: st, note: 'Piazzi stares into the empty eyepiece, sweating', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); scopes(); hide(trZach); scopeP.pivot.rotation.set(0, 0, 0.5); trStars.rotation.y = 0.9;
      trPiazzi.group.visible = true; trPiazzi.at(0.8, 0, 0.45); trPiazzi.set({ mood: t > wLost - 0.2 ? 'sad' : 'worried', armL: [110, -80], armR: [60, -50], look: [-0.6, 0.4], blink: blink(t), sweat: 1, tears: t > wLost + 0.3 ? 0.6 : 0, lean: -6 });
      shoot(TR, trPeople(), V3(1.3, 2.0, 3.6), V3(0.9, 1.9, 2.6), V3(0.7, 1.8, 0.4), V3(0.3, 1.9, 0.3), k, LOOKS.night);
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(wLost, 'boing', { gain: 0.35 }); }

  // ═════ 5b · "and nobody knew where to look." (the sky pans, question marks pop) ═════
  { const st = Wd('nobody', 5) - 0.12;
    add({ id: 'S11', at: st, note: 'the camera pans across the empty night sky; three ? pop on "nobody", "knew", "where"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); scopes(); hide(trPiazzi, trZach); trStars.rotation.y = 1.0 + lt * 0.05;
      shoot(TR, [], V3(0, 1.8, 6), V3(0, 2.4, 5.6), V3(lerp(-50, 40, eio(k)), lerp(12, 34, eio(k)), -60), null, k, { ...LOOKS.night, fov: 60, aperture: 0 });
      blit();
      [['nobody', 330, 560], ['knew', 760, 440], ['where', 560, 730]].forEach(([w, x, y], i) => pop(x, y, (t - Wd(w, 5) + 0.05) / 0.3, () => { ctx.font = '900 230px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.strokeText('?', 0, 0); ctx.fillStyle = ['#FFD25A', '#FF9A5A', '#9AD6FF'][i]; ctx.fillText('?', 0, 0); }, (i - 1) * 0.18));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); ['nobody', 'knew', 'where'].forEach((w) => cue(Wd(w, 5), 'pop', { gain: 0.6 })); }

  // ═════ 6 · "Then Carl Friedrich Gauss, aged 24, heard about it." (the study) ═════
  const wGauss = Wd('Gauss', 6), w24 = Wd('24', 6), wHeard = Wd('heard', 6);
  { const st = cut(6);
    add({ id: 'S12', at: st, note: 'cosy night study: Gauss at his desk by the candle, name tag pops on "Gauss", AGE 24 badge on "24"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); papers.forEach((p, i) => (p.visible = i < 2));
      inGauss.set({ mood: 'happy', armL: [60, -40], armR: [90, -60], look: [0.2, 0.6], blink: blink(t), bob: Math.sin(t * 2.2) * 2 });
      shoot(IN.scene, [inGauss], V3(0.9, 1.9, 1.4), V3(0.8, 1.85, 0.4), V3(0.7, 1.6, -4.2), null, k, LOOKS.study);
      blit();
      pop(540, 400, (t - wGauss + 0.1) / 0.3, tagCard('CARL FRIEDRICH GAUSS', 'MATHS WHIZ', 900), -0.03);
      pop(880, 640, (t - w24 + 0.05) / 0.3, () => { ctx.fillStyle = '#FFD25A'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 138, 0, TAU); ctx.fill(); ctx.stroke(); txt('AGE', 0, -52, 50); txt('24', 0, 32, 120); }, 0.14);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(wGauss, 'pop', { gain: 0.8 }); cue(w24, 'ding', { gain: 0.7 }); }

  // ═════ 6b · "heard about it." (close on Gauss, curious) ═════
  { const st = wHeard - 0.15;
    add({ id: 'S13', at: st, note: 'close-up on Gauss, one hand to his ear, eyes lighting up', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); papers.forEach((p, i) => (p.visible = i < 2));
      inGauss.set({ mood: lt > 0.5 ? 'sly' : 'neutral', armL: [150 + Math.sin(t * 6) * 6, -30], armR: [80, -40], look: [0.5, -0.2], blink: blink(t, 1), talk: 0 });
      shoot(IN.scene, [inGauss], V3(0.3, 1.9, -1.7), V3(0.55, 1.88, -2.5), V3(0.7, 1.75, -4.5), null, k, LOOKS.study);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.35, 'boing', { gain: 0.5 }); }

  // ═════ 7 · "He had just three of Piazzi's sightings," (the chart: three gold dots) ═════
  const wJust = Wd('just', 7), wThree = Wd('three', 7), wSight = Wd('sightings', 7);
  { const st = cut(7);
    add({ id: 'S14', at: st, note: 'the wall star chart: three gold dots pin up one by one ("just", "three", "sightings")', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); papers.forEach((p, i) => (p.visible = i < 2));
      drawChart(clamp((t - wJust + 0.05) / 0.2) + clamp((t - wThree - 0.05) / 0.2) + clamp((t - wSight + 0.05) / 0.2), 0);
      inGauss.set({ mood: 'proud', armR: [120, -60], armL: [30, -20], look: [-1, 0.2], blink: blink(t) });
      shoot(IN.scene, [inGauss], V3(-0.4, 2.0, -0.6), V3(-1.3, 2.05, -1.6), V3(-2.9, 2.1, -3.2), null, k, { ...LOOKS.study, aperture: 0.0006 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); [wJust, wThree, wSight].forEach((w) => cue(w, 'pop', { gain: 0.8 })); }

  // ═════ 7b · "and a lot of arithmetic." (Gauss scribbles, papers pile up, digits float) ═════
  const wArith = Wd('arithmetic', 7);
  { const st = Wd('lot', 7) - 0.18;
    add({ id: 'S15', at: st, note: 'Gauss scribbles at the desk, the paper stack grows, digits float up on "arithmetic"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const n = Math.min(9, 2 + Math.floor(lt / 0.2)); papers.forEach((p, i) => (p.visible = i < n));
      inGauss.set({ mood: 'happy', armR: [95 + Math.sin(t * 22) * 14, -30 + Math.sin(t * 22) * 20], armL: [40, -30], look: [-0.3, -0.7], blink: blink(t), bob: Math.sin(t * 10) * 2, sweat: lt > 0.6 ? 1 : 0 });
      shoot(IN.scene, [inGauss], V3(0.2, 1.7, -0.3), V3(0.55, 1.55, -1.3), V3(0.9, 1.35, -3.9), null, k, LOOKS.study);
      blit();
      const f = clamp((t - wArith + 0.2) / 1.4); if (f > 0 && f < 1) for (let i = 0; i < 9; i++) { ctx.save(); ctx.globalAlpha = Math.min(1, f * 4) * (1 - f); ctx.font = '900 70px Inter'; ctx.fillStyle = '#9AD6FF'; ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.textAlign = 'center'; const s = ['3.14', '+', '×', '÷', '2', '=', '7', '9', '√'][i]; const x = 200 + rnd(i * 4) * 700, y = 1000 - f * 650 - rnd(i * 7) * 200; ctx.strokeText(s, x, y); ctx.fillText(s, x, y); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + 0.1 + i * 0.28, 'tock', { gain: 0.4 }); cue(wArith, 'sparkle', { gain: 0.5 }); }

  // ═════ 8 · "So he worked out a new way to calculate an orbit." (space: the orbit is drawn through the dots) ═════
  const wOrbit = Wd('orbit', 8);
  { const st = cut(8);
    add({ id: 'S16', at: st, note: 'space: three gold dots appear, a blue orbit is drawn through them around the Sun, a planet circles it', draw(lt, d, t, blit) {
      const k = clamp(lt / d); spDots.forEach((m, i) => { const a = clamp((t - st - 0.15 - i * 0.18) / 0.2); m.visible = a > 0; m.scale.setScalar(eob(a) || 0.001); });
      const pr = eio(clamp((t - st - 0.6) / (wOrbit + 0.35 - st - 0.6))); orbit.geometry.setDrawRange(0, Math.floor(orbitIdx * pr / 6) * 6);
      spPlanet.visible = spPlanetGlow.visible = pr > 0.99; const th = 3.9 + (t - wOrbit) * 1.4; spPlanet.position.copy(orbitPt(th)); spPlanetGlow.position.copy(spPlanet.position);
      const az = lerp(-0.35, 0.35, eio(k)); shoot(SP, [], V3(Math.sin(az) * 11.5, 10.5 - 2.0 * k, Math.cos(az) * 11.5), V3(Math.sin(az + 0.1) * 10.6, 8.0, Math.cos(az + 0.1) * 10.6), V3(-0.5, 0, 0), null, k, { ...LOOKS.space, fov: 42 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); [0.15, 0.33, 0.51].forEach((o) => cue(st + o, 'pop', { gain: 0.7 })); cue(st + 0.7, 'slide', { dur: 1.9, gain: 0.55 }); cue(wOrbit, 'ding', { gain: 0.7 }); }

  // ═════ 9 · "Then he told astronomers where to point" (Gauss at the chart, a big red X) ═════
  const wWhere = Wd('where', 9), wTele = Wd('telescopes', 9);
  { const st = cut(9);
    add({ id: 'S17', at: st, note: 'the star chart again: Gauss points, a big red X is marked on "where"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); papers.forEach((p, i) => (p.visible = i < 9));
      drawChart(3, clamp((t - wWhere + 0.1) / 0.3));
      inGauss.set({ mood: 'proud', talk: talk(t, t < wWhere + 0.4), armR: [100, -90], armL: [30, -20], look: [-1, 0], blink: blink(t) });
      shoot(IN.scene, [inGauss], V3(-0.9, 2.0, -0.4), V3(-1.1, 2.05, -1.1), V3(-2.9, 2.1, -3.2), null, k, { ...LOOKS.study, aperture: 0.0006 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(wWhere, 'stamp', { gain: 0.9 }); cue(wWhere + 0.05, 'slam', { gain: 0.45 }); }

  // ═════ 9b · "...to point their telescopes." (three telescopes swing toward the same patch of sky) ═════
  { const st = wTele - 0.45;
    add({ id: 'S18', at: st, note: 'three telescopes on the terrace swing together toward the same patch of sky', draw(lt, d, t, blit) {
      const k = clamp(lt / d), sw = eio(clamp((t - wTele + 0.1) / 0.9)); trRow.forEach((s) => (s.visible = true)); hide(trZach); trStars.rotation.y = 1.3;
      scopeP.pivot.rotation.set(0, lerp(1.1, 0, sw), lerp(0.1, 0.62, sw)); trRow[0].pivot.rotation.set(0, lerp(-1.4, 0.2, sw), lerp(0.9, 0.66, sw)); trRow[1].pivot.rotation.set(0, lerp(1.8, -0.2, sw), lerp(-0.2, 0.6, sw));
      trPiazzi.group.visible = false;
      shoot(TR, [], V3(0, 2.4, 11.2), V3(0, 2.6, 9.4), V3(0, 2.5, -0.5), null, k, { ...LOOKS.night, fov: 48 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wTele, 'slide', { dur: 0.9, gain: 0.6 }); cue(wTele + 0.3, 'tock', { gain: 0.5 }); cue(wTele + 0.5, 'tock', { gain: 0.5 }); cue(wTele + 0.7, 'tock', { gain: 0.5 }); }

  // ═════ 10 · "In December, they did," (December calendar, von Zach at the telescope) ═════
  const wDec = Wd('December', 10), wBack = Wd('back', 10);
  { const st = cut(10);
    add({ id: 'S19', at: st, note: 'December: von Zach at the telescope, a DECEMBER 1801 calendar page flips in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); trRow.forEach((s) => (s.visible = false)); hide(trPiazzi); trStars.rotation.y = 2.0;
      scopeP.pivot.rotation.set(0, 0, 0.55);
      trZach.group.visible = true; trZach.at(0.95, 0, 0.35); trZach.set({ mood: 'happy', armL: [100, -80], armR: [80, -70], look: [-0.7, 0.5], blink: blink(t), lean: -4 });
      shoot(TR, trPeople(), V3(-1.2, 1.5, 6.4), V3(1.6, 2.2, 5.6), V3(0.7, 2.0, 0.2), null, k, LOOKS.night);
      blit();
      pop(330, 500, (t - wDec + 0.1) / 0.3, calendar('DECEMBER', 7, 1801), -0.08);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(wDec, 'pop', { gain: 0.8 }); }

  // ═════ 10b · "and the planet was back." (eyepiece: the gold dot is right there, sparkles) ═════
  { const st = Wd('planet', 10) - 0.2;
    add({ id: 'S20', at: st, note: 'eyepiece: the gold dot blooms in view again, sparkles on "back"', draw(lt, d, t, blit) {
      const k = clamp(lt / d), a = eob(clamp((t - st - 0.2) / 0.4));
      setDot(AZ0 + 0.1, EL0 + 0.05, a, 1); trail.forEach((s) => (s.visible = false)); sunGlow.visible = false;
      eyeShot(LOOKS.eye, { k: 1.4 + k * 0.3, drift: 0.6 }); blit(); eyepiece(1.0 + 0.05 * (1 - eo(clamp(lt / 0.5))));
      const sp = clamp((t - wBack + 0.1) / 0.5); if (sp > 0 && sp < 1.4) sparkles(540, 820, sp, t, 270);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'ding', { gain: 0.8 }); cue(wBack, 'sparkle', { gain: 0.8 }); }

  // ═════ 11 · "It was shining almost exactly where his maths said." (X and dot, almost on top of each other) ═════
  const wMaths = Wd('maths', 11), wShining = Wd('shining', 11);
  { const st = cut(11);
    add({ id: 'S21', at: st, note: "eyepiece: Gauss's red X and the gold dot almost on top of each other", draw(lt, d, t, blit) {
      const k = clamp(lt / d), a = eob(clamp((t - st) / 0.35));
      setDot(AZ0 + 0.12, EL0 + 0.04, 1, 1); trail.forEach((s) => (s.visible = false)); sunGlow.visible = false;
      eyeShot(LOOKS.eye, { k: 1.7 + k * 0.2, drift: 0.3 }); blit(); eyepiece();
      const [sx, sy] = scr(dot.position), xk = clamp((t - wShining + 0.3) / 0.3);
      if (xk > 0) { ctx.save(); const s = 56 * eob(xk); ctx.translate(sx - 62, sy + 48); ctx.lineCap = 'round'; ctx.strokeStyle = '#FF4B4B'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke(); ctx.strokeStyle = '#FFF4F0'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
      pop(540, 1195, (t - wMaths + 0.2) / 0.3, () => { card(520, 96, '#FFFDF4'); txt("GAUSS'S X vs THE PLANET", 0, 2, 34, '#B5372E'); });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wShining, 'pop', { gain: 0.8 }); cue(wMaths, 'ding', { gain: 0.7 }); }

  // ═════ 11b · (Gauss grins at his desk) ═════
  { const st = Wd('maths', 11) + 0.05;
    add({ id: 'S22', at: st, note: 'Gauss at his desk, proud, sparkles', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); papers.forEach((p, i) => (p.visible = i < 9));
      inGauss.set({ mood: 'proud', armR: [150, 10], armL: [150, 10], look: [0.2, 0.2], blink: blink(t), bob: Math.abs(Math.sin(t * 7)) * 4 });
      shoot(IN.scene, [inGauss], V3(0.7, 1.9, 0.9), V3(0.7, 1.9, -0.1), V3(0.7, 1.7, -4.3), null, k, LOOKS.study);
      blit(); const sp = clamp(lt / 0.6); sparkles(540, 760, sp, t, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.15, 'sparkle', { gain: 0.6 }); }

  // ═════ 12 · "Today we call it Ceres, a dwarf planet." ═════
  const wCeres = Wd('Ceres', 12), wDwarf = Wd('dwarf', 12);
  { const st = cut(12);
    add({ id: 'S23', at: st, note: 'Ceres: a cratered grey ball turns in space, CERES / DWARF PLANET label pops on "Ceres"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); ceres.rotation.y = t * 0.45;
      rocks.forEach((r) => { r.rotation.x = t * r.userData.sp; r.rotation.y = t * r.userData.sp * 1.3; });
      shoot(CE, [], V3(0.4, 1.0, 8.8), V3(0.2, 0.8, 6.6), V3(0, 0.55, 0), null, k, { ...LOOKS.space, fov: 36 });
      blit();
      pop(540, 1100, (t - wCeres + 0.1) / 0.3, () => { card(620, 190, '#FFFDF4'); txt('CERES', 0, -38, 86, '#B5372E'); txt('DWARF PLANET', 0, 44, 54); });
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(wCeres, 'pop', { gain: 0.8 }); cue(wDwarf, 'sparkle', { gain: 0.4 }); }

  // ═════ 13 · "So the planet found on New Year's Day" (back on the terrace at the start, JAN 1 again) ═════
  const wTwice = Wd('twice', 13), wFoundN = Wd('found', 13);
  { const st = cut(13);
    add({ id: 'S24', at: st, note: "back on the terrace, Piazzi and von Zach side by side, JANUARY 1 calendar again (loop to the opening)", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); trRow.forEach((s) => (s.visible = false)); trStars.rotation.y = 0;
      scopeP.pivot.rotation.set(0, 0, 0.5); piazziAtScope(t, { mood: 'happy' });
      trZach.group.visible = true; trZach.at(-0.85, 0, 0.5); trZach.set({ mood: 'happy', armL: [60, -30], armR: [80, -50], look: [0.6, 0.3], blink: blink(t, 1) });
      shoot(TR, trPeople(), V3(1.5, 2.1, 6.6), V3(3.2, 3.2, 12), V3(0.5, 1.9, 0), V3(0, 2.4, 0), k, LOOKS.night);
      blit();
      pop(300, 470, (t - st - 0.05) / 0.3, calendar('JANUARY', 1, 1801), -0.07);
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'pop', { gain: 0.6 }); }

  // ═════ 13b · "got found twice." (timeline: found, lost, found again) ═════
  { const st = Wd('got', 13) - 0.2;
    add({ id: 'S25', at: st, note: 'timeline card: JAN 1801 FOUND — lost — DEC 1801 FOUND AGAIN, two gold sparkles on "twice"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setDot(AZ0 + 0.1, EL0, 0, 0); trail.forEach((s) => (s.visible = false)); sunGlow.visible = false;
      eyeShot({ ...LOOKS.eye, bloom: 0.5 }, { k: 2.2 + k * 0.3, drift: 0.6 }); blit();
      ctx.fillStyle = 'rgba(5,8,30,0.72)'; ctx.fillRect(0, 0, 1080, 1920);
      const a = eob(clamp((t - st) / 0.35)), b = eob(clamp((t - wTwice + 0.05) / 0.35));
      ctx.save(); ctx.translate(540, 780); ctx.lineCap = 'round';
      ctx.strokeStyle = '#7FD0FF'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-390, 0); ctx.lineTo(-390 + 780 * clamp((t - st) / 0.8), 0); ctx.stroke();
      ctx.setLineDash([2, 30]); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.lineTo(300, 0); ctx.stroke(); ctx.setLineDash([]);
      txt('LOST', 0, 70, 66, '#FFFFFF'); ctx.restore();
      ctx.save(); ctx.translate(540, 780); star4(-390, 0, 78 * a, 1); star4(390, 0, 78 * b, 1);
      txt('JAN 1801', -330, -230, 54, '#FFFFFF'); txt('FOUND', -330, -165, 66, '#FFD25A'); txt('DEC 1801', 330, -230, 54, '#FFFFFF'); txt('FOUND', 330, -165, 66, '#FFD25A'); txt('AGAIN', 330, 135, 66, '#FFD25A');
      ctx.restore();
      const sp = clamp((t - wTwice + 0.05) / 0.5); if (sp > 0 && sp < 1.4) sparkles(930, 850, sp, t, 110);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'ding', { gain: 0.7 }); cue(wTwice, 'ding', { gain: 0.8 }); cue(wTwice + 0.05, 'sparkle', { gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
