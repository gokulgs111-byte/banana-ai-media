// THE MOON IS NOT BIGGER WHEN IT RISES (Malayalam lane-A explainer, Tall Tale 3D look).
// Meenu and her Appooppan test the Moon illusion with a chickpea held at arm's length: the Moon is hidden by it low
// over the palms and again high in the night sky, so it is the same size. Same engine as the example story.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const D2R = Math.PI / 180;
const dirOf = (elev, az = 0) => V3(Math.sin(az * D2R) * Math.cos(elev * D2R), Math.sin(elev * D2R), -Math.cos(az * D2R) * Math.cos(elev * D2R));
const aim = (p, elev, az = 0) => p.clone().add(dirOf(elev, az).multiplyScalar(40));
const col = (h) => new THREE.Color(h);
const lc = (a, b, k) => col(a).lerp(col(b), clamp(k));
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';

const MOON_RAD = 4.2, MOON_D = 150;       // angular radius in degrees (cartoon-sized, the same in every shot) and distance
const ELEV_LOW = 15, ELEV_HIGH = 46, MOON_AZ = 3;

const LOOK = {
  meenu: { body: '#4FB3A9', hat: 'bow', hatCol: '#D8343F', hairCol: '#2A1E22', kid: true, extra: ['blush'] },
  appu: { body: '#EDE6D6', pattern: 'stripes', patCol: '#C9D6E8', neck: 'scarf', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'] },
};
const CHICK = (g, x, y) => {      // a chickpea held between the fingers (cartoon sized)
  g.fillStyle = '#D9A95C'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y - 18, 24, 21, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(x - 8, y - 26, 7, 5, 0, 0, 7); g.fill();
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
  [[0.25, -0.35, 0.1], [-0.2, -0.4, 0.25], [0.05, -0.45, -0.25]].forEach(([a, b, c]) => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), WD.mat({ color: '#6B4A2A' })); n.position.set(a, b, c); crown.add(n); });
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
  const LK = { field: { bloom: 0.4, aperture: 0.0008, maxblur: 0.006 }, pov: { bloom: 0.5, aperture: 0.0004, maxblur: 0.004 } };
  let lastChick = null;

  // ── the set: a Kerala yard at moonrise ───────────────────────────────
  const MD = WD.meadow(E, { sunset: true, fenceOn: false, treesOn: false });
  MD.sun.key.position.set(-7, 9, 9); MD.sun.key.target.position.set(0, 0, 0);
  Object.assign(MD.sun.key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 60 }); MD.sun.key.shadow.camera.updateProjectionMatrix();
  const skyMesh = MD.scene.children.find((o) => o.renderOrder === -10);
  const clouds = MD.scene.children.filter((o) => o.isSprite);
  clouds.forEach((c) => { const f = 230 / c.position.length(); c.position.multiplyScalar(f); c.scale.multiplyScalar(f); });
  const hemi = MD.sun.group.children.find((o) => o.isHemisphereLight);
  const house = PR.house({ wall: '#F4E3C4', roof: '#A8472F', door: '#3C6FB6' }); house.position.set(-7.5, 0, -9); house.rotation.y = 0.5; MD.scene.add(house);
  [[-4.2, -16, 6.4, 0.2, 1], [4.6, -17, 6.8, -0.18, 2], [-9, -24, 8, 0.12, 3], [10.5, -27, 8.5, -0.1, 4], [-1.5, -38, 8, 0.1, 5], [-13, -14, 6, 0.2, 6], [15, -16, 6.5, -0.2, 7]].forEach(([x, z, h, ln, sd]) => { const p = palm(h, ln, sd); p.position.set(x, 0, z); MD.scene.add(p); });
  const star = xmasStar(0.5); star.position.set(-1.9, 3.3, -4.0); MD.scene.add(star); const star2 = star.clone(); star2.position.set(-6.0, 3.1, -6.6); star2.scale.setScalar(1.3); MD.scene.add(star2);
  const starA = xmasStar(0.42); starA.scale.setScalar(0.42); starA.visible = false; MD.scene.add(starA);

  const stars = (() => {
    const n = 520, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * Math.PI * 2, e = (6 + rnd(i * 7.7) * 80) * D2R; pos.set([Math.sin(a) * Math.cos(e) * 330, Math.sin(e) * 330, -Math.cos(a) * Math.cos(e) * 330], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false }));
    p.renderOrder = -9; MD.scene.add(p); return p;
  })();

  const moonTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    const gr = g.createRadialGradient(256, 256, 0, 256, 256, 236); gr.addColorStop(0, '#FFFDF0'); gr.addColorStop(0.8, '#FFF3CF'); gr.addColorStop(1, '#F1DBA2');
    g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-atop'; g.filter = 'blur(7px)'; g.fillStyle = 'rgba(214,190,130,0.5)';
    [[190, 190, 62], [315, 235, 46], [235, 335, 74], [340, 150, 28], [160, 300, 34]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.filter = 'none'; g.strokeStyle = 'rgba(200,170,110,0.5)'; g.lineWidth = 5; [[300, 330, 22], [130, 230, 16], [370, 270, 14], [250, 120, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,240,200,0.9)'); gr.addColorStop(0.3, 'rgba(255,220,160,0.35)'); gr.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const MOON_R = MOON_D * Math.tan(MOON_RAD * D2R);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, color: '#FFD59A', toneMapped: false, fog: false, depthWrite: false }));
  moon.scale.set((MOON_R * 2) / 0.92, (MOON_R * 2) / 0.92, 1); MD.scene.add(moon);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFC890', toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.55 }));
  glow.scale.set(MOON_R * 6, MOON_R * 6, 1); MD.scene.add(glow);

  const chick = new THREE.Group();
  { const flat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), inkM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false });
    const dark = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), flat('#C9A262')); chick.add(dark);                         // shaded side
    const lit = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 3), flat('#EED6A2')); lit.position.set(-0.12, 0.12, 0.16); chick.add(lit);  // lit side
    chick.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.05, 3), inkM));
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 14), flat('#D9B878')); beak.position.set(0.52, 0.8, 0.1); beak.rotation.z = -0.8; chick.add(beak);
    const beakL = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.57, 14), inkM); beakL.position.copy(beak.position); beakL.rotation.copy(beak.rotation); chick.add(beakL);
    [[-0.45, 0.1, 0.9, 0.55], [0.1, -0.5, 0.86, 0.4], [0.5, -0.1, 0.84, 0.45]].forEach(([x, y, z, r]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.16 * r * 2, 0.018, 6, 14, Math.PI), flat('#B58E50')); w.position.set(x, y, z); w.rotation.z = x * 2; chick.add(w); }); }
  chick.visible = false; MD.scene.add(chick);

  const appu = new Toon({ ...LOOK.appu, extra: [...LOOK.appu.extra] }), meenu = new Toon({ ...LOOK.meenu, extra: [...LOOK.meenu.extra] }, { height: 1.32 });
  [appu, meenu].forEach((p) => MD.scene.add(p.group));
  const people = [appu, meenu];

  // p: 0 = sunset, 1 = night. elev: where the Moon is (degrees above the horizon)
  const setSky = (p, elev, az = MOON_AZ) => {
    const u = skyMesh.material.uniforms;
    u.top.value.copy(lc('#5A3FA0', '#070D2E', p)); u.hor.value.copy(lc('#FF9A62', '#2A2764', p * 1.25)); u.gnd.value.copy(lc('#FF9A62', '#14163A', p));
    MD.sun.key.color.copy(lc('#FFB27A', '#9DB0FF', p)); MD.sun.key.intensity = lerp(2.4, 1.15, p);
    hemi.color.copy(lc('#C9A6E0', '#6272C4', p)); hemi.groundColor.copy(lc('#6A4A3A', '#25253F', p)); hemi.intensity = lerp(1.0, 0.75, p);
    clouds.forEach((c) => { if (c !== moon && c !== glow) c.material.color.copy(lc('#FFB8A0', '#262A58', p)); });
    stars.material.opacity = clamp((p - 0.3) / 0.45);
    moon.position.copy(dirOf(elev, az).multiplyScalar(MOON_D)); glow.position.copy(moon.position);
    moon.material.color.copy(lc('#FFC27C', '#FFF8E6', p * 1.5)); glow.material.color.copy(lc('#FFB07A', '#BFD0FF', p * 1.3)); glow.material.opacity = lerp(0.85, 0.5, p);
    const tone = lc('#FFE4D4', '#B6C0EE', p); people.forEach((x) => x.tint(tone));
    star.visible = star2.visible = true;
  };

  const shoot = (people_, from, to, at, at2, k, look, focus) => {
    const fov = look.fov || 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); cam.updateMatrixWorld();
    people_.forEach((p) => p.face(cam));
    chick.visible = false; starA.visible = false; lastChick = null; if (look.pre) look.pre(cam);
    E.render(MD.scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  // a lantern star hung close to the lens (foreground), at screen position ndc (x, y)
  const anchorStar = (c, nx, ny, dist, t) => { const v = V3(nx, ny, 0.5).unproject(c).sub(c.position).normalize(); starA.position.copy(c.position).addScaledVector(v, dist); starA.lookAt(c.position); starA.rotation.z += Math.sin(t * 2) * 0.08; starA.visible = true; };
  // POV: the chickpea sits on the line from the camera to the Moon, hiding it exactly
  const pov = (k, from, to, o = {}) => {
    const dist = o.dist ?? 0.9, sc = o.scale ?? 1, wob = o.wob ?? 0, slide = o.slide ?? 1;
    const pre = (c) => {
      const dir = moon.position.clone().sub(c.position).normalize(), r = dist * Math.tan(MOON_RAD * D2R) * (o.fit ?? 1.07) * sc;
      chick.position.copy(c.position).addScaledVector(dir, dist); chick.position.x += Math.sin(wob * 9) * 0.006; chick.position.y += Math.cos(wob * 7) * 0.006;
      chick.position.addScaledVector(V3().setFromMatrixColumn(c.matrixWorld, 0), (1 - eo(slide)) * 3.8 * r); chick.position.y -= (1 - eo(slide)) * 1.6 * r;
      chick.scale.set(r, r * 0.92, r * 0.96); chick.rotation.set(0, 0, 0.12 + Math.sin(wob * 2.5) * 0.06); chick.visible = sc > 0.02;
      const pr = chick.position.clone().project(c); lastChick = { x: (pr.x * 0.5 + 0.5) * 1080, y: (1 - (pr.y * 0.5 + 0.5)) * 1920, r: (r / (dist * Math.tan(c.fov * D2R / 2))) * 960 };
    };
    people.forEach((q) => (q.group.visible = false));
    shoot([], from, to, moon.position, null, k, { ...LK.pov, fov: o.fov ?? 32, pre }, dist);
  };

  // ── 2D overlays ──────────────────────────────────────────────────────
  const hand = (pop = 1) => {      // two fingers pinching the chickpea, the arm coming in from the lower right
    if (!lastChick) return; const R = lastChick.r * 0.9 * Math.max(0.01, pop);
    ctx.save(); ctx.translate(lastChick.x, lastChick.y); ctx.rotate(0.85); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = '#EDE6D6'; ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(R * 2.2, -R * 0.62, R * 6, R * 1.24, R * 0.2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D9A27A'; ctx.beginPath(); ctx.roundRect(R * 1.15, -R * 0.54, R * 1.2, R * 1.08, R * 0.42); ctx.fill(); ctx.stroke();
    [[-0.3, -0.14], [0.32, 0.16]].forEach(([y0, y1]) => {
      ctx.strokeStyle = INK; ctx.lineWidth = R * 0.34 + 14; ctx.beginPath(); ctx.moveTo(R * 1.5, R * y0); ctx.lineTo(R * 0.8, R * y1); ctx.stroke();
      ctx.strokeStyle = '#D9A27A'; ctx.lineWidth = R * 0.34; ctx.beginPath(); ctx.moveTo(R * 1.5, R * y0); ctx.lineTo(R * 0.8, R * y1); ctx.stroke();
    });
    ctx.restore();
  };
  const star4 = (x, y, r, a = 1) => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, an = (i / 8) * Math.PI * 2 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const equalMoons = (k, t) => {
    const a = eob(clamp(k)), r = 150 * a;
    ctx.save(); ctx.globalAlpha = clamp(k * 4) * 0.92; ctx.fillStyle = 'rgba(8,10,40,0.7)'; ctx.beginPath(); ctx.roundRect(50, 380, 980, 560, 56); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = INK;
    // left: low moon, orange, palm silhouettes
    ctx.fillStyle = '#FFB86B'; ctx.beginPath(); ctx.arc(300, 650, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B3A22'; ctx.beginPath(); ctx.rect(120, 800 - 110 * a, 360, 110 * a); ctx.fill(); ctx.stroke();
    // right: high moon, pale, stars
    ctx.fillStyle = '#FFF4D6'; ctx.beginPath(); ctx.arc(780, 650, r, 0, 7); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(640 + rnd(i * 3) * 280, 450 + rnd(i * 5) * 90, 5, 0, 7); ctx.fill(); }
    // the equals sign
    const b = eob(clamp((k - 0.35) * 2.2)) * (1 + Math.sin(t * 6) * 0.03);
    ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 8; [-30, 30].forEach((dy) => { ctx.beginPath(); ctx.roundRect(540 - 60 * b, 650 + dy - 14 * b, 120 * b, 28 * b, 12); ctx.fill(); ctx.stroke(); });
    ctx.restore();
  };
  const brain = (cx, cy, s, t) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(Math.sin(t * 5) * 0.05); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = '#F6A9BE'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -105);
    ctx.bezierCurveTo(-60, -150, -170, -125, -165, -40); ctx.bezierCurveTo(-215, 0, -170, 92, -110, 86); ctx.bezierCurveTo(-90, 132, -20, 126, 0, 96);
    ctx.bezierCurveTo(20, 126, 90, 132, 110, 86); ctx.bezierCurveTo(170, 92, 215, 0, 165, -40); ctx.bezierCurveTo(170, -125, 60, -150, 0, -105); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#D9708C'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, -100); ctx.quadraticCurveTo(-14, -30, 6, 20); ctx.quadraticCurveTo(-8, 60, 0, 94); ctx.stroke();
    [[-110, -60, -50, -70], [-135, 10, -60, 0], [-95, 55, -40, 45], [110, -60, 50, -70], [135, 10, 60, 0], [95, 55, 40, 45]].forEach(([x0, y0, x1, y1]) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 - 28, x1, y1); ctx.stroke(); });
    ctx.restore();
  };
  const calendar = (cx, cy, s, rot) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-180, -194, 380, 420, 28); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 420, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 112, [28, 28, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 70px Inter, NotoML'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ഡിസംബർ', 0, -152);
    ctx.fillStyle = INK; ctx.font = '900 200px Inter'; ctx.fillText('23', 0, 8);
    ctx.fillStyle = '#FFF1C9'; ctx.beginPath(); ctx.arc(0, 150, 36, 0, 7); ctx.fill(); ctx.stroke();
    [-90, 90].forEach((x) => { ctx.fillStyle = '#C9C2B5'; ctx.beginPath(); ctx.arc(x, -210, 14, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.restore();
  };

  // ── shots ────────────────────────────────────────────────────────────
  const tChick0 = Wd('കടലമണി', 0);       // "chickpea" in the hook
  const place = () => { appu.at(-0.5, 0, 0); meenu.at(0.5, 0, 0.15); appu.group.visible = meenu.group.visible = true; };

  // 1a · hook: the giant moon over the palms, the family small in the yard
  { const st = 0;
    add({ id: 'S01', at: st, note: 'HOOK wide: giant orange moon between the palms, camera pushes in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0, ELEV_LOW); place();
      appu.set({ mood: 'neutral', look: [0.5, -0.6], blink: blink(t) }); meenu.set({ mood: 'happy', look: [0.5, -0.7], blink: blink(t, 1) });
      shoot(people, V3(0.3, 1.0, 8.0), V3(0.1, 1.15, 5.8), aim(V3(0, 1, 9), 12, 0), aim(V3(0, 1, 7), 13, 0), k, { ...LK.field, fov: 40 });
      blit();
    } });
    cue(0.05, 'whoosh', { gain: 0.5 }); }

  // 1b · "ഒരു കടലമണി കൊണ്ട്": the chickpea pops in front of the moon (teaser of the proof)
  { const st = tChick0 - 0.2;
    add({ id: 'S02', at: st, note: 'POV: a chickpea pops in front of the moon and hides it', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(0, ELEV_LOW);
      pov(k, V3(0, 1.45, 5.5), V3(0.05, 1.5, 5.2), { slide: clamp(lt / 0.5), wob: t });
      blit(); hand(1);
    } });
    cue(st + 0.08, 'pop', { gain: 0.9 }); cue(Wd('തെളിയിക്കാം', 0) - 0.05, 'sparkle', { gain: 0.5 }); }

  // 2 · "മീനു നോക്കുമ്പോൾ തെങ്ങുകൾക്കിടയിൽ ഒരു ഭീമൻ ചന്ദ്രൻ!"
  { const st = cut(1), wg = Wd('ഭീമൻ', 1);
    add({ id: 'S03', at: st, note: 'medium: Meenu gasps at the giant moon behind the palms; Appooppan beside her', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0, ELEV_LOW); place();
      appu.set({ mood: 'happy', look: [0.5, -0.7], blink: blink(t, 0.5), armL: [10, 8] });
      meenu.set({ mood: t > wg - 0.1 ? 'shock' : 'happy', look: [0.6, -0.8], blink: blink(t, 2), armL: [lerp(10, 40, eob(seg(t, wg - 0.3, wg))), 10], armR: [10, 10], bob: t > wg ? Math.sin((t - wg) * 20) * 3 * (1 - seg(t, wg, wg + 0.5)) : 0 });
      shoot(people, V3(1.0, 0.95, 6.4), V3(0.5, 1.05, 4.6), aim(V3(1, 1, 6), 7, 6), aim(V3(0.5, 1, 4), 9, 5), k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wg, 'boing', { gain: 0.6 }); }

  // 3 · "അപ്പൂപ്പൻ കൈ നീട്ടി, ഒരു കടലമണി പിടിച്ചു."
  { const st = cut(2), wa = Wd('നീട്ടി', 2), wc = Wd('കടലമണി', 2);
    add({ id: 'S04', at: st, note: 'Appooppan stretches out his arm and holds up a chickpea toward the moon', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0, ELEV_LOW); place(); appu.at(-0.3, 0, 0); meenu.at(0.75, 0, 0.1);
      const up = eob(seg(t, wa - 0.2, wa + 0.35));
      appu.set({ mood: 'proud', look: [0.5, -0.7], blink: blink(t), armR: [lerp(10, 148, up), lerp(8, 6, up)], holdR: t > wc - 0.3 ? CHICK : null, armL: [10, 8], v: t > wc - 0.3 ? 'c' : 'n', talk: talk(t, t < wc + 0.5) });
      meenu.set({ mood: 'happy', look: [-0.4, -0.5], blink: blink(t, 1.2), armR: [10, 10], armL: [10, 10] });
      shoot(people, V3(1.0, 1.35, 4.6), V3(0.7, 1.55, 3.6), V3(-0.1, 1.5, 0), V3(0.0, 1.9, 0), k, { ...LK.field, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wc - 0.05, 'pop', { gain: 0.7 }); }

  // 4 · "ചന്ദ്രൻ മുഴുവനും ആ കടലമണിക്ക് പിന്നിൽ ഒളിച്ചു!"
  { const st = cut(3), wh = Wd('ഒളിച്ചു', 3);
    add({ id: 'S05', at: st, note: 'POV: the whole moon hides behind the chickpea held between two fingers', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(0, ELEV_LOW);
      pov(k, V3(0, 1.45, 5.5), V3(-0.08, 1.52, 5.0), { wob: t, slide: clamp(lt / 0.55) });
      blit(); hand(1);
      const g = clamp((t - wh) / 0.25); if (g > 0 && g < 1 && lastChick) star4(lastChick.x + lastChick.r * 0.8, lastChick.y - lastChick.r * 0.8, 70 * eob(g), 1 - g * 0.3);
    } });
    cue(st, 'whoosh'); cue(wh, 'ding', { gain: 0.7 }); }

  // 5 · "കുറച്ച് കഴിഞ്ഞ് ചന്ദ്രൻ ഉയർന്നു." the moon climbs, the sky darkens
  const wSmall = Wd('ചെറുതായി', 4);
  { const st = cut(4);
    add({ id: 'S06', at: st, note: 'time-lapse: the moon climbs, sky goes from sunset to night, stars come out', draw(lt, d, t, blit) {
      const k = clamp(lt / d), p = eio(k); setSky(p, lerp(ELEV_LOW, ELEV_HIGH, eio(k)));
      place();
      appu.set({ mood: 'neutral', look: [0.5, lerp(-0.6, -1, k)], blink: blink(t), armR: [10, 8] }); meenu.set({ mood: 'happy', look: [0.5, lerp(-0.6, -1, k)], blink: blink(t, 1) });
      shoot(people, V3(0.2, 0.9, 9.5), V3(0.1, 1.0, 9.0), aim(V3(0, 1, 9), lerp(12, 26, eio(k)), 3), null, 0, { ...LK.field, fov: 56 });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.4 }); }

  // 6 · "ചെറുതായി തോന്നി." the moon looks small up there
  { const st = wSmall - 0.12;
    add({ id: 'S07', at: st, note: 'night wide: the moon looks small high up; Meenu shrugs', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(1, ELEV_HIGH); place();
      appu.set({ mood: 'neutral', look: [0.3, -1], blink: blink(t) }); meenu.set({ mood: 'worried', look: [0.3, -1], blink: blink(t, 1), armL: [60, 20] });
      shoot(people, V3(0.2, 1.0, 9.5), V3(0.3, 1.1, 8.6), aim(V3(0, 1, 9), 24, 3), aim(V3(0, 1, 8), 26, 3), k, { ...LK.field, fov: 60 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // 7 · "അപ്പൂപ്പൻ വീണ്ടും കടലമണി പിടിച്ചു."
  { const st = cut(5), wc = Wd('കടലമണി', 5);
    add({ id: 'S08', at: st, note: 'night medium: Appooppan holds the chickpea up again', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(1, ELEV_HIGH); place(); appu.at(-0.3, 0, 0); meenu.at(0.75, 0, 0.1);
      const up = eob(seg(t, st + 0.05, st + 0.5));
      appu.set({ mood: 'proud', look: [0.4, -1], blink: blink(t), armR: [lerp(10, 150, up), 6], holdR: CHICK, armL: [10, 8], v: 'c', talk: talk(t, t < wc + 0.5) });
      meenu.set({ mood: 'happy', look: [-0.2, -1], blink: blink(t, 1.2), armR: [10, 10], armL: [10, 10] });
      shoot(people, V3(1.0, 1.3, 4.6), V3(0.7, 1.45, 3.7), V3(-0.1, 1.5, 0), V3(0.0, 2.0, 0), k, { ...LK.field, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wc - 0.05, 'pop', { gain: 0.6 }); }

  // 8 · "അതേ വലിപ്പം!" the chickpea hides the high moon too
  { const st = cut(6);
    add({ id: 'S09', at: st, note: 'POV night: the chickpea hides the high moon exactly the same way', draw(lt, d, t, blit) {
      const k = clamp(lt / d); setSky(1, ELEV_HIGH);
      pov(k, V3(0, 1.45, 5.5), V3(-0.06, 1.5, 5.1), { wob: t, slide: clamp(lt / 0.45) });
      blit(); hand(1);
      const g = clamp((t - Wd('വലിപ്പം', 6)) / 0.25); if (g > 0 && lastChick) star4(lastChick.x + lastChick.r * 0.8, lastChick.y - lastChick.r * 0.8, 70 * eob(g));
    } });
    cue(st, 'whoosh'); cue(Wd('അതേ', 6), 'boing', { gain: 0.7 }); cue(Wd('വലിപ്പം', 6), 'ding', { gain: 0.7 }); }

  // 9 · "ചന്ദ്രൻ മാറിയില്ല." two equal moons
  { const st = cut(7), wm = Wd('മാറിയില്ല', 7);
    add({ id: 'S10', at: st, note: 'two equal moons, the low orange one and the high pale one, with an equals sign', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(1, ELEV_HIGH); place();
      appu.set({ mood: 'smug', look: [0.2, -0.6], blink: blink(t) }); meenu.set({ mood: 'happy', look: [0, -0.5], blink: blink(t, 1) });
      shoot(people, V3(0.2, 1.0, 9.0), V3(0.2, 1.1, 8.2), aim(V3(0, 1, 9), 24, 3), aim(V3(0, 1, 8), 26, 3), k, { ...LK.field, fov: 60 });
      blit(); equalMoons(clamp((t - st) / 0.55), t);
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'pop', { gain: 0.8 }); cue(wm, 'tock', { gain: 0.8 }); }

  // 10 · "തലച്ചോർ കാണിക്കുന്ന മായക്കാഴ്ചയാണിത്." the brain's trick
  { const st = Wd('തലച്ചോർ', 7) - 0.15, wb = Wd('തലച്ചോർ', 7);
    add({ id: 'S11', at: st, note: 'close-up Meenu, a cartoon brain pops over her head, sparkles', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(1, ELEV_HIGH); place(); meenu.at(0, 0, 0); appu.group.visible = false; star.visible = star2.visible = false;
      meenu.set({ mood: t > wb + 0.1 ? 'dizzy' : 'shock', look: [0, -0.4], blink: t > wb + 0.1 ? 0 : blink(t), armL: [30, 10], armR: [30, 10], bob: Math.sin(t * 8) * 2 });
      shoot(people, V3(0.25, 0.85, 3.4), V3(0.1, 0.95, 2.5), V3(0, 1.05, 0), V3(0, 1.2, 0), k, { ...LK.field, fov: 44 });
      blit();
      const pop = eob(clamp((t - wb) / 0.3)); if (pop > 0) { brain(540, 520, 1.55 * pop, t); [[300, 330, 50], [790, 300, 44], [840, 560, 38], [250, 600, 34]].forEach(([x, y, r], i) => star4(x, y + Math.sin(t * 6 + i) * 8, r * pop)); }
    } });
    cue(st, 'whoosh'); cue(wb, 'boing', { gain: 0.6 }); cue(wb + 0.1, 'sparkle', { gain: 0.5 }); }

  // 11a · "ഡിസംബർ ഇരുപത്തിമൂന്നിന്" the date
  const wYear = Wd('ഈ', 8);
  { const st = cut(8), wd = Wd('ഡിസംബർ', 8);
    add({ id: 'S12', at: st, note: 'sunset yard with the star lantern; a calendar page DEC 23 slaps in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.1, 12); place(); appu.at(-0.9, 0, 0); meenu.at(0.2, 0, 0.1);
      appu.set({ mood: 'happy', look: [0.5, -0.4], blink: blink(t) }); meenu.set({ mood: 'happy', look: [0.3, -0.4], blink: blink(t, 1.3), armL: [20, 10] });
      shoot(people, V3(0.2, 1.3, 7.0), V3(0.0, 1.4, 5.6), aim(V3(0, 1.4, 6), 10, -1), aim(V3(0, 1.4, 5), 12, 0), k, { ...LK.field, fov: 46, pre: (c) => anchorStar(c, -0.62, 0.55, 3.0, t) });
      blit();
      const a = clamp((t - wd + 0.05) / 0.35); if (a > 0) calendar(800, 560, 1.15 * eob(a), lerp(0.4, 0.08, eo(a)) + Math.sin(t * 3) * 0.02);
    } });
    cue(st, 'whoosh'); cue(wd, 'stamp', { gain: 0.9 }); cue(wd + 0.1, 'slam', { gain: 0.4 }); }

  // 11b · "ഈ വർഷത്തെ അവസാന പൗർണമി ഉദിക്കും." the last full moon of the year rises
  { const st = wYear - 0.08;
    add({ id: 'S13', at: st, note: 'big golden moon rising over the palms, star lantern in the foreground, slow push', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0.06, lerp(6, 14, k)); place(); appu.group.visible = meenu.group.visible = false;
      shoot(people, V3(-0.6, 1.2, 5.2), V3(0.1, 1.4, 3.0), aim(V3(0, 1, 5), 8, 2), aim(V3(0, 1, 3), 13, 3), k, { ...LK.field, fov: 38, bloom: 0.55, pre: (c) => anchorStar(c, -0.6, 0.5, 2.6, t) });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'sparkle', { gain: 0.6 }); }

  // 12a · "ഒരു കടലമണി എടുത്തോളൂ." both of them hold up a chickpea
  { const st = cut(9), wc = Wd('കടലമണി', 9);
    add({ id: 'S14', at: st, note: 'Meenu and Appooppan hold chickpeas up to the moon, smiling', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0, ELEV_LOW); place(); appu.at(-0.5, 0, 0); meenu.at(0.6, 0, 0.1);
      const up = eob(seg(t, st + 0.05, st + 0.45));
      appu.set({ mood: 'laugh', look: [0.5, -0.7], blink: blink(t), armR: [lerp(10, 146, up), 6], holdR: CHICK, v: 'c', armL: [10, 8] });
      meenu.set({ mood: 'happy', look: [0.5, -0.7], blink: blink(t, 1), armL: [10, 8], armR: [lerp(10, 148, up), 6], holdR: CHICK, v: 'c' });
      shoot(people, V3(0.9, 1.2, 5.6), V3(0.5, 1.3, 4.5), V3(0.0, 1.5, 0), V3(0.1, 1.9, 0), k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wc, 'pop', { gain: 0.7 }); }

  // 12b · "ഉദിക്കുമ്പോൾ ചന്ദ്രൻ വലുതാകുന്നില്ല!" back to the opening picture, sparkles on the last word
  { const st = Wd('ഉദിക്കുമ്പോൾ', 9) - 0.12, wv = Wd('വലുതാകുന്നില്ല', 9);
    add({ id: 'S15', at: st, note: 'LOOP: wide moon over the palms (as the opening), sparkles on the last word', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setSky(0, ELEV_LOW); place(); appu.at(-0.5, 0, 0); meenu.at(0.5, 0, 0.15);
      appu.set({ mood: 'happy', look: [0.5, -0.6], blink: blink(t), armR: [146, 6], holdR: CHICK, v: 'c' }); meenu.set({ mood: 'laugh', look: [0.5, -0.7], blink: blink(t, 1), armR: [148, 6], holdR: CHICK, v: 'c', armL: [10, 8] });
      shoot(people, V3(0.1, 1.15, 5.8), V3(0.3, 1.0, 8.0), aim(V3(0, 1, 7), 13, 0), aim(V3(0, 1, 9), 12, 0), k, { ...LK.field, fov: 40 });
      blit();
      const s = clamp((t - wv) / 0.3); if (s > 0) { const e = eob(s); star4(870, 470, 80 * e, 1); star4(250, 640, 55 * e, 1); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wv, 'ding', { gain: 0.8 }); cue(wv + 0.1, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
