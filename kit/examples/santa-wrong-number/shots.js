// THE WRONG NUMBER TO SANTA (1955): the shot list (Tall Tale 3D, lane A true story).
// A shot: { id, at, note, draw(lt, d, t, blit) }. Times come from the voice: cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const INK = '#1F1C33';
const mt = (o = {}) => WD.mat(o);
const bx = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cy = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };

// two 2D handsets a cartoon person can hold (red hotline, black house phone)
const HANDSET = (col) => (g, x, y) => { g.save(); g.translate(x, y - 4); g.rotate(-0.5); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-15, -160, 30, 160, 12); g.fill(); g.stroke(); [-160, -4].forEach((yy) => { g.beginPath(); g.ellipse(0, yy, 32, 20, 0, 0, 7); g.fill(); g.stroke(); }); g.restore(); };
const HS_RED = HANDSET('#D8343F'), HS_BLK = HANDSET('#2A2A33'), HS_CRM = HANDSET('#F4EFE4');
const POINTER = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-0.15); g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -300); g.stroke(); g.strokeStyle = '#E2B33C'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -300); g.stroke(); g.restore(); };

// the cast (original characters, Tall Tale recipe)
const LOOK = {
  kid: { body: '#F28C4A', hat: 'beanie', hatCol: '#3C6FB6', band: '#F4EFE4', kid: true, neck: 'scarf', neckCol: '#D8343F', extra: ['freckles'] },
  colonel: { body: '#3E5FA8', hat: 'mailcap', hatCol: '#2E4E8A', neck: 'tie', neckCol: '#D8343F', extra: ['mustache'] },
  airA: { body: '#6A8FC4', hat: 'mailcap', hatCol: '#3E5FA8', neck: 'tie', neckCol: '#1F1C33', extra: ['glasses'] },
  airB: { body: '#5C7FB5', hat: 'mailcap', hatCol: '#2E4E8A', neck: 'tie', neckCol: '#E2B33C', extra: ['freckles'] },
  v1: { body: '#4FB3A9', hat: 'beanie', hatCol: '#D8343F', band: '#FFFFFF', neck: 'scarf', neckCol: '#F2C230', extra: ['blush'] },
  v2: { body: '#B98ACF', hat: 'beanie', hatCol: '#D8343F', band: '#FFFFFF', extra: ['glasses'] },
  v3: { body: '#E58A6A', hat: 'beanie', hatCol: '#2F8F5B', band: '#FFFFFF', neck: 'scarf', neckCol: '#D8343F', extra: ['mustache'] },
  v4: { body: '#6FA35A', hat: 'beanie', hatCol: '#D8343F', band: '#FFFFFF', extra: ['freckles'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 }, board: { bloom: 0.45, aperture: 0.0008, maxblur: 0.006 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const scr = (v) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * 1080, (1 - (p.y * 0.5 + 0.5)) * 1920]; };

  // ── small 3D props ───────────────────────────────────────────────────
  const dialTex = WD.canvasTex('dial', 128, 128, (c) => { c.fillStyle = '#F4EFE4'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#2A2A33'; c.beginPath(); c.arc(64, 64, 20, 0, 7); c.fill(); for (let i = 0; i < 10; i++) { const a = -0.4 + i * 0.55; c.fillStyle = '#6B6760'; c.beginPath(); c.arc(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42, 8, 0, 7); c.fill(); } });
  const phone = (col) => {
    const g = new THREE.Group(), m = mt({ color: col, roughness: 0.3 }), ivory = mt({ color: '#F4EFE4' });
    bx(0.36, 0.1, 0.28, m, 0, 0.05, 0, g); bx(0.28, 0.08, 0.2, m, 0, 0.14, 0, g);
    const dial = cy(0.075, 0.075, 0.02, [m, mt({ map: dialTex }), m], 0, 0.19, 0.02, g, 24); dial.rotation.x = -0.25;
    [-0.13, 0.13].forEach((x) => cy(0.02, 0.02, 0.05, m, x, 0.2, -0.04, g, 8));
    const hs = new THREE.Group(); hs.position.set(0, 0.255, -0.04); g.add(hs);
    const bar = cy(0.026, 0.026, 0.3, m, 0, 0, 0, hs, 10); bar.rotation.z = Math.PI / 2;
    [-0.15, 0.15].forEach((x) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), m); s.position.set(x, -0.012, 0); s.castShadow = true; hs.add(s); });
    g.handset = hs; return g;
  };
  const xmasTree = (s = 1) => {
    const g = new THREE.Group(); cy(0.1 * s, 0.13 * s, 0.4 * s, mt({ color: '#6B3E26' }), 0, 0.2 * s, 0, g, 8);
    [[0.78, 0.62, 0.3], [0.62, 0.58, 0.82], [0.46, 0.52, 1.28]].forEach(([r, h, y], i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r * s, h * s * 1.5, 18), mt({ color: ['#2F7D3A', '#3A8F45', '#47A04F'][i], roughness: 0.9 })); c.position.y = (y + 0.35) * s; c.castShadow = true; g.add(c); });
    const cols = ['#D8343F', '#F2C230', '#3C6FB6', '#FFFFFF'];
    for (let i = 0; i < 22; i++) { const a = rnd(i) * 6.28, yy = 0.55 + rnd(i * 3) * 1.55, rr = (0.78 - yy * 0.34) * s * 0.92; const o = new THREE.Mesh(new THREE.SphereGeometry(0.055 * s, 10, 8), new THREE.MeshStandardMaterial({ color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: 0.45, roughness: 0.3 })); o.position.set(Math.cos(a) * rr, yy * s, Math.sin(a) * rr); g.add(o); }
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12 * s, 0), new THREE.MeshStandardMaterial({ color: '#FFE27A', emissive: '#FFD54A', emissiveIntensity: 1.6 })); star.position.y = 2.3 * s; star.scale.set(1, 1.3, 0.5); g.add(star);
    return g;
  };
  const gift = (w, h, d, col, rib) => { const g = new THREE.Group(); bx(w, h, d, mt({ color: col }), 0, h / 2, 0, g); bx(w + 0.01, h + 0.01, 0.06, mt({ color: rib }), 0, h / 2, 0, g); bx(0.06, h + 0.01, d + 0.01, mt({ color: rib }), 0, h / 2, 0, g); return g; };
  const table = (w = 1.2, d = 0.7, h = 0.8) => { const g = new THREE.Group(), wood = mt({ map: WD.T.planks('#A8693E', [1, 1]) }); bx(w, 0.06, d, wood, 0, h, 0, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => bx(0.07, h, 0.07, wood, sx * (w / 2 - 0.07), h / 2, sz * (d / 2 - 0.07), g)); return g; };
  const nameplate = (txt) => { const t = WD.canvasTex('np' + txt, 256, 64, (c) => { c.fillStyle = '#C9A13B'; c.fillRect(0, 0, 256, 64); c.fillStyle = '#2A2638'; c.font = '900 30px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 128, 34); }); const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.05), [mt({ color: '#6B3E26' }), mt({ color: '#6B3E26' }), mt({ color: '#6B3E26' }), mt({ color: '#6B3E26' }), mt({ map: t }), mt({ color: '#6B3E26' })]); m.rotation.x = -0.35; m.castShadow = true; return m; };

  // ── sets ─────────────────────────────────────────────────────────────
  // 1) the child's home on a winter night: wallpaper, a phone on a little table, a Christmas tree
  const HOME = WD.interior(E, { w: 7, depth: 6, wall: '#E7C98A', motif: '#D9B56E', floor: '#9A6337', ceiling: '#7A5236', signText: null, picture: true, counterOn: false, litter: false });
  HOME.window.material.color.set('#26356B'); HOME.sun.key.intensity = 0.5; HOME.sun.key.color.set('#9FB4FF');
  { const tb = table(1.3, 0.7, 0.8); tb.position.set(-0.7, 0, -3.5); HOME.scene.add(tb);
    const ph = phone('#EFE6D2'); ph.position.set(-0.7, 0.83, -3.5); HOME.scene.add(ph); HOME.phone = ph;
    const tr = xmasTree(1.0); tr.position.set(2.5, 0, -4.7); HOME.scene.add(tr);
    [[2.0, -4.3, 0.34, 0.3, 0.34, '#D8343F', '#F2C230'], [2.9, -3.9, 0.4, 0.26, 0.3, '#3C6FB6', '#FFFFFF'], [1.55, -4.95, 0.3, 0.34, 0.3, '#2F8F5B', '#D8343F']].forEach(([x, z, w, h, d, c, r], i) => { const g = gift(w, h, d, c, r); g.position.set(x, 0, z); g.rotation.y = i * 0.5; HOME.scene.add(g); });
    const pl = new THREE.PointLight('#FFE0A0', 2.2, 5, 1.6); pl.position.set(2.3, 1.8, -3.9); HOME.scene.add(pl); }
  const hKid = person('kid', { height: 1.4 });
  HOME.scene.add(hKid.group);

  // 2) the command office: desk with the red hotline, the big glass board, two side desks, a sign
  const OFC = WD.interior(E, { w: 9, depth: 6.5, wall: '#42597F', motif: '#4C668E', floor: '#6B3E26', ceiling: '#2A2638', signText: null, counterOn: false, litter: false, picture: false });
  OFC.sun.key.intensity = 0.7;
  const BCW = 1536, BCH = 768, bcv = document.createElement('canvas'); bcv.width = BCW; bcv.height = BCH; const bg = bcv.getContext('2d');
  const btex = new THREE.CanvasTexture(bcv); btex.colorSpace = THREE.SRGBColorSpace; btex.anisotropy = 4;
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.0), new THREE.MeshBasicMaterial({ map: btex, toneMapped: false })); boardMesh.position.set(0, 2.0, -6.5 + 0.26); OFC.scene.add(boardMesh);
  { const fm = mt({ color: '#3A2418' }); bx(6.3, 0.15, 0.2, fm, 0, 3.55, -6.2, OFC.scene); bx(6.3, 0.15, 0.2, fm, 0, 0.45, -6.2, OFC.scene); bx(0.15, 3.25, 0.2, fm, -3.08, 2.0, -6.2, OFC.scene); bx(0.15, 3.25, 0.2, fm, 3.08, 2.0, -6.2, OFC.scene); }
  const sign1 = WD.signBoard('AIR DEFENSE COMMAND', { w: 3.5, h: 0.42, bg: '#2A2638', fg: '#E2B33C' }); sign1.position.set(0, 3.9, -6.16); OFC.scene.add(sign1);
  const sign2 = WD.signBoard('NORAD', { w: 2.2, h: 0.5, bg: '#1F5A8A', fg: '#F2F2F2' }); sign2.position.set(0, 3.9, -6.16); sign2.visible = false; OFC.scene.add(sign2);
  const dk = PR.desk(1.5); dk.position.set(0, 0, -3.2); OFC.scene.add(dk);
  const redPh = phone('#D8343F'); redPh.position.set(-0.05, 0.88, -2.95); redPh.rotation.y = 0.35; OFC.scene.add(redPh);
  const np = nameplate('COL. H. SHOUP'); np.position.set(0.42, 0.93, -2.85); OFC.scene.add(np);
  const dkL = PR.desk(1.2), dkR = PR.desk(1.2), dkX = PR.desk(1.2); dkL.position.set(-1.5, 0, -3.3); dkR.position.set(1.5, 0, -3.3); dkX.position.set(-2.8, 0, -3.3); [dkL, dkR, dkX].forEach((d) => OFC.scene.add(d));
  const phL = phone('#2A2A33'), phR = phone('#2A2A33'), phX = phone('#2A2A33'); phL.position.set(-1.5, 0.88, -3.15); phR.position.set(1.5, 0.88, -3.15); phX.position.set(-2.8, 0.88, -3.15); [phL, phR, phX].forEach((p) => OFC.scene.add(p));
  const garland = WD.bunting(V3(-4.3, 3.7, -4.4), V3(4.3, 3.7, -4.4), ['#D8343F', '#F4EFE4', '#2F8F5B', '#F2C230']); garland.visible = false; OFC.scene.add(garland);
  const oTree = xmasTree(0.8); oTree.position.set(-3.9, 0, -5.2); oTree.visible = false; OFC.scene.add(oTree);
  const col = person('colonel'), airA = person('airA'), airB = person('airB'), v1 = person('v1'), v2 = person('v2'), v3 = person('v3'), v4 = person('v4');
  const oPeople = [col, airA, airB, v1, v2, v3, v4]; oPeople.forEach((p) => OFC.scene.add(p.group));
  const showOnly = (...list) => oPeople.forEach((p) => (p.group.visible = list.includes(p)));
  const officeBase = (o = {}) => { garland.visible = oTree.visible = !!o.modern; sign1.visible = !o.sign2; sign2.visible = !!o.sign2; sign2.scale.setScalar(1); np.visible = !o.modern; [phL, phR, phX, redPh].forEach((p) => (p.handset.visible = true)); };
  // Santa hat on the colonel from the word "Santa" in line 12 onward
  const tSanta = Wd('Santa', 12); let colSanta = null;
  const dressCol = (t) => { const on = t >= tSanta; if (colSanta !== on) { col.restyle(on ? { hat: 'beanie', hatCol: '#D8343F', band: '#FFFFFF' } : { hat: 'mailcap', hatCol: '#2E4E8A' }); colSanta = on; } };

  // 3) the street (a store front, the kid with the paper)
  const ST = WD.mainStreet(E, { shops: [['BIG STORE', '#C9603F', 'brick', '#D8343F'], ['BAKERY', '#E3C16F', 'wood', '#3C6FB6'], ['TOYS', '#6FA3B8', 'wood', '#F2C230'], ['CAFE', '#9E4A3A', 'brick', null], ['BARBER', '#B98ACF', 'wood', '#2E4E3F'], ['BOOKS', '#7FA36A', 'brick', '#2E4E8A'], ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['SHOES', '#D9A34A', 'wood', null]] });
  ST.sun.key.target.position.set(4, 0, 0); ST.sun.key.position.set(10, 13, 6);
  const STORE = ST.buildings.find((b) => b.name === 'BIG STORE' && b.side === 1);
  const sKid = person('kid', { height: 1.4 }); ST.scene.add(sKid.group);
  const stPeople = () => [...ST.people, sKid];

  // ── the glass board (canvas texture, redrawn per frame) ─────────────
  const POLY = [
    [[.04, .18], [.10, .10], [.20, .08], [.28, .14], [.30, .26], [.26, .36], [.22, .42], [.18, .52], [.14, .46], [.09, .36], [.05, .28]],
    [[.20, .56], [.27, .54], [.31, .62], [.28, .78], [.24, .92], [.21, .80], [.19, .66]],
    [[.44, .14], [.52, .10], [.56, .16], [.52, .26], [.45, .26]],
    [[.45, .32], [.54, .30], [.60, .40], [.57, .58], [.51, .72], [.47, .60], [.43, .44]],
    [[.56, .10], [.70, .06], [.88, .12], [.92, .26], [.84, .40], [.74, .42], [.66, .34], [.58, .28]],
    [[.78, .60], [.88, .58], [.92, .68], [.84, .76], [.77, .70]]];
  const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const DOTS = []; for (let i = 0; i < 400 && DOTS.length < 46; i++) { const x = 0.03 + rnd(i * 1.7) * 0.92, y = 0.06 + rnd(i * 2.3) * 0.88; if (POLY.some((p) => inPoly(p, x, y))) DOTS.push([x, y]); }
  const SLEIGH = [[0.90, 0.64], [0.80, 0.50], [0.72, 0.30], [0.60, 0.20], [0.50, 0.28], [0.40, 0.34], [0.32, 0.50], [0.24, 0.66], [0.20, 0.52], [0.16, 0.34], [0.12, 0.22]];
  const pathAt = (u) => { const n = SLEIGH.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; return [lerp(SLEIGH[i][0], SLEIGH[i + 1][0], k), lerp(SLEIGH[i][1], SLEIGH[i + 1][1], k)]; };
  function drawBoard(mode, t, p = 0) {
    const g = bg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, BCW, BCH);
    const gr = g.createLinearGradient(0, 0, 0, BCH); gr.addColorStop(0, '#0E3A4A'); gr.addColorStop(1, '#0A2A38'); g.fillStyle = gr; g.fillRect(0, 0, BCW, BCH);
    g.strokeStyle = 'rgba(120,230,230,0.16)'; g.lineWidth = 2; for (let x = 0; x <= BCW; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, BCH); g.stroke(); } for (let y = 0; y <= BCH; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(BCW, y); g.stroke(); }
    POLY.forEach((poly) => { g.beginPath(); poly.forEach(([x, y], i) => (i ? g.lineTo(x * BCW, y * BCH) : g.moveTo(x * BCW, y * BCH))); g.closePath(); g.fillStyle = 'rgba(70,170,160,0.55)'; g.fill(); g.strokeStyle = '#8DF3E1'; g.lineWidth = 5; g.stroke(); });
    if (mode === 'radar') {
      const cx = 0.19 * BCW, cyy = 0.34 * BCH, ang = t * 1.6;
      [90, 190, 300, 420, 560].forEach((r) => { g.strokeStyle = 'rgba(140,255,200,0.35)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cyy, r, 0, 7); g.stroke(); });
      const sw = g.createConicGradient ? g.createConicGradient(ang, cx, cyy) : null; if (sw) { sw.addColorStop(0, 'rgba(140,255,200,0.55)'); sw.addColorStop(0.12, 'rgba(140,255,200,0)'); sw.addColorStop(1, 'rgba(140,255,200,0)'); g.fillStyle = sw; g.beginPath(); g.arc(cx, cyy, 760, 0, 7); g.fill(); }
      g.strokeStyle = '#B8FFD8'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cyy); g.lineTo(cx + Math.cos(ang) * 760, cyy + Math.sin(ang) * 760); g.stroke();
      for (let i = 0; i < 6; i++) { const x = (0.35 + rnd(i * 5) * 0.55 + t * (0.01 + rnd(i) * 0.012) * (i % 2 ? -1 : 1) + 1) % 1, y = 0.12 + rnd(i * 9) * 0.7; g.save(); g.translate(x * BCW, y * BCH); g.rotate(i % 2 ? Math.PI : 0); g.fillStyle = '#FFE27A'; g.beginPath(); g.moveTo(22, 0); g.lineTo(-16, -14); g.lineTo(-8, 0); g.lineTo(-16, 14); g.closePath(); g.fill(); g.restore(); }
      g.fillStyle = '#FF6B6B'; g.beginPath(); g.arc(cx, cyy, 12, 0, 7); g.fill();
    } else if (mode === 'santa') {
      const n = 26; for (let i = 0; i < n; i++) { const u = (i / n) * p; const [x, y] = pathAt(u); g.fillStyle = `rgba(255,226,122,${0.25 + 0.6 * i / n})`; g.beginPath(); g.arc(x * BCW, y * BCH, 7 + 3 * Math.sin(i + t * 6), 0, 7); g.fill(); }
      const [sx, sy] = pathAt(p); const ahead = pathAt(clamp(p + 0.01)); const dir = Math.atan2((ahead[1] - sy) * BCH, (ahead[0] - sx) * BCW);
      const halo = g.createRadialGradient(sx * BCW, sy * BCH, 0, sx * BCW, sy * BCH, 120); halo.addColorStop(0, 'rgba(255,230,120,0.95)'); halo.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = halo; g.beginPath(); g.arc(sx * BCW, sy * BCH, 120, 0, 7); g.fill();
      g.save(); g.translate(sx * BCW, sy * BCH + Math.sin(t * 7) * 4); g.rotate(clamp(dir, -0.6, 0.6)); const f = Math.cos(dir) < 0 ? -1 : 1; g.scale(f * 1.5, 1.5);
      g.fillStyle = '#D8343F'; g.strokeStyle = '#FFF'; g.lineWidth = 4; g.beginPath(); g.moveTo(-34, -6); g.quadraticCurveTo(-34, 18, -8, 18); g.lineTo(30, 18); g.quadraticCurveTo(40, 4, 28, -10); g.lineTo(-34, -10); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#FFE27A'; g.lineWidth = 5; g.beginPath(); g.moveTo(-42, 26); g.lineTo(34, 26); g.quadraticCurveTo(46, 26, 44, 14); g.stroke();
      g.strokeStyle = '#FFF'; g.lineWidth = 4; g.beginPath(); g.moveTo(34, 2); g.lineTo(58, -2); g.stroke(); g.fillStyle = '#8A5A36'; g.beginPath(); g.ellipse(76, -8, 18, 12, 0, 0, 7); g.fill(); g.fillStyle = '#FF3B3B'; g.beginPath(); g.arc(93, -6, 6, 0, 7); g.fill();
      g.restore();
      g.fillStyle = '#FFE27A'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('SANTA', sx * BCW, sy * BCH - 110);
    } else if (mode === 'world') {
      const n = Math.floor(DOTS.length * clamp(p));
      DOTS.slice(0, n).forEach(([x, y], i) => { const ph = (t * 1.3 + i * 0.37) % 1; g.strokeStyle = `rgba(255,226,122,${1 - ph})`; g.lineWidth = 4; g.beginPath(); g.arc(x * BCW, y * BCH, 10 + ph * 46, 0, 7); g.stroke(); g.fillStyle = '#FFE27A'; g.beginPath(); g.arc(x * BCW, y * BCH, 10, 0, 7); g.fill(); });
    }
    g.fillStyle = 'rgba(160,255,230,0.5)'; g.font = '800 30px Inter'; g.textAlign = 'left'; g.fillText(mode === 'radar' ? 'AIR WATCH' : mode === 'santa' ? 'SANTA WATCH' : 'CALLS FROM EVERYWHERE', 28, 52);
    btex.needsUpdate = true;
  }

  // ── 2D overlays ──────────────────────────────────────────────────────
  const pill = (text, y, a = 1, size = 46) => { ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width + 70; ctx.fillStyle = 'rgba(20,20,34,0.78)'; ctx.beginPath(); ctx.roundRect(540 - w / 2, y - 44, w, 88, 44); ctx.fill(); ctx.strokeStyle = '#E2B33C'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = '#FFF3D6'; ctx.fillText(text, 540, y + 2); ctx.restore(); };
  const ringArcs = (x, y, t, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#FFF3A8'; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const ph = ((t * 4 + i / 3) % 1); ctx.globalAlpha = 1 - ph; ctx.lineWidth = 12 - ph * 6; [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.arc(sd * 10, 0, (60 + ph * 120) * s, sd < 0 ? Math.PI * 0.72 : -Math.PI * 0.28, sd < 0 ? Math.PI * 1.28 : Math.PI * 0.28); ctx.stroke(); }); } ctx.restore(); };
  const AD_DIGITS = ['5', '0', '2', '5', '1', '7'];
  function drawAd(k, typoK = 0, zoom = 1, shift = 0) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(540, 640 + shift); const s = lerp(0.55, 1, eob(clamp(k))) * zoom; ctx.scale(s, s); ctx.rotate(lerp(-0.3, -0.035, eo(clamp(k)))); ctx.globalAlpha = Math.min(1, k * 2.5);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-360 + 14, -440 + 16, 740, 900);
    ctx.fillStyle = '#F2EBD6'; ctx.fillRect(-370, -450, 740, 900); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.strokeRect(-370, -450, 740, 900);
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 58px Caladea, Georgia, serif'; ctx.fillText('THE MORNING NEWS', 0, -392); ctx.fillRect(-330, -350, 660, 6); ctx.fillStyle = '#9B958A'; for (let i = 0; i < 3; i++) ctx.fillRect(-330, -322 + i * 18, i === 1 ? 420 : 640, 8);
    ctx.setLineDash([16, 10]); ctx.strokeStyle = '#B5372E'; ctx.lineWidth = 6; ctx.strokeRect(-320, -250, 640, 650); ctx.setLineDash([]);
    ctx.fillStyle = '#B5372E'; ctx.font = '900 84px Inter'; ctx.fillText('HEY KIDS!', 0, -180);
    ctx.fillStyle = '#F2C9A0'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-210, -40, 62, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.moveTo(-272, -52); ctx.quadraticCurveTo(-210, -150, -148, -52); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.arc(-210, -112, 14, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-210, 4, 52, 34, 0, 0, Math.PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.arc(-210 + sd * 22, -46, 6, 0, 7); ctx.fill(); });
    ctx.fillStyle = INK; ctx.font = '900 56px Inter'; ctx.fillText('CALL SANTA', 90, -66); ctx.font = '800 40px Inter'; ctx.fillText('on his private phone!', 90, -14);
    ctx.fillStyle = '#E8DCC0'; ctx.fillRect(-280, 50, 560, 150); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(-280, 50, 560, 150);
    ctx.fillStyle = INK; ctx.font = '800 34px Inter'; ctx.fillText('JUST DIAL', 0, 82);
    AD_DIGITS.forEach((dg, i) => { const x = -200 + i * 80, wrong = i === 3; ctx.font = '900 84px Inter'; ctx.fillStyle = wrong && typoK > 0.4 ? '#C8283A' : INK; ctx.fillText(dg, x, 150); });
    if (typoK > 0) { const kk = eo(clamp(typoK)); ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(-200 + 3 * 80, 154, 44, 56, -0.1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kk); ctx.stroke();
      if (typoK > 0.5) { const sp = clamp((typoK - 0.5) / 0.35); ctx.save(); ctx.translate(165, 312); ctx.rotate(-0.2); const q = lerp(2.4, 1, eo(sp)); ctx.scale(q, q); ctx.globalAlpha = Math.min(1, sp * 2); ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(-150, -62, 300, 124, 18); ctx.stroke(); ctx.fillStyle = '#C8283A'; ctx.font = '900 96px Inter'; ctx.fillText('TYPO!', 0, 4); ctx.restore(); } }
    ctx.restore();
  }
  const dim = (a) => { ctx.fillStyle = `rgba(10,10,24,${a})`; ctx.fillRect(0, 0, 1080, 1920); };

  // ── 1 · HOOK "In 1955, a child called Santa," (the child on the phone) ──
  { const st = 0, w55 = Wd('1955', 0);
    add({ id: 'S01', at: st, note: 'home at night: the child holds the handset to her ear, camera pushes in; DEC 1955 tag pops', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hKid.at(0.45, 0, -3.15);
      hKid.set({ mood: 'happy', talk: talk(t), armR: [55, 125], holdR: HS_CRM, v: 'crm', armL: [30, -20], look: [-0.3, 0], blink: blink(t) });
      HOME.phone.handset.visible = false;
      shoot(HOME.scene, [hKid], V3(1.4, 1.5, -0.3), V3(0.75, 1.15, -1.6), V3(0.2, 1.05, -3.3), V3(0.35, 1.0, -3.3), k, LOOKS.room);
      blit(); const a = clamp((t - w55 + 0.2) / 0.25); if (a > 0) pill('COLORADO SPRINGS · DEC 1955', 330 - (1 - eo(a)) * 40, eo(a), 40);
    } });
    cue(0.05, 'whoosh', { gain: 0.5 }); cue(w55 - 0.1, 'pop', { gain: 0.8 }); [0.9, 1.15, 1.4].forEach((o) => cue(o, 'tock', { gain: 0.7 })); }

  // ── 2 · "and an Air Force colonel answered." (the red phone rings, the colonel answers) ──
  { const st = cut(1), wc = Wd('colonel', 1);
    add({ id: 'S02', at: st, note: 'office: colonel behind his desk grabs the red handset and answers', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); garland.visible = oTree.visible = false; drawBoard('radar', t);
      const up = eo(seg(t, st + 0.1, st + 0.5)); redPh.handset.visible = up < 0.05;
      col.set({ mood: t > wc ? 'smug' : 'shock', armR: [lerp(40, 60, up), lerp(20, 125, up)], holdR: up > 0.05 ? HS_RED : null, v: 'red' + (up > 0.05 ? 1 : 0), armL: [20, 10], blink: blink(t), sweat: t < wc ? 1 : 0 });
      shoot(OFC.scene, oPeople, V3(-1.4, 1.7, -0.5), V3(-0.1, 1.65, -1.5), V3(0, 1.3, -3.7), null, k, LOOKS.room);
      blit(); if (up < 0.9) ringArcs(...scr(V3(-0.05, 1.2, -2.95)), t);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wc, 'ding', { gain: 0.8 }); cue(wc + 0.02, 'sparkle', { gain: 0.4 }); [0, 0.11, 0.22, 0.33].forEach((o) => cue(st + 0.0 + o, 'ding', { gain: 0.3 })); }

  // ── 3 · "A store in Colorado Springs ran a newspaper ad:" (the child outside the big store, newspaper in hand) ──
  { const st = cut(2), wn = Wd('newspaper', 2);
    add({ id: 'S03', at: st, note: 'main street: crane down to the BIG STORE; the child holds up a newspaper', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const z = STORE.z; sKid.at(4.95, 0.18, z + 1.3);
      sKid.set({ mood: 'happy', legs: 'stand', armL: [60, 100], armR: [40, 80], holdR: PROPS.paper('NEWS'), v: 'news', look: [-0.4, 0.2], blink: blink(t), bob: Math.abs(Math.sin(t * 5)) * 3 });
      shoot(ST.scene, stPeople(), V3(-2.0, 6.0, z + 15), V3(0.6, 1.9, z + 6.2), V3(4.0, 2.7, z - 0.6), V3(5.0, 1.3, z + 1.2), k, { ...LOOKS.street, fov: 44 });
      blit(); const a = clamp((t - st - 0.3) / 0.3); pill('COLORADO SPRINGS', 330, eo(a), 42);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wn, 'pop', { gain: 0.7 }); }

  // ── 4 · "Kids, call Santa on his private phone." (the ad pops on screen) ──
  { const st = cut(3), wsan = Wd('Santa', 3);
    add({ id: 'S04', at: st, note: "home, dimmed; the newspaper ad slaps on screen: HEY KIDS! CALL SANTA", draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hKid.at(0.2, 0, -3.1); HOME.phone.handset.visible = true;
      hKid.set({ mood: 'happy', armL: [45, 90], armR: [45, 90], holdR: PROPS.paper('NEWS'), v: 'news', look: [0, 0.3], blink: blink(t) });
      shoot(HOME.scene, [hKid], V3(0.9, 1.5, -0.5), V3(0.5, 1.3, -1.4), V3(0.3, 1.0, -3.3), null, k, LOOKS.room);
      blit(); dim(0.5 * eo(clamp(lt / 0.3))); drawAd(clamp((t - (wsan - 0.45)) / 0.45));
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wsan - 0.35, 'slide', { dur: 0.5, gain: 0.7 }); cue(wsan, 'pop', { gain: 0.9 }); }

  // ── 5 · "But the number had a typo." (circle the wrong digit, TYPO! stamp) ──
  { const st = cut(4), wty = Wd('typo', 4);
    add({ id: 'S05', at: st, note: 'ad zooms in: the fourth digit gets circled in red, TYPO! stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hKid.at(0.2, 0, -3.1); HOME.phone.handset.visible = true;
      hKid.set({ mood: t > wty ? 'worried' : 'happy', armL: [45, 90], armR: [45, 90], holdR: PROPS.paper('NEWS'), v: 'news', look: [0, 0.3], blink: blink(t) });
      shoot(HOME.scene, [hKid], V3(0.9, 1.5, -0.5), V3(0.5, 1.3, -1.4), V3(0.3, 1.0, -3.3), null, 0.8, LOOKS.room);
      blit(); dim(0.55); drawAd(1, clamp((t - (wty - 0.35)) / 0.9), lerp(1, 1.12, k), lerp(0, 40, k));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wty - 0.1, 'tock', { gain: 0.8 }); cue(wty + 0.35, 'stamp', { gain: 1 }); cue(wty + 0.38, 'slam', { gain: 0.5 }); }

  // ── 6 · "It was the red hotline on the colonel's desk," ──
  { const st = cut(5), wr = Wd('red', 5);
    add({ id: 'S06', at: st, note: 'office: low orbit around the red phone on the desk (nameplate COL. H. SHOUP), colonel behind', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); redPh.handset.visible = true; drawBoard('radar', t);
      col.set({ mood: 'neutral', armL: [20, 10], armR: [20, 10], blink: blink(t) });
      shoot(OFC.scene, oPeople, V3(-1.1, 1.25, -0.7), V3(-0.5, 1.3, -1.3), V3(-0.05, 1.1, -2.95), V3(0.1, 1.4, -3.5), k, { ...LOOKS.room, fov: 46, aperture: 0.0015 }, 2.2);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wr, 'ding', { gain: 0.8 }); }

  // ── 7 · "in the command that watched the skies for danger." (the big board, radar sweep) ──
  { const st = cut(6), ws = Wd('skies', 6);
    add({ id: 'S07', at: st, note: 'office: camera cranes toward the glass board with the radar sweep and planes; airmen watch', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col, airA, airB); drawBoard('radar', t);
      col.at(0, 0, -3.95); airA.at(-1.5, 0, -4.0); airB.at(1.5, 0, -4.0); redPh.handset.visible = true;
      col.set({ mood: 'proud', armL: [20, 10], armR: [20, 10], blink: blink(t) });
      airA.set({ mood: 'neutral', armR: [40, 120], armL: [20, 10], look: [0.4, 0.2], blink: blink(t, 1) }); airB.set({ mood: 'neutral', look: [-0.4, 0.2], blink: blink(t, 2) });
      shoot(OFC.scene, oPeople, V3(0.5, 2.8, 1.0), V3(0.1, 2.4, -0.6), V3(0.0, 2.2, -6.0), V3(0.0, 2.3, -6.0), k, { ...LOOKS.board, fov: 54 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(ws, 'tock', { gain: 0.8 }); cue(ws + 0.5, 'tock', { gain: 0.6 }); }

  // ── 8 · "Hardly anyone had that number." (colonel sly, finger to lips) ──
  { const st = cut(7), wh = Wd('anyone', 7);
    add({ id: 'S08', at: st, note: 'close-up colonel, sly, glancing around, finger to lips; the red phone in front', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); redPh.handset.visible = true; drawBoard('radar', t);
      const sh = eob(seg(t, wh - 0.1, wh + 0.3));
      col.set({ mood: 'sly', armR: [lerp(30, 80, sh), lerp(10, 150, sh)], armL: [20, 10], look: [Math.sin(t * 2.2) * 0.8, 0.1], blink: blink(t) });
      shoot(OFC.scene, oPeople, V3(0.2, 1.55, -1.5), V3(0.35, 1.5, -2.2), V3(0, 1.4, -3.9), null, k, LOOKS.room, 2.0);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wh + 0.1, 'pop', { gain: 0.6 }); }

  // ── 9 · "Then the red phone rang." (phone shakes, punch-in on "rang") ──
  { const st = cut(8), wrg = Wd('rang', 8);
    add({ id: 'S09', at: st, note: 'close-up of the red phone: it jumps, ring arcs, punch-in on "rang"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); drawBoard('radar', t);
      const ringing = t > st + 0.15 && t < st + 2.0; const sh = ringing ? Math.sin(t * 90) * 0.006 : 0; redPh.position.set(-0.05 + sh, 0.88 + Math.abs(sh) * 2, -2.95); redPh.handset.position.y = 0.255 + (ringing ? Math.abs(Math.sin(t * 45)) * 0.018 : 0); redPh.handset.visible = true;
      col.set({ mood: t > wrg ? 'shock' : 'neutral', armL: [20, 10], armR: [20, 10], blink: blink(t) });
      const punch = eo(clamp((t - wrg + 0.1) / 0.3));
      shoot(OFC.scene, oPeople, mix(V3(-0.9, 1.45, -1.5), V3(-0.55, 1.4, -1.8), k), mix(V3(-0.6, 1.4, -1.9), V3(-0.3, 1.25, -2.3), punch), V3(-0.05, 1.0, -2.95), V3(0.0, 1.1, -3.0), 0.6, { ...LOOKS.room, aperture: 0.0016 }, 1.2);
      blit(); if (ringing) ringArcs(...scr(V3(-0.05, 1.35, -2.95)), t, 1.6);
      redPh.position.set(-0.05, 0.88, -2.95);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); [0.15, 0.26, 0.37, 0.48, 0.59, 0.7].forEach((o) => cue(st + o, 'ding', { gain: 0.45 })); [1.05, 1.16, 1.27, 1.38, 1.49].forEach((o) => cue(st + o, 'ding', { gain: 0.35 })); cue(wrg, 'boing', { gain: 0.5 }); }

  // ── 10 · "A tiny voice asked, is this Santa Claus?" (the child on the line) ──
  { const st = cut(9), wsc = Wd('Claus?', 9);
    add({ id: 'S10', at: st, note: 'home: close-up child talking into the handset, hopeful', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hKid.at(0.45, 0, -3.15); HOME.phone.handset.visible = false;
      hKid.set({ mood: 'happy', talk: talk(t, t > Wd('asked,', 9) - 0.1 && t < wsc + 0.7), armR: [55, 125], holdR: HS_CRM, v: 'crm', armL: [30, -20], look: [-0.3, 0.2], blink: blink(t) });
      shoot(HOME.scene, [hKid], V3(0.95, 1.2, -1.2), V3(0.7, 1.15, -1.9), V3(0.3, 1.1, -3.2), null, k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('tiny', 9), 'pop', { gain: 0.5 }); }

  // ── 11 · "The colonel thought it was a prank." ──
  { const st = cut(10), wp = Wd('prank.', 10);
    add({ id: 'S11', at: st, note: 'colonel with the handset, eyebrow up, waves the other hand: it must be a joke', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); redPh.handset.visible = false; drawBoard('radar', t);
      col.set({ mood: t > wp - 0.4 ? 'laugh' : 'smug', armR: [60, 125], holdR: HS_RED, v: 'red1', armL: [lerp(30, 80, eob(seg(t, wp - 0.5, wp))), lerp(10, 40, seg(t, wp - 0.5, wp))], look: [0.5, 0.3], blink: blink(t) });
      shoot(OFC.scene, oPeople, V3(-0.9, 1.7, -1.4), V3(-0.3, 1.65, -1.9), V3(0, 1.4, -3.8), null, k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wp, 'boing', { gain: 0.7 }); }

  // ── 12 · "Then he realized the child was serious." (face softens) ──
  { const st = cut(11), wr = Wd('realized', 11), wse = Wd('serious.', 11);
    add({ id: 'S12', at: st, note: 'close-up colonel: the grin drops, worried, then soft; slow push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); redPh.handset.visible = false; drawBoard('radar', t);
      col.set({ mood: t > wse - 0.2 ? 'happy' : t > wr - 0.1 ? 'worried' : 'smug', armR: [60, 125], holdR: HS_RED, v: 'red1', armL: [20, 10], look: [0.3, 0.2], sweat: t > wr ? 1 : 0, blink: blink(t) });
      shoot(OFC.scene, oPeople, V3(0.0, 1.65, -1.5), V3(0.25, 1.6, -2.4), V3(0, 1.45, -3.9), null, k, LOOKS.room, 1.9);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wr, 'tock', { gain: 0.8 }); cue(wse, 'ding', { gain: 0.5 }); }

  // ── 13 · "So he took a breath, and became Santa." (Santa hat appears) ──
  { const st = cut(12), wb = Wd('breath,', 12);
    add({ id: 'S13', at: st, note: 'colonel breathes in, puffs up, and a red Santa hat pops onto his head on "Santa"; sparkle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); redPh.handset.visible = false; drawBoard('radar', t);
      const inh = seg(t, wb - 0.5, wb + 0.1), hat = eob(seg(t, tSanta - 0.05, tSanta + 0.25));
      col.set({ mood: t >= tSanta ? 'laugh' : 'neutral', armR: [60, 125], holdR: HS_RED, v: 'red1', armL: [20, 10], squash: -inh * 0.12, bob: -inh * 8 + hat * 4, blink: blink(t), talk: t >= tSanta ? talk(t) : 0 });
      shoot(OFC.scene, oPeople, V3(-0.2, 1.65, -1.3), V3(0.4, 1.65, -2.2), V3(0, 1.5, -3.9), null, k, LOOKS.room, 2.0);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wb - 0.45, 'inhale', { gain: 0.7 }); cue(tSanta, 'pop', { gain: 0.9 }); cue(tSanta + 0.05, 'sparkle', { gain: 0.8 }); cue(tSanta + 0.1, 'ding', { gain: 0.6 }); }

  // ── 14 · "More kids called, so he put airmen on the phones." ──
  { const st = cut(13), wk = Wd('kids', 13), wa = Wd('airmen', 13);
    add({ id: 'S14', at: st, note: 'wide office: three phones ring; the colonel points, the airmen pick up their handsets', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col, airA, airB); drawBoard('radar', t); garland.visible = oTree.visible = false;
      col.at(0, 0, -3.95); airA.at(-1.5, 0, -4.0); airB.at(1.5, 0, -4.0); redPh.handset.visible = true;
      const ring = (a, b) => t > a && t < b; const upA = eo(seg(t, wa - 0.1, wa + 0.35)), upB = eo(seg(t, wa + 0.15, wa + 0.6));
      phL.handset.visible = upA < 0.05; phR.handset.visible = upB < 0.05;
      col.set({ mood: 'laugh', armR: [lerp(30, 100, eob(seg(t, wa - 0.2, wa + 0.1))), lerp(10, 20, 1)], armL: [20, 10], blink: blink(t), talk: talk(t) });
      airA.set({ mood: 'happy', armR: [lerp(30, 60, upA), lerp(20, 125, upA)], holdR: upA > 0.05 ? HS_BLK : null, v: 'b' + (upA > 0.05 ? 1 : 0), armL: [20, 10], blink: blink(t, 0.4) });
      airB.set({ mood: 'happy', armR: [lerp(30, 60, upB), lerp(20, 125, upB)], holdR: upB > 0.05 ? HS_BLK : null, v: 'b' + (upB > 0.05 ? 1 : 0), armL: [20, 10], blink: blink(t, 1.2) });
      shoot(OFC.scene, oPeople, V3(0.0, 1.9, 1.5), V3(0.1, 1.7, 0.8), V3(0.0, 1.95, -3.6), null, k, { ...LOOKS.room, fov: 70 });
      blit();
      if (ring(wk - 0.3, wa + 0.2)) { ringArcs(...scr(V3(-1.5, 1.2, -3.15)), t, 0.8); ringArcs(...scr(V3(1.5, 1.2, -3.15)), t + 0.3, 0.8); ringArcs(...scr(V3(-0.05, 1.3, -2.95)), t + 0.6, 0.8); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); [0, 0.11, 0.22, 0.33, 0.44, 0.55].forEach((o) => cue(wk + o - 0.1, 'ding', { gain: 0.3 })); cue(wa, 'pop', { gain: 0.8 }); cue(wa + 0.4, 'pop', { gain: 0.6 }); }

  // ── 15 · "On Christmas Eve, they told every child where Santa was." (the sleigh crosses the glass board) ──
  { const st = cut(14), wsa = Wd('Santa', 14);
    add({ id: 'S15', at: st, note: 'camera follows a glowing red sleigh dot across the glass world map, leaving a trail', draw(lt, d, t, blit) {
      officeBase(); sign1.visible = sign2.visible = false; showOnly(); const prog = clamp((t - st) / (d + 0.2)); drawBoard('santa', t, prog);
      const [u, v] = pathAt(prog); const tx = (u - 0.5) * 6.0, ty = 2.0 + (0.5 - v) * 3.0;
      shoot(OFC.scene, oPeople, V3(tx * 0.92, ty + 0.1, -1.9), V3(tx * 0.92, ty + 0.1, -1.9), V3(tx, ty, -5.95), null, 0, { ...LOOKS.board, fov: 40 });
      blit(); const a = clamp((t - st - 0.2) / 0.3); pill('CHRISTMAS EVE', 330, eo(a), 44);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(Wd('Eve,', 14), 'ding', { gain: 0.8 }); cue(wsa, 'sparkle', { gain: 0.8 }); cue(st + 0.5, 'slide', { dur: 2.5, gain: 0.3 }); }

  // ── 16 · "In 1958 the command became NORAD, and kept going." (sign flips) ──
  { const st = cut(15), w58 = Wd('1958', 15), wno = Wd('NORAD,', 15);
    add({ id: 'S16', at: st, note: 'office wall: the sign AIR DEFENSE COMMAND flips to NORAD; 1958 tag', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); drawBoard('radar', t); col.at(0, 0, -3.95); col.set({ mood: 'proud', armL: [20, 10], armR: [20, 10], blink: blink(t) });
      const flip = t >= wno - 0.05; sign1.visible = !flip; sign2.visible = flip; const pop = flip ? eob(seg(t, wno - 0.05, wno + 0.3)) : 1; sign2.scale.setScalar(0.4 + 0.6 * pop); sign1.scale.setScalar(1);
      shoot(OFC.scene, oPeople, V3(0.5, 2.9, 0.6), V3(0.2, 3.2, -0.8), V3(0.0, 3.5, -6.0), V3(0.0, 3.85, -6.0), k, { ...LOOKS.board, fov: 62 });
      blit(); const a = clamp((t - w58 + 0.15) / 0.25); if (a > 0) pill('1958', 330, eo(a), 56);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(w58, 'ding', { gain: 0.8 }); cue(wno - 0.02, 'stamp', { gain: 0.9 }); cue(wno + 0.02, 'sparkle', { gain: 0.5 }); }

  // ── 17 · "Today, volunteers still answer calls every Christmas Eve," ──
  { const st = cut(16), wv = Wd('volunteers', 16);
    add({ id: 'S17', at: st, note: 'same room, decorated: volunteers in Santa hats answer phones at four desks', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); showOnly(v1, v2, v3, v4); drawBoard('world', t, clamp((t - st) / 2.0) * 0.5); officeBase({ modern: true, sign2: true });
      v1.at(-1.5, 0, -4.0); v2.at(0, 0, -3.95); v3.at(1.5, 0, -4.0); v4.at(-2.8, 0, -4.0); [phL, phR, phX, redPh].forEach((p) => (p.handset.visible = false));
            [v1, v2, v3, v4].forEach((v, i) => v.set({ mood: i % 2 ? 'laugh' : 'happy', talk: talk(t + i, 1), armR: [60, 125], holdR: HS_BLK, v: 'bb', armL: [20, 10], blink: blink(t, i * 0.7), bob: Math.abs(Math.sin(t * 6 + i)) * 3 }));
      shoot(OFC.scene, oPeople, V3(0.0, 2.2, 1.6), V3(0.0, 1.8, 0.9), V3(0.0, 1.95, -3.7), null, k, { ...LOOKS.room, fov: 70 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wv, 'pop', { gain: 0.7 }); [0.1, 0.9].forEach((o) => [0, 0.11, 0.22].forEach((q) => cue(st + o + q, 'ding', { gain: 0.25 }))); }

  // ── 18 · "from kids all over the world." (the board lights up everywhere) ──
  { const st = cut(17);
    add({ id: 'S18', at: st, note: 'glass board: golden call-dots light up across the world map; camera pulls back', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase({ modern: true, sign2: true }); showOnly(); drawBoard('world', t, clamp(0.4 + (t - st) / 1.6));
      shoot(OFC.scene, oPeople, V3(0.0, 2.2, -1.5), V3(0.0, 2.5, 1.4), V3(0.0, 2.0, -6.0), null, k, { ...LOOKS.board, fov: 70 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + 0.15 + i * 0.28, 'pop', { gain: 0.45 }); }

  // ── 19 · "A child called Santa," (loop: the child dials again) ──
  const wAnd = Wd('and', 18);
  { const st = cut(18);
    add({ id: 'S19', at: st, note: 'loop: the child at the home phone again, camera pushes in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hKid.at(0.45, 0, -3.15); HOME.phone.handset.visible = false;
      hKid.set({ mood: 'happy', talk: talk(t), armR: [55, 125], holdR: HS_CRM, v: 'crm', armL: [30, -20], look: [-0.3, 0], blink: blink(t) });
      shoot(HOME.scene, [hKid], V3(1.1, 1.4, -0.6), V3(0.7, 1.15, -1.7), V3(0.2, 1.05, -3.3), V3(0.35, 1.0, -3.3), k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ── 20 · "and an Air Force colonel answered." (the colonel in his Santa hat picks up, grinning) ──
  { const st = wAnd - 0.1, wc = Wd('colonel', 18);
    add({ id: 'S20', at: st, note: 'loop: the colonel, now in his Santa hat, answers the red phone with a big grin', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); officeBase(); dressCol(t); showOnly(col); col.at(0, 0, -3.95); drawBoard('radar', t);
      const up = eo(seg(t, st + 0.05, st + 0.45)); redPh.handset.visible = up < 0.05;
      col.set({ mood: t > wc ? 'laugh' : 'happy', talk: t > wc ? talk(t) : 0, armR: [lerp(40, 60, up), lerp(20, 125, up)], holdR: up > 0.05 ? HS_RED : null, v: 'red' + (up > 0.05 ? 1 : 0), armL: [20, 10], blink: blink(t) });
      shoot(OFC.scene, oPeople, V3(-1.1, 1.7, -0.8), V3(0.0, 1.65, -1.8), V3(0, 1.4, -3.8), null, k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(wc, 'ding', { gain: 0.9 }); cue(wc + 0.05, 'sparkle', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
