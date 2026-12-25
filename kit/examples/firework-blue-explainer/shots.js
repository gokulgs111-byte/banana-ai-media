// WHY BLUE IS THE HARDEST COLOUR IN NEW YEAR FIREWORKS: Malayalam lane-A explainer, Tall Tale 3D look.
// Nandu and his big sister Chechi watch a New Year's Eve fireworks show from a Kerala beach at night.
// Fireworks = additive particle bursts (pure function of film time), element tiles (Sr, Na, Ba, Cu), an atom diagram
// (heat lifts an electron, it falls back and gives out light) and a heat gauge with a narrow blue zone. Engine = the example story's.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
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
const RED = '#FF3B3B', YEL = '#FFD23A', GRN = '#3DFF7A', BLU = '#3D8BFF', WHT = '#EAF2FF';

const LOOK = {
  nandu: { body: '#E8743B', hat: 'cap', hatCol: '#2B5FA8', neck: 'scarf', neckCol: '#F4EFE4', extra: ['blush'], kid: true },
  chechi: { body: '#7A4FB3', hat: 'bun', hatCol: '#2A1F2E', neck: 'scarf', neckCol: '#F2C230', extra: ['blush', 'glasses'] },
};

// a coconut palm: curved trunk + a crown of drooping fronds
function palm(h = 9, lean = 0.25, seed = 1) {
  const g = new THREE.Group(), tm = WD.mat({ color: '#6E5238' }), segs = 9;
  let x = 0, y = 0;
  for (let i = 0; i < segs; i++) {
    const len = h / segs, dx = lean * len * (0.6 + i * 0.12), t0 = i / segs, t1 = (i + 1) / segs;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * (1 - t1 * 0.4), 0.2 * (1 - t0 * 0.4), Math.hypot(dx, len) * 1.04, 8), tm);
    m.position.set(x + dx / 2, y + len / 2, 0); m.rotation.z = -Math.atan2(dx, len); m.castShadow = true; g.add(m); x += dx; y += len;
  }
  const crown = new THREE.Group(); crown.position.set(x, y, 0); g.add(crown);
  const lm = WD.mat({ color: '#2F7A3A', side: THREE.DoubleSide });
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

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LK = { wide: { bloom: 0.5, bloomThreshold: 0.9, aperture: 0.0005, maxblur: 0.004 }, med: { bloom: 0.5, bloomThreshold: 0.9, aperture: 0.0012, maxblur: 0.007 } };

  // ── the set: a Kerala beach at night ─────────────────────────────────
  const MD = WD.meadow(E, { sunset: true, fenceOn: false, treesOn: false, flowers: false });
  MD.sun.key.position.set(-5, 9, 7); MD.sun.key.target.position.set(0, 0, -3);
  Object.assign(MD.sun.key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 60 }); MD.sun.key.shadow.camera.updateProjectionMatrix();
  MD.scene.children.forEach((o) => {
    if (o.isSprite) o.visible = false;
    else if (o.isMesh && o.geometry && (o.geometry.type === 'PlaneGeometry' || o.geometry.type === 'CircleGeometry')) o.visible = false;
    else if (o.isGroup && o.children[0] && o.children[0].isMesh && o.children[0].geometry.type === 'SphereGeometry') o.visible = false;
  });
  const skyMesh = MD.scene.children.find((o) => o.renderOrder === -10);
  const hemi = MD.sun.group.children.find((o) => o.isHemisphereLight);
  MD.sun.rim.intensity = 0.1;

  const sand = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), WD.mat({ map: WD.T.dirt('#D9C08C', [40, 12], false), color: '#FFFFFF' }));
  sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0, -6); sand.receiveShadow = true; MD.scene.add(sand);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(200, 4), WD.mat({ color: '#7C6A4C' })); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.004, -32); MD.scene.add(wet);
  const seaTex = WD.canvasTex('sea-streaks', 512, 512, (g, w, h) => {
    g.fillStyle = '#0C2B4D'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(130,180,240,${0.05 + rnd(i) * 0.12})`; g.fillRect(rnd(i * 2.3) * w, rnd(i * 5.7) * h, 30 + rnd(i * 1.9) * 90, 2 + rnd(i * 9.1) * 3); }
  }, [60, 70]);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1200, 800), WD.mat({ map: seaTex, color: '#9FB4D8', roughness: 0.45 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, -430); MD.scene.add(sea);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(200, 0.7), new THREE.MeshBasicMaterial({ color: '#DCEBFF', transparent: true, opacity: 0.5, depthWrite: false }));
  foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.03, -34.2); MD.scene.add(foam);

  [[-6.2, -8.5, 7.2, 0.2, 1], [6.8, -9.5, 7.8, -0.18, 2], [-12, -14, 8.2, 0.12, 3], [12.5, -15, 8.8, -0.1, 4], [-4.2, -20, 7.5, 0.1, 5], [4.6, -22, 8, -0.1, 6], [-9.5, -4.5, 6.4, 0.2, 7], [10, -4.2, 6.8, -0.2, 8], [-17, -9, 7.5, 0.15, 9], [18, -10, 8, -0.12, 10]]
    .forEach(([x, z, h, ln, sd]) => { const p = palm(h, ln, sd); p.position.set(x, 0, z); MD.scene.add(p); });
  // a beach lantern near the kids (warm, soft)
  const lantern = new THREE.PointLight('#FFC58A', 0.9, 9, 1.6); lantern.position.set(0.3, 2.3, -1.2); MD.scene.add(lantern);
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const stars = (() => {
    const n = 520, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd(i * 3.1) * Math.PI * 2, e = (6 + rnd(i * 7.7) * 80) * D2R; pos.set([Math.sin(a) * Math.cos(e) * 330, Math.sin(e) * 330, -Math.cos(a) * Math.cos(e) * 330], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.8, depthWrite: false, fog: false, toneMapped: false }));
    p.renderOrder = -9; MD.scene.add(p); return p;
  })();
  // the launch barge far out at sea, with two warm lanterns
  const barge = new THREE.Mesh(new THREE.BoxGeometry(14, 1.6, 3.4), WD.mat({ color: '#1B2233' })); barge.position.set(0, 0.5, -102); MD.scene.add(barge);
  [-5, 5].forEach((x) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFB866', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9 })); s.position.set(x, 2.1, -100.5); s.scale.set(3, 3, 1); MD.scene.add(s); });
  // a crowd of dark silhouettes on the sand, a few with phone lights
  const crowd = [];
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group(), x = -15 + i * 1.75 + (rnd(i * 4.1) - 0.5) * 1.2, z = -9 - rnd(i * 6.3) * 9, s = 0.85 + rnd(i * 2.7) * 0.4, dk = WD.mat({ color: '#141A33' });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.62, 4, 10), dk); body.position.y = 0.62; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), dk); head.position.y = 1.3; g.add(head);
    if (i % 3 === 0) [-1, 1].forEach((sd) => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.62, 6), dk); arm.position.set(sd * 0.3, 1.25, 0); arm.rotation.z = -sd * 0.45; g.add(arm); });
    if (i % 5 === 2) { const ph = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#CFE3FF', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.8 })); ph.position.set(0.25, 1.6, 0.1); ph.scale.set(0.4, 0.4, 1); g.add(ph); }
    g.position.set(x, 0, z); g.scale.setScalar(s); MD.scene.add(g); crowd.push({ g, i, s });
  }

  const nandu = new Toon({ ...LOOK.nandu, extra: [...LOOK.nandu.extra] }, { height: 1.25 }), chechi = new Toon({ ...LOOK.chechi, extra: [...LOOK.chechi.extra] }, { height: 1.6 });
  [nandu, chechi].forEach((p) => MD.scene.add(p.group));
  const people = [nandu, chechi];
  const place = () => { nandu.at(-0.5, 0, -3.0); chechi.at(0.6, 0, -3.05); nandu.group.visible = chechi.group.visible = true; };

  // ── fireworks: additive particle bursts, pure functions of film time ──
  const ptsMat = new THREE.PointsMaterial({ map: glowTex, size: 11, sizeAttenuation: false, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const FIB = (n) => { const o = [], ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; o.push([Math.cos(th) * r, y, Math.sin(th) * r]); } return o; };
  const TRAIL = 4, RDUR = 0.8;
  const mkSprite = (c) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })); s.visible = false; MD.scene.add(s); return s; };
  const BURSTS = [];
  const burst = (t0, cx, cy, cz, R, cols, o = {}) => {
    const n = o.n || 300, seed = BURSTS.length * 7.3 + 1, tot = n * (1 + TRAIL);
    const pos = new Float32Array(tot * 3), clr = new Float32Array(tot * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(clr, 3));
    const pts = new THREE.Points(geo, ptsMat); pts.frustumCulled = false; pts.visible = false; MD.scene.add(pts);
    const rpos = new Float32Array(18 * 3), rclr = new Float32Array(18 * 3), rgeo = new THREE.BufferGeometry();
    rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3)); rgeo.setAttribute('color', new THREE.BufferAttribute(rclr, 3));
    const rock = new THREE.Points(rgeo, ptsMat); rock.frustumCulled = false; rock.visible = false; MD.scene.add(rock);
    const dirs = FIB(n).map((d, i) => { const j = 0.8 + 0.2 * rnd(i * 3.7 + seed); return [d[0] * j, d[1] * j, d[2] * j * 0.8, 0.72 + 0.28 * rnd(i * 5.1 + seed)]; });
    const flash = mkSprite(cols[0]), haze = mkSprite(cols[0]), refl = mkSprite(cols[0]);
    const b = { t0, cx, cy, cz, R, cols: cols.map(col), life: o.life || 2.6, mode: o.mode || 'normal', gain: o.gain ?? 1, pts, rock, dirs, flash, haze, refl, pos, clr, n, rpos, rclr, rdur: o.rdur || RDUR, droop: o.droop ?? 0.06 };
    BURSTS.push(b); return b;
  };
  const ROCKET_FROM = V3(0, 1.4, -100);
  // update one burst for film time t; returns the light it adds to the scene (colour * strength), used to tint the people and sky
  function updateBurst(b, t) {
    const tau = t - b.t0, tl = b.life;
    const show = tau > -b.rdur && tau < tl + 0.05;
    b.pts.visible = show && tau > 0; b.rock.visible = show && tau <= 0.2;
    b.flash.visible = b.haze.visible = b.refl.visible = show && tau > 0;
    const out = new THREE.Color(0, 0, 0);
    if (!show) return out;
    const c0 = b.cols[0];
    if (tau <= 0.2) {                                    // the rocket climbs on a gold trail
      const u = clamp((t - (b.t0 - b.rdur)) / b.rdur), head = u * (2 - u);
      for (let k = 0; k < 18; k++) {
        const uk = clamp(head - k * 0.018), p = ROCKET_FROM.clone().lerp(V3(b.cx, b.cy, b.cz), uk); p.x += Math.sin(uk * 9 + b.t0) * 0.5 * (1 - uk);
        const a = (1 - k / 18) * (u >= 1 ? clamp(1 - tau / 0.2) : 1) * 1.4;
        b.rpos.set([p.x, p.y, p.z], k * 3); b.rclr.set([1.0 * a, 0.72 * a, 0.3 * a], k * 3);
      }
      b.rock.geometry.attributes.position.needsUpdate = true; b.rock.geometry.attributes.color.needsUpdate = true;
    }
    if (tau > 0) {
      let bright = 0;
      const ex = (s) => 1 - Math.exp(-3.2 * s);
      for (let i = 0; i < b.n; i++) {
        const d = b.dirs[i], R = b.R * d[3];
        for (let k = 0; k <= TRAIL; k++) {
          const s = tau - k * 0.05, idx = (i * (1 + TRAIL) + k) * 3;
          if (s <= 0) { b.pos.set([0, -999, 0], idx); b.clr.set([0, 0, 0], idx); continue; }
          const e = ex(s), dr = b.droop * b.R * s * s;
          b.pos.set([b.cx + d[0] * R * e, b.cy + d[1] * R * e - dr, b.cz + d[2] * R * e], idx);
          const lf = Math.pow(Math.max(0, 1 - s / tl), 1.4);
          const fl = 0.8 + 0.2 * Math.sin(s * 38 + i * 1.3), ramp = clamp(s / 0.05);
          const c = b.cols[i % b.cols.length];
          let r = c.r, g = c.g, bl = c.b, amp = lf * fl * ramp * (1 - k / (TRAIL + 1)) * 2.5 * b.gain;
          if (b.mode === 'washout') { const w = clamp(s / 0.5); r = lerp(r, 1, w); g = lerp(g, 1, w); bl = lerp(bl, 1, w * 0.9); amp *= lerp(1, 0.8, w); }
          b.clr.set([r * amp, g * amp, bl * amp], idx);
          if (k === 0) bright += lf;
        }
      }
      b.pts.geometry.attributes.position.needsUpdate = true; b.pts.geometry.attributes.color.needsUpdate = true;
      bright /= b.n;
      // flash, haze, and a reflection streak on the sea
      const fa = Math.exp(-tau * 7);
      b.flash.position.set(b.cx, b.cy, b.cz); b.flash.scale.setScalar(b.R * 1.7); b.flash.material.opacity = 0.9 * fa; b.flash.material.color.copy(b.mode === 'washout' ? col(WHT) : c0);
      b.haze.position.set(b.cx, b.cy, b.cz - 1); b.haze.scale.setScalar(b.R * 2.4); b.haze.material.opacity = 0.05 * bright * b.gain; b.haze.material.color.copy(c0);
      b.refl.position.set(b.cx * 0.97, 0.3, b.cz); b.refl.scale.set(b.R * 0.45, b.R * 2.6, 1); b.refl.material.opacity = 0; b.refl.material.color.copy(c0);
      out.copy(c0).multiplyScalar((bright * 0.9 + fa * 0.7) * b.gain);
    }
    return out;
  }
  // the bursts (film time of the burst, centre, radius, colours)
  BURSTS.length = 0;
  burst(1.12, -4, 25, -90, 12, [RED]);                                                            // hook: red
  burst(4.4, -7, 26, -88, 11, [RED], { life: 2.0 }); burst(5.0, 1.5, 29, -95, 12, [YEL], { life: 2.0 }); burst(5.6, 8, 24, -86, 10, [GRN], { life: 1.9 });   // line 1
  burst(7.55, 0, 25, -90, 6.5, [BLU], { mode: 'washout', life: 1.5, n: 150, gain: 0.8 });           // the pale fizzle
  burst(10.95, -5, 27, -90, 12, [RED]); burst(12.15, 6, 29, -95, 12, [GRN]);                       // line 3
  burst(15.55, -5, 26, -88, 12, [RED]); burst(17.0, 2, 29, -92, 12, [YEL]); burst(18.4, 7, 25, -86, 11, [GRN]);  // Sr, Na, Ba
  burst(27.95, -2, 28, -88, 15, [BLU], { life: 3.1, n: 280, gain: 1.15 });                          // the big blue
  burst(29.4, -4, 26, -90, 13, [BLU], { life: 3.6, n: 260, gain: 1.15 });                           // loop
  burst(31.55, 4, 29, -92, 12, [BLU], { life: 2.6, n: 220, gain: 1.1 });
  BURSTS.forEach((b) => { cue(b.t0 - b.rdur, 'zip', { gain: 0.3 }); cue(b.t0, 'thud', { gain: b.mode === 'washout' ? 0.35 : 0.65 }); cue(b.t0 + 0.06, 'sparkle', { gain: b.mode === 'washout' ? 0.3 : 0.5 }); });

  // night sky + people tint from the firework light; called by every shot
  const NIGHT_TOP = col('#050A26'), NIGHT_HOR = col('#171A4A'), NIGHT_GND = col('#10122E');
  const setScene = (t) => {
    const glow = new THREE.Color(0, 0, 0);
    BURSTS.forEach((b) => glow.add(updateBurst(b, t)));
    const gs = clamp(Math.max(glow.r, glow.g, glow.b), 0, 1.4);
    const u = skyMesh.material.uniforms;
    u.top.value.copy(NIGHT_TOP).add(glow.clone().multiplyScalar(0.02)); u.hor.value.copy(NIGHT_HOR).add(glow.clone().multiplyScalar(0.04)); u.gnd.value.copy(NIGHT_GND);
    MD.sun.key.color.copy(col('#8FA6FF')); MD.sun.key.intensity = 0.42; MD.scene.environmentIntensity = 0.03;
    hemi.color.copy(col('#6272C4')).add(glow.clone().multiplyScalar(0.22)); hemi.groundColor.copy(col('#25253F')).add(glow.clone().multiplyScalar(0.08)); hemi.intensity = 0.42 + 0.15 * gs;
    const tone = col('#D2D9F5').add(glow.clone().multiplyScalar(0.14)); people.forEach((x) => x.tint(tone));
    crowd.forEach((c) => { c.g.position.y = Math.abs(Math.sin(t * 3 + c.i * 1.7)) * 0.06 * (c.i % 3 === 0 ? 1 : 0.3); });
    foam.material.opacity = 0.42 + 0.14 * Math.sin(t * 1.6); foam.position.z = -34.2 + 0.35 * Math.sin(t * 0.8);
  };

  const shoot = (people_, from, to, at, at2, k, look, focus) => {
    const fov = look.fov || 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); cam.updateMatrixWorld();
    people_.forEach((p) => p.face(cam));
    E.render(MD.scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };

  // ── 2D overlays ──────────────────────────────────────────────────────
  const star4 = (x, y, r, a = 1, c = '#FFE27A') => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, an = (i / 8) * Math.PI * 2 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const panelBox = (a = 1) => { ctx.save(); ctx.globalAlpha = clamp(a * 3); ctx.fillStyle = '#10163A'; ctx.beginPath(); ctx.roundRect(50, 320, 980, 890, 56); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.stroke();
    ctx.globalAlpha = clamp(a * 3) * 0.18; ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 28; i++) { ctx.beginPath(); ctx.arc(90 + rnd(i * 3.3) * 900, 360 + rnd(i * 7.1) * 810, 3, 0, 7); ctx.fill(); } ctx.restore(); };
  const dimScene = (a = 0.5) => { ctx.fillStyle = `rgba(5,8,28,${a})`; ctx.fillRect(0, 0, 1080, 1920); };
  const chip = (text, x, y, bg = '#FFD43B', fg = INK, size = 52, sc = 1) => {
    if (sc <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = FONT(size); const w = ctx.measureText(text).width + 56;
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.9, w, size * 1.8, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
  };
  // four colour swatches (the hook and the loop): the blue one is the star
  const SW = [['#FF3B3B', 250], ['#FFD23A', 450], ['#3DDC6B', 650], ['#3D8BFF', 830]];
  const swatches = (t, o) => {
    SW.forEach(([c, x], i) => {
      const pop = eob(clamp((t - o.pops[i]) / 0.3)); if (pop <= 0) return;
      const st = o.star != null ? eob(clamp((t - o.star) / 0.35)) : 0, isB = i === 3;
      const sc = pop * (isB ? 1 + 0.5 * st : 1 - 0.22 * st), a = isB ? 1 : 1 - 0.45 * st;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(isB ? lerp(x, 760, st * 0.6) : x - (st * 20), o.y); ctx.scale(sc, sc);
      ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 66, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-20, -24, 22, 12, -0.6, 0, 7); ctx.fill();
      if (isB && st > 0) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.globalAlpha = st * (0.6 + 0.4 * Math.sin(t * 9)); ctx.beginPath(); ctx.arc(0, 0, 90 + 8 * Math.sin(t * 9), 0, 7); ctx.stroke(); }
      ctx.restore();
    });
  };
  // periodic-table tile
  const tile = (cx, cy, s, sym, num, name, c1, c2, pop, a = 1) => {
    if (pop <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(s * pop, s * pop);
    const gr = ctx.createRadialGradient(0, 0, 60, 0, 0, 330); gr.addColorStop(0, c1 + 'AA'); gr.addColorStop(1, c1 + '00'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 330, 0, 7); ctx.fill();
    const g2 = ctx.createLinearGradient(0, -150, 0, 150); g2.addColorStop(0, c1); g2.addColorStop(1, c2);
    ctx.fillStyle = g2; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.beginPath(); ctx.roundRect(-130, -150, 260, 300, 34); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '900 44px Inter'; ctx.fillText(String(num), -104, -112);
    ctx.textAlign = 'center'; ctx.font = '900 150px Inter'; ctx.fillText(sym, 0, -8);
    if (name) { ctx.font = FONT(56); const w0 = ctx.measureText(name).width; if (w0 > 214) ctx.font = FONT(Math.floor(56 * 214 / w0)); ctx.fillText(name, 0, 100); }
    ctx.restore();
  };
  // atom diagram: nucleus, two orbits, an electron that jumps out when heated and falls back giving out light
  const drawAtom = (t, o) => {
    const cx = 540, cy = 720, r1 = 150, r2 = 285;
    const angAt = (tt) => 2.2 * (tt - o.tFall) - 0.8;                 // constant angular speed; the electron is upper-right when it falls
    ctx.save(); ctx.beginPath(); ctx.roundRect(56, 326, 968, 878, 52); ctx.clip();
    [r1, r2].forEach((r) => { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 7; ctx.setLineDash([22, 18]); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); });
    ctx.fillStyle = '#FF8A3D'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, 52, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFD1A6'; [[-14, -12], [12, -16], [-8, 14], [16, 10]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(cx + x, cy + y, 12, 0, 7); ctx.fill(); });
    // flame under the atom
    const fl = eob(clamp((t - o.tHeat) / 0.35)), flick = 1 + 0.08 * Math.sin(t * 22);
    if (fl > 0) { ctx.save(); ctx.translate(cx, 1090); ctx.scale(fl * flick, fl * (1 + 0.1 * Math.sin(t * 17))); ctx.lineJoin = 'round';
      const fire = (sc, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -150 * sc); ctx.bezierCurveTo(70 * sc, -70 * sc, 80 * sc, 0, 0, 50 * sc); ctx.bezierCurveTo(-80 * sc, 0, -70 * sc, -70 * sc, 0, -150 * sc); ctx.fill(); };
      fire(1, '#FF6A2B'); ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(70, -70, 80, 0, 0, 50); ctx.bezierCurveTo(-80, 0, -70, -70, 0, -150); ctx.stroke(); fire(0.62, '#FFC83D'); fire(0.3, '#FFF1A6'); ctx.restore(); }
    // electron
    const up = eio(clamp((t - o.tJump) / 0.35)) * (1 - eio(clamp((t - o.tFall) / 0.22))), rad = lerp(r1, r2, up), ang = angAt(t);
    const ex = cx + Math.cos(ang) * rad, ey = cy + Math.sin(ang) * rad;
    if (t >= o.tFall) {                                              // the light wave leaves from where the electron fell
      const k = t - o.tFall, len = 560 * eo(clamp(k / 1.1)), a = 1 - seg(k, 0.9, 1.4), dirx = 0.72, diry = -0.69;
      const sx = cx + Math.cos(-0.8) * ((r1 + r2) / 2), sy = cy + Math.sin(-0.8) * ((r1 + r2) / 2);
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const pts = []; for (let i = 0; i <= 40; i++) { const u = (i / 40) * len, w = Math.sin(u * 0.07 - t * 14) * 26; pts.push([sx + dirx * u - diry * w, sy + diry * u + dirx * w]); }
      ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ctx.stroke();
      ctx.strokeStyle = o.photon || RED; ctx.lineWidth = 12; ctx.stroke();
      const hp = pts[pts.length - 1], gr = ctx.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], 80); gr.addColorStop(0, (o.photon || RED) + 'CC'); gr.addColorStop(1, (o.photon || RED) + '00'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(hp[0], hp[1], 80, 0, 7); ctx.fill();
      ctx.restore();
      const fa = clamp(1 - k / 0.45); if (fa > 0) star4(sx, sy, 110 * eob(clamp(k / 0.2)), fa, '#FFFFFF');
    }
    ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(ex, ey, 27, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  // heat gauge: a bar with one narrow blue zone; a knob slides along it; the ball on the right shows what the burst looks like
  const GX = 300, GT = 480, GB = 1120, BAND = [740, 880];
  const gauge = (t, o) => {
    const my = o.my, hot = clamp((BAND[0] - 20 - my) / 80), cold = clamp((my - BAND[1] - 20) / 80);
    ctx.save(); ctx.beginPath(); ctx.roundRect(56, 326, 968, 878, 52); ctx.clip();
    const gr = ctx.createLinearGradient(0, GT, 0, GB), f = (y) => (y - GT) / (GB - GT);
    gr.addColorStop(0, '#F7FAFF'); gr.addColorStop(f(BAND[0]) - 0.08, '#DCE8FF'); gr.addColorStop(f(BAND[0]), '#5FA3FF'); gr.addColorStop(f(BAND[1]), '#2F78FF'); gr.addColorStop(f(BAND[1]) + 0.08, '#2B3555'); gr.addColorStop(1, '#1B2338');
    ctx.fillStyle = gr; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(GX - 62, GT, 124, GB - GT, 62); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(GX + 84, BAND[0]); ctx.lineTo(GX + 100, BAND[0]); ctx.lineTo(GX + 100, BAND[1]); ctx.lineTo(GX + 84, BAND[1]); ctx.stroke();
    ctx.save(); ctx.translate(GX, my); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF6A2B'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(26, -8, 28, 14, 0, 28); ctx.bezierCurveTo(-28, 14, -26, -8, 0, -30); ctx.fill(); ctx.fillStyle = '#FFC83D'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.bezierCurveTo(12, 4, 12, 14, 0, 20); ctx.bezierCurveTo(-12, 14, -12, 4, 0, -8); ctx.fill(); ctx.restore();
    const bx = 760 + (o.shake ? Math.sin(t * 55) * 9 * o.shake : 0), by = 800;
    const bc = col('#2F78FF').lerp(col('#FFFFFF'), hot).lerp(col('#3A4668'), cold), glowR = lerp(300, 90, cold) * (1 + 0.3 * hot), hex = '#' + bc.getHexString();
    const gg = ctx.createRadialGradient(bx, by, 10, bx, by, glowR); gg.addColorStop(0, hex + 'CC'); gg.addColorStop(1, hex + '00'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(bx, by, glowR, 0, 7); ctx.fill();
    ctx.fillStyle = hex; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(bx, by, 118, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * hot})`; ctx.beginPath(); ctx.ellipse(bx - 36, by - 44, 34, 18, -0.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#' + bc.clone().lerp(col('#FFFFFF'), 0.5).getHexString(); ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.3, r0 = 150, r1 = 150 + (cold > 0.5 ? 12 : 44 + 14 * Math.sin(t * 10 + i)); ctx.globalAlpha = 1 - cold * 0.7; ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * r0, by + Math.sin(a) * r0); ctx.lineTo(bx + Math.cos(a) * r1, by + Math.sin(a) * r1); ctx.stroke(); } ctx.globalAlpha = 1;
    ctx.restore();
    if (o.top) chip(o.top, 560, 440, '#FFFFFF', INK, 48, eob(clamp((t - o.topT) / 0.3)));
    if (o.bottom) chip(o.bottom, 560, 1160, '#9FB0D8', INK, 48, eob(clamp((t - o.bottomT) / 0.3)));
    if (o.ok) chip(o.ok, 770, 1010, '#8DEBA8', INK, 56, eob(clamp((t - o.okT) / 0.3)));
  };

  // ── shots ────────────────────────────────────────────────────────────
  const tBlueW = Wd('നീലയാണ്', 0), tNiram = Wd('നിറം', 0);
  const hookCam = (k) => ({ from: V3(0.6, 1.2, 8.2), to: V3(0.3, 1.25, 6.8), at: V3(0, 2.4, -35), at2: V3(0, 2.9, -35), k });

  // 1 · HOOK: the whole beach at night; a red burst; four colour swatches, the blue one takes over on "നീലയാണ്"
  { const st = 0, sp = [Wd('വെടിക്കെട്ടിൽ', 0) + 0.1, Wd('ഏറ്റവും', 0) + 0.05, Wd('പ്രയാസമുള്ള', 0) - 0.05, tNiram + 0.05];
    add({ id: 'S01', at: st, note: 'HOOK wide: night beach, two kids small in front, a red burst over the sea; swatches pop and blue becomes the star', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      nandu.set({ mood: 'happy', look: [0.15, -0.9], blink: blink(t), armL: [10, 8], armR: [10, 8], talk: 0 });
      chechi.set({ mood: 'happy', look: [-0.1, -0.9], blink: blink(t, 1), armL: [10, 8], armR: [10, 8], talk: 0 });
      const c = hookCam(k); shoot(people, c.from, c.to, c.at, c.at2, c.k, { ...LK.wide, fov: 46 });
      blit();
      swatches(t, { pops: sp, star: tBlueW - 0.05, y: 255 });
    } });
    cue(0.05, 'whoosh', { gain: 0.3 }); sp.forEach((p) => cue(p, 'pop', { gain: 0.4 })); cue(tBlueW, 'ding', { gain: 0.7 }); }

  // 2 · "ചുവപ്പും മഞ്ഞയും പച്ചയും വിരിഞ്ഞു." red, yellow, green bloom one after the other
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'wide pan across the sky: red, then yellow, then green burst; the kids cheer', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      const cheer = eob(seg(t, st + 0.1, st + 0.5));
      nandu.set({ mood: 'laugh', look: [0, -0.9], blink: 0, armL: [lerp(10, 140, cheer), 8], armR: [lerp(10, 140, cheer), 8], bob: Math.sin(t * 9) * 3 * cheer });
      chechi.set({ mood: 'happy', look: [0, -0.9], blink: blink(t, 1), armL: [10, 8], armR: [lerp(10, 120, cheer), 20] });
      shoot(people, V3(-1.6, 1.3, 8.0), V3(1.6, 1.4, 7.4), V3(-3, 3.6, -35), V3(4, 3.6, -35), k, { ...LK.wide, fov: 46 });
      blit();
    } }); }

  // 3 · "നീല മാത്രം വന്നില്ല." the sky goes dark, a pale fizzle; the kids look worried
  { const st = Wd('നീല', 1) - 0.12;
    add({ id: 'S03', at: st, note: 'push in on the worried kids; the sky is dark; a rocket ends in a pale white fizzle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      nandu.set({ mood: 'worried', look: [0.1, -0.9], blink: blink(t), armL: [10, 8], armR: [lerp(10, 90, seg(t, st + 0.2, st + 0.6)), 60], talk: 0, sweat: t > st + 0.6 ? 1 : 0 });
      chechi.set({ mood: 'neutral', look: [0, -0.9], blink: blink(t, 1.2), armL: [10, 8], armR: [10, 8] });
      shoot(people, V3(0.4, 1.3, 6.8), V3(0.05, 1.35, 5.4), V3(0.2, 1.6, -25), V3(0.05, 0.9, -10), k, { ...LK.wide, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(Wd('വന്നില്ല', 1) + 0.25, 'boing', { gain: 0.35 }); }

  // 4 · "നന്ദു ചോദിച്ചു, നീല എവിടെ?" Nandu asks, pointing at the sky
  { const st = cut(2);
    add({ id: 'S04', at: st, note: 'medium two-shot: Nandu points at the dark sky and asks; Chechi smiles', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place(); nandu.at(-0.35, 0, -3.0); chechi.at(0.7, 0, -3.05);
      const pt = eob(seg(t, st + 0.15, st + 0.55)), spk = t < Le(2) - 0.1;
      nandu.set({ mood: 'worried', look: [0.2, -0.9], blink: blink(t), armL: [10, 8], armR: [lerp(10, 130, pt), 6], talk: talk(t, spk) });
      chechi.set({ mood: 'sly', look: [-0.5, -0.5], blink: blink(t, 1.4), armL: [10, 8], armR: [10, 8] });
      shoot(people, V3(0.2, 1.1, 5.6), V3(0.0, 1.15, 4.8), V3(0.15, 1.0, -3.0), V3(0.15, 1.05, -3.0), k, { ...LK.med, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(Wd('എവിടെ', 2), 'boing', { gain: 0.3 }); }

  // 5 · "ഓരോ നിറവും ഓരോ ലോഹത്തിൽ നിന്നാണ്." Chechi explains; a metal ingot becomes a colour burst
  { const st = cut(3), wN = Wd('നിറവും', 3), wL = Wd('ലോഹത്തിൽ', 3);
    add({ id: 'S05', at: st, note: 'Chechi explains (talking) while red and green bursts bloom behind; chips: a colour star and a metal ingot with an arrow', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place(); nandu.at(-0.9, 0, -3.0); chechi.at(0.35, 0, -3.05);
      chechi.set({ mood: 'proud', look: [-0.4, -0.3], blink: blink(t), armL: [10, 8], armR: [lerp(10, 110, eob(seg(t, st + 0.1, st + 0.5))), 40], talk: talk(t, t < wL + 0.9) });
      nandu.set({ mood: 'happy', look: [0.5, -0.4], blink: blink(t, 1.1), armL: [10, 8], armR: [10, 8] });
      shoot(people, V3(1.1, 1.25, 4.8), V3(0.6, 1.3, 3.9), V3(0.0, 1.2, -3.0), V3(0.0, 1.3, -3.0), k, { ...LK.med, fov: 46 });
      blit();
      const p1 = eob(clamp((t - wN) / 0.3)), p2 = eob(clamp((t - wL) / 0.3));
      if (p1 > 0) { ctx.save(); ctx.translate(300, 330); ctx.scale(p1, p1); [RED, YEL, GRN, BLU].forEach((c, i) => { const a = (i / 4) * 6.283 + 0.4; ctx.fillStyle = c; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(Math.cos(a) * 52, Math.sin(a) * 52, 34, 0, 7); ctx.fill(); ctx.stroke(); }); chip('നിറം', 0, 150, '#FFFFFF', INK, 46); ctx.restore(); }
      if (p2 > 0) { ctx.save(); ctx.translate(780, 330); ctx.scale(p2, p2); const ig = ctx.createLinearGradient(0, -50, 0, 50); ig.addColorStop(0, '#E8EDF5'); ig.addColorStop(0.5, '#A7B0C2'); ig.addColorStop(1, '#6D768A'); ctx.fillStyle = ig; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-90, 50); ctx.lineTo(-62, -50); ctx.lineTo(62, -50); ctx.lineTo(90, 50); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(-50, -34); ctx.lineTo(10, -34); ctx.lineTo(0, -20); ctx.lineTo(-52, -20); ctx.closePath(); ctx.fill(); chip('ലോഹം', 0, 150, '#FFFFFF', INK, 46); ctx.restore();
        ctx.save(); ctx.translate(540, 335); ctx.scale(p2, p2); ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(90, 0); ctx.lineTo(-90, 0); ctx.moveTo(-40, -44); ctx.lineTo(-90, 0); ctx.lineTo(-40, 44); ctx.stroke(); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wN, 'pop', { gain: 0.6 }); cue(wL, 'tock', { gain: 0.8 }); }

  // 6 · "ചൂടാകുമ്പോൾ അത് വെളിച്ചം വിടും." atom: heat lifts an electron, it falls back and gives out light
  const tHeat = Wd('ചൂടാകുമ്പോൾ', 3) - 0.05, tJump = Wd('ചൂടാകുമ്പോൾ', 3) + 0.35, tFall = Wd('വെളിച്ചം', 3) - 0.05;
  { const st = Wd('ചൂടാകുമ്പോൾ', 3) - 0.18;
    add({ id: 'S06', at: st, note: 'atom diagram: a flame heats the atom, the electron jumps to the outer orbit, falls back and a red wave of light flies out', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      shoot(people, V3(0.6, 1.3, 3.9), V3(0.3, 1.35, 3.3), V3(0.0, 1.3, -3.0), V3(0.0, 1.4, -3.0), k, { ...LK.med, fov: 46 });
      blit(); dimScene(0.55);
      panelBox(clamp((t - st) / 0.2)); const a = clamp((t - st) / 0.25); if (a > 0) { ctx.save(); ctx.globalAlpha = a; drawAtom(t, { tHeat, tJump, tFall, photon: RED }); ctx.restore(); }
      const c1 = clamp((t - tHeat) / 0.3); if (c1 > 0) chip('ചൂട്', 810, 1060, '#FF9A4A', INK, 56, eob(c1));
      const c2 = clamp((t - tFall - 0.4) / 0.3); if (c2 > 0) chip('വെളിച്ചം', 800, 470, '#FFE27A', INK, 56, eob(c2));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tHeat, 'sizzle', { gain: 0.6, dur: 0.8 }); cue(tJump, 'zip', { gain: 0.6 }); cue(tFall, 'pop', { gain: 0.9 }); cue(tFall + 0.08, 'sparkle', { gain: 0.7 }); }

  // 7 · "സ്ട്രോൺഷ്യം ചുവപ്പ്, സോഡിയം മഞ്ഞ, ബേരിയം പച്ച." three element tiles, each over its own burst
  const tilePop = [Wd('സ്ട്രോൺഷ്യം', 4), Wd('സോഡിയം', 4), Wd('ബേരിയം', 4)];
  const TILES = [[220, 'Sr', 38, 'സ്ട്രോൺഷ്യം', '#FF5A5A', '#B81F2E'], [540, 'Na', 11, 'സോഡിയം', '#FFE070', '#E0A21A'], [860, 'Ba', 56, 'ബേരിയം', '#5BF08C', '#1E9A4A']];
  const tilesRow = (t) => TILES.forEach(([x, sym, num, nm, c1, c2], i) => tile(x, 640, 0.78, sym, num, nm, c1, c2, eob(clamp((t - tilePop[i]) / 0.3))));
  const camS7 = [
    [V3(-0.8, 1.3, 7.6), V3(-0.3, 1.35, 7.0), V3(-2, 3.4, -35), V3(-1, 3.8, -35)],
    [V3(1.0, 1.3, 7.4), V3(0.3, 1.4, 6.9), V3(2, 3.6, -35), V3(1, 3.9, -35)],
    [V3(0.8, 1.25, 7.8), V3(-0.1, 1.35, 6.8), V3(4, 3.4, -35), V3(2, 3.9, -35)],
  ];
  [0, 1, 2].forEach((n) => {
    const st = n === 0 ? cut(4) : tilePop[n] - 0.16, nm = ['സ്ട്രോൺഷ്യം', 'സോഡിയം', 'ബേരിയം'][n];
    add({ id: 'S07' + 'abc'[n], at: st, note: `element tile ${nm} over a burst of its colour; kids watch`, draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      nandu.set({ mood: n === 2 ? 'laugh' : 'happy', look: [0, -0.9], blink: blink(t, n), armL: [10, 8], armR: [lerp(10, 130, eob(seg(t, st + 0.1, st + 0.5))) * (n % 2), 8], bob: Math.sin(t * 9 + n) * 2 });
      chechi.set({ mood: 'proud', look: [0, -0.9], blink: blink(t, 1.4 + n), armL: [10, 8], armR: [10, 8] });
      const [f, tt, a, a2] = camS7[n]; shoot(people, f, tt, a, a2, k, { ...LK.wide, fov: 46 });
      blit(); tilesRow(t);
    } });
    cue(tilePop[n], 'pop', { gain: 0.8 }); });

  // 8 · "നീലയ്ക്ക് വേണ്ടത് ചെമ്പാണ്." the copper tile takes the middle
  { const st = cut(5), wC = Wd('ചെമ്പാണ്', 5) - 0.1;
    add({ id: 'S08', at: st, note: 'the three tiles shrink to the top; a big copper tile Cu glows blue', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      nandu.set({ mood: 'proud', look: [0, -0.8], blink: blink(t), armL: [10, 8], armR: [10, 8] });
      chechi.set({ mood: 'smug', look: [0, -0.8], blink: blink(t, 1.2), armL: [10, 8], armR: [10, 8], talk: talk(t, t < Le(5) - 0.2) });
      shoot(people, V3(0.3, 1.3, 7.2), V3(-0.1, 1.35, 6.4), V3(0.5, 3.0, -35), V3(0, 3.5, -35), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(0.25);
      const sh = eio(clamp((t - st) / 0.4));
      TILES.forEach(([x, sym, num, , c1, c2]) => tile(x, lerp(640, 420, sh), lerp(0.78, 0.42, sh), sym, num, '', c1, c2, 1, lerp(1, 0.9, sh)));
      const p = eob(clamp((t - (st + 0.15)) / 0.35)); tile(540, 790, 1.12, 'Cu', 29, 'ചെമ്പ്', '#6FB4FF', '#2A5FD0', p);
      if (t > wC) { const s = clamp((t - wC) / 0.3), fa = 1 - seg(t, wC + 0.5, wC + 0.9); star4(260, 640, 70 * eob(s), fa); star4(830, 960, 55 * eob(s), fa); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'pop', { gain: 0.8 }); cue(wC, 'ding', { gain: 0.7 }); }

  // 9 · "പക്ഷേ ചൂട് അല്പം കൂടിയാലും കുറഞ്ഞാലും നീല മങ്ങിപ്പോകും." the gauge
  const wUp = Wd('കൂടിയാലും', 6), wDn = Wd('കുറഞ്ഞാലും', 6), wFade = Wd('മങ്ങിപ്പോകും', 6), wRight = Wd('കൃത്യമായാൽ', 7), wBlue = Wd('നീല', 7);
  const Y_OK = 810, Y_HOT = 560, Y_COLD = 1020;
  const knobY = (t) => {
    if (t < wUp - 0.1) return Y_OK;
    if (t < wDn - 0.15) return lerp(Y_OK, Y_HOT, eio(clamp((t - (wUp - 0.1)) / 0.5)));
    if (t < wRight - 0.1) return lerp(Y_HOT, Y_COLD, eio(clamp((t - (wDn - 0.15)) / 0.7)));
    return lerp(Y_COLD, Y_OK, eio(clamp((t - (wRight - 0.1)) / 0.55)));
  };
  { const st = cut(6);
    add({ id: 'S09a', at: st, note: 'gauge pops in: knob in the blue zone gives a vivid blue ball; heat goes up and the ball goes pale white', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      shoot(people, V3(0.3, 1.3, 7.2), V3(0.1, 1.35, 6.8), V3(0.2, 3.0, -35), V3(0.1, 3.4, -35), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(0.62); panelBox(clamp((t - st) / 0.2));
      const a = clamp((t - st) / 0.25); if (a > 0) { ctx.save(); ctx.globalAlpha = a; gauge(t, { my: knobY(t), top: 'ചൂട് കൂടുതൽ', topT: wUp + 0.1 }); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wUp, 'whoosh', { gain: 0.3 }); cue(wUp + 0.35, 'boing', { gain: 0.35 }); }
  { const st = wDn - 0.2;
    add({ id: 'S09b', at: st, note: 'the knob slides down; the ball goes dim and grey-blue and shakes', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      shoot(people, V3(0.1, 1.35, 6.8), V3(-0.1, 1.4, 6.4), V3(0.1, 3.4, -35), V3(0.0, 3.0, -35), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(0.62); panelBox(1);
      gauge(t, { my: knobY(t), top: 'ചൂട് കൂടുതൽ', topT: -1, bottom: 'ചൂട് കുറവ്', bottomT: wDn + 0.3, shake: seg(t, wFade - 0.1, wFade + 0.3) * (1 - seg(t, wFade + 0.4, wFade + 0.7)) });
    } });
    cue(wDn, 'slide', { gain: 0.3, dur: 0.8 }); cue(wFade, 'boing', { gain: 0.45 }); }

  // 10 · "ചൂട് കൃത്യമായാൽ മാത്രം ആകാശത്ത് നീല വിരിയും." the knob lands on the blue zone, then a huge blue burst
  { const st = cut(7);
    add({ id: 'S10a', at: st, note: 'the knob slides back into the narrow blue zone; the ball turns vivid blue; chip says exact', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      shoot(people, V3(-0.1, 1.4, 6.4), V3(0.0, 1.4, 6.0), V3(0.0, 3.0, -35), V3(0.0, 3.2, -35), k, { ...LK.wide, fov: 46 });
      blit(); dimScene(0.62); panelBox(1);
      gauge(t, { my: knobY(t), top: 'ചൂട് കൂടുതൽ', topT: -1, bottom: 'ചൂട് കുറവ്', bottomT: -1, ok: 'കൃത്യം', okT: wRight + 0.55 });
      const s = clamp((t - (wRight + 0.55)) / 0.3); if (s > 0) star4(760, 800, 150 * eob(s), 1 - seg(t, wRight + 1.2, wRight + 1.6), '#FFFFFF');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wRight + 0.55, 'ding', { gain: 0.8 }); }
  { const st = Wd('ആകാശത്ത്', 7) - 0.1;
    add({ id: 'S10b', at: st, note: 'back to the beach: a huge blue burst blooms over the sea, the kids jump for joy', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      const hop = Math.abs(Math.sin(t * 8)) * 0.1;
      nandu.at(-0.5, hop, -3.0); chechi.at(0.6, hop * 0.6, -3.05);
      nandu.set({ mood: 'laugh', look: [0, -0.9], blink: 0, armL: [150, 8], armR: [150, 8], legs: hop > 0.03 ? 'jump' : 'stand' });
      chechi.set({ mood: 'laugh', look: [0, -0.9], blink: 0, armL: [140, 10], armR: [140, 10], legs: 'stand' });
      shoot(people, V3(0.3, 1.2, 8.0), V3(0.0, 1.3, 6.6), V3(-0.5, 3.0, -35), V3(-1.0, 3.8, -35), k, { ...LK.wide, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wBlue + 0.3, 'ding', { gain: 0.6 }); }

  // 11 · LOOP: the opening shot again, a blue burst now, the blue swatch is the star
  { const st = cut(8), wEnd = Wd('പ്രയാസം', 8);
    add({ id: 'S11', at: st, note: 'LOOP: the opening wide shot, blue bursts over the sea; swatches again with blue as the star; sparkles on the last word', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); setScene(t); place();
      nandu.set({ mood: 'laugh', look: [0.15, -0.9], blink: blink(t), armL: [10, 8], armR: [lerp(10, 130, eob(seg(t, st + 0.2, st + 0.6))), 8], talk: 0 });
      chechi.set({ mood: 'proud', look: [-0.1, -0.9], blink: blink(t, 1), armL: [10, 8], armR: [10, 8], talk: 0 });
      const c = hookCam(k); shoot(people, c.from, c.to, c.at, c.at2, c.k, { ...LK.wide, fov: 46 });
      blit();
      swatches(t, { pops: [st, st + 0.05, st + 0.1, st + 0.15], star: Wd('നീല', 8) - 0.1, y: 255 });
      const s = clamp((t - wEnd) / 0.3); if (s > 0) { const e = eob(s), fa = 1 - seg(t, wEnd + 1.0, wEnd + 1.5); star4(900, 520, 78 * e, fa); star4(190, 700, 52 * e, fa); star4(840, 860, 44 * e, fa); }
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(Wd('നീല', 8), 'ding', { gain: 0.6 }); cue(wEnd, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
