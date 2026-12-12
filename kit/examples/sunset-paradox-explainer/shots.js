// THE EARLIEST SUNSET IS NOT ON THE SHORTEST DAY (English lane-A explainer, Tall Tale 3D look).
// Pip and her grandpa Gus light the street lamp at sunset; Pip logs the minute. The sun's noon slides later by about half a
// minute a day in December, so sunsets stop getting earlier two weeks before the solstice while mornings keep losing.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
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
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const TAU = Math.PI * 2;

// the cast (original): Gus the lamplighter and his granddaughter Pip
const LOOK = {
  gus: { body: '#4A6FA5', pattern: 'vest', patCol: '#2B3F5E', hat: 'bowler', hatCol: '#2A2638', neck: 'scarf', neckCol: '#D8343F', extra: ['mustache'] },
  pip: { body: '#8C6FC9', hat: 'beanie', hatCol: '#F2C230', neck: 'scarf', neckCol: '#D8343F', kid: true, extra: ['freckles', 'blush'] },
};
const mk = (k, o) => new Toon({ ...LOOK[k], extra: [...LOOK[k].extra] }, o);

// props held in a hand (drawn into the cut-out; (g, x, y) = the hand)
const NOTE = (g, x, y) => {
  g.save(); g.translate(x, y - 66); g.rotate(-0.12); g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = '#FFF2C4';
  g.beginPath(); g.roundRect(-58, -78, 116, 150, 8); g.fill(); g.stroke(); g.fillStyle = '#D8343F'; g.fillRect(-58, -78, 18, 150); g.strokeRect(-58, -78, 18, 150);
  g.strokeStyle = '#9B958A'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-28, -40 + i * 26); g.lineTo(46, -40 + i * 26); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(30, 58); g.lineTo(74, -26); g.stroke(); g.strokeStyle = '#F2C230'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 58); g.lineTo(74, -26); g.stroke();
  g.restore();
};
const WATCH = (g, x, y) => {
  g.save(); g.translate(x, y - 78); g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(-34, -112, -6, -150); g.stroke();
  g.fillStyle = '#E6B850'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFDF4'; g.beginPath(); g.arc(0, 0, 37, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(Math.sin(a) * 30, -Math.cos(a) * 30); g.lineTo(Math.sin(a) * 35, -Math.cos(a) * 35); g.stroke(); }
  g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -25); g.moveTo(0, 0); g.lineTo(18, 7); g.stroke();
  g.fillStyle = '#E6B850'; g.lineWidth = 5; g.beginPath(); g.roundRect(-8, -64, 16, 16, 4); g.fill(); g.stroke();
  g.restore();
};

const PRE = {
  noon: { top: '#3D8EE0', hor: '#CBEAF8', key: '#FFF0D6', ki: 2.6, hemiSky: '#CFE6FF', hemiGnd: '#C48A5A', hemiI: 1.25, cloud: '#FFFFFF', sun: '#FFF6C8', glow: '#FFE9A8', tone: '#FFFFFF' },
  dusk: { top: '#5B4FA8', hor: '#FF9E6E', key: '#FFB27A', ki: 2.4, hemiSky: '#C9A6E0', hemiGnd: '#6A4A3A', hemiI: 1.0, cloud: '#FFB8A0', sun: '#FFB45E', glow: '#FF9A5A', tone: '#FFE4D4' },
  dawn: { top: '#38468F', hor: '#F7B2A0', key: '#FFC9A8', ki: 1.8, hemiSky: '#9FB0E8', hemiGnd: '#55455F', hemiI: 0.95, cloud: '#E9B6C8', sun: '#FFD7A0', glow: '#FFB88A', tone: '#E6E0F5' },
};
const SUN_R = 150 * Math.tan(5.2 * D2R);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LOOKS = { street: { bloom: 0.38, aperture: 0.0012, maxblur: 0.008 }, field: { bloom: 0.34, aperture: 0.0008, maxblur: 0.006 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    const fov = look.fov || 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    if (look.pre) look.pre(cam);
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tgt) });
  };
  const scr = (p) => { const v = p.clone().project(cam); return { x: (v.x * 0.5 + 0.5) * 1080, y: (1 - (v.y * 0.5 + 0.5)) * 1920 }; };

  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,244,210,0.95)'); gr.addColorStop(0.3, 'rgba(255,224,160,0.4)'); gr.addColorStop(1, 'rgba(255,200,140,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const sunTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 120); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.8, '#FFF7D8'); gr.addColorStop(1, '#FFE9A0');
    g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  // a street lamp whose bulb can be switched on (a = 0..1)
  const makeLamp = (scene, x, z) => {
    const g = WD.lamp(); g.position.set(x, 0, z); scene.add(g);
    const bulb = g.children.find((c) => c.geometry && c.geometry.type === 'SphereGeometry');
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFD98A', toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, opacity: 0 }));
    glow.scale.set(2.8, 2.8, 1); glow.position.set(0, 3.15, 0.15); g.add(glow);
    const pl = new THREE.PointLight('#FFD9A0', 0, 9, 1.5); pl.position.set(0, 3.0, 0.4); g.add(pl);
    return { g, bulb, set(a) { bulb.material.emissiveIntensity = lerp(0.35, 5, a); glow.material.opacity = a * 0.9; pl.intensity = a * 7; } };
  };

  // ── set 1: the dusk main street (the lamp stands at x 3.7) ───────────────
  const SHOP_ORDER = [['BAKERY', '#C9603F', 'brick', '#D8343F'], ['CAFE', '#E58A6A', 'wood', '#2E4E3F'], ['BARBER', '#E3C16F', 'wood', '#3C6FB6'], ['TAILOR', '#B98ACF', 'wood', '#2E4E3F'],
    ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['GENERAL STORE', '#6FA3B8', 'wood', null], ['PHARMACY', '#5FA39A', 'wood', '#D8343F'], ['SHOES', '#D9A34A', 'wood', null],
    ['GRAND HOTEL', '#9E4A3A', 'brick', null], ['BANK', '#C7B79A', 'brick', null], ['THEATER', '#A3485A', 'brick', '#F2C230'], ['POST OFFICE', '#7FA36A', 'brick', '#2E4E8A']];
  const ST = WD.mainStreet(E, { dusk: true, shops: SHOP_ORDER });
  ST.sun.key.position.set(-8, 6, -14); ST.sun.key.target.position.set(2, 0, 0);
  Object.assign(ST.sun.key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 60 }); ST.sun.key.shadow.camera.updateProjectionMatrix();
  const stLamp = makeLamp(ST.scene, 3.7, -0.6);
  const stGus = mk('gus'), stPip = mk('pip', { height: 1.4 });
  [stGus, stPip].forEach((p) => { ST.scene.add(p.group); p.tint('#FFE9DA'); });
  const stPeople = () => [...ST.people, stGus, stPip];
  const sPlace = () => { stGus.at(1.55, 0, 0); stPip.at(2.75, 0, 0.25); stGus.group.visible = stPip.group.visible = true; };
  // the tug-of-war rope (3D) with a red flag
  const ropeM = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), new THREE.MeshBasicMaterial({ color: '#C9955C' })); ropeM.visible = false; ST.scene.add(ropeM);
  const flagM = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 3), new THREE.MeshBasicMaterial({ color: '#D8343F', side: THREE.DoubleSide })); flagM.rotation.x = Math.PI; flagM.visible = false; ST.scene.add(flagM);
  const handW = (p, side) => { const h = p.hands[side]; const w = p.H / 2; return p.mesh.localToWorld(V3(((h[0] - 256) / 512) * w, (p.H * (1000 - h[1])) / 1024, 0.04)); };
  const rope = (flagK) => {
    stGus.group.updateMatrixWorld(true); stPip.group.updateMatrixWorld(true);
    const a = handW(stGus, 'R'), b = handW(stPip, 'L'); const len = a.distanceTo(b);
    ropeM.position.copy(mix(a, b, 0.5)); ropeM.scale.set(1, len, 1); ropeM.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize());
    flagM.position.copy(mix(a, b, flagK)).add(V3(0, -0.24, 0.02)); ropeM.visible = flagM.visible = true;
  };

  // ── set 2: a meadow whose sky runs dawn, noon, dusk; a lamp, the sun ─────
  const MD = WD.meadow(E, { fenceOn: false, treesOn: true });
  Object.assign(MD.sun.key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 60 }); MD.sun.key.shadow.camera.updateProjectionMatrix();
  const mdSky = MD.scene.children.find((o) => o.renderOrder === -10);
  const mdClouds = MD.scene.children.filter((o) => o.isSprite);
  const mdHemi = MD.sun.group.children.find((o) => o.isHemisphereLight);
  const sunSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, color: '#FFF6C8', toneMapped: false, fog: false, depthWrite: false })); MD.scene.add(sunSpr);
  const glowSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#FFE9A8', toneMapped: false, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.7 })); MD.scene.add(glowSpr);
  const mdLamp = makeLamp(MD.scene, 1.9, -0.6);
  const mdGus = mk('gus'), mdPip = mk('pip', { height: 1.4 }); const mdPeople = [mdGus, mdPip];
  mdPeople.forEach((p) => MD.scene.add(p.group));
  const mdPlace = () => { mdGus.at(-0.55, 0, 0); mdPip.at(0.7, 0, 0.25); mdGus.group.visible = mdPip.group.visible = true; };
  const setMeadow = (pa, pb, k, elev, az = 0, o = {}) => {
    const A = PRE[pa], B = PRE[pb || pa], m = (key) => lc(A[key], B[key], k);
    const u = mdSky.material.uniforms; u.top.value.copy(m('top')); u.hor.value.copy(m('hor')); u.gnd.value.copy(m('hor'));
    MD.sun.key.color.copy(m('key')); MD.sun.key.intensity = lerp(A.ki, B.ki, k);
    MD.sun.key.position.copy(dirOf(Math.max(elev, 14), az).multiplyScalar(18)); MD.sun.key.target.position.set(0, 0, 0);
    mdHemi.color.copy(m('hemiSky')); mdHemi.groundColor.copy(m('hemiGnd')); mdHemi.intensity = lerp(A.hemiI, B.hemiI, k);
    mdClouds.forEach((c) => c.material.color.copy(m('cloud')));
    sunSpr.position.copy(dirOf(elev, az).multiplyScalar(150)); sunSpr.material.color.copy(m('sun')); glowSpr.position.copy(sunSpr.position); glowSpr.material.color.copy(m('glow'));
    const s = SUN_R * 2 * (o.size ?? 1); sunSpr.scale.set(s, s, 1); glowSpr.scale.set(s * 3.4, s * 3.4, 1); glowSpr.material.opacity = o.glow ?? 0.75;
    const tone = m('tone'); mdPeople.forEach((p) => p.tint(tone)); mdLamp.set(o.lamp ?? 0);
  };

  // ── 2D overlays ──────────────────────────────────────────────────────
  const ptxt = (s, x, y, size, fill = INK, align = 'center', font = 'Inter') => { ctx.font = `900 ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = fill; ctx.fillText(s, x, y); };
  const pill = (x, y, w, h, fill, text, size = 44, fg = '#FFFFFF', rot = 0, sc = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, h / 2); ctx.fill();
    ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
    ptxt(text, 0, 3, size, fg); ctx.restore();
  };
  const star4 = (x, y, r, a = 1) => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.fillStyle = '#FFE27A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.28 : r, an = (i / 8) * TAU - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const calendar = (cx, cy, s, rot, month, day, tag, tagCol = '#D8343F', daySize = 190) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-180, -194, 380, 420, 28); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 420, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.roundRect(-190, -210, 380, 112, [28, 28, 0, 0]); ctx.fill(); ctx.stroke();
    ptxt(month, 0, -152, month.length > 6 ? 54 : 70, '#FFFFFF'); ptxt(day, 0, -10, daySize, INK);
    [-90, 90].forEach((x) => { ctx.fillStyle = '#C9C2B5'; ctx.beginPath(); ctx.arc(x, -210, 14, 0, 7); ctx.fill(); ctx.stroke(); });
    if (tag) { ctx.fillStyle = tagCol; ctx.beginPath(); ctx.roundRect(-250, 118, 500, 92, 20); ctx.fill(); ctx.stroke(); ptxt(tag, 0, 166, tag.length > 12 ? 46 : 54, '#FFFFFF'); }
    ctx.restore();
  };
  const notebook = (cx, cy, s, rot, title, rows, t, o = {}) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-362, -296, 760, 620, 26); ctx.fill();
    ctx.fillStyle = '#FFF2C4'; ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-380, -310, 760, 620, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D8343F'; ctx.fillRect(-300, -308, 8, 616);
    ctx.strokeStyle = '#B9B2A0'; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-370, -150 + i * 105); ctx.lineTo(370, -150 + i * 105); ctx.stroke(); }
    [-250, -120, 10, 140, 270].forEach((x) => { ctx.fillStyle = '#6B6578'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, -310, 16, 0, 7); ctx.fill(); ctx.stroke(); });
    ptxt(title, 40, -236, 52, '#2B3F5E');
    rows.forEach((r, i) => {
      const a = eo(clamp((t - r.t) / 0.28)); if (a <= 0) return; const y = -118 + i * 112 + (1 - a) * 30;
      ctx.save(); ctx.globalAlpha = a; ptxt(r.a, -250, y, 56, INK, 'left'); ptxt(r.b, 340, y, r.size || 56, r.col || '#B5372E', 'right'); ctx.restore();
    });
    ctx.restore();
  };
  const clockFace = (cx, cy, r, ang, pop = 1) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(10, 14, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.lineWidth = i % 3 === 0 ? 12 : 6; ctx.beginPath(); ctx.moveTo(Math.sin(a) * r * 0.8, -Math.cos(a) * r * 0.8); ctx.lineTo(Math.sin(a) * r * 0.92, -Math.cos(a) * r * 0.92); ctx.stroke(); }
    const hand = (a, len, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * r * len, -Math.cos(a) * r * len); ctx.stroke(); };
    hand(ang / 12, 0.5, 18, INK); hand(ang, 0.78, 12, INK);
    ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.restore();
  };
  const sunIcon = (cx, cy, r, rot = 0, pop = 1) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.rotate(rot); ctx.lineJoin = 'round';
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ctx.save(); ctx.rotate(a); ctx.fillStyle = '#FFB020'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 1.02); ctx.lineTo(0, -r * 1.5); ctx.lineTo(r * 0.16, -r * 1.02); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#FFD84A'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.35, r * 0.2, r * 0.12, -0.6, 0, 7); ctx.fill(); ctx.restore();
  };
  const card = (cx, cy, w, h, head, headCol, pop = 1) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 14, w, h, 28); ctx.fill();
    ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = headCol; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 92, [28, 28, 0, 0]); ctx.fill(); ctx.stroke();
    ptxt(head, 0, -h / 2 + 46, 48, '#FFFFFF'); ctx.restore();
  };
  const burst = (cx, cy, r, text, pop, rot = -0.1) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(pop, pop); ctx.lineJoin = 'round';
    ctx.fillStyle = '#D8343F'; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); for (let i = 0; i < 24; i++) { const rr = i % 2 ? r * 0.8 : r, a = (i / 24) * TAU; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ptxt(text, 0, 4, r * (text.length > 5 ? 0.42 : 0.62), '#FFFFFF'); ctx.restore();
  };
  const stampBox = (cx, cy, text, a, col = '#C8283A', size = 92) => {
    if (a <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12); const s = lerp(2.4, 1, eo(clamp(a))); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a * 1.6);
    ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 70;
    ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.6, 22); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.6, 22); ctx.stroke(); ptxt(text, 0, 4, size, col); ctx.restore();
  };
  const banner = (text, t0, t, col = '#2B3F5E') => { const a = eob(clamp((t - t0) / 0.25)); if (a > 0) pill(540, 250, 640, 96, col, text, 54, '#FFFFFF', 0, a); };
  const arrow = (x, y, len, a = 1, c = '#D8343F') => { ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.moveTo(x + len - 34, y - 34); ctx.lineTo(x + len, y); ctx.lineTo(x + len - 34, y + 34); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 14; ctx.stroke(); ctx.restore(); };

  // ── 1 · HOOK: the lamp comes on at sunset (crane down the dusk street) ──
  const wSun0 = Wd('sunset', 0), wSho0 = Wd('shortest', 0), wHas0 = Wd('hasn', 0);
  { const st = 0;
    add({ id: 'S01', at: st, note: 'HOOK: crane down the dusk street; Gus raises his arm and the lamp comes on on "sunset"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(eo(seg(t, wSun0 - 0.05, wSun0 + 0.35))); ropeM.visible = flagM.visible = false;
      const up = eob(seg(t, wSun0 - 0.55, wSun0 - 0.05));
      stGus.set({ mood: 'proud', armR: [lerp(10, 150, up), 8], armL: [10, 8], blink: blink(t), look: [0.7, -0.7] });
      stPip.set({ mood: 'happy', look: [0.6, -0.7], blink: blink(t, 1), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(ST.scene, stPeople(), V3(0.2, 5.0, 12), V3(1.5, 1.5, 5.4), V3(2.4, 2.2, -0.5), V3(2.4, 1.5, 0), k, { ...LOOKS.street, fov: 40 });
      blit();
    } });
    cue(0.04, 'whoosh', { gain: 0.6 }); cue(wSun0 - 0.02, 'sparkle', { gain: 0.6 }); }

  // ── 2 · "The shortest day hasn't." DEC 21 calendar, NOT YET ──
  { const st = wSho0 - 0.14;
    add({ id: 'S02', at: st, note: 'close on Gus and Pip; a calendar DEC 21 SHORTEST DAY pops in, NOT YET stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      stGus.set({ mood: 'neutral', armR: [10, 8], armL: [10, 8], look: [0.4, 0], blink: blink(t, 0.4) });
      stPip.set({ mood: t > wHas0 ? 'sly' : 'neutral', look: [-0.4, 0], blink: blink(t, 1.5), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(ST.scene, stPeople(), V3(0.5, 1.5, 3.8), V3(1.3, 1.55, 3.0), V3(2.2, 1.55, 0), V3(2.3, 1.5, 0), k, { ...LOOKS.street, fov: 46 });
      blit();
      const a = clamp((t - wSho0 + 0.05) / 0.3); if (a > 0) calendar(540, 600, 1.15 * eob(a), lerp(0.35, 0.05, eo(a)), 'DECEMBER', '21', 'SHORTEST DAY', '#3C6FB6');
      stampBox(540, 960, 'NOT YET', (t - wHas0) / 0.22);
    } });
    cue(wSho0, 'pop', { gain: 0.8 }); cue(wHas0, 'stamp', { gain: 0.8 }); }

  // ── 3 · "In New York, that was December seventh." ──
  const wDec1 = Wd('December', 1), wNY = Wd('York', 1);
  { const st = cut(1);
    add({ id: 'S03', at: st, note: 'wide dusk street, lamp lit; NEW YORK tag, calendar DEC 7 EARLIEST SUNSET', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      stGus.set({ mood: 'happy', armR: [10, 8], armL: [10, 8], look: [0.7, -0.4], blink: blink(t, 0.3) });
      stPip.set({ mood: 'happy', look: [0.5, -0.4], blink: blink(t, 1), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(ST.scene, stPeople(), V3(-2.4, 2.3, 10.5), V3(0.2, 1.8, 7.2), V3(2.4, 2.4, -1), V3(2.4, 2.1, 0), k, { ...LOOKS.street, fov: 44 });
      blit();
      const p = clamp((t - wNY + 0.1) / 0.25); if (p > 0) pill(540, 250, 560, 96, '#2B3F5E', 'NEW YORK', 58, '#FFFFFF', 0, eob(p));
      const a = clamp((t - wDec1 + 0.05) / 0.3); if (a > 0) calendar(540, 640, 1.15 * eob(a), lerp(-0.35, -0.05, eo(a)), 'DECEMBER', '7', 'EARLIEST SUNSET', '#D8343F');
    } });
    cue(st, 'whoosh'); cue(wNY, 'pop', { gain: 0.6 }); cue(wDec1, 'stamp', { gain: 0.8 }); }

  // ── 4 · "Pip writes down when her grandpa lights the lamp." (Pip writes, camera swings up to the lamp) ──
  const wLig2 = Wd('lights', 2), wLamp2 = Wd('lamp', 2);
  { const st = cut(2);
    add({ id: 'S04', at: st, note: 'Pip writes in her log, camera swings up as Gus lights the lamp on "lamp"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(eo(seg(t, wLamp2 - 0.1, wLamp2 + 0.3))); ropeM.visible = flagM.visible = false;
      const up = eob(seg(t, wLig2 - 0.25, wLig2 + 0.2));
      stGus.set({ mood: 'proud', armR: [lerp(10, 150, up), 8], armL: [10, 8], look: [0.8, -0.8], blink: blink(t, 0.6) });
      stPip.set({ mood: 'happy', look: [-0.2, 0.7], blink: blink(t, 2), armL: [60, -90], holdL: NOTE, v: 'n', armR: [lerp(40, 60, k), -40], bob: Math.sin(t * 9) * 1.5 });
      shoot(ST.scene, stPeople(), V3(1.5, 1.6, 2.6), V3(3.0, 1.8, 2.3), V3(2.6, 1.15, 0.25), V3(3.4, 2.7, -0.6), k, { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wLamp2 - 0.05, 'sparkle', { gain: 0.6 }); }

  // ── 5 · "Since then, it's crept later every night." (Pip's log, rows appear) ──
  const wSince = Wd('Since', 3), wLater3 = Wd('later', 3), wNight3 = Wd('night', 3);
  { const st = cut(3);
    add({ id: 'S05', at: st, note: "Pip's log: DEC 7 4:28:26, DEC 10 4:28:33, DEC 14 4:29:13, each a little later", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      stGus.set({ mood: 'happy', armR: [10, 8], armL: [10, 8], look: [0.2, 0], blink: blink(t, 0.7) });
      stPip.set({ mood: 'proud', look: [0, 0.2], blink: blink(t, 1.7), armL: [60, -90], holdL: NOTE, v: 'n', armR: [60, -40] });
      shoot(ST.scene, stPeople(), V3(0.6, 1.4, 5.2), V3(1.5, 1.5, 4.4), V3(2.3, 1.3, 0), V3(2.5, 1.3, 0), k, { ...LOOKS.street, fov: 44 });
      blit();
      notebook(540, 690, 1.0, -0.03, "PIP'S SUNSET LOG", [{ a: 'DEC 7', b: '4:28:26 PM', t: wSince + 0.05 }, { a: 'DEC 10', b: '4:28:33 PM', t: wSince + 0.55 }, { a: 'DEC 14', b: '4:29:13 PM', t: wLater3 }], t);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wSince + 0.05, 'pop', { gain: 0.6 }); cue(wSince + 0.55, 'pop', { gain: 0.6 }); cue(wLater3, 'pop', { gain: 0.6 }); }

  // ── 6 · "Yet the days are still getting shorter." (Pip puzzled; day length 9h22 -> 9h15) ──
  const wDays4 = Wd('days', 4), wShort4 = Wd('shorter', 4);
  { const st = cut(4);
    add({ id: 'S06', at: st, note: 'Pip puzzled close-up; DAY LENGTH 9 h 22 min drops to 9 h 15 min', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); stPip.at(2.6, 0, 0.5); ropeM.visible = flagM.visible = false;
      stPip.set({ mood: lt > 0.5 ? 'dizzy' : 'worried', sweat: 1, look: [0, -0.3], armL: [40, -60], holdL: NOTE, v: 'n', armR: [30, -40], bob: Math.sin(t * 7) * 2 });
      stGus.set({ mood: 'neutral', armR: [10, 8], armL: [10, 8], look: [0.7, 0], blink: blink(t) });
      shoot(ST.scene, stPeople(), V3(1.6, 1.3, 2.9), V3(2.2, 1.35, 2.2), V3(2.65, 1.1, 0.5), null, k, { ...LOOKS.street, fov: 40 });
      blit();
      const a = eob(clamp((t - st - 0.05) / 0.3));
      if (a > 0) {
        card(540, 540, 880, 480, 'DAY LENGTH', '#3C6FB6', a);
        ctx.save(); ctx.translate(540, 540); ctx.scale(a, a);
        ptxt('DEC 7', -270, -40, 40, '#6B6578'); ptxt('9 h 22 min', -270, 30, 52, INK);
        const dn = eo(clamp((t - wShort4 + 0.35) / 0.3));
        ptxt('DEC 21', 270, -40, 40, '#6B6578'); ctx.globalAlpha = dn; ptxt('9 h 15 min', 270, 30 + (1 - dn) * -20, 52, '#B5372E'); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(0, 20); arrow(-45, 0, 90, 1, '#3C6FB6'); ctx.restore();
        ptxt('SHORTER EVERY DAY', 0, 135, 42, '#B5372E');
        ctx.restore();
      }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'pop', { gain: 0.7 }); cue(wShort4 - 0.3, 'tock', { gain: 0.8 }); cue(wShort4, 'boing', { gain: 0.5 }); }

  // ── 7a · "Why? Clocks say every day lasts" (Gus pulls out a pocket watch) ──
  const wExac5 = Wd('exactly', 5), wTw5 = Wd('twenty', 5), wClocks5 = Wd('Clocks', 5);
  { const st = cut(5);
    add({ id: 'S07', at: st, note: 'Gus pulls out a pocket watch (close-up)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); stGus.at(1.7, 0, 0.3); ropeM.visible = flagM.visible = false;
      const up = eob(seg(t, st + 0.1, st + 0.5));
      stGus.set({ mood: 'smug', armR: [lerp(10, 70, up), lerp(8, 60, up)], holdR: WATCH, v: 'w', armL: [10, 8], look: [0.3, 0.4], blink: blink(t, 0.2), talk: talk(t, t > wClocks5 && t < wExac5) });
      stPip.set({ mood: 'happy', look: [-0.5, 0.2], blink: blink(t, 1.1), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(ST.scene, stPeople(), V3(0.4, 1.55, 3.0), V3(1.1, 1.6, 2.2), V3(1.8, 1.55, 0.3), V3(1.9, 1.5, 0.3), k, { ...LOOKS.street, fov: 40 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.35, 'pop', { gain: 0.6 }); cue(wClocks5, 'tock', { gain: 0.9 }); }

  // ── 7b · "exactly twenty-four hours." (big clock, hands whirl one full day) ──
  { const st = wExac5 - 0.12;
    add({ id: 'S08', at: st, note: 'big clock overlay spins; 24 HOURS pill pops on "twenty-four"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      stGus.set({ mood: 'proud', armR: [70, 60], holdR: WATCH, v: 'w', armL: [10, 8], look: [0.2, -0.3], blink: blink(t, 0.2) });
      stPip.set({ mood: 'happy', look: [-0.4, -0.2], blink: blink(t, 1.1), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(ST.scene, stPeople(), V3(0.2, 0.95, 3.8), V3(1.1, 1.2, 3.2), V3(2.2, 1.5, 0), V3(2.2, 1.6, 0), eio(k), { ...LOOKS.street, fov: 44 });
      blit();
      const a = eob(clamp((t - st) / 0.28)); if (a > 0) {
        clockFace(540, 600, 300, (t - st) * 4.2, a);
        const p = clamp((t - wTw5 + 0.05) / 0.25); if (p > 0) pill(540, 950, 520, 100, '#3C6FB6', '24 HOURS', 62, '#FFFFFF', -0.03, eob(p));
      }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + 0.2 + i * 0.25, 'tock', { gain: 0.6 }); cue(wTw5, 'ding', { gain: 0.7 }); }

  // ── 8 · "But the sun's day is about thirty seconds longer right now." (two cards: CLOCK DAY vs SUN DAY) ──
  const wSun6 = Wd("sun's", 6), wThirty6 = Wd('thirty', 6), wLong6 = Wd('longer', 6);
  { const st = cut(6);
    add({ id: 'S09', at: st, note: 'meadow at dusk, big low sun; cards CLOCK DAY 24:00:00 vs SUN DAY 24:00:30, +30 s burst', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mdPlace(); setMeadow('dusk', 'dusk', 0, 7, 0, { size: 1.15, glow: 0.85 });
      mdGus.set({ mood: 'happy', armR: [10, 8], armL: [10, 8], look: [0.5, -0.5], blink: blink(t, 0.5) });
      mdPip.set({ mood: 'happy', look: [0.4, -0.5], blink: blink(t, 1.4), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(MD.scene, mdPeople, V3(0.4, 0.95, 5.4), V3(0.1, 1.1, 4.4), aim(V3(0, 1, 7), 5, 0), aim(V3(0, 1, 6), 7, 0), k, { ...LOOKS.field, fov: 50 });
      blit();
      const a = eob(clamp((t - st - 0.05) / 0.3)); const b = eob(clamp((t - wSun6 + 0.05) / 0.3));
      if (a > 0) { card(290, 560, 440, 470, 'CLOCK DAY', '#3C6FB6', a); clockFace(290, 560, 108, (t - st) * 2.5, a); ctx.save(); ctx.translate(290, 560); ctx.scale(a, a); ptxt('24:00:00', 0, 170, 58, INK); ctx.restore(); }
      if (b > 0) { card(790, 560, 440, 470, 'SUN DAY', '#E58A1F', b); sunIcon(790, 548, 66, (t - st) * 0.9, b); ctx.save(); ctx.translate(790, 560); ctx.scale(b, b); ptxt('24:00:30', 0, 170, 58, '#B5372E'); ctx.restore(); }
      const c = clamp((t - wThirty6 + 0.05) / 0.25); if (c > 0) burst(540, 985, 122, '+30 s', eob(c), -0.12);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'pop', { gain: 0.6 }); cue(wSun6, 'pop', { gain: 0.7 }); cue(wThirty6, 'boing', { gain: 0.7 }); cue(wLong6, 'ding', { gain: 0.6 }); }

  // ── 9a · "So noon slips later every day," (the sun's noon slides toward 12:00 on the clock) ──
  const wNoon7 = Wd('noon', 7), wSlips7 = Wd('slips', 7), wEvery7 = Wd('every', 7), wDrag7 = Wd('dragging', 7);
  { const st = cut(7);
    add({ id: 'S10', at: st, note: 'noon sky, high sun; strip: sun at 11:47 (Dec 7), 11:54 (Dec 21), 11:59 (Dec 31), sliding toward 12:00', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mdPlace(); setMeadow('noon', 'noon', 0, 56, 0, { size: 1.0, glow: 0.6 });
      mdGus.set({ mood: 'neutral', armR: [10, 8], armL: [10, 8], look: [0.2, -0.9], blink: blink(t, 0.5) });
      mdPip.set({ mood: 'happy', look: [0.2, -0.9], blink: blink(t, 1.4), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(MD.scene, mdPeople, V3(0.3, 0.9, 6.6), V3(0.1, 1.0, 5.8), aim(V3(0, 1, 6), 30, 0), aim(V3(0, 1, 5), 33, 0), k, { ...LOOKS.field, fov: 64 });
      blit();
      const a = eob(clamp((t - st - 0.05) / 0.3)); if (a > 0) {
        card(540, 640, 1000, 540, "SUN'S NOON, BY THE CLOCK", '#3C6FB6', a);
        ctx.save(); ctx.translate(540, 640); ctx.scale(a, a);
        const ax = (s) => -420 + (s / 900) * 840, y0 = 90;           // 11:45:00 .. 12:00:00
        ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-440, y0); ctx.lineTo(440, y0); ctx.stroke();
        [[0, '11:45'], [300, '11:50'], [600, '11:55'], [900, '12:00']].forEach(([s, lab]) => { ctx.beginPath(); ctx.moveTo(ax(s), y0 - 14); ctx.lineTo(ax(s), y0 + 14); ctx.stroke(); ptxt(lab, ax(s), y0 + 52, 40, '#6B6578'); });
        [[154, 'DEC 7', wNoon7 - 0.05], [552, 'DEC 21', wSlips7 + 0.15], [846, 'DEC 31', wEvery7 + 0.25]].forEach(([s, lab, t0], i) => {
          const p = eob(clamp((t - t0) / 0.25)); if (p <= 0) return;
          sunIcon(ax(s), y0 - 130, 40 * p, t * 0.8 + i, 1); ptxt(lab, ax(s), y0 - 52, 38, '#B5372E');
        });
        ctx.restore();
      }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wNoon7 - 0.05, 'pop', { gain: 0.7 }); cue(wSlips7 + 0.15, 'pop', { gain: 0.7 }); cue(wEvery7 + 0.25, 'pop', { gain: 0.7 }); }

  // ── 9b · "dragging sunrise and sunset with it." (the sun crosses the sky; both ends of the day slide later) ──
  const wSunr7 = Wd('sunrise', 7), wSuns7 = Wd('sunset', 7);
  { const st = wDrag7 - 0.1;
    add({ id: 'S11', at: st, note: 'time-lapse sun across the sky; SUNRISE +10 min later, SUNSET +3 min later (DEC 7 to DEC 21)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mdPlace();
      const el = Math.sin(clamp(lt / d) * Math.PI) * 52 + 3, az = lerp(-62, 62, clamp(lt / d));
      setMeadow(k < 0.5 ? 'dawn' : 'noon', k < 0.5 ? 'noon' : 'dusk', k < 0.5 ? k * 2 : (k - 0.5) * 2, el, az, { size: 0.9, glow: 0.7 });
      mdGus.set({ mood: 'neutral', armR: [10, 8], armL: [10, 8], look: [lerp(-0.6, 0.6, k), -0.5], blink: blink(t, 0.4) });
      mdPip.set({ mood: 'happy', look: [lerp(-0.6, 0.6, k), -0.5], blink: blink(t, 1.2), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(MD.scene, mdPeople, V3(0.0, 1.0, 7.4), V3(0.0, 1.1, 6.6), aim(V3(0, 1, 9), 26, 0), null, 0, { ...LOOKS.field, fov: 72 });
      blit();
      const a = eob(clamp((t - st - 0.05) / 0.3)); if (a > 0) {
        card(540, 650, 940, 480, 'DEC 7  →  DEC 21', '#3C6FB6', a);
        ctx.save(); ctx.translate(540, 650); ctx.scale(a, a);
        const r1 = eob(clamp((t - wSunr7 + 0.05) / 0.25)), r2 = eob(clamp((t - wSuns7 + 0.05) / 0.25));
        if (r1 > 0) { sunIcon(-340, -30, 36 * r1, t, 1); ptxt('SUNRISE', -270, -30, 46, INK, 'left'); ptxt('+10 min', 420, -30, 62, '#B5372E', 'right'); }
        if (r2 > 0) { sunIcon(-340, 110, 36 * r2, -t, 1); ptxt('SUNSET', -270, 110, 46, INK, 'left'); ptxt('+3 min', 420, 110, 62, '#B5372E', 'right'); }
        ctx.restore();
      }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'slide', { dur: 1.8, gain: 0.4 }); cue(wSunr7, 'pop', { gain: 0.7 }); cue(wSuns7, 'pop', { gain: 0.7 }); }

  // ── 10 · "Before December seventh, shrinking days won that tug of war." (Gus = shrinking days pulls the flag his way) ──
  const wShr8 = Wd('shrinking', 8), wWon8 = Wd('won', 8), wSev8 = Wd('seventh', 8);
  const tugScene = (lt, t, flagK, gx, px, mg, mp, labels) => {
    stLamp.set(1); stGus.at(gx, 0, 0); stPip.at(px, 0, 0.1);
  };
  { const st = cut(8);
    add({ id: 'S12', at: st, note: 'tug of war: Gus (SHRINKING DAYS) beats Pip (SLIDING NOON); the flag slides to his side', draw(lt, d, t, blit) {
      const k = clamp(lt / d), w = eo(clamp((t - wShr8) / 0.8));
      tugScene(); stGus.at(lerp(1.75, 1.5, w), 0, 0); stPip.at(lerp(3.4, 3.0, w), 0, 0.1);
      stGus.set({ mood: 'proud', armR: [62, 5], armL: [10, 8], lean: -8 - w * 4, look: [0.4, 0.3], blink: blink(t, 0.5), bob: Math.sin(t * 6) * 2 });
      stPip.set({ mood: 'worried', sweat: 1, armL: [62, 5], armR: [10, 8], lean: 10 + w * 6, look: [-0.4, 0.3], blink: blink(t, 1.2), bob: Math.sin(t * 6 + 1) * 2 });
      shoot(ST.scene, stPeople(), V3(1.9, 1.25, 7.6), V3(2.5, 1.3, 7.0), V3(2.3, 1.15, 0), V3(2.3, 1.2, 0), eio(k), { ...LOOKS.street, fov: 42, pre: () => rope(lerp(0.5, 0.22, w)) });
      blit();
      const ga = scr(V3(stGus.group.position.x, 2.35, 0)), pa = scr(V3(stPip.group.position.x, 2.05, 0.1));
      const l1 = eob(clamp((t - st - 0.1) / 0.25)); if (l1 > 0) { pill(ga.x, ga.y, 380, 76, '#3C6FB6', 'SHRINKING DAYS', 34, '#FFFFFF', -0.04, l1); pill(pa.x, pa.y, 340, 76, '#E58A1F', 'SLIDING NOON', 34, '#FFFFFF', 0.04, l1); }
      banner('BEFORE DEC 7', st + 0.05, t);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wShr8, 'pop', { gain: 0.6 }); cue(wWon8, 'boing', { gain: 0.6 }); }

  // ── 11 · "After that, the sliding noon wins the evenings." (the flag flips to Pip, Gus topples) ──
  const wAft9 = Wd('After', 9), wSlid9 = Wd('sliding', 9), wWins9 = Wd('wins', 9);
  { const st = cut(9);
    add({ id: 'S13', at: st, note: 'Pip (SLIDING NOON) pulls the flag her way, Gus tumbles back; AFTER DEC 7', draw(lt, d, t, blit) {
      const k = clamp(lt / d), w = eo(clamp((t - wSlid9 + 0.1) / 0.7)), fall = eo(clamp((t - wWins9) / 0.5));
      tugScene(); stGus.at(lerp(1.5, 2.05, w), 0, 0); stPip.at(lerp(3.0, 3.45, w), 0, 0.1);
      stGus.set({ mood: t > wWins9 ? 'dizzy' : 'shock', sweat: 1, armR: [62, 5], armL: [10, 8], lean: lerp(-10, 14, w) + fall * 14, look: [0.4, 0.3], blink: 0, bob: Math.sin(t * 6) * 2 });
      stPip.set({ mood: t > wWins9 ? 'laugh' : 'proud', armL: [62, 5], armR: [lerp(10, 150, fall), 8], lean: lerp(10, -14, w), look: [-0.4, 0.2], blink: blink(t, 1.2), legs: fall > 0.1 && Math.sin(t * 14) > 0 ? 'jump' : 'stand' });
      shoot(ST.scene, stPeople(), V3(2.6, 1.25, 7.0), V3(1.9, 1.3, 7.6), V3(2.4, 1.15, 0), V3(2.3, 1.2, 0), eio(k), { ...LOOKS.street, fov: 42, pre: () => rope(lerp(0.22, 0.78, w)) });
      blit();
      const ga = scr(V3(stGus.group.position.x, 2.35, 0)), pa = scr(V3(stPip.group.position.x, 2.05, 0.1));
      pill(ga.x, ga.y, 380, 76, '#3C6FB6', 'SHRINKING DAYS', 34, '#FFFFFF', -0.04, 1); pill(pa.x, pa.y, 340, 76, '#E58A1F', 'SLIDING NOON', 34, '#FFFFFF', 0.04, 1);
      banner('AFTER DEC 7', st + 0.02, t, '#E58A1F');
      const s = clamp((t - wWins9) / 0.3); if (s > 0) { star4(780, 560, 60 * eob(s), 1); star4(300, 640, 44 * eob(s), 1); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wSlid9, 'zip', { gain: 0.6 }); cue(wWins9, 'boing', { gain: 0.8 }); cue(wWins9 + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── 12 · "Mornings still lose," (dark dawn: Pip yawns beside the still-lit lamp) ──
  const wMorn10 = Wd('Mornings', 10), wLose10 = Wd('lose', 10), wSo10 = Wd('so', 10), wLatest10 = Wd('latest', 10), wJan10 = Wd('January', 10);
  { const st = cut(10);
    add({ id: 'S14', at: st, note: 'dawn meadow, lamp still lit, Pip sleepy and yawning', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mdPlace(); setMeadow('dawn', 'dawn', 0, -4, 20, { size: 0.9, glow: 0.4, lamp: 1 }); mdGus.group.visible = false; mdPip.at(0.4, 0, 0.3);
      mdPip.set({ mood: 'tired', look: [0.2, 0.4], blink: lt < 0.7 ? 1 : 0, talk: lt > 0.7 ? 0.6 + 0.4 * Math.sin(t * 5) : 0, armL: [60, -90], holdL: NOTE, v: 'n', armR: [lt > 0.9 ? 140 : 10, 40], bob: Math.sin(t * 3) * 3 });
      shoot(MD.scene, mdPeople, V3(0.0, 1.3, 5.6), V3(0.7, 1.3, 4.8), V3(1.1, 1.5, 0), V3(1.2, 1.7, -0.3), k, { ...LOOKS.field, fov: 46 });
      blit();
      const z = clamp((t - wLose10 + 0.4) / 0.4); if (z > 0) ptxt('Z z z', 760 + Math.sin(t * 3) * 14, 560 - eo(z) * 80, 90 * eob(z), '#FFFFFF');
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wLose10 - 0.1, 'inhale', { gain: 0.5 }); }

  // ── 13 · "so the latest sunrise comes in January." (sun creeps up, calendar JANUARY LATEST SUNRISE) ──
  { const st = wSo10 - 0.1;
    add({ id: 'S15', at: st, note: 'the sun creeps up over the hills; calendar page JANUARY, LATEST SUNRISE', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); mdPlace(); setMeadow('dawn', 'noon', 0.18 * k, lerp(-1, 6, k), 8, { size: 1.0, glow: 0.8, lamp: 1 }); mdGus.group.visible = false; mdPip.at(0.4, 0, 0.3);
      mdPip.set({ mood: 'happy', look: [0.6, -0.5], blink: blink(t, 1.2), armL: [60, -90], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(MD.scene, mdPeople, V3(-0.4, 1.0, 5.2), V3(0.2, 1.1, 4.4), aim(V3(0, 1, 6), 1, 4), aim(V3(0, 1, 5), 3, 6), k, { ...LOOKS.field, fov: 46 });
      blit();
      const a = clamp((t - wLatest10 + 0.1) / 0.3); if (a > 0) { calendar(540, 600, 1.15 * eob(a), lerp(0.35, 0.05, eo(a)), 'JANUARY', '', 'LATEST SUNRISE', '#E58A1F'); sunIcon(540 + Math.sin(lerp(0.35, 0.05, eo(a))) * 0, 600 - 8, 56 * eob(a), t * 0.6, 1); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wLatest10, 'pop', { gain: 0.8 }); cue(wJan10, 'ding', { gain: 0.7 }); }

  // ── 14 · "By the shortest day, the lamp comes on three minutes later." (Pip's log: DEC 7 4:28 PM, DEC 21 4:32 PM, +3 MIN) ──
  const wShort11 = Wd('shortest', 11), wThree11 = Wd('three', 11), wMin11 = Wd('minutes', 11);
  { const st = cut(11);
    add({ id: 'S16', at: st, note: "Pip's log compares DEC 7 4:28 PM and DEC 21 4:32 PM, burst +3 MIN", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      const up = eob(seg(t, st + 0.1, st + 0.5));
      stGus.set({ mood: 'proud', armR: [lerp(10, 150, up), 8], armL: [10, 8], look: [0.8, -0.8], blink: blink(t, 0.6) });
      stPip.set({ mood: 'proud', look: [0, 0.2], blink: blink(t, 1.7), armL: [60, -90], holdL: NOTE, v: 'n', armR: [60, -40] });
      shoot(ST.scene, stPeople(), V3(2.4, 1.5, 5.0), V3(1.6, 1.6, 4.4), V3(2.4, 1.6, 0), V3(2.5, 1.7, 0), k, { ...LOOKS.street, fov: 44 });
      blit();
      notebook(540, 640, 1.0, 0.03, "PIP'S SUNSET LOG", [{ a: 'DEC 7', b: '4:28 PM', t: st + 0.1 }, { a: 'DEC 21', b: '4:32 PM', t: wShort11 + 0.1 }], t);
      const c = clamp((t - wThree11 + 0.05) / 0.25); if (c > 0) burst(780, 1010, 120, '+3 MIN', eob(c), 0.12);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'pop', { gain: 0.6 }); cue(wShort11 + 0.1, 'pop', { gain: 0.6 }); cue(wThree11, 'boing', { gain: 0.7 }); cue(wMin11, 'ding', { gain: 0.6 }); }

  // ── 15 · "So your sunsets are already getting later." (medium shot, Gus and Pip beam at the lamp) ──
  const wSuns12 = Wd('sunsets', 12), wLater12 = Wd('later', 12), wShort12 = Wd('shortest', 12), wCom12 = Wd('coming', 12);
  { const st = cut(12);
    add({ id: 'S17', at: st, note: 'Gus and Pip smile under the lit lamp, camera eases out', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      stGus.set({ mood: 'happy', armR: [10, 8], armL: [10, 8], look: [0.5, -0.3], blink: blink(t, 0.3) });
      stPip.set({ mood: 'laugh', look: [0.2, -0.3], blink: blink(t, 1.1), armL: [60, -90], holdL: NOTE, v: 'n', armR: [lerp(10, 150, eob(seg(t, wLater12 - 0.2, wLater12 + 0.1))), 8] });
      shoot(ST.scene, stPeople(), V3(1.6, 1.45, 3.4), V3(0.8, 1.7, 6.2), V3(2.5, 1.15, 0), V3(2.5, 1.35, -0.3), k, { ...LOOKS.street, fov: 44 });
      blit();
      const s = clamp((t - wLater12) / 0.3); if (s > 0) { star4(860, 760, 58 * eob(s), 1); star4(240, 900, 40 * eob(s), 1); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wLater12, 'sparkle', { gain: 0.6 }); }

  // ── 16 · LOOP "The shortest day is still coming." (wide dusk street as at the start; calendar DEC 21 returns) ──
  { const st = wShort12 - 0.12;
    add({ id: 'S18', at: st, note: 'LOOP: wide dusk street as in the opening, calendar DEC 21 COMING, sparkles on the last word', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); sPlace(); stLamp.set(1); ropeM.visible = flagM.visible = false;
      stGus.set({ mood: 'proud', armR: [150, 8], armL: [10, 8], look: [0.7, -0.7], blink: blink(t, 0.3) });
      stPip.set({ mood: 'happy', look: [0.6, -0.7], blink: blink(t, 1), armL: [50, -80], holdL: NOTE, v: 'n', armR: [10, 8] });
      shoot(ST.scene, stPeople(), V3(1.5, 1.5, 5.4), V3(0.2, 5.0, 12), V3(2.4, 1.2, 0), V3(2.4, 1.0, -0.5), k, { ...LOOKS.street, fov: 40 });
      blit();
      const a = clamp((t - wShort12 + 0.05) / 0.3); if (a > 0) calendar(540, 640, 1.1 * eob(a), lerp(0.3, 0.04, eo(a)) + Math.sin(t * 3) * 0.015, 'DECEMBER', '21', 'SHORTEST DAY', '#3C6FB6');
      const s = clamp((t - wCom12) / 0.3); if (s > 0) { const e = eob(s); star4(900, 420, 76 * e, 1); star4(190, 520, 52 * e, 1); star4(840, 900, 40 * e, 1); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(wShort12, 'pop', { gain: 0.8 }); cue(wCom12, 'ding', { gain: 0.8 }); cue(wCom12 + 0.1, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
