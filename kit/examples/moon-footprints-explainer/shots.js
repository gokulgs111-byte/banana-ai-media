// FOOTPRINTS ON THE MOON (English lane-A explainer, Tall Tale 3D look).
// Ruby leaves a boot print in the mud and rain + wind wipe it out by tomorrow; on the Moon (no air, no weather) Gene Cernan's
// Apollo 17 prints from 1972 are still there: a spacecraft can see the paths, only tiny fast space rocks wear them down, over millions of years.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { Toon } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const D2R = Math.PI / 180;
const dirOf = (elev, az = 0) => V3(Math.sin(az * D2R) * Math.cos(elev * D2R), Math.sin(elev * D2R), -Math.cos(az * D2R) * Math.cos(elev * D2R));
const aim = (p, elev, az = 0) => p.clone().add(dirOf(elev, az).multiplyScalar(40));
const col = (h) => new THREE.Color(h);
const lc = (a, b, k) => col(a).lerp(col(b), clamp(k));
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';

const mkTex = (w, h, draw, rep) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
};
const glowTex = mkTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,240,210,0.55)'); gr.addColorStop(1, 'rgba(255,230,190,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
// a cartoon outline: a slightly bigger black back-faced copy
const inked = (mesh, s = 1.06) => { const o = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false })); o.scale.setScalar(s); mesh.add(o); return mesh; };

// ── boot print decal ────────────────────────────────────────────────────
function printTex(inner, rim, treads = true) {
  return mkTex(256, 512, (g) => {
    const shape = () => {                                  // a boot sole: wide ball, narrow arch, round heel
      g.beginPath(); g.moveTo(128, 30);
      g.bezierCurveTo(200, 30, 224, 105, 216, 180); g.bezierCurveTo(210, 240, 172, 282, 170, 330);
      g.bezierCurveTo(168, 372, 194, 392, 190, 436); g.bezierCurveTo(186, 480, 150, 486, 128, 486);
      g.bezierCurveTo(100, 486, 68, 476, 66, 432); g.bezierCurveTo(64, 390, 90, 368, 92, 326);
      g.bezierCurveTo(96, 270, 36, 240, 34, 170); g.bezierCurveTo(32, 80, 66, 30, 128, 30); g.closePath();
    };
    g.lineJoin = 'round';
    shape(); g.strokeStyle = INK; g.lineWidth = 26; g.stroke(); g.fillStyle = INK; g.fill();
    shape(); g.strokeStyle = rim; g.lineWidth = 15; g.stroke(); g.fillStyle = rim; g.fill();
    g.save(); g.translate(5, 7); shape(); g.fillStyle = inner; g.fill(); g.restore();
    if (!treads) return;
    g.fillStyle = 'rgba(0,0,0,0.22)';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.roundRect(62, 70 + i * 31, 132, 13, 6); g.fill(); }
    for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(90, 366 + i * 27, 80, 12, 6); g.fill(); }
  });
}
const TEX_MOONPRINT = printTex('#575149', '#E7E1D3'), TEX_MUDPRINT = printTex('#3D2410', '#9A6A3E'), TEX_WATER = printTex('#6FA8E6', '#EAF4FF', false);
function makePrint(tex, len = 0.5, opacity = 1) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(len / 2, len), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, toneMapped: false, opacity }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.012; g.add(m); g.mat = m.material; return g;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LK = { field: { bloom: 0.35, aperture: 0.0009, maxblur: 0.006 }, moon: { bloom: 0.45, aperture: 0.0007, maxblur: 0.005 } };
  const scr = (v) => { const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * 1080, y: (1 - (p.y * 0.5 + 0.5)) * 1920 }; };
  const shoot = (scene, ppl, from, to, at, at2, k, look = {}, focus) => {
    const fov = look.fov || 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); if (look.shake) cam.position.add(look.shake);
    const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); cam.updateMatrixWorld();
    ppl.forEach((p) => p.face(cam));
    if (look.pre) look.pre(cam);
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };

  // ══ the MEADOW (Ruby, mud, rain, wind) ═══════════════════════════════
  const MD = WD.meadow(E, { sunset: false, flowers: false, fenceOn: true, treesOn: true });
  { // small flowers and grass tufts, kept clear of the mud patch
    const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.035, 0), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 900), tf = new THREE.InstancedMesh(new THREE.ConeGeometry(0.02, 0.13, 3), WD.mat({ color: '#5DA83E' }), 2600), m4 = new THREE.Matrix4();
    for (let i = 0; i < 900; i++) { const a = rnd(i) * 6.28, r = 2.0 + rnd(i * 3.3) * 15; m4.makeTranslation(0.45 + Math.cos(a) * r, 0.06, 0.1 + Math.sin(a) * r); fl.setMatrixAt(i, m4); fl.setColorAt(i, col(['#F2D23A', '#F29BB5', '#FFFFFF', '#B98ACF', '#F28C4A'][i % 5])); }
    for (let i = 0; i < 2600; i++) { const a = rnd(i * 1.7) * 6.28, r = 1.9 + rnd(i * 5.1) * 14; m4.makeTranslation(0.45 + Math.cos(a) * r, 0.06, 0.1 + Math.sin(a) * r); tf.setMatrixAt(i, m4); }
    MD.scene.add(fl, tf);
  }
  MD.sun.key.position.set(5, 9, 6); MD.sun.key.target.position.set(0.4, 0, 0.2);
  Object.assign(MD.sun.key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 40 }); MD.sun.key.shadow.camera.updateProjectionMatrix();
  const mSky = MD.scene.children.find((o) => o.renderOrder === -10), mClouds = MD.scene.children.filter((o) => o.isSprite);
  const mHemi = MD.sun.group.children.find((o) => o.isHemisphereLight);
  const mud = new THREE.Mesh(new THREE.CircleGeometry(1.55, 56), WD.mat({ map: WD.T.dirt('#6E4A2A', [1.5, 1.5], false), roughness: 1 }));
  mud.rotation.x = -Math.PI / 2; mud.position.set(0.45, 0.011, 0.1); mud.receiveShadow = true; MD.scene.add(mud);
  const mudRim = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.72, 56), new THREE.MeshBasicMaterial({ color: '#4E3219', transparent: true, opacity: 0.55, toneMapped: false, depthWrite: false }));
  mudRim.rotation.x = -Math.PI / 2; mudRim.position.set(0.45, 0.013, 0.1); MD.scene.add(mudRim);
  const RP = V3(0.55, 0, 0.3);                                                         // where Ruby's print is
  const mudPrint = makePrint(TEX_MUDPRINT, 0.5); mudPrint.position.copy(RP); mudPrint.rotation.y = 0.35; MD.scene.add(mudPrint);
  const puddle = makePrint(TEX_WATER, 0.5); puddle.position.copy(RP); puddle.position.y = 0.004; puddle.rotation.y = 0.35; MD.scene.add(puddle);
  const ruby = new Toon({ body: '#F2C230', pattern: 'plain', hat: 'beanie', hatCol: '#D8343F', band: '#F4EFE4', kid: true, extra: ['blush', 'freckles'] }, { height: 1.32 });
  MD.scene.add(ruby.group);
  // rain: slim streaks that always face the camera
  const RAIN_N = 420, rain = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.008, 0.45), new THREE.MeshBasicMaterial({ color: '#E2EEFF', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false }), RAIN_N);
  rain.frustumCulled = false; MD.scene.add(rain);
  const LEAF_N = 70, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), LEAF_N);
  leaves.frustumCulled = false; MD.scene.add(leaves);
  ['#E8A23A', '#C9622D', '#8DBB44', '#F2D23A', '#B5472B'].forEach((c, i) => { for (let k = i; k < LEAF_N; k += 5) leaves.setColorAt(k, col(c)); });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _qz = new THREE.Quaternion();
  const fx = { w: 0, rain: 0, wind: 0, t: 0 };
  const meadowFx = (c) => {
    for (let i = 0; i < RAIN_N; i++) {
      const h = 4.6, y = ((rnd(i * 2.3) * h - fx.t * 8.5) % h + h) % h;
      _p.set(-3.5 + rnd(i * 1.3) * 9 + y * 0.12, y, -2.5 + rnd(i * 4.1) * 7.5);
      const on = i / RAIN_N < fx.rain && _p.distanceTo(c.position) > 1.5; _s.setScalar(on ? 1 : 0);
      _qz.setFromAxisAngle(V3(0, 0, 1), 0.12 + fx.wind * 0.3); _q.copy(c.quaternion).multiply(_qz); _m.compose(_p, _q, _s); rain.setMatrixAt(i, _m);
    }
    rain.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < LEAF_N; i++) {
      const on = i / LEAF_N < fx.wind, sp = 4 + rnd(i * 3.1) * 4, x = -7 + ((rnd(i * 1.9) * 16 + fx.t * sp) % 16);
      _p.set(x, 0.25 + rnd(i * 5.5) * 1.5 + Math.sin(fx.t * 4 + i) * 0.25, -1.5 + rnd(i * 7.7) * 4.5); _s.setScalar(on ? 1 : 0);
      _e.set(fx.t * 5 + i, fx.t * 3 + i * 0.7, fx.t * 7); _q.setFromEuler(_e); _m.compose(_p, _q, _s); leaves.setMatrixAt(i, _m);
    }
    leaves.instanceMatrix.needsUpdate = true; leaves.instanceColor.needsUpdate = true;
  };
  const setWeather = (w) => {      // 0 = sunny, 1 = stormy
    const u = mSky.material.uniforms;
    u.top.value.copy(lc('#3D8EE0', '#46557A', w)); u.hor.value.copy(lc('#CBEAF8', '#8794AB', w)); u.gnd.value.copy(lc('#CBEAF8', '#8794AB', w));
    MD.sun.key.intensity = lerp(2.6, 0.7, w); mHemi.intensity = lerp(1.25, 0.9, w);
    mClouds.forEach((c) => c.material.color.copy(lc('#FFFFFF', '#6F7A92', w)));
    ruby.tint(lc('#FFFFFF', '#C3CBDD', w));
  };
  const meadow = (o = {}) => {       // every meadow shot starts from this
    fx.t = o.t ?? 0; fx.rain = o.rain ?? 0; fx.wind = o.wind ?? 0; setWeather(o.w ?? 0);
    mudPrint.mat.opacity = o.print ?? 0; mudPrint.visible = (o.print ?? 0) > 0.01;
    puddle.mat.opacity = o.water ?? 0; puddle.visible = (o.water ?? 0) > 0.01;
    const sc = o.pscale ?? 1; mudPrint.scale.set(sc, 1, sc); puddle.scale.set(sc * (o.wscale ?? 1), 1, sc * (o.wscale ?? 1));
    ruby.group.visible = o.ruby !== false;
  };

  // ══ the MOON ═════════════════════════════════════════════════════════
  const MOON = new THREE.Scene(); MOON.background = col('#04050D');
  MOON.environment = E.envMap; MOON.environmentIntensity = 0.12;
  const sunM = new THREE.DirectionalLight('#FFF4E2', 3.4); sunM.position.set(-9, 5.2, 4.5); sunM.target.position.set(0, 0, 0); sunM.castShadow = true;
  sunM.shadow.mapSize.set(1024, 1024); sunM.shadow.bias = -0.0005; sunM.shadow.normalBias = 0.02; sunM.shadow.radius = 4;
  Object.assign(sunM.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.1, far: 40 }); sunM.shadow.camera.updateProjectionMatrix();
  MOON.add(sunM, sunM.target, new THREE.HemisphereLight('#7E8DD0', '#2A2830', 0.42));
  const regTex = mkTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#A9A49C'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = rnd(i * 3.3) > 0.5 ? 'rgba(112,107,100,0.2)' : 'rgba(214,209,199,0.2)'; g.beginPath(); g.ellipse(rnd(i * 1.7) * w, rnd(i * 2.9) * h, 40 + rnd(i * 5) * 110, 30 + rnd(i * 6) * 80, rnd(i) * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 5600; i++) { g.fillStyle = rnd(i * 1.1) > 0.5 ? `rgba(92,88,82,${0.22 + rnd(i * 2.2) * 0.4})` : `rgba(228,223,213,${0.22 + rnd(i * 2.2) * 0.4})`; g.beginPath(); g.arc(rnd(i * 3.7) * w, rnd(i * 5.1) * h, 1 + rnd(i * 7.3) * 3.2, 0, 7); g.fill(); }
    for (let i = 0; i < 130; i++) { const x = rnd(i * 9.1) * w, y = rnd(i * 4.4) * h, r = 3 + rnd(i * 2.6) * 7; g.fillStyle = '#6F6A62'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#CFCAC0'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.35, r * 0.7, 0, 7); g.fill(); }
    for (let i = 0; i < 16; i++) { const x = rnd(i * 12.3) * w, y = rnd(i * 8.8) * h, r = 14 + rnd(i * 3.3) * 26; g.fillStyle = 'rgba(110,105,98,0.55)'; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(232,227,217,0.7)'; g.lineWidth = 4; g.beginPath(); g.arc(x - 2, y - 2, r + 3, Math.PI * 0.9, Math.PI * 1.75); g.stroke(); }
  }, [70, 70]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshStandardMaterial({ map: regTex, roughness: 1, metalness: 0 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; MOON.add(ground);
  const craterTex = mkTex(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 20, 128, 128, 126); gr.addColorStop(0, 'rgba(92,88,82,0.85)'); gr.addColorStop(0.72, 'rgba(120,115,108,0.7)'); gr.addColorStop(0.84, 'rgba(226,221,211,0.9)'); gr.addColorStop(1, 'rgba(226,221,211,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  });
  const craterMat = () => new THREE.MeshBasicMaterial({ map: craterTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, toneMapped: false });
  [[-14, -22, 6], [18, -30, 9], [-30, -48, 14], [34, -60, 18], [6, -90, 22], [-52, -80, 20], [60, -34, 8], [-20, 18, 5], [24, 22, 6], [-60, -20, 12]].forEach(([x, z, r], i) => {
    const c = new THREE.Mesh(new THREE.CircleGeometry(r, 48), craterMat()); c.rotation.x = -Math.PI / 2; c.position.set(x, 0.002 + i * 0.0004, z); MOON.add(c);
  });
  for (let i = 0; i < 16; i++) {      // low grey hills on the horizon
    const a = (i / 16) * Math.PI * 2 + 0.2, d = 210 + rnd(i * 3.3) * 40, h = 6 + rnd(i * 5.1) * 9, w = 40 + rnd(i * 2.2) * 40;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), new THREE.MeshStandardMaterial({ color: '#86817A', roughness: 1 })); hill.scale.set(w, h, w * 0.8);
    hill.position.set(Math.sin(a) * d, -h * 0.2, -Math.cos(a) * d); MOON.add(hill);
  }
  const rocksG = new THREE.Group(); MOON.add(rocksG);
  [[-1.4, 0.2, -1.6, 0.18], [1.9, 0.1, -0.7, 0.12], [-2.8, 0.15, 0.4, 0.22], [2.6, 0.2, 1.6, 0.16], [-0.8, 0.1, 1.9, 0.09], [0.9, 0.1, -2.6, 0.2], [-4.4, 0.3, -2.2, 0.38], [5.6, 0.25, -1.6, 0.3]].forEach(([x, y, z, s], i) => {
    const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#8B857B', roughness: 1, flatShading: true })); r.scale.set(s, s * 0.7, s * 0.9); r.position.set(x, s * 0.3, z); r.rotation.y = i; r.castShadow = r.receiveShadow = true; rocksG.add(r);
  });
  const mkStars = (scene, n = 700) => {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * Math.PI * 2, e = (1 + rnd(i * 7.7) * 85) * D2R; pos.set([Math.sin(a) * Math.cos(e) * 320, Math.sin(e) * 320, -Math.cos(a) * Math.cos(e) * 320], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, fog: false, toneMapped: false })); p.renderOrder = -9; scene.add(p);
  };
  mkStars(MOON);
  const earthTex = mkTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5BA8EE'); gr.addColorStop(0.5, '#2F7BD6'); gr.addColorStop(1, '#5BA8EE'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const blob = (x, y, rx, ry, c, rot) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); };
    for (let k = -1; k <= 1; k++) { const o = k * w; blob(150 + o, 200, 110, 70, '#4FAE4C', 0.4); blob(190 + o, 280, 60, 90, '#6DBB4A', -0.3); blob(420 + o, 170, 90, 120, '#5FB04D', 0.2); blob(450 + o, 260, 60, 50, '#D7BC6C', 0); blob(640 + o, 190, 150, 80, '#58AA49', -0.2); blob(740 + o, 270, 70, 50, '#D7BC6C', 0.5); blob(880 + o, 330, 70, 40, '#5FB04D', 0); }
    g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.85; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 30, w, 30); g.globalAlpha = 0.78;
    for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(rnd(i * 4.4) * w, 60 + rnd(i * 2.2) * (h - 120), 40 + rnd(i * 8) * 90, 10 + rnd(i * 5) * 20, (rnd(i * 9) - 0.5) * 0.7, 0, 7); g.fill(); }
  });
  const EARTH_ANG = 6, EARTH_D = 190, EARTH_R = EARTH_D * Math.tan(EARTH_ANG * D2R);
  const mkEarth = (scene, pos) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R, 48, 32), new THREE.MeshBasicMaterial({ map: earthTex, toneMapped: false, fog: false })); e.position.copy(pos);
    const ol = new THREE.Mesh(new THREE.SphereGeometry(EARTH_R * 1.025, 48, 32), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false })); e.add(ol);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#8FC4FF', toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5 })); gl.scale.set(EARTH_R * 4, EARTH_R * 4, 1); e.add(gl);
    scene.add(e); return e;
  };
  const earth = mkEarth(MOON, dirOf(17, 0).multiplyScalar(EARTH_D)); earth.rotation.y = 2.2; earth.rotation.z = 0.25;

  const moonPrint = makePrint(TEX_MOONPRINT, 0.5); MOON.add(moonPrint);
  const walkPrints = Array.from({ length: 12 }, (_, k) => { const p = makePrint(TEX_MOONPRINT, 0.5); p.rotation.y = -Math.PI / 2 + (k % 2 ? 0.08 : -0.08); MOON.add(p); return p; });

  // astronaut (Gene Cernan)
  const astro = new Toon({ body: '#F4F4F7', pattern: 'plain', hat: 'helmet', pack: true, extra: ['blush'] }, { height: 1.75 }); MOON.add(astro.group);

  // lunar module (cartoon): gold descent stage on legs + silver ascent stage with a flame
  const lander = (() => {
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', roughness: 0.45, metalness: 0.25 }), silver = new THREE.MeshStandardMaterial({ color: '#DADBE1', roughness: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: '#2A2A36', roughness: 0.7 });
    const desc = new THREE.Group(); g.add(desc);
    const d1 = inked(new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 0.95, 8), gold)); d1.position.y = 1.5; d1.castShadow = true; desc.add(d1);
    [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([sx, sz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 6), silver); leg.position.set(sx * 1.55, 0.8, sz * 1.1); leg.rotation.z = sx * -0.45; leg.rotation.x = sz * 0.3; leg.castShadow = true; desc.add(leg);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.07, 14), silver); pad.position.set(sx * 1.95, 0.04, sz * 1.5); pad.castShadow = true; desc.add(pad);
    });
    const asc = new THREE.Group(); asc.position.y = 2.0; g.add(asc);
    const a1 = inked(new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 1.45, 6), silver)); a1.position.y = 0.72; a1.castShadow = true; asc.add(a1);
    const a2 = inked(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.0, 0.5, 6), gold)); a2.position.y = 1.7; a2.castShadow = true; asc.add(a2);
    [-0.42, 0.42].forEach((x) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.3, 3), dark); w.position.set(x, 0.95, 1.06); w.rotation.z = Math.PI / 2; asc.add(w); });
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), silver); dish.position.set(0.1, 2.0, 0); dish.rotation.x = -0.5; asc.add(dish);
    const flame = new THREE.Group(); flame.position.y = 0;
    const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.2, 14), new THREE.MeshBasicMaterial({ color: '#FFB347', toneMapped: false, transparent: true, opacity: 0.95 })); f1.rotation.x = Math.PI; f1.position.y = -1.1; flame.add(f1);
    const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.5, 12), new THREE.MeshBasicMaterial({ color: '#FFF3C4', toneMapped: false })); f2.rotation.x = Math.PI; f2.position.y = -0.75; flame.add(f2);
    asc.add(flame);
    g.asc = asc; g.flame = flame; g.position.set(3.6, 0, -3.2); g.rotation.y = -0.5; MOON.add(g); return g;
  })();

  // micro-meteoroid impacts: a fast rock with a streak, a flash, a dust fan and a small crater
  const hitG = new THREE.Group(); MOON.add(hitG);
  const HITS = Array.from({ length: 9 }, () => {
    const h = { rock: new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), new THREE.MeshStandardMaterial({ color: '#6F695F', roughness: 1, flatShading: true })) };
    h.rock.castShadow = true; inked(h.rock, 1.12);
    h.trail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 1.1, 8), new THREE.MeshBasicMaterial({ color: '#FFE2A0', transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    h.flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFF1CC', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    h.crater = new THREE.Mesh(new THREE.CircleGeometry(1, 28), craterMat()); h.crater.rotation.x = -Math.PI / 2;
    h.dust = Array.from({ length: 22 }, (_, k) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.015, 0), new THREE.MeshBasicMaterial({ color: '#CFC9BB', toneMapped: false })); m.userData = { a: rnd(k * 2.7) * 6.28, s: 0.5 + rnd(k * 4.1) * 1.0, up: 0.5 + rnd(k * 5.3) * 0.9 }; return m; });
    hitG.add(h.rock, h.trail, h.flash, h.crater, ...h.dust); return h;
  });
  const hideHits = () => HITS.forEach((h) => { h.rock.visible = h.trail.visible = h.flash.visible = h.crater.visible = false; h.dust.forEach((m) => (m.visible = false)); });
  const _from = V3(0, 0, 0);
  // slot, film time t, hit time, impact point B, direction FROM the impact point back toward where the rock came from, approach distance
  const hit = (slot, t, tHit, B, dir, far = 3.2, dur = 0.26) => {
    const h = HITS[slot], f = (t - (tHit - dur)) / dur, dt = t - tHit, d = dir.clone().normalize();
    const fl = f > 0 && f < 1; h.rock.visible = fl; h.trail.visible = fl;
    if (fl) { _from.copy(B).addScaledVector(d, far * (1 - f)); h.rock.position.copy(_from); h.rock.rotation.set(f * 9, f * 7, 0);
      h.trail.position.copy(_from).addScaledVector(d, 0.55); h.trail.quaternion.setFromUnitVectors(V3(0, 1, 0), d); }
    const fe = dt >= 0 && dt < 0.22; h.flash.visible = fe; if (fe) { h.flash.position.set(B.x, B.y + 0.04, B.z); const s = 0.25 + dt * 4.5; h.flash.scale.set(s, s, 1); h.flash.material.opacity = 1 - dt / 0.22; }
    h.crater.visible = dt >= 0; if (dt >= 0) { const r = 0.05 + 0.09 * eo(clamp(dt / 0.25)); h.crater.scale.set(r, r, 1); h.crater.position.set(B.x, 0.005 + slot * 0.0006, B.z); }
    h.dust.forEach((m) => { const u = m.userData, on = dt >= 0 && dt < 1.1; const y = B.y + 0.02 + u.up * dt - 1.3 * dt * dt; m.visible = on && y > 0.012;
      if (m.visible) { m.position.set(B.x + Math.cos(u.a) * u.s * dt * 0.8, y, B.z + Math.sin(u.a) * u.s * dt * 0.8); m.scale.setScalar(1 - dt / 1.3); } });
  };
  const moon = (o = {}) => {        // every moon shot starts from this
    hideHits(); moonPrint.visible = o.print !== false; moonPrint.position.set(0, 0, 0); moonPrint.rotation.y = 0.12;
    walkPrints.forEach((p) => (p.visible = false)); astro.group.visible = false;
    lander.asc.position.y = 2.0; lander.flame.visible = false; lander.visible = o.lander !== false;
    sunM.position.set(-9, 5.2, 4.5); earth.visible = true;
  };

  // ══ ORBIT (the spacecraft over the Moon) ═════════════════════════════
  const ORB = new THREE.Scene(); ORB.background = col('#04050D'); mkStars(ORB, 600);
  const sunO = new THREE.DirectionalLight('#FFF4E2', 3.2); sunO.position.set(-8, 7, 6); ORB.add(sunO, new THREE.HemisphereLight('#7E8DD0', '#2A2830', 0.5));
  const orbTex = (() => { const t = regTex.clone(); t.repeat.set(5, 3); t.needsUpdate = true; return t; })();
  const orb = new THREE.Mesh(new THREE.SphereGeometry(26, 72, 48), new THREE.MeshStandardMaterial({ map: orbTex, roughness: 1 })); orb.position.set(0, -31, -6); orb.rotation.x = Math.PI / 2; orb.rotation.y = 0.6; ORB.add(orb);
  const earthO = mkEarth(ORB, V3(46, 34, -130)); earthO.scale.setScalar(0.55); earthO.rotation.y = 2.2;
  const lro = (() => {
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: '#D9A93A', roughness: 0.45, metalness: 0.3 }), silver = new THREE.MeshStandardMaterial({ color: '#E1E2E8', roughness: 0.55 });
    const body = inked(new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.7, 1.15), silver)); g.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.25, 1.2), gold); band.position.y = -0.18; g.add(band);
    const panelTex = mkTex(256, 128, (c, w, h) => { c.fillStyle = '#2B5AA8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8DB7F0'; c.lineWidth = 3; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const panel = inked(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 1.3), new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.4, metalness: 0.2 })), 1.04); panel.position.set(2.45, 0.05, 0); g.add(panel);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), silver); arm.rotation.z = Math.PI / 2; arm.position.set(0.85, 0.05, 0); g.add(arm);
    const dish = inked(new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#F4F4F8', roughness: 0.5, side: THREE.DoubleSide })), 1.05); dish.position.set(-0.1, 0.62, -0.1); dish.rotation.x = -0.7; g.add(dish);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 12), new THREE.MeshStandardMaterial({ color: '#2A2A36', roughness: 0.5 })); lens.position.set(-0.1, -0.52, 0.2); g.add(lens);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.75, 3.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#BFE0FF', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); beam.position.set(-0.1, -2.3, 0.2); g.add(beam); g.beam = beam;
    g.scale.setScalar(0.9); ORB.add(g); return g;
  })();

  // ── 2D overlays ──────────────────────────────────────────────────────
  const star4 = (x, y, r, a = 1, c = '#FFE27A') => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, an = (i / 8) * Math.PI * 2 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const sparkles = (cx, cy, k, t, R = 200) => { [[-1, -0.6, 62], [0.9, -0.9, 48], [1.1, 0.2, 38], [-0.7, 0.5, 34], [0.1, -1.2, 40]].forEach(([dx, dy, r], i) => star4(cx + dx * R, cy + dy * R + Math.sin(t * 6 + i) * 8, r * eob(clamp(k * 1.4 - i * 0.12)), clamp(2 - k * 1.2, 0, 1))); };
  const icon = (kind, cx, cy, s) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(12,16,52,0.78)'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 8;
    if (kind === 'wind') {
      [[-70, -46, 70], [-80, 0, 90], [-60, 46, 60]].forEach(([x, y, l]) => { ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y); ctx.arc(x + l, y - 22, 22, Math.PI / 2, -Math.PI * 0.9, true); ctx.stroke(); ctx.strokeStyle = '#E8F1FF'; ctx.lineWidth = 12; ctx.stroke(); });
    } else if (kind === 'rain') {
      ctx.beginPath(); ctx.arc(-40, -20, 42, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(0, -52, 52, Math.PI, Math.PI * 2); ctx.arc(50, -20, 40, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6FB2FF'; [[-50, 30], [0, 52], [50, 30]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y - 26); ctx.quadraticCurveTo(x + 22, y + 6, x, y + 22); ctx.quadraticCurveTo(x - 22, y + 6, x, y - 26); ctx.fill(); ctx.stroke(); });
    } else {
      ctx.fillStyle = '#FFD84A'; ctx.beginPath(); ctx.arc(34, -42, 40, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-40, 12, 40, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(8, -20, 50, Math.PI, Math.PI * 2); ctx.arc(52, 14, 36, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  };
  const noSign = (cx, cy, s, k) => {   // red circle + slash that draws on
    if (k <= 0) return; const e = eob(clamp(k)); ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 0, 138, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-98, -98); ctx.lineTo(-98 + 196 * e, -98 + 196 * e); ctx.stroke();
    ctx.strokeStyle = '#E8333F'; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(0, 0, 138, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-98, -98); ctx.lineTo(-98 + 196 * e, -98 + 196 * e); ctx.stroke(); ctx.restore();
  };
  const calendar = (cx, cy, s, rot) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-180, -194, 380, 440, 28); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 440, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 112, [28, 28, 0, 0]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 74px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DEC', 0, -152);
    ctx.fillStyle = INK; ctx.font = '900 200px Inter'; ctx.fillText('14', 0, -4); ctx.font = '900 84px Inter'; ctx.fillStyle = '#4A4F7A'; ctx.fillText('1972', 0, 150);
    [-90, 90].forEach((x) => { ctx.fillStyle = '#C9C2B5'; ctx.beginPath(); ctx.arc(x, -210, 14, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.restore();
  };
  const photoCard = (cx, cy, s, rot, t, k) => {   // a made-up "photo from orbit": two tracks, a lander dot and dotted footpaths
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.beginPath(); ctx.roundRect(-380 + 14, -330 + 18, 760, 700, 34); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-380, -330, 760, 700, 34); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-345, -295, 690, 570, 18); ctx.clip();
    ctx.fillStyle = '#8F8B84'; ctx.fillRect(-345, -295, 690, 570);
    for (let i = 0; i < 700; i++) { ctx.fillStyle = rnd(i * 1.3) > 0.5 ? 'rgba(60,58,54,0.4)' : 'rgba(210,206,196,0.35)'; ctx.beginPath(); ctx.arc(-345 + rnd(i * 3.1) * 690, -295 + rnd(i * 5.3) * 570, 1 + rnd(i * 7) * 3, 0, 7); ctx.fill(); }
    [[-230, -170, 56], [200, -210, 40], [235, 150, 70], [-250, 170, 34]].forEach(([x, y, r]) => { ctx.fillStyle = 'rgba(70,67,62,0.5)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(225,221,211,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x - 3, y - 3, r + 3, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke(); });
    const draw = clamp((k - 0.15) * 1.6);
    ctx.strokeStyle = 'rgba(40,38,36,0.8)'; ctx.lineWidth = 7;   // rover tracks: two near-parallel loops
    [-8, 8].forEach((o) => { ctx.beginPath(); ctx.moveTo(-90, 10 + o); ctx.bezierCurveTo(-30, -150 + o, 150, -170 + o, 220, -60 + o); ctx.bezierCurveTo(260, 40 + o, 110, 120 + o, -20, 70 + o); ctx.stroke(); });
    ctx.setLineDash([2, 16]); ctx.lineWidth = 9; ctx.strokeStyle = '#2C2A28';
    ctx.beginPath(); ctx.moveTo(-100, 20); ctx.lineTo(-100 + 170 * draw, 20 + 90 * draw); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-100, 20); ctx.bezierCurveTo(-180, -60, -170, -120, -100 - 60 * draw, -120 * draw); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#E8B63A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-128, -2, 56, 50, 8); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = INK; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SEEN FROM ORBIT', 0, 320);
    const a = eob(clamp((k - 0.45) * 2.2)); if (a > 0) { ctx.save(); ctx.translate(150, -240); ctx.scale(a, a); ctx.rotate(-0.05); ctx.fillStyle = '#FFD84A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-150, -34, 300, 68, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 40px Inter'; ctx.fillText('FOOTPATHS', 0, 3); ctx.restore(); }
    ctx.restore();
  };
  const speedLines = (t, a = 1) => {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const y0 = 120 + rnd(i * 2.3) * 1000, x0 = ((rnd(i * 5.1) * 1400 - t * 3200 * (0.6 + rnd(i) * 0.6)) % 1400 + 1400) % 1400 - 160; ctx.beginPath(); ctx.moveTo(x0, y0 + x0 * 0.12); ctx.lineTo(x0 + 130 + rnd(i * 9) * 140, y0 + (x0 + 200) * 0.12); ctx.stroke(); }
    ctx.restore();
  };

  // ── shots ────────────────────────────────────────────────────────────
  const W0 = (w, i) => Wd(w, i);

  // 1a · hook: the print and Earth over a grey plain, camera pushes in
  { const st = 0;
    add({ id: 'S01a', at: st, note: 'HOOK: a clean boot print on the Moon, Earth hanging in the black sky, slow push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      shoot(MOON, [], V3(0.3, 1.1, 1.2), V3(0.45, 0.5, 2.9), V3(0, 0.02, 0), V3(0.35, 0.95, -0.2), k, { ...LK.moon, fov: 52 });
      blit();
    } });
    cue(0.05, 'whoosh', { gain: 0.5 }); }
  // 1b · "are still there." close on the print
  { const st = W0('are', 0) - 0.08;
    add({ id: 'S01b', at: st, note: 'close-up on the print, sparkles on "still there"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      shoot(MOON, [], V3(0.42, 0.34, 1.35), V3(0.12, 0.24, 0.95), V3(0, 0.0, 0.0), V3(0, 0.0, -0.02), k, { ...LK.moon, fov: 46 });
      blit();
      const k2 = clamp((t - W0('still', 0)) / 0.55); if (k2 > 0) { const p = scr(V3(0, 0.1, 0)); sparkles(p.x, p.y - 40, k2, t, 260); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(W0('still', 0), 'sparkle', { gain: 0.6 }); }

  // 2a · Ruby walks up to the mud
  { const st = cut(1);
    add({ id: 'S02a', at: st, note: 'sunny meadow: Ruby in a yellow raincoat walks up to a mud patch', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); meadow({ t }); const wk = clamp(lt / 0.95);
      ruby.at(lerp(-1.7, -0.05, eo(wk)), 0, 0.5); ruby.set({ mood: 'happy', look: [0.6, 0.2], blink: blink(t), legs: wk < 1 ? 'walk' : 'stand', phase: t * 11, armL: [14 + Math.sin(t * 11) * 10, 8], armR: [14 - Math.sin(t * 11) * 10, 8] });
      shoot(MD.scene, [ruby], V3(0.3, 1.0, 5.4), V3(0.6, 0.9, 4.2), V3(0.3, 0.75, 0), V3(0.5, 0.5, 0.2), k, { ...LK.field, fov: 42, pre: meadowFx });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }
  // 2b · "mud and leaves a perfect print." Ruby jumps in, steps back, the print is there
  { const st = W0('mud', 1) - 0.1, tp = W0('leaves', 1);
    add({ id: 'S02b', at: st, note: 'Ruby jumps into the mud, steps back: a perfect boot print is left', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const pk = clamp((t - tp) / 0.22);
      meadow({ t, print: eob(pk), pscale: 0.6 + 0.4 * eob(pk) }); const jump = seg(t, st + 0.1, tp), back = eo(seg(t, tp + 0.15, tp + 0.9));
      ruby.at(lerp(0.0, -0.4, back), Math.sin(clamp(jump) * Math.PI) * 0.35 * (1 - pk), lerp(0.4, 0.5, back)); ruby.set({ mood: back > 0.4 ? 'proud' : 'happy', look: [0.5, back > 0.4 ? 0.4 : 0.2], blink: blink(t, 1), legs: jump > 0 && jump < 1 ? 'jump' : 'stand', armL: [back > 0.4 ? 20 : 120, 20], armR: [back > 0.4 ? 20 : 120, 20] });
      shoot(MD.scene, [ruby], V3(0.25, 0.95, 3.7), V3(1.0, 0.55, 1.55), V3(0.15, 0.6, 0.3), V3(0.5, 0.0, 0.3), k, { ...LK.field, fov: 50, pre: meadowFx });
      blit();
      if (pk > 0.5) { const p = scr(V3(RP.x, 0.1, RP.z)); sparkles(p.x + 40, p.y - 60, clamp((t - tp - 0.1) / 0.6), t, 230); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tp, 'plop', { gain: 0.9 }); cue(W0('perfect', 1), 'sparkle', { gain: 0.5 }); }

  // 3a · "Rain fills it in."
  { const st = cut(2), wr = W0('rain', 2);
    add({ id: 'S03a', at: st, note: 'sky goes grey, rain streaks fall, the print fills with water', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), w = eo(seg(t, st, st + 0.45)), wa = seg(t, wr, W0('in', 2) + 0.15);
      meadow({ t, w, rain: eo(seg(t, st + 0.05, st + 0.5)), print: 1 - 0.4 * wa, water: wa * 0.95, wscale: 1.05 });
      ruby.at(-0.55, 0, 0.55); ruby.set({ mood: 'worried', look: [0.6, 0.4], blink: blink(t), sweat: 1, armL: [14, 8], armR: [14, 8] });
      shoot(MD.scene, [ruby], V3(1.3, 1.5, 1.7), V3(0.85, 0.95, 1.0), V3(0.4, 0.4, 0.3), V3(RP.x, 0.0, RP.z), k, { ...LK.field, fov: 46, pre: meadowFx });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wr, 'bubbles', { gain: 0.5 }); }
  // 3b · "Wind scuffs it away."
  { const st = W0('wind', 2) - 0.1;
    add({ id: 'S03b', at: st, note: 'wind: leaves race past, Ruby leans, the print is scuffed out', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), sc = eio(seg(t, st + 0.25, st + 1.35));
      meadow({ t, w: 1 - 0.25 * sc, rain: 0.55 * (1 - sc), wind: eo(seg(t, st, st + 0.35)), print: (1 - sc) * 0.6, water: 0.95 * (1 - sc), pscale: 1 + 0.25 * sc, wscale: 1 + 0.5 * sc });
      ruby.at(-0.15, 0, 0.7); ruby.set({ mood: 'shock', look: [0.8, 0.2], blink: 0, lean: 10 + Math.sin(t * 14) * 2, armL: [30, 30], armR: [30, 30] });
      shoot(MD.scene, [ruby], V3(-0.3, 0.8, 2.9), V3(0.5, 0.65, 2.3), V3(0.2, 0.5, 0.3), V3(RP.x, 0.1, RP.z), k, { ...LK.field, fov: 46, pre: meadowFx });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(st + 0.1, 'slide', { gain: 0.5, dur: 1.2 }); }

  // 4 · "By tomorrow, it's gone."
  { const st = cut(3), wg = W0('gone', 3);
    add({ id: 'S04', at: st, note: 'next morning, sunny: the mud is smooth, Ruby shrugs at the empty spot', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); meadow({ t });
      const sh = eob(seg(t, wg - 0.2, wg + 0.15));
      ruby.at(0.2, 0, 0.9); ruby.set({ mood: t > wg - 0.1 ? 'sad' : 'neutral', look: [0.3, 0.7], blink: blink(t, 0.4), armL: [lerp(14, 55, sh), lerp(8, 100, sh)], armR: [lerp(14, 55, sh), lerp(8, 100, sh)] });
      shoot(MD.scene, [ruby], V3(0.9, 1.15, 4.4), V3(0.5, 1.0, 3.2), V3(0.3, 0.6, 0), V3(0.35, 0.55, 0.3), k, { ...LK.field, fov: 42, pre: meadowFx });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wg - 0.05, 'boing', { gain: 0.5 }); }

  // 5 · "But the Moon has almost no air,"
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'back on the Moon: black sky, Earth, a lonely print; camera cranes down and in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      shoot(MOON, [], V3(-1.3, 1.5, 3.6), V3(0.1, 0.45, 2.0), aim(V3(0.3, 0.7, 0), 3, 8), aim(V3(0, 0.0, 0), -4, 0), k, { ...LK.moon, fov: 48 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); }

  // 6 · "so no wind, no rain, no weather."
  { const st = cut(5), w1 = W0('wind', 5), w2 = W0('rain', 5), w3 = W0('weather', 5);
    add({ id: 'S06', at: st, note: 'Moon landscape drifts; three icons (wind, rain, weather) get crossed out in turn', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      shoot(MOON, [], V3(1.1, 0.6, 2.8), V3(-0.6, 0.5, 2.4), V3(0.1, 0.15, 0), V3(0.0, 0.1, 0), k, { ...LK.moon, fov: 50 });
      blit();
      [['wind', w1, 195], ['rain', w2, 540], ['weather', w3, 885]].forEach(([kind, tw, x]) => {
        const a = clamp((t - tw + 0.1) / 0.3); if (a <= 0) return; const s = 0.94 * eob(a), y = 600;
        icon(kind, x, y, s); noSign(x, y, s, (t - tw - 0.12) / 0.3);
      });
    } });
    cue(st, 'whoosh', { gain: 0.5 }); [w1, w2, w3].forEach((tw) => { cue(tw - 0.05, 'pop', { gain: 0.7 }); cue(tw + 0.15, 'slam', { gain: 0.45 }); }); }

  // 7 · "Gene Cernan took the last steps there,"
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'Cernan in his space suit bounds across the dust, a boot print appears at every step', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ print: false });
      const P0 = V3(-1.0, 0, -1.9), P1 = V3(0.5, 0, 1.5), dirW = P1.clone().sub(P0), len = dirW.length(), dn = dirW.clone().normalize(), nrm = V3(dn.z, 0, -dn.x), head = Math.atan2(-dn.x, -dn.z);
      const u = eio(clamp(lt / (d - 0.05))), s = u * len, pos = P0.clone().addScaledVector(dn, s);
      walkPrints.forEach((p, i) => { const sp = 0.62 * (i + 1), vis = sp < s - 0.2 && sp < len; p.visible = vis; const q = P0.clone().addScaledVector(dn, sp).addScaledVector(nrm, i % 2 ? 0.13 : -0.13); p.position.set(q.x, 0, q.z); p.rotation.y = head; const sc = (vis ? 0.9 + 0.6 * eob(clamp((s - 0.2 - sp) / 0.35)) : 0.9); p.scale.set(sc, 1, sc); });
      astro.group.visible = true; astro.at(pos.x, Math.abs(Math.sin(t * 5.2)) * 0.12, pos.z); astro.set({ mood: 'happy', look: [0.2, 0.1], blink: blink(t, 0.7), legs: 'walk', phase: t * 5.2, armL: [18 + Math.sin(t * 5.2) * 22, 10], armR: [18 - Math.sin(t * 5.2) * 22, 10], bob: Math.sin(t * 10.4) * 3 });
      shoot(MOON, [astro], V3(1.9, 0.95, 4.0), V3(1.5, 0.85, 3.7), V3(-0.4, 0.6, -0.6), V3(0.1, 0.75, 0.4), k, { ...LK.moon, fov: 48 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(st + 0.25 + i * 0.37, 'tock', { gain: 0.35 }); }

  // 8a · "then lifted off on" the lander fires
  { const st = cut(7), wl = W0('lifted', 7);
    add({ id: 'S08a', at: st, note: 'low camera: the gold lunar module fires its engine and the top half lifts off', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ print: false }); const tau = Math.max(0, t - (wl - 0.05));
      lander.asc.position.y = 2.0 + 1.1 * tau * tau; lander.flame.visible = tau > 0; lander.flame.scale.set(1, 0.5 + Math.abs(Math.sin(t * 40)) * 0.3, 1);
      shoot(MOON, [], V3(1.0, 0.5, 2.3), V3(1.5, 0.45, 1.6), V3(3.5, 1.7, -3.2), V3(3.5, 2.2, -3.2), k, { ...LK.moon, fov: 52 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wl - 0.05, 'zip', { gain: 0.6 }); }
  // 8b · "December fourteenth, nineteen seventy-two" the calendar and the climb
  { const st = W0('December', 7) - 0.45, wd = W0('December', 7), wy = W0('nineteen', 7);
    add({ id: 'S08b', at: st, note: 'the ascent stage climbs toward Earth; calendar DEC 14 1972 slaps in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ print: false }); const tau = Math.max(0, t - (W0('lifted', 7) - 0.05));
      lander.asc.position.y = 2.0 + 1.1 * tau * tau; lander.flame.visible = true; lander.flame.scale.set(1, 0.5 + Math.abs(Math.sin(t * 40)) * 0.3, 1);
      const ly = lander.asc.position.y;
      shoot(MOON, [], V3(1.8, 0.7, 3.4), V3(2.2, 1.8, 3.8), V3(3.5, 2.6, -3.2), V3(3.4, ly * 0.9 + 1, -3.2), k, { ...LK.moon, fov: 54 });
      blit();
      const a = clamp((t - wd + 0.05) / 0.35); if (a > 0) calendar(815, 470, 1.0 * eob(a), lerp(0.4, 0.07, eo(a)) + Math.sin(t * 3) * 0.02);
      const b = clamp((t - wy) / 0.25); if (b > 0 && b < 1) star4(980, 330, 70 * eob(b), 1 - b * 0.3);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wd, 'stamp', { gain: 0.9 }); cue(wy, 'ding', { gain: 0.6 }); }

  // 9a · "A spacecraft circling the Moon"
  { const st = cut(8);
    add({ id: 'S09a', at: st, note: 'a cartoon orbiter glides over the curved grey Moon, Earth far behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const u = clamp(lt / d);
      lro.position.set(lerp(-0.9, 0.4, u), lerp(0.1, 0.3, u), 0); lro.rotation.set(0.2, lerp(-0.3, 0.25, u), 0.05); lro.beam.visible = true;
      shoot(ORB, [], V3(0.1, 2.6, 7.2), V3(-0.7, 1.9, 5.6), V3(0.4, 0.2, 0), V3(0.3, 0.0, 0), k, { ...LK.moon, fov: 50 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.3, 'slide', { gain: 0.35, dur: 1.5 }); }
  // 9b · "can still see the paths he walked." the photo card
  { const st = W0('see', 8) - 0.25, ws = W0('see', 8), wp = W0('paths', 8);
    add({ id: 'S09b', at: st, note: 'orbiter beams down; a photo card pops up showing the lander, tracks and dotted footpaths', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const u = clamp((t - (st - 2.0)) / 2.4);
      lro.position.set(lerp(0.4, 1.6, u), 0.3, 0); lro.rotation.set(0.2, 0.25, 0.05); lro.beam.visible = true;
      shoot(ORB, [], V3(-0.8, 2.2, 6.2), V3(-0.1, 1.8, 5.4), V3(1.0, 0.1, 0), V3(1.1, -0.1, 0), k, { ...LK.moon, fov: 50 });
      blit();
      const a = clamp((t - ws + 0.1) / 0.35); if (a > 0) photoCard(500, 640, 0.9 * eob(a), lerp(-0.12, -0.03, eo(a)) + Math.sin(t * 2) * 0.008, t, clamp((t - ws) / 1.7));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(ws - 0.05, 'pop', { gain: 0.8 }); cue(wp, 'ding', { gain: 0.6 }); }

  // 10 · "Mostly tiny space rocks wear them down,"
  const impacts10 = [[0.15, 0.0, -0.45], [-0.35, 0.0, 0.15], [0.5, 0.0, 0.5]], tImp10 = [W0('tiny', 9) + 0.12, W0('rocks', 9) + 0.12, W0('down', 9) + 0.02];
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'close on the print: tiny rocks smack into the dust beside it, tiny puffs and craters', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      impacts10.forEach((B, i) => hit(i, t, tImp10[i], V3(...B), V3(-0.5 + i * 0.4, 0.7, -0.6 + i * 0.3)));
      shoot(MOON, [], V3(0.9, 0.42, 1.55), V3(0.55, 0.32, 1.2), V3(0.05, 0.0, 0.0), V3(0.0, 0.05, -0.05), k, { ...LK.moon, fov: 48 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); tImp10.forEach((ti) => cue(ti, 'thud', { gain: 0.7 })); }

  // 11 · "hitting at tens of thousands of miles an hour."
  const impacts11 = [[0.55, 0, -0.2], [-0.5, 0, -0.5], [0.1, 0, 0.55], [-0.6, 0, 0.35], [0.7, 0, 0.45], [-0.15, 0, -0.75], [0.35, 0, -0.55]];
  const wTens = W0('tens', 10);
  const tImp11 = [wTens - 0.55, wTens - 0.2, wTens + 0.15, wTens + 0.5, wTens + 0.85, wTens + 1.2, wTens + 1.55];
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'rocks streak in much faster, speed lines, a big 45,000+ MPH label slams in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      const sh = V3(0, 0, 0); impacts11.forEach((B, i) => { hit(i, t, tImp11[i], V3(...B), V3(-0.8 + (i % 3) * 0.7, 0.55, -0.9 + (i % 2) * 1.2), 4.5, 0.16); const dd = t - tImp11[i]; if (dd >= 0 && dd < 0.2) sh.add(V3((rnd(i) - 0.5) * 0.03 * (1 - dd / 0.2), (rnd(i + 3) - 0.5) * 0.03 * (1 - dd / 0.2), 0)); });
      shoot(MOON, [], V3(-0.3, 0.55, 1.7), V3(0.5, 0.4, 1.5), V3(0.1, 0.0, 0.0), V3(0.1, 0.0, 0.0), k, { ...LK.moon, fov: 50, shake: sh });
      blit();
      speedLines(t, 0.7);
      const a = clamp((t - wTens + 0.05) / 0.3); if (a > 0) { bigText('45,000+', 540, 560, 205, '#FFE27A', -0.05, eob(a)); bigText('MILES PER HOUR', 540, 740, 84, '#FFFFFF', -0.05, eob(clamp((t - wTens - 0.1) / 0.3))); }
    } });
    cue(st, 'whoosh', { gain: 0.6 }); tImp11.forEach((ti) => cue(ti, 'thud', { gain: 0.5 })); cue(wTens, 'slam', { gain: 0.8 }); }

  // 12 · "That could take millions of years."
  { const st = cut(11), wm = W0('millions', 11);
    add({ id: 'S12', at: st, note: 'time-lapse: the sun races round the print, shadows spin, the print stays; a counter of million years ticks up', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      const a = 2.4 + lt * 7.5; sunM.position.set(Math.cos(a) * 9, 5.2, Math.sin(a) * 9);
      shoot(MOON, [], V3(0.75, 0.55, 1.5), V3(0.35, 0.34, 1.0), V3(0.0, 0.0, 0.0), V3(0, 0.0, 0.0), k, { ...LK.moon, fov: 48 });
      blit();
      const n = Math.min(5, 1 + Math.floor(Math.max(0, t - wm + 0.1) / 0.36)); const a2 = clamp((t - wm + 0.1) / 0.25); if (a2 > 0) { const bump = 1 + 0.15 * Math.max(0, 1 - ((t - wm + 0.1) % 0.36) / 0.12);
        bigText(`${n} MILLION`, 540, 560, 150, '#FFE27A', -0.04, eob(a2) * bump); bigText('YEARS LATER', 540, 710, 84, '#FFFFFF', -0.04, eob(a2)); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.15, 'slide', { gain: 0.5, dur: 1.8 }); for (let i = 0; i < 5; i++) cue(wm - 0.1 + i * 0.36, 'tock', { gain: 0.45 }); }

  // 13 · "Ruby's print lasted a day."
  { const st = cut(12), wd = W0('day', 12);
    add({ id: 'S13', at: st, note: 'back in the meadow: Ruby holds up one finger beside the smooth mud, a 1 DAY sticker pops', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); meadow({ t });
      const up = eob(seg(t, W0('lasted', 12) - 0.15, wd));
      ruby.at(0.3, 0, 0.8); ruby.set({ mood: 'tired', look: [0.2, 0.6], blink: blink(t, 0.2), armR: [lerp(14, 150, up), 8], armL: [14, 8] });
      shoot(MD.scene, [ruby], V3(1.2, 1.0, 4.2), V3(0.7, 0.95, 3.2), V3(0.3, 0.7, 0), V3(0.3, 0.9, 0), k, { ...LK.field, fov: 40, pre: meadowFx });
      blit();
      const b = clamp((t - wd + 0.05) / 0.3); if (b > 0) { ctx.save(); ctx.translate(780, 470); ctx.rotate(0.1); ctx.scale(eob(b) * 1.35, eob(b) * 1.35); ctx.fillStyle = '#FFD84A'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-190, -75, 380, 150, 30); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.font = '900 100px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1 DAY', 0, 6); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wd - 0.05, 'pop', { gain: 0.8 }); }

  // 14 · "Cernan's is still there." LOOP: the opening picture again
  { const st = cut(13), wsl = W0('still', 13);
    add({ id: 'S14', at: st, note: 'LOOP: the opening shot, print + Earth; sparkles on "still there"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); moon({ lander: false });
      shoot(MOON, [], V3(0.45, 0.5, 2.9), V3(0.3, 1.1, 1.2), V3(0.35, 0.95, -0.2), V3(0, 0.02, 0), k, { ...LK.moon, fov: 52 });
      blit();
      const b = clamp((t - wsl) / 0.5); if (b > 0) { const p = scr(V3(0, 0.1, 0)); sparkles(p.x, p.y - 60, b, t, 330); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wsl, 'sparkle', { gain: 0.8 }); cue(wsl + 0.15, 'ding', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
