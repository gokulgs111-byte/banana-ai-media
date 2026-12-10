// The Tirumala world: golden-hour hills, cream temple towers, a festival forest, a treasury, night sky, and the effects that
// make a god appear (a ray fan behind the figure, floating diyas, stars). Built on the Tall Tale engine (world.js: sky, clouds,
// sunlight, tree, canvasTex, mat). Every set returns { scene, sun } and puts the action near the origin, camera looks toward -z.
//
//   hillsSet(E, { mood: 'dusk' | 'day' | 'night' })    rolling olive grass, round trees + pines, pale teal hills, peach clouds
//   gopuramSet(E)                                      cream stepped temple tower, dark doorway with an amber lintel, stone steps
//   forestSet(E)                                       dark trees, brown path, festival bunting (the wedding)
//   treasurySet(E)                                     amber hall: a big gold ring behind, coins, red tiled floor
//   rayFan(opts)    -> { mesh, face(cam), spin(t) }    the sunburst behind a deity (add to a scene, place behind the figure)
//   diyas(scene, [[x, z], ...], opts)                  little glowing oil lamps scattered on the ground
//   moundSet / anthill(scale)                          a termite mound (Balaji's hiding place in the legend)
import * as THREE from 'three';
import { sky, clouds, sunlight, tree, canvasTex, mat } from './world.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const box = (w, h, d, m, x, y, z, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };

export const MP = { grass: '#76A61F', grassNight: '#294A1A', treeG: '#54A02D', pineG: '#2F7A22', hillFar: '#9CBAB1', cloud: '#FBC5A0', cream: '#F6C9A2', amber: '#FE9200', red: '#821200', gold: '#F5A81B' };

// ---------- painted textures ----------
const grassTex = (col, rep = [40, 40]) => canvasTex('mgrass' + col, 512, 512, (g, w, h) => {      // olive grass with little dark "^ ^" tuft marks
  g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = shade(col, 0.66); g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = rnd(i * 1.7) * w, y = rnd(i * 3.1) * h; g.beginPath(); g.moveTo(x - 9, y + 6); g.lineTo(x, y - 6); g.lineTo(x + 9, y + 6); g.stroke(); }
}, rep);
const towerTex = (col) => canvasTex('tower' + col, 512, 256, (g, w, h) => {                           // rows of arched niches
  g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = shade(col, 0.78); g.fillRect(0, 0, w, 14); g.fillRect(0, h - 22, w, 22);
  for (let i = 0; i < 14; i++) { const x = 18 + i * 36; g.fillStyle = shade(col, 0.6); g.beginPath(); g.roundRect(x, 46, 22, 150, [11, 11, 0, 0]); g.fill(); g.fillStyle = shade(col, 0.9); g.fillRect(x - 4, 190, 30, 8); }
}, [1, 1]);
const tileTex = (col) => canvasTex('tiles' + col, 256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = shade(col, 0.55); g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = shade(col, 0.82); g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w - 30, h / 2); g.lineTo(w / 2, h - 30); g.lineTo(30, h / 2); g.fill(); }, [14, 14]);

// ---------- trees ----------
function roundTree(s = 1, col = MP.treeG) { return tree(s, col, 'round'); }
export function pine(s = 1, col = MP.pineG) {
  const g = new THREE.Group(); cyl(0.1 * s, 0.14 * s, 0.7 * s, mat({ color: '#6B4A30' }), 0, 0.35 * s, 0, g);
  [[0.9, 0.7], [0.7, 1.4], [0.5, 2.0]].forEach(([r, y], i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, 1.1 * s, 7), mat({ color: shade(col, 0.92 + i * 0.08) })); c.position.y = (y + 0.35) * s; c.castShadow = true; g.add(c); });
  return g;
}
function scatterTrees(scene, spots, col) { return spots.map(([x, z, kind], i) => { const t = kind === 'pine' ? pine(1.3 + rnd(i) * 0.5) : roundTree(1.2 + rnd(i) * 0.5, col); t.position.set(x, 0, z); t.rotation.y = i; scene.add(t); return t; }); }

// ---------- sets ----------
export function hillsSet(E, { mood = 'dusk' } = {}) {
  const scene = new THREE.Scene(), night = mood === 'night', day = mood === 'day'; let cl = [], trees = [];
  sky(scene, night ? { top: '#000019', horizon: '#0B1E5A', ground: '#0B1E5A' } : day ? { top: '#4A90D9', horizon: '#CBEAF8' } : { top: '#8D74A6', horizon: '#F2B9A0' });
  const sun = sunlight(scene, E, night ? { col: '#7C93E0', i: 1.2, pos: [-6, 9, 5], hemi: 0.7, sky: '#4A5FA8', ground: '#1A2A18', env: 0.12, box: 14 }
    : day ? { pos: [8, 12, 6], box: 14 } : { col: '#FFD9A0', i: 3.0, pos: [-9, 5.5, 6], sky: '#E9C4D8', ground: '#7A6A30', hemi: 1.05, box: 14 });
  if (night) { const p = new Float32Array(900); for (let i = 0; i < 300; i++) { const a = rnd(i) * 6.283, e = 0.15 + rnd(i * 3) * 1.2, r = 300; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = -Math.abs(Math.sin(a)) * Math.cos(e) * r - 20; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#FFFFFF', size: 3.2, sizeAttenuation: false, fog: false }))); }
  else cl = clouds(scene, [[-30, 22, -90, 14], [28, 30, -100, 18], [62, 18, -80, 11], [-6, 14, -60, 8]], day ? '#FFFFFF' : MP.cloud);
  const gc = night ? MP.grassNight : MP.grass;
  const geo = new THREE.PlaneGeometry(200, 200, 80, 80), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (Math.abs(x) < 7 && Math.abs(y) < 12 ? 0.05 : 0) + Math.sin(x * 0.07) * 0.7 * Math.min(1, Math.abs(x) / 12) + Math.cos(y * 0.05 + 1) * 0.6 * Math.min(1, Math.abs(y + 20) / 25)); }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, mat({ map: grassTex(gc), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.1; ground.receiveShadow = true; scene.add(ground);
  [[-45, -85, 30, 12, MP.hillFar], [8, -95, 44, 16, MP.hillFar], [62, -88, 34, 11, MP.hillFar]].forEach(([x, z, r, h, c], i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat({ color: night ? shade(c, 0.22) : c })); m.scale.set(r, h, r * 0.5); m.position.set(x, -h * 0.3, z); scene.add(m); });
  trees = scatterTrees(scene, [[-6, -8, 'round'], [7, -12, 'round'], [-12, -16, 'pine'], [-9, -20, 'pine'], [13, -18, 'pine'], [16, -24, 'round'], [-18, -26, 'round'], [4, -30, 'pine'], [-3, -36, 'round'], [10, -40, 'round']], night ? '#1E4A2A' : MP.treeG);
  const cx = cl.map((c) => c.position.x);
  /** ambient motion: clouds drift, trees sway. Call anim(t) once per frame before rendering. */
  const anim = (t) => { cl.forEach((c, i) => { c.position.x = cx[i] + t * (2.4 + i * 0.7); }); trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.014; }); };
  return { scene, sun, ground, anim };
}

export function gopuramSet(E) {
  const scene = new THREE.Scene(); sky(scene, { top: '#8A71A0', horizon: '#F2B9A0' }); clouds(scene, [[-30, 22, -90, 14], [40, 28, -100, 16]], MP.cloud);
  const sun = sunlight(scene, E, { col: '#FFD9A0', i: 3.0, pos: [-10, 6, 8], sky: '#E9C4D8', ground: '#7A6A30', hemi: 1.0, box: 16, target: [0, 0, -4] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat({ map: grassTex(MP.grass), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const tw = new THREE.Group(); scene.add(tw); const TZ = -9; tw.position.set(0, 0, TZ);
  const wall = mat({ color: '#9A6D4A', roughness: 1 }); box(16, 1.1, 1.0, wall, 0, 0.55, 0, tw);            // low compound wall
  const tiers = [[6.4, 2.3], [5.4, 1.25], [4.5, 1.15], [3.7, 1.05], [3.0, 1.0], [2.3, 0.95]]; let y = 1.1;
  tiers.forEach(([w, h], i) => { const m = [towerTex(MP.cream), towerTex(MP.cream), mat({ color: shade(MP.cream, 0.8) }), mat({ color: shade(MP.cream, 1.05) }), towerTex(MP.cream), towerTex(MP.cream)]; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.62), m.map((t) => (t.isMaterial ? t : mat({ map: t, roughness: 0.95 })))); b.position.set(0, y + h / 2, 0); b.castShadow = b.receiveShadow = true; tw.add(b); y += h; });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.0, 0.9, 4), mat({ color: MP.gold, metalness: 0.2 })); cap.rotation.y = Math.PI / 4; cap.position.set(0, y + 0.45, 0); cap.castShadow = true; tw.add(cap);
  box(1.7, 2.6, 0.5, mat({ color: '#2A1620' }), 0, 1.4, 2.0, tw); box(2.3, 0.35, 0.8, mat({ color: MP.amber }), 0, 2.85, 2.05, tw);      // doorway + amber lintel
  for (let i = 0; i < 5; i++) box(3.2 + (4 - i) * 0.35, 0.12 * (i + 1), 0.9, mat({ color: shade('#B7B2B8', 0.9 + i * 0.03) }), 0, 0.06 * (i + 1), TZ + 2.5 + (4 - i) * 0.8, scene);       // stone steps up to the door
  return { scene, sun, tower: tw, anim: () => {} };
}

export function forestSet(E) {
  const scene = new THREE.Scene(); sky(scene, { top: '#5C1A3E', horizon: '#C8695C' });
  const sun = sunlight(scene, E, { col: '#FFB27A', i: 2.0, pos: [-8, 7, 6], sky: '#D9A0B8', ground: '#4A3A20', hemi: 0.9, box: 14 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat({ map: grassTex('#4F7A1E'), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 80), mat({ color: '#8A6A44', roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.0, -24); path.receiveShadow = true; scene.add(path);
  const trunks = []; for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (4 + rnd(i) * 7), z = -2 - i * 2.4; const g = new THREE.Group(); cyl(0.35, 0.5, 7, mat({ color: '#4A2A1A' }), 0, 3.5, 0, g, 10); const can = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), mat({ color: shade('#245A2C', 0.8 + rnd(i * 5) * 0.4) })); can.position.y = 8; can.castShadow = true; g.add(can); g.position.set(x, 0, z); scene.add(g); trunks.push(g); }
  // festival bunting strung across the path
  const cols = ['#FF9A1F', '#FFFFFF', '#2E9B4F', '#D8132B'];
  for (let k = 0; k < 4; k++) { const z = -3 - k * 4.4, a = new THREE.Vector3(-5.2, 4.4, z), b = new THREE.Vector3(5.2, 4.4, z), pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t, a.y - Math.sin(t * Math.PI) * 0.7, z)); }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2A1A10' })));
    for (let i = 1; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 3), new THREE.MeshStandardMaterial({ color: cols[(i + k) % 4], roughness: 0.8, emissive: cols[(i + k) % 4], emissiveIntensity: 0.15 })); f.position.copy(pts[i]); f.position.y -= 0.28; f.rotation.z = Math.PI; f.castShadow = true; scene.add(f); } }
  return { scene, sun, anim: () => {} };
}

export function treasurySet(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#CD6B00');
  const sun = sunlight(scene, E, { col: '#FFE3B0', i: 2.4, pos: [3, 9, 8], sky: '#FFD9A0', ground: '#7A2A10', hemi: 1.3, box: 10, env: 0.35 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat({ map: tileTex(MP.red), roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), mat({ color: '#D9830F', roughness: 0.9 })); wall.position.set(0, 8, -9); scene.add(wall);
  const gold = new THREE.MeshStandardMaterial({ color: MP.gold, metalness: 0.55, roughness: 0.32, emissive: '#7A4A00', emissiveIntensity: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.5, 16, 56), gold); ring.position.set(0, 4.4, -8.4); ring.castShadow = true; scene.add(ring);
  for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 20), gold); const a = rnd(i) * 6.28, r = 1.2 + rnd(i * 3) * 7; c.position.set(Math.cos(a) * r, 0.04 + (rnd(i * 7) > 0.8 ? 0.07 : 0), -Math.abs(Math.sin(a)) * r * 0.8 - 1.5); c.rotation.set(rnd(i * 2) * 0.4, 0, rnd(i * 5) * 0.4); c.castShadow = true; scene.add(c); }
  [-5.5, 5.5].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 14, 16), mat({ color: '#E0900F', roughness: 0.7 })); p.position.set(x, 6, -7.6); p.castShadow = true; scene.add(p); });
  return { scene, sun, ring, anim: (t) => { ring.rotation.y = Math.sin(t * 0.6) * 0.25; } };
}

/** Balaji's termite mound: lumpy red-brown dome with a dark hollow */
export function anthill(s = 1) {
  const g = new THREE.Group(), m = mat({ color: '#9A5A38', roughness: 1 });
  [[0, 0.55, 0, 0.95, 1.15], [0.55, 0.3, 0.2, 0.55, 0.7], [-0.5, 0.35, 0.1, 0.5, 0.7], [0.1, 1.2, -0.1, 0.4, 0.8]].forEach(([x, y, z, r, h]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r * s, 14, 10), m); b.scale.y = h / r; b.position.set(x * s, y * s, z * s); b.castShadow = b.receiveShadow = true; g.add(b); });
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.3 * s, 16), new THREE.MeshBasicMaterial({ color: '#2A1620' })); hole.position.set(0, 0.45 * s, 0.9 * s); g.add(hole);
  return g;
}

// ---------- effects ----------
/** the sunburst behind a deity: alternating yellow-green wedges with a warm centre. Put it behind the figure; face(cam) each frame. */
export function rayFan({ a = '#C2C257', b = '#A9AA4D', centre = '#FFE9A0', n = 22, size = 30, op = 0.95 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(512, 512); g.arc(512, 512, 760, (i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2); g.fill(); }
  const gr = g.createRadialGradient(512, 512, 0, 512, 512, 512); gr.addColorStop(0, centre); gr.addColorStop(0.1, 'rgba(255,233,160,0.6)'); gr.addColorStop(0.28, 'rgba(255,233,160,0)'); gr.addColorStop(1, 'rgba(255,233,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.center.set(0.5, 0.5);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, toneMapped: false, fog: false })); mesh.renderOrder = -5;
  return { mesh, face(cam) { mesh.quaternion.copy(cam.quaternion); return this; }, spin(t) { tex.rotation = t * 0.12; return this; } };
}

let flameT = null;
function flameTex() { if (flameT) return flameT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,244,190,1)'); gr.addColorStop(0.25, 'rgba(255,200,80,0.8)'); gr.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); flameT = new THREE.CanvasTexture(c); return flameT; }
/** glowing oil lamps on the ground */
export function diyas(scene, spots, { scale = 1 } = {}) {
  const grp = new THREE.Group(); scene.add(grp);
  spots.forEach(([x, z], i) => {
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#B8741A', metalness: 0.4, roughness: 0.5, side: THREE.DoubleSide })); bowl.position.set(x, 0.1 * scale, z); grp.add(bowl);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex(), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })); glow.scale.set(0.42 * scale, 0.42 * scale, 1); glow.position.set(x, 0.24 * scale, z); glow.userData.k = i; grp.add(glow);
  });
  grp.update = (t) => grp.children.forEach((c) => { if (c.isSprite) { const f = 0.85 + 0.15 * Math.sin(t * 9 + c.userData.k * 2.1) + 0.05 * Math.sin(t * 23 + c.userData.k); c.material.opacity = f; c.scale.set(0.42 * scale * f, 0.42 * scale * f, 1); } });
  return grp;
}
