// WHY ONE DEAD BULB DARKENS A STRING OF CHRISTMAS LIGHTS (and why some strings stay lit): Malayalam lane-A explainer, Tall Tale 3D look.
// Teena and her Appachan hang the Christmas lights on a Kerala porch at night. Series-circuit diagram, a bulb cross-section with the
// hidden shunt wire, and a string with one dark bulb among glowing ones. Engine = the example story's.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const D2R = Math.PI / 180;
const col = (h) => new THREE.Color(h);
const lc = (a, b, k) => col(a).lerp(col(b), clamp(k));
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const FONT = (px) => `900 ${px}px NotoML, Inter`;

const LOOK = {
  teena: { body: '#F2B134', hat: 'beanie', hatCol: '#D8343F', band: '#FFFFFF', neck: 'scarf', neckCol: '#2E8A5A', extra: ['blush', 'freckles'], kid: true },
  appa: { body: '#3F7F5A', pattern: 'check', patCol: '#2E5E43', hat: 'cap', hatCol: '#7A5236', extra: ['mustache'] },
};
// a coil of fairy lights held in a hand
const COIL = (g, x, y) => {
  g.save(); g.translate(x, y - 40); g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(0, 0, 70, 46, 0.2, 0, 7); g.stroke();
  g.strokeStyle = '#2E8A5A'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 70, 46, 0.2, 0, 7); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(6, 8, 52, 34, 0.2, 0, 7); g.stroke();
  g.strokeStyle = '#2E8A5A'; g.lineWidth = 8; g.beginPath(); g.ellipse(6, 8, 52, 34, 0.2, 0, 7); g.stroke();
  ['#FF3B3B', '#FFC83D', '#3DDC6B', '#3D9BFF', '#FF7AD9', '#FF3B3B', '#FFC83D'].forEach((c, i) => { const a = i * 0.9 + 0.4, bx = Math.cos(a) * 70, by = Math.sin(a) * 46 + 18;
    g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(bx, by, 11, 15, 0, 0, 7); g.fill(); g.stroke(); });
  g.restore();
};

// a coconut palm: curved trunk + a crown of drooping fronds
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
    for (let k = 0; k < p.count; k++) {
      const s = p.getY(k) + 2.1, w = p.getX(k) * (1 - (s / 4.2) * 0.8);
      p.setXYZ(k, w, 0.55 * s - 0.095 * s * s + Math.abs(w) * 0.35, s);
    }
    geo.computeVertexNormals();
    const f = new THREE.Mesh(geo, lm); f.rotation.y = (i / 10) * Math.PI * 2 + seed; f.rotation.x = (rnd(i + seed) - 0.5) * 0.35; f.castShadow = true; crown.add(f);
  }
  return g;
}
// a paper Christmas star lantern (Kerala style), glowing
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

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LK = { wide: { bloom: 0.5, aperture: 0.0006, maxblur: 0.005 }, macro: { bloom: 0.8, bloomThreshold: 0.7, aperture: 0.002, maxblur: 0.008 }, med: { bloom: 0.55, aperture: 0.0012, maxblur: 0.008 } };

  // ── the set: a Kerala porch at night ─────────────────────────────────
  const MD = WD.meadow(E, { sunset: true, fenceOn: false, treesOn: false, flowers: false });
  MD.sun.key.position.set(-5, 9, 7); MD.sun.key.target.position.set(0, 0, -3);
  Object.assign(MD.sun.key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 60 }); MD.sun.key.shadow.camera.updateProjectionMatrix();
  const skyMesh = MD.scene.children.find((o) => o.renderOrder === -10);
  const clouds = MD.scene.children.filter((o) => o.isSprite);
  clouds.forEach((c) => { const f = 230 / c.position.length(); c.position.multiplyScalar(f); c.scale.multiplyScalar(f); });
  const hemi = MD.sun.group.children.find((o) => o.isHemisphereLight);
  MD.sun.rim.intensity = 0.08;
  const house = PR.house({ wall: '#F4E3C4', roof: '#A8472F', door: '#3C6FB6' }); house.position.set(0, 0, -6); MD.scene.add(house);
  [[-6.5, -9, 7.0, 0.2, 1], [6.8, -10, 7.6, -0.18, 2], [-11, -16, 8, 0.12, 3], [11.5, -18, 8.5, -0.1, 4], [-3, -22, 8, 0.1, 5], [3.2, -26, 8.5, -0.1, 6], [-9, -5, 6.2, 0.2, 7], [9.5, -4, 6.6, -0.2, 8]].forEach(([x, z, h, ln, sd]) => { const p = palm(h, ln, sd); p.position.set(x, 0, z); MD.scene.add(p); });
  const star = xmasStar(0.5); star.position.set(-3.5, 2.7, -1.9); MD.scene.add(star);
  const star2 = xmasStar(0.7); star2.position.set(7.2, 3.2, -4.5); MD.scene.add(star2);
  const porchLight = new THREE.PointLight('#FFB566', 1.0, 8, 1.7); porchLight.position.set(0, 2.1, -3.3); MD.scene.add(porchLight);
  const stars = (() => {
    const n = 520, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * Math.PI * 2, e = (6 + rnd(i * 7.7) * 80) * D2R; pos.set([Math.sin(a) * Math.cos(e) * 330, Math.sin(e) * 330, -Math.cos(a) * Math.cos(e) * 330], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
    p.renderOrder = -9; MD.scene.add(p); return p;
  })();
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  // a switch plate on the porch wall (right of the door)
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.03), new THREE.MeshStandardMaterial({ color: '#F4F1E8', roughness: 0.6 })); plate.position.set(2.05, 1.12, -3.73); MD.scene.add(plate);
  const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.035), new THREE.MeshStandardMaterial({ color: '#2E3340' })); rocker.position.set(2.05, 1.12, -3.71); MD.scene.add(rocker);

  // ── a string of fairy lights along the porch eave ────────────────────
  const BULB_COLS = ['#FF3B3B', '#FFC83D', '#3DDC6B', '#3D9BFF', '#FF7AD9'];
  const NB = 21;
  function makeStrand(offset = 0) {
    const g = new THREE.Group(), pts = [];
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V3(lerp(-2.6, 2.6, u), 2.56 - 0.28 * 4 * u * (1 - u), -1.88)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.012, 6), new THREE.MeshBasicMaterial({ color: '#17301F' })));
    const bulbs = [];
    for (let i = 0; i < NB; i++) {
      const p = curve.getPoint((i + 0.5) / NB), base = col(BULB_COLS[(i + offset) % 5]);
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.07, 8), new THREE.MeshBasicMaterial({ color: '#17301F' })); sock.position.set(p.x, p.y - 0.035, p.z); g.add(sock);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), new THREE.MeshBasicMaterial({ color: base.clone(), toneMapped: false })); bulb.scale.set(0.068, 0.095, 0.068); bulb.position.set(p.x, p.y - 0.14, p.z); g.add(bulb);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: base.clone(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); glow.scale.set(0.7, 0.7, 1); glow.position.copy(bulb.position); g.add(glow);
      bulbs.push({ bulb, glow, base, pos: bulb.position.clone() });
    }
    MD.scene.add(g);
    return { group: g, bulbs };
  }
  const DIM = col('#4A505E');
  function setBulb(b, v, dead) {
    if (dead) { b.bulb.material.color.set('#2B2F3A'); b.glow.material.opacity = 0; return; }
    const dim = b.base.clone().multiplyScalar(0.28).lerp(DIM, 0.45), on = b.base.clone().multiplyScalar(1.7);
    b.bulb.material.color.copy(dim).lerp(on, v); b.glow.material.opacity = 0.95 * v; b.glow.scale.setScalar(0.38 + 0.22 * v);
  }
  const A = makeStrand(0), B = makeStrand(2);
  const deadA = 8, deadB = 11;

  const teena = new Toon({ ...LOOK.teena, extra: [...LOOK.teena.extra] }, { height: 1.3 }), appa = new Toon({ ...LOOK.appa, extra: [...LOOK.appa.extra] });
  [teena, appa].forEach((p) => MD.scene.add(p.group));
  const people = [teena, appa];

  // p: 0 = dusk, 1 = deep night
  const setSky = (p = 0.9) => {
    const u = skyMesh.material.uniforms;
    u.top.value.copy(lc('#5A3FA0', '#070D2E', p)); u.hor.value.copy(lc('#FF9A62', '#2A2764', p * 1.25)); u.gnd.value.copy(lc('#FF9A62', '#14163A', p));
    MD.sun.key.color.copy(lc('#FFB27A', '#8FA6FF', p)); MD.sun.key.intensity = lerp(2.4, 0.32, p); MD.scene.environmentIntensity = lerp(0.25, 0.03, p);
    hemi.color.copy(lc('#C9A6E0', '#6272C4', p)); hemi.groundColor.copy(lc('#6A4A3A', '#25253F', p)); hemi.intensity = lerp(1.0, 0.32, p);
    clouds.forEach((c) => c.material.color.copy(lc('#FFB8A0', '#262A58', p)));
    stars.material.opacity = clamp((p - 0.3) / 0.45);
    const tone = lc('#FFE4D4', '#CBD3F2', p); people.forEach((x) => x.tint(tone));
  };
  // which strand is on view, with what state
  const showStrand = (which) => { A.group.visible = which === 'A'; B.group.visible = which === 'B'; };
  const wobble = (i, t) => 0.9 + 0.1 * Math.sin(t * 4.3 + i * 1.7);
  const lightsAll = (S_, dead, t) => S_.bulbs.forEach((b, i) => setBulb(b, i === dead ? 0 : wobble(i, t), i === dead));
  const lightsOff = (S_) => S_.bulbs.forEach((b) => setBulb(b, 0, false));

  const shoot = (people_, from, to, at, at2, k, look, focus) => {
    const fov = look.fov || 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); cam.updateMatrixWorld();
    people_.forEach((p) => p.face(cam));
    E.render(MD.scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  const scr = (v) => { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * 1080, y: (1 - (p.y * 0.5 + 0.5)) * 1920 }; };
  const place = () => { teena.at(-0.7, 0.25, -3.0); appa.at(0.75, 0.25, -3.05); teena.group.visible = appa.group.visible = true; };

  // ── 2D overlays ──────────────────────────────────────────────────────
  const star4 = (x, y, r, a = 1, c = '#FFE27A') => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, an = (i / 8) * Math.PI * 2 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const panelBox = (a = 1) => { ctx.save(); ctx.globalAlpha = clamp(a * 3) * 0.96; ctx.fillStyle = '#10163A'; ctx.beginPath(); ctx.roundRect(50, 320, 980, 890, 56); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    ctx.globalAlpha = clamp(a * 3) * 0.18; ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 28; i++) { ctx.beginPath(); ctx.arc(90 + rnd(i * 3.3) * 900, 360 + rnd(i * 7.1) * 810, 3, 0, 7); ctx.fill(); } ctx.restore(); };
  const chip = (text, x, y, bg = '#FFD43B', fg = INK, size = 52, sc = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = FONT(size); const w = ctx.measureText(text).width + 56;
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.9, w, size * 1.8, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
  };

  // ---- series circuit diagram ----
  const CL = 170, CR = 910, CT = 600, CB = 1040, RAD = 100, BXs = [330, 435, 540, 645, 750];
  const LOOP = (() => {
    const pts = [[540, CB], [CL + RAD, CB]], arc = (cx, cy, a0, a1) => { for (let i = 1; i <= 12; i++) { const a = lerp(a0, a1, i / 12); pts.push([cx + Math.cos(a) * RAD, cy + Math.sin(a) * RAD]); } };
    arc(CL + RAD, CB - RAD, Math.PI / 2, Math.PI); pts.push([CL, CT + RAD]);
    arc(CL + RAD, CT + RAD, Math.PI, Math.PI * 1.5); pts.push([CR - RAD, CT]);
    arc(CR - RAD, CT + RAD, -Math.PI / 2, 0); pts.push([CR, CB - RAD]);
    arc(CR - RAD, CB - RAD, 0, Math.PI / 2); pts.push([540, CB]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    const at = (s) => { const d = (((s % 1) + 1) % 1) * total; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
    const sOf = (x) => { let best = 0, bd = 1e9; for (let i = 0; i <= 2000; i++) { const p = at(i / 2000), dd = Math.hypot(p[0] - x, p[1] - CT); if (dd < bd) { bd = dd; best = i / 2000; } } return best; };
    return { pts, at, sBulb: BXs.map(sOf) };
  })();
  const bulbIcon = (x, y, r, state, pop) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (state === 'on') { const gr = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.6); gr.addColorStop(0, 'rgba(255,225,110,0.75)'); gr.addColorStop(1, 'rgba(255,225,110,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 2.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = state === 'on' ? '#FFF1A6' : 'rgba(190,210,235,0.28)'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = state === 'on' ? '#FF8A1E' : '#8E96A8'; ctx.lineWidth = 7;
    const zig = (x0, x1, from, to) => { ctx.beginPath(); const n = 6; for (let i = from; i <= to; i++) { const u = i / n; ctx[i === from ? 'moveTo' : 'lineTo'](lerp(x0, x1, u), (i % 2 ? -1 : 1) * r * 0.26); } ctx.stroke(); };
    if (state === 'broken') { zig(-r * 0.55, r * 0.55, 0, 2); zig(-r * 0.55, r * 0.55, 4, 6); }
    else zig(-r * 0.55, r * 0.55, 0, 6);
    ctx.restore();
  };
  // o: { z, tPop: [times of the 5 bulbs], tFlow, tBreak, brk }
  const drawCircuit = (t, o) => {
    const z = o.z ?? 1; ctx.save(); ctx.beginPath(); ctx.roundRect(56, 326, 968, 878, 52); ctx.clip(); ctx.translate(540, 770); ctx.scale(z, z); ctx.translate(-540, -820);
    const tb = o.tBreak ?? 1e9, broken = t >= tb, bt = t - (broken ? tb : t);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); LOOP.pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath();
    ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.stroke(); ctx.strokeStyle = broken ? '#8B6A55' : '#E8A55A'; ctx.lineWidth = 12; ctx.stroke();
    // power source (a bolt in a circle) at the bottom
    ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, CB, 56, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(552, CB - 40); ctx.lineTo(518, CB + 4); ctx.lineTo(538, CB + 4); ctx.lineTo(526, CB + 40); ctx.lineTo(566, CB - 8); ctx.lineTo(544, CB - 8); ctx.closePath(); ctx.fill();
    // current dots
    const N = 24, v = 0.2, tf = o.tFlow ?? 1e9, brk = o.brk ?? 2, sb = LOOP.sBulb[brk];
    const dot = (p, a = 1) => { if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; };
    if (t >= tf) {
      const tm = Math.min(t, tb), upstream = [];
      for (let i = 0; i < N; i++) {
        const s0 = (i / N + v * (tm - tf)) % 1;
        if (!broken) dot(LOOP.at(s0));
        else if (s0 < sb) upstream.push(s0);
        else dot(LOOP.at(s0 + v * bt), 1 - bt / 0.5);
      }
      upstream.sort((a, b) => b - a).forEach((s0, r) => dot(LOOP.at(Math.min(s0 + v * bt, sb - 0.014 - r * 0.0105))));
    }
    // bulbs
    BXs.forEach((x, i) => {
      const tp = o.tPop[i], pop = tp == null ? 1 : eob(clamp((t - tp) / 0.28)); if (pop <= 0) return;
      const isBrk = broken && i === brk, on = !broken && t >= (o.tOn?.[i] ?? tp ?? 0);
      bulbIcon(x, CT, 50, isBrk ? 'broken' : on ? 'on' : 'off', pop);
      if (isBrk) { star4(x + 6, CT - 6, 70 * eob(clamp(bt / 0.35)) * (1 - 0.4 * seg(bt, 0.35, 1)), 1 - seg(bt, 0.5, 0.9), '#FFFFFF');
        ctx.save(); ctx.translate(x, CT + 4); const sc = eob(clamp((bt - 0.15) / 0.3)); ctx.scale(sc, sc); ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); ctx.stroke(); ctx.strokeStyle = '#FF4A3D'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
    });
    ctx.restore();
  };

  // ---- bulb cross-section ----
  // o: { z, fx, fy, tFlow, tSnap, tChar, tCur, rev, queue }
  const drawSection = (t, o) => {
    const z = o.z ?? 1, fx = o.fx ?? 540, fy = o.fy ?? 700, snap = t >= (o.tSnap ?? 1e9), bs = t - (snap ? o.tSnap : t), cs = t - (o.tChar ?? 1e9), charred = cs >= 0, cur = t >= (o.tCur ?? 1e9);
    ctx.save(); ctx.beginPath(); ctx.roundRect(56, 326, 968, 878, 52); ctx.clip(); ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-fx, -fy); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lit = !snap;
    const glass = () => { ctx.beginPath(); ctx.moveTo(470, 870); ctx.lineTo(470, 800); ctx.bezierCurveTo(330, 740, 320, 440, 540, 420); ctx.bezierCurveTo(760, 440, 750, 740, 610, 800); ctx.lineTo(610, 870); ctx.closePath(); };
    if (lit) { const gr = ctx.createRadialGradient(540, 590, 20, 540, 590, 260); gr.addColorStop(0, 'rgba(255,225,120,0.85)'); gr.addColorStop(1, 'rgba(255,225,120,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(540, 590, 270, 0, 7); ctx.fill(); }
    glass(); ctx.fillStyle = lit ? 'rgba(255,238,170,0.5)' : 'rgba(190,225,255,0.22)'; ctx.fill();
    // base
    ctx.fillStyle = '#9AA3B2'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(450, 866, 180, 130, [4, 4, 30, 30]); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 5; for (let y = 896; y < 990; y += 28) { ctx.beginPath(); ctx.moveTo(452, y); ctx.lineTo(628, y); ctx.stroke(); }
    // posts
    const post = (x) => { ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(x, 870); ctx.lineTo(x, 560); ctx.stroke(); ctx.strokeStyle = '#C7CDD8'; ctx.lineWidth = 11; ctx.stroke(); };
    post(500); post(580);
    // filament
    const fil = (from, to, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (let i = from; i <= to; i++) { const u = i / 8, x = lerp(500, 580, u), y = 560 + (i % 2 ? -26 : 8); ctx[i === from ? 'moveTo' : 'lineTo'](x, y); } ctx.stroke(); };
    if (!snap) { fil(0, 8, INK, 12); fil(0, 8, '#FF9B2E', 6); }
    else { ctx.save(); fil(0, 3, INK, 12); fil(0, 3, '#7A7F8E', 6); const m = Math.min(1, bs * 4); ctx.translate(2 * m, 12 * m); fil(5, 8, INK, 12); fil(5, 8, '#7A7F8E', 6); ctx.restore();
      star4(540, 548, 80 * eob(clamp(bs / 0.4)), 1 - seg(bs, 0.3, 0.7), '#FFFFFF'); }
    // shunt: a coated thin wire wrapped round both posts, below the filament
    const shunt = (cc, cw) => { ctx.strokeStyle = cc; ctx.lineWidth = cw; ctx.beginPath(); ctx.moveTo(500, 700); ctx.bezierCurveTo(520, 735, 560, 735, 580, 706); ctx.stroke();
      [500, 580].forEach((x) => { for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(x, 706 + j * 17, 17, 7, 0, 0, 7); ctx.stroke(); } }); };
    const coatCol = charred ? lc('#E8873A', '#2A2220', clamp(cs / 0.5)).getStyle() : '#E8873A';
    ctx.save();
    if (o.rev && !charred) { ctx.shadowColor = '#FFE27A'; ctx.shadowBlur = 30 + 30 * (0.5 + 0.5 * Math.sin(t * 9)); }
    shunt(INK, 24); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    shunt(coatCol, 16);
    if (charred && cs > 0.25) { ctx.globalAlpha = clamp((cs - 0.25) / 0.4); shunt('#F6B864', 6); ctx.globalAlpha = 1; }
    ctx.restore();
    if (charred && cs < 1.6) { for (let i = 0; i < 6; i++) { const k = clamp((cs - i * 0.12) / 1.0); if (k > 0 && k < 1) { ctx.globalAlpha = (1 - k) * 0.55; ctx.fillStyle = '#C9CED8'; ctx.beginPath(); ctx.arc(540 + (i - 2.5) * 22 + Math.sin(k * 6 + i) * 12, 700 - k * 170, 16 + k * 26, 0, 7); ctx.fill(); } } ctx.globalAlpha = 1; }
    if (charred && cs < 0.5) { const e = eob(clamp(cs / 0.2)), a = 1 - cs / 0.5; star4(540, 722, 90 * e, a, '#FFFFFF'); star4(500, 706, 55 * e, a, '#FFB84A'); star4(580, 706, 55 * e, a, '#FFB84A'); }
    glass(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(380, 600); ctx.bezierCurveTo(380, 520, 420, 470, 470, 450); ctx.stroke();
    // current dots: up the left post, across (filament or the bare thin wire), down the right post
    const dotsPath = (u) => {
      const yTop = snap ? 706 : 560, len1 = 870 - yTop, len2 = snap ? 84 : 96, tot = len1 * 2 + len2, d = u * tot;
      if (d < len1) return [500, 870 - d];
      if (d < len1 + len2) { const k = (d - len1) / len2; return snap ? [lerp(500, 580, k), 706 + Math.sin(k * Math.PI) * 24] : [lerp(500, 580, k), 560 + (Math.round(k * 8) % 2 ? -26 : 8)]; }
      return [580, yTop + (d - len1 - len2)];
    };
    const flow = !snap || cur, tf0 = snap ? o.tCur : (o.tFlow ?? 0);
    const dotD = (p) => { ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p[0], p[1], 10, 0, 7); ctx.fill(); ctx.stroke(); };
    if (flow && t >= tf0) for (let i = 0; i < 16; i++) dotD(dotsPath((i / 16 + 0.45 * (t - tf0)) % 1));
    if (snap && !cur && o.queue) for (let i = 0; i < 6; i++) dotD([500, 870 - 70 - i * 28]);
    ctx.restore();
    return (x, y) => [540 + (x - fx) * z, 760 + (y - fy) * z];      // diagram -> screen
  };

  // ── shots ────────────────────────────────────────────────────────────
  // 1 · HOOK part 1 (macro): glowing string; one bulb goes, then the whole string goes dark
  const tFlick = Wd('ബൾബ്', 0), tPop = Wd('പോയാൽ', 0) + 0.12, tBlack = Wd('മുഴുവൻ', 0);
  { const st = 0;
    add({ id: 'S01', at: st, note: 'HOOK macro: colourful string at night; one bulb flickers and dies, then the whole string goes dark', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(0.9); showStrand('A'); place(); people.forEach((p) => (p.group.visible = false));
      A.bulbs.forEach((b, i) => {
        if (i === deadA) { const v = t < tFlick ? wobble(i, t) : t < tPop ? (Math.sin(t * 70) > 0 ? 1 : 0.15) : 0; setBulb(b, v, t >= tPop); }
        else { const off = clamp((t - (tBlack + 0.07 * Math.abs(i - deadA))) / 0.1); setBulb(b, wobble(i, t) * (1 - off), false); }
      });
      shoot(people, V3(-1.3, 2.25, 0.6), V3(-0.8, 2.3, -0.1), V3(-0.5, 2.38, -1.88), V3(-0.4, 2.4, -1.88), eio(k), { ...LK.macro, fov: 34 });
      blit();
      if (t >= tPop - 0.03 && t < tPop + 0.4) { const p = scr(A.bulbs[deadA].pos); star4(p.x, p.y, 90 * eob(clamp((t - tPop + 0.03) / 0.2)), 1 - seg(t, tPop + 0.1, tPop + 0.4), '#FFFFFF'); }
    } });
    cue(0.05, 'whoosh', { gain: 0.4 }); cue(tFlick, 'zip', { gain: 0.5 }); cue(tPop, 'pop', { gain: 0.9 }); cue(tBlack, 'thud', { gain: 0.7 }); }

  // 2 · HOOK part 2: "പക്ഷേ ചിലത് കെടില്ല!" a second string, one bulb dark and every other bulb still shining
  { const st = Wd('പക്ഷേ', 0) - 0.12, wk = Wd('കെടില്ല', 0);
    add({ id: 'S02', at: st, note: 'HOOK 2 macro: a lit string with ONE dark bulb; camera pushes onto the dark bulb; a ring pulses on it', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(0.9); showStrand('B'); people.forEach((p) => (p.group.visible = false)); lightsAll(B, deadB, t);
      shoot(people, V3(1.2, 2.2, 0.6), V3(0.7, 2.3, -0.5), V3(0.45, 2.38, -1.88), V3(0.3, 2.38, -1.88), eio(k), { ...LK.macro, fov: lerp(36, 28, eio(k)) });
      blit();
      const g = clamp((t - wk + 0.25) / 0.3); if (g > 0) { const p = scr(B.bulbs[deadB].pos), r = 86 + 12 * Math.sin(t * 10); ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.beginPath(); ctx.arc(p.x, p.y, r * eob(g), 0, 7); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.stroke(); }
    } });
    cue(st, 'whoosh'); cue(wk - 0.1, 'sparkle', { gain: 0.6 }); }

  // 3a · "ടീന ലൈറ്റ് തൂക്കി": Teena and Appachan hang the lights
  { const st = cut(1), wh = Wd('തൂക്കി', 1);
    add({ id: 'S03', at: st, note: 'wide porch: Teena reaches up and hooks the dark string on the eave, Appachan watches', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place(); teena.at(-0.8, 0.25, -3.0); appa.at(0.6, 0.25, -3.05);
      const up = eob(seg(t, st + 0.1, st + 0.55));
      teena.set({ mood: t > wh - 0.1 ? 'proud' : 'happy', look: [0.2, -0.8], blink: blink(t), armL: [lerp(10, 150, up), 8], armR: [lerp(10, 150, up), 8], talk: 0, bob: Math.sin(t * 7) * 2 * up });
      appa.set({ mood: 'proud', look: [-0.5, -0.5], blink: blink(t, 1), armL: [10, 8], armR: [10, 8], talk: talk(t, t < wh + 0.3) });
      shoot(people, V3(1.0, 0.85, 2.3), V3(0.3, 1.1, 1.3), V3(-0.1, 1.55, -3.0), V3(-0.1, 1.9, -3.0), k, { ...LK.wide, fov: 48 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wh, 'pop', { gain: 0.6 }); }

  // 3b · "സ്വിച്ചിട്ടു": Appachan flips the switch (close-up on the wall plate)
  { const st = Wd('സ്വിച്ചിട്ടു', 1) - 0.4, ws = Wd('സ്വിച്ചിട്ടു', 1) + 0.12;
    add({ id: 'S04', at: st, note: 'close-up: Appachan reaches out and flips the wall switch; the rocker clicks down', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place(); teena.group.visible = false; appa.at(1.5, 0.25, -3.05);
      rocker.rotation.x = t >= ws ? -0.5 : 0.4; rocker.position.y = t >= ws ? 1.09 : 1.15;
      appa.set({ mood: t >= ws ? 'smug' : 'proud', look: [0.6, -0.2], blink: blink(t, 0.5), armL: [10, 8], armR: [lerp(10, 92, eob(seg(t, st + 0.05, st + 0.35))), 0], talk: 0 });
      shoot(people, V3(1.3, 1.25, 0.9), V3(1.6, 1.25, 0.2), V3(1.7, 1.15, -3.2), V3(1.85, 1.15, -3.4), k, { ...LK.med, fov: 36 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ws, 'tock', { gain: 1.0 }); }

  // 3c · "ഒന്നും കത്തിയില്ല!" nothing lights
  { const st = Wd('ഒന്നും', 1) - 0.15, wn = Wd('കത്തിയില്ല', 1);
    add({ id: 'S05', at: st, note: 'wide: the string stays dark, Teena shocked, Appachan scratches his head', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place(); rocker.rotation.x = -0.5; rocker.position.y = 1.09;
      teena.set({ mood: 'shock', look: [0, -0.9], blink: 0, armL: [60, 20], armR: [60, 20], bob: t > wn ? Math.sin((t - wn) * 18) * 3 * (1 - seg(t, wn, wn + 0.6)) : 0 });
      appa.set({ mood: 'worried', look: [-0.4, -0.8], blink: blink(t, 1), armL: [10, 8], armR: [lerp(10, 150, eob(seg(t, wn - 0.1, wn + 0.3))), 120], talk: 0 });
      shoot(people, V3(0.2, 1.2, 1.9), V3(0.05, 1.4, 1.0), V3(0, 1.6, -3.0), V3(0, 1.8, -3.0), k, { ...LK.wide, fov: 48 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wn - 0.05, 'boing', { gain: 0.6 }); cue(wn + 0.2, 'slide', { gain: 0.3, dur: 0.8 }); }

  // 4 · "ബൾബുകൾ ഒന്നിനു പിറകെ ഒന്നായി. കറന്റിന് ഒറ്റ വഴി മാത്രം." series circuit
  const popT = [Wd('ബൾബുകൾ', 2) - 0.1, Wd('ഒന്നിനു', 2) - 0.05, Wd('പിറകെ', 2), Wd('ഒന്നായി', 2), Wd('ഒന്നായി', 2) + 0.38];
  const tFlow = Wd('ബൾബുകൾ', 2);
  const dimScene = () => { ctx.fillStyle = 'rgba(5,8,28,0.58)'; ctx.fillRect(0, 0, 1080, 1920); };
  { const st = cut(2);
    add({ id: 'S06', at: st, note: 'diagram: five bulbs pop in one after another along ONE loop of wire, current dots start flowing', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(0.3, 1.2, 0.6), V3(0.2, 1.3, 0.2), V3(0, 1.75, -3.0), V3(0, 1.9, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene();
      panelBox(clamp((t - st) / 0.2)); const a = clamp((t - st) / 0.3); if (a > 0) { ctx.save(); ctx.globalAlpha = a; drawCircuit(t, { z: lerp(0.94, 1.0, k), tPop: popT, tFlow, tOn: popT }); ctx.restore(); }
    } });
    cue(st, 'whoosh'); popT.forEach((p) => cue(p + 0.05, 'tock', { gain: 0.9 })); }
  { const st = Wd('കറന്റിന്', 2) - 0.08, wo = Wd('ഒറ്റ', 2);
    add({ id: 'S07', at: st, note: 'diagram: ONE road: a glow runs round the loop with the current dots; chip says one path', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(0.2, 1.3, 0.2), V3(0.1, 1.4, -0.2), V3(0, 1.9, -3.0), V3(0, 2.0, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene();
      const zz = lerp(1.0, 1.06, k); panelBox(1); drawCircuit(t, { z: zz, tPop: popT, tFlow, tOn: popT });
      const g = clamp((t - wo) / 0.4); if (g > 0) { ctx.save(); ctx.translate(540, 770); ctx.scale(zz, zz); ctx.translate(-540, -820); ctx.globalAlpha = 0.5 * g * (0.7 + 0.3 * Math.sin(t * 8)); ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 34; ctx.lineJoin = 'round'; ctx.beginPath(); LOOP.pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.closePath(); ctx.stroke(); ctx.restore(); }
      if (g > 0) chip('ഒറ്റ വഴി', 540, 440, '#FFD43B', INK, 56, eob(g));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wo, 'ding', { gain: 0.6 }); }

  // 5 · "ഒരു ഫിലമെന്റ് പൊട്ടിയാൽ ആ വഴി മുറിയും." the filament snaps, the path is cut
  const tBrk = Wd('പൊട്ടിയാൽ', 3) + 0.04;
  { const st = cut(3);
    add({ id: 'S08', at: st, note: "diagram: the middle bulb's filament snaps with a spark; the current dots pile up behind the cut; everything goes dark", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(0.1, 1.4, -0.2), V3(0.0, 1.5, -0.6), V3(0, 2.0, -3.0), V3(0, 2.1, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene();
      panelBox(1); drawCircuit(t, { z: lerp(1.06, 1.12, k), tPop: popT, tFlow, tOn: popT, tBreak: tBrk, brk: 2 });
      const g = clamp((t - Wd('ഫിലമെന്റ്', 3)) / 0.3); if (g > 0) chip('ഫിലമെന്റ്', 540, 440, '#FFFFFF', INK, 54, eob(g));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tBrk, 'zip', { gain: 0.8 }); cue(tBrk + 0.05, 'pop', { gain: 0.9 }); cue(Wd('മുറിയും', 3), 'thud', { gain: 0.6 }); }

  // 6 · "പക്ഷേ ചില ബൾബിനുള്ളിൽ ഒരു കമ്പി ഒളിച്ചിരിപ്പുണ്ട്." inside the bulb: the hidden wire
  const wKampi = Wd('കമ്പി', 4), wOl = Wd('ഒളിച്ചിരിപ്പുണ്ട്', 4);
  { const st = cut(4);
    add({ id: 'S09', at: st, note: 'cross-section of a mini bulb zooms in: glass, two posts, glowing filament', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(0.0, 1.5, -0.6), V3(-0.1, 1.6, -0.9), V3(0, 2.0, -3.0), V3(0, 2.1, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(); ctx.fillStyle = 'rgba(5,8,28,0.2)'; ctx.fillRect(0, 0, 1080, 1920);
      panelBox(1); const zk = eob(clamp((t - st) / 0.5)); drawSection(t, { z: lerp(0.25, 1.0, zk) * lerp(1.0, 1.05, k), fx: 540, fy: 700, tFlow: st });
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.1, 'zip', { gain: 0.5 }); }
  { const st = Wd('ഒരു', 4) - 0.1;
    add({ id: 'S10', at: st, note: 'zoom onto the thin coated wire wrapped round both posts below the filament; it pulses and is labelled', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(-0.1, 1.6, -0.9), V3(-0.2, 1.7, -1.2), V3(0, 2.0, -3.0), V3(0, 2.1, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(); ctx.fillStyle = 'rgba(5,8,28,0.2)'; ctx.fillRect(0, 0, 1080, 1920);
      panelBox(1); const z = lerp(1.05, 1.5, eio(clamp((t - st) / 1.2))), rev = t >= wKampi - 0.1 ? 1 : 0;
      const map = drawSection(t, { z, fx: 540, fy: lerp(700, 720, k), tFlow: 0, rev });
      const a = clamp((t - wOl + 0.1) / 0.3); if (a > 0) { const p = map(580, 706); chip('ഒളിച്ച കമ്പി', 670, 520, '#FFD43B', INK, 54, eob(a));
        ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(640, 590); ctx.quadraticCurveTo(660, p[1] - 40, p[0] + 28, p[1] - 4); ctx.stroke(); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 8; ctx.stroke(); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wKampi, 'pop', { gain: 0.7 }); cue(wOl, 'sparkle', { gain: 0.5 }); }

  // 7 · "ഫിലമെന്റ് പൊട്ടുമ്പോൾ ആ കമ്പിയുടെ പൂശ് കരിയും. കറന്റ് അതിലൂടെ പോകും."
  const tSnap = Wd('പൊട്ടുമ്പോൾ', 5) + 0.02, tChar = Wd('കരിയും', 5) - 0.1, tCur = Wd('കറന്റ്', 5) + 0.05;
  { const st = cut(5);
    add({ id: 'S11', at: st, note: 'close on the filament: it snaps with a spark (the bulb goes dark)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(-0.2, 1.7, -1.2), V3(-0.3, 1.8, -1.5), V3(0, 2.0, -3.0), V3(0, 2.1, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(); ctx.fillStyle = 'rgba(5,8,28,0.2)'; ctx.fillRect(0, 0, 1080, 1920);
      panelBox(1); drawSection(t, { z: lerp(1.3, 1.6, k), fx: 540, fy: lerp(640, 600, k), tFlow: 0, tSnap, rev: 0, queue: true });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tSnap, 'zip', { gain: 0.9 }); cue(tSnap + 0.04, 'pop', { gain: 1.0 }); }
  { const st = Wd('ആ', 5) - 0.05;
    add({ id: 'S12', at: st, note: 'zoom to the thin wire: its coating chars black, a flash and smoke', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(-0.3, 1.8, -1.5), V3(-0.2, 1.7, -1.2), V3(0, 2.0, -3.0), V3(0, 2.1, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(); ctx.fillStyle = 'rgba(5,8,28,0.2)'; ctx.fillRect(0, 0, 1080, 1920);
      panelBox(1); drawSection(t, { z: lerp(1.5, 1.85, k), fx: 540, fy: 706, tFlow: 0, tSnap, tChar, queue: true });
      const a = clamp((t - Wd('പൂശ്', 5) + 0.05) / 0.25); if (a > 0) chip('പൂശ്', 800, 470, '#FFFFFF', INK, 54, eob(a));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(Wd('പൂശ്', 5), 'sizzle', { gain: 0.8, dur: 1.0 }); cue(tChar + 0.1, 'pop', { gain: 0.8 }); }
  { const st = Wd('കറന്റ്', 5) - 0.1, wp = Wd('പോകും', 5);
    add({ id: 'S13', at: st, note: 'pull back: the current dots now run up one post, across the bare thin wire and down the other post, skipping the dead filament', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('A'); lightsOff(A); place();
      shoot(people, V3(-0.2, 1.7, -1.2), V3(0, 1.5, -0.6), V3(0, 2.0, -3.0), V3(0, 2.0, -3.0), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(); ctx.fillStyle = 'rgba(5,8,28,0.2)'; ctx.fillRect(0, 0, 1080, 1920);
      panelBox(1); drawSection(t, { z: lerp(1.6, 1.1, k), fx: 540, fy: lerp(740, 700, k), tFlow: 0, tSnap, tChar, tCur });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tCur + 0.1, 'chirp', { gain: 0.5, dur: 0.6 }); cue(wp, 'ding', { gain: 0.6 }); }

  // 8 · "അപ്പച്ചൻ അത്തരം ലൈറ്റ് എടുത്തു. ഒരു ബൾബ് മാത്രം ഇരുട്ടിൽ!"
  { const st = cut(6), wl = Wd('ലൈറ്റ്', 6);
    add({ id: 'S14', at: st, note: 'medium: Appachan holds up a new coil of lights and grins; Teena claps', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('B'); lightsAll(B, deadB, t); place(); teena.at(-0.85, 0.25, -3.0); appa.at(0.5, 0.25, -3.05);
      const up = eob(seg(t, st + 0.05, st + 0.5));
      appa.set({ mood: 'laugh', look: [0, -0.3], blink: blink(t), armL: [10, 8], armR: [lerp(10, 120, up), 40], holdR: COIL, v: 'coil', talk: talk(t, t < wl + 0.2) });
      teena.set({ mood: 'happy', look: [0.5, -0.4], blink: blink(t, 1), armL: [lerp(10, 100, up), 80], armR: [lerp(10, 100, up), 80], bob: Math.sin(t * 10) * 2 });
      shoot(people, V3(0.7, 1.15, 1.6), V3(0.3, 1.3, 0.6), V3(-0.15, 1.2, -3.0), V3(-0.2, 1.35, -3.0), k, { ...LK.med, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.7 }); }
  { const st = Wd('ഒരു', 6) - 0.1, wi = Wd('ഇരുട്ടിൽ', 6);
    add({ id: 'S15', at: st, note: 'macro: the new string is lit with ONE dark bulb among the glowing ones; a ring pulses on the dark one', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(0.9); showStrand('B'); people.forEach((p) => (p.group.visible = false)); lightsAll(B, deadB, t);
      shoot(people, V3(-0.4, 2.25, 0.6), V3(0.4, 2.3, -0.3), V3(0.0, 2.38, -1.88), V3(0.3, 2.38, -1.88), eio(k), { ...LK.macro, fov: 32 });
      blit();
      const g = clamp((t - wi + 0.15) / 0.3); if (g > 0) { const p = scr(B.bulbs[deadB].pos), r = 80 + 12 * Math.sin(t * 10); ctx.strokeStyle = INK; ctx.lineWidth = 17; ctx.beginPath(); ctx.arc(p.x, p.y, r * eob(g), 0, 7); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.stroke(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wi - 0.1, 'sparkle', { gain: 0.6 }); }

  // 9 · "അതുകൊണ്ട് ഒരു ബൾബ് പോയാലും ചില ക്രിസ്മസ് ലൈറ്റ് കെടില്ല!"
  { const st = cut(7);
    add({ id: 'S16', at: st, note: 'wide porch: the whole eave string glows with one dark bulb; Teena jumps for joy, Appachan laughs', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.9); showStrand('B'); lightsAll(B, deadB, t); place();
      const hop = Math.abs(Math.sin(t * 7)) * 0.1 * (t < st + 1.6 ? 1 : 0);
      teena.at(-0.8, 0.25 + hop, -3.0); appa.at(0.7, 0.25, -3.05);
      teena.set({ mood: 'laugh', look: [0, -0.9], blink: 0, armL: [150, 8], armR: [150, 8], legs: hop > 0.02 ? 'jump' : 'stand' });
      appa.set({ mood: 'laugh', look: [-0.3, -0.9], blink: 0, armL: [10, 8], armR: [140, 10], talk: talk(t, true) });
      shoot(people, V3(0.9, 0.9, 2.4), V3(0.2, 1.3, 1.3), V3(0, 1.6, -3.0), V3(0, 2.0, -2.6), k, { ...LK.wide, fov: 50 });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.6, 'ding', { gain: 0.5 }); }
  { const st = Wd('ക്രിസ്മസ്', 7) - 0.4, wk = Wd('കെടില്ല', 7);
    add({ id: 'S17', at: st, note: 'LOOP: macro on the glowing string with one dark bulb (as the opening), sparkles on the last word', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(0.9); showStrand('B'); people.forEach((p) => (p.group.visible = false)); lightsAll(B, deadB, t);
      shoot(people, V3(1.1, 2.25, 0.7), V3(0.7, 2.3, -0.1), V3(0.6, 2.38, -1.88), V3(0.4, 2.4, -1.88), eio(k), { ...LK.macro, fov: 34 });
      blit();
      const s = clamp((t - wk) / 0.3); if (s > 0) { const e = eob(s); star4(880, 560, 80 * e); star4(220, 760, 55 * e); star4(820, 1000, 45 * e); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wk, 'ding', { gain: 0.8 }); cue(wk + 0.1, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
