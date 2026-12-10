// WHY PILGRIMS GIVE THEIR HAIR AT TIRUMALA - the example shot list (original script, the Neela Devi legend).
// 36 shots in 57.7 s (about one cut every 1.6 s, like the reference's one cut every 2 s): each line is split into 1-3 shots at caption-chunk boundaries.
// A shot = { id, at, note, tr, draw(lt, d, t, blit) }: act() the cut-outs, go() the camera + render, blit(), then 2D effects (fx.js).
// Times come from the voice: L(i) line start, Wd('word', i) the moment a word is said. A cut lands 0.06 s before its word.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Wd as WdRaw, T, lineWords } from './core/timing.js';
// Malayalam test: the shot list was written against the English legend, so each (english word | line) is mapped to the index of the Malayalam word said at that moment.
const MAPML = { 'shave|0': 1, 'heads|0': 2, 'at|0': 3, 'Tirumala|0': 4, 'belongs|2': 2, 'someone|2': 3, 'lived|3': 4, 'Balaji|3': 1, 'Balaji|1': 3, 'cow|4': 2, 'gave|4': 4, 'milk|4': 6,
  'his|5': 4, 'and|6': 2, 'swung|6': 4, 'on|7': 2, 'blow|7': 1, 'his|8': 3, 'named|9': 3, 'Neela|9': 3, 'Devi|9': 4, 'saw|9': 5, 'his|10': 1, 'beautiful|10': 3, 'her|11': 7, 'cut|11': 6,
  'healed|12': 2, 'promise|13': 4, 'from|14': 3, 'strand|14': 1, 'her|14': 6, 'at|15': 2, 'hair|15': 0, 'Tirumala|15': 3, 'Balaji|16': 1, 'to|17': 3, 'first|17': 5, 'debt|17': 1 };
const Wd = (w, i, which = 's') => { const k = w + '|' + i; if (!(k in MAPML)) throw new Error('no Malayalam mapping for ' + k); const ws = lineWords(i); return ws[Math.min(MAPML[k], ws.length - 1)][which]; };
import { camera } from './core/engine.js';
import { MythToon, Cutout, drawCow, MYTH_LOOKS, MYTH_PROPS, sparkleStar } from './core/myth.js';
import { hillsSet, gopuramSet, forestSet, rayFan, diyas, anthill } from './core/mythworld.js';
import { act, gesture, blinkAt, headAt, screenAt } from './core/animate.js';
import * as FX from './core/fx.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const mk = (k, o = {}, h = 1.5) => new MythToon({ ...MYTH_LOOKS[k], ...o }, { height: h });
const AXE = (g, x, y) => { g.save(); g.lineCap = 'round'; g.strokeStyle = '#16081F'; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y + 30); g.lineTo(x, y - 170); g.stroke(); g.strokeStyle = '#8A5A2B'; g.lineWidth = 11; g.stroke();
  g.fillStyle = '#B8BEC9'; g.strokeStyle = '#16081F'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 165); g.quadraticCurveTo(x + 70, y - 190, x + 66, y - 110); g.lineTo(x, y - 120); g.closePath(); g.fill(); g.stroke(); g.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06), cw = (w, i, dt = 0.06) => Wd(w, i) - dt;
  const cam = camera(34);
  const LK = { soft: { bloom: 0.25, aperture: 0.0012, maxblur: 0.007 }, close: { bloom: 0.3, aperture: 0.0028, maxblur: 0.011 }, glow: { bloom: 0.55, aperture: 0.001, maxblur: 0.006 }, night: { bloom: 0.6, aperture: 0.001, maxblur: 0.006, exposure: 1.05 } };
  const blinkOf = (t, off = 0) => blinkAt(t, off);

  /** camera + render: o = { from, to, at, at2, k, t, look, roll:[a,b], hand (0..1 handheld), focus } */
  const go = (SET, who, o) => {
    const { from, to, at, at2, k = 0, t = 0, look = LK.soft, roll, hand = 0.45 } = o, h = hand;
    cam.position.copy(mix(from, to, k));
    cam.position.x += (Math.sin(t * 1.9) * 0.012 + Math.sin(t * 5.3) * 0.004) * h; cam.position.y += (Math.sin(t * 1.5 + 1) * 0.01 + Math.sin(t * 4.1) * 0.003) * h;
    const tgt = at2 ? mix(at, at2, k) : at; cam.lookAt(tgt); if (roll) cam.rotateZ(lerp(roll[0], roll[1], k));
    cam.updateMatrixWorld(true); if (rays.mesh.visible) rays.face(cam).spin(t);
    who.forEach((p) => p.face(cam)); SET.anim?.(t);
    E.render(SET.scene, cam, { ...look, focus: o.focus ?? cam.position.distanceTo(tgt) });
  };

  // ── sets and cast ──────────────────────────────────────────────────────────
  const HI = hillsSet(E, { mood: 'dusk' }), GO = gopuramSet(E), FO = forestSet(E), NI = hillsSet(E, { mood: 'night' });
  [HI, GO, FO, NI].forEach((s) => s.sun.key.target.position.set(0, 0, 0));
  const hiB = mk('balaji', {}, 1.35), hiN = mk('neela', {}, 1.5), hiI = mk('idol', {}, 1.6), hiCow = new Cutout(drawCow, {}, { height: 2.4 });
  HI.scene.add(hiB.group, hiN.group, hiI.group, hiCow.group);
  const mound = anthill(0.55); HI.scene.add(mound);
  const rays = rayFan({ size: 30 }); HI.scene.add(rays.mesh);
  const lamps2 = diyas(HI.scene, [[-1.1, 1.1], [1.2, 1.0], [-0.5, 1.7], [0.6, 1.8], [-1.6, 0.4], [1.7, 0.5]], { scale: 1.3 });
  const hiAll = [hiB, hiN, hiI, hiCow];
  const reset = () => { hiAll.forEach((p) => (p.group.visible = false)); mound.visible = false; rays.mesh.visible = false; lamps2.visible = false; mound.position.set(0, 0, 0.3); };
  const show = (...ps) => ps.forEach((p) => (p.group.visible = true));
  const devs = [0, 1, 2, 3, 4].map((i) => mk('devotee', { cloth: ['#3E5FA8', '#D8561F', '#2E8A5A', '#8A3E9B', '#C9A02E'][i], bald: i % 2 === 0 }, 1.45));
  devs.forEach((p) => GO.scene.add(p.group));
  const goI = mk('idol', {}, 1.05); goI.at(0, 0.58, -6.6); GO.scene.add(goI.group);
  const foC = mk('cowherd', {}, 1.7), foCow = new Cutout(drawCow, {}, { height: 2.4 }); FO.scene.add(foC.group, foCow.group);
  const niN = mk('neela', {}, 1.5), niB = mk('balaji', {}, 1.35); [niN, niB].forEach((p) => p.tint('#B9C4F0')); NI.scene.add(niN.group, niB.group);
  const lamps = diyas(NI.scene, Array.from({ length: 11 }, (_, i) => [(i - 5) * 0.55, -1.6 - (i % 3) * 0.8]), { scale: 0.6 });
  const WALK = { rate: 2.8, h: 0.06 };

  // ── 0 · "Thousands of pilgrims shave their heads at Tirumala every day," ─────────────────────────────
  add({ id: 'S00a', at: 0, note: 'pilgrims walk up to the gate (hop walk), tracking push-in, petals + dust', draw(lt, d, t, blit) {
    const k = clamp(lt / d); goI.group.visible = false;
    devs.forEach((p, i) => { p.at(-2.2 + i * 1.1, 0, lerp(3.6 + (i % 2) * 0.6, 1.0 + (i % 2) * 0.9, eo(clamp(k * 1.15)))); p.set({ pose: 'stand' }); act(p, t, { hop: WALK }); });
    go(GO, devs, { from: V3(-1.2, 0.8, 9.6), to: V3(0.5, 1.1, 7.4), at: V3(0, 1.9, -6), at2: V3(0, 2.8, -9), k: eio(k), t }); blit(); FX.petals(t, { n: 9 }); FX.motes(t, { n: 18 }); } });
  cue(0.2, 'bell'); cue(0.05, 'swoosh', { gain: 0.5 });

  add({ id: 'S00b', at: cw('shave', 0), tr: 'punch', note: 'orbit a bald pilgrim from behind; glint on the shaved head on "heads"', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); goI.group.visible = false;
    devs.forEach((p, i) => { if (i === 2) p.at(0, 0, 0.6); else p.at(-2.4 + i * 1.2, 0, -0.9 - (i % 2) * 0.6); p.set({ pose: 'stand' }); act(p, t, i === 2 ? { idle: 1.2 } : { hop: WALK }); });
    go(GO, devs, { from: V3(-0.9, 1.45, 3.0), to: V3(0.6, 1.5, 2.5), at: V3(0, 1.22, 0.6), k, t, look: LK.close, roll: [-0.04, 0.03] }); blit();
    const w = Wd('heads', 0), a = clamp((t - w + 0.1) / 0.18) * (1 - clamp((t - w - 0.5) / 0.4)); if (a > 0) { const g = headAt(cam, devs[2], 1.36); sparkleStar(ctx, g.x - 40, g.y - 10, 110 * a + 20, t * 1.6, a); } FX.motes(t, { n: 14, seed: 2 }); } });
  cue(cw('shave', 0), 'swoosh', { gain: 0.6 }); cue(Wd('heads', 0), 'sparkle');

  add({ id: 'S00c', at: cw('at', 0), note: 'crane up the gopuram to its gold cap; bell', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); goI.group.visible = false;
    devs.forEach((p, i) => { p.at(-2.2 + i * 1.1, 0, 0.6 + (i % 2) * 0.9); p.set({ pose: 'stand' }); act(p, t, { idle: 1 }); });
    go(GO, devs, { from: V3(0.4, 0.9, 7.2), to: V3(0, 4.2, 9.6), at: V3(0, 1.8, -6), at2: V3(0, 6.8, -9), k, t }); blit(); FX.rays2d(t, { a: 0.12 }); FX.motes(t, { n: 16, seed: 4 });
    const w = Wd('Tirumala', 0), a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 0.6) / 0.4)); if (a > 0) { const g = screenAt(cam, 0, 10.4, -9); sparkleStar(ctx, g.x, g.y, 120 * a + 30, t, a); } } });
  cue(Wd('Tirumala', 0), 'chime', { gain: 0.8 });

  // ── 1 · "but the hair isn't for Balaji." ─────────────────────────────────────────────────────────────
  add({ id: 'S01', at: cut(1), tr: 'flash', note: 'stone idol in a sunburst, slow push-in, glint on the name', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); reset(); show(hiI); hiI.at(0, 0, 0); hiI.set({ mood: 'serene', pose: 'abhaya', glow: 1 }); act(hiI, t, { idle: 0.7 });
    rays.mesh.visible = true; rays.mesh.position.set(0, 1.5, -3.5);
    go(HI, [hiI], { from: V3(0, 1.25, 4.9), to: V3(0, 1.2, 3.1), at: V3(0, 1.15, 0), k, t, look: LK.glow, hand: 0.12, roll: [0.03, -0.02] }); blit(); FX.motes(t, { n: 26, seed: 5 });
    const w = Wd('Balaji', 1), a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 0.7) / 0.5)); if (a > 0) sparkleStar(ctx, 540, 560, 80 + 60 * a, t * 1.2, a); } });
  cue(cut(1), 'swoosh', { gain: 0.6 }); cue(Wd('Balaji', 1), 'chime');

  // ── 2 · "The legend says it belongs to someone else." ────────────────────────────────────────────────
  add({ id: 'S02a', at: cut(2), tr: 'whip', note: 'the hills at dusk, camera slides across, clouds drift', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); reset(); mound.visible = true; mound.position.set(-0.8, 0, -0.5);
    go(HI, [], { from: V3(-3.0, 0.9, 7.0), to: V3(3.0, 2.0, 7.0), at: V3(0, 1.3, -3), k, t, look: LK.soft }); blit(); FX.rays2d(t, { a: 0.14 }); FX.petals(t, { n: 8, seed: 6 }); } });
  cue(cut(2), 'swoosh', { gain: 0.8 });

  add({ id: 'S02b', at: cw('belongs', 2), note: 'Neela Devi walks in with a sly look; glint on "someone"', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)), wk = clamp(lt / 1.0); reset(); show(hiN); hiN.at(lerp(1.9, 0.35, eo(wk)), 0, 0);
    hiN.set({ mood: wk < 1 ? 'sly' : 'serene', pose: 'stand', flip: true, blink: blinkOf(t) }); act(hiN, t, wk < 1 ? { hop: { rate: 2.6, h: 0.05 } } : { idle: 1 });
    go(HI, [hiN], { from: V3(-0.6, 1.15, 4.8), to: V3(0.3, 1.2, 3.5), at: V3(0.2, 1.0, 0), k, t, look: LK.soft }); blit();
    const w = Wd('someone', 2), a = clamp((t - w) / 0.18) * (1 - clamp((t - w - 0.5) / 0.4)); if (a > 0) { const g = headAt(cam, hiN, 1.7); sparkleStar(ctx, g.x + 120, g.y, 90 * a + 20, t * 2, a); } FX.motes(t, { n: 14, seed: 7 }); } });
  cue(Wd('someone', 2), 'sparkle', { gain: 0.8 });

  // ── 3 · "Long ago, Balaji lived hidden inside an anthill on these hills," ────────────────────────────
  add({ id: 'S03a', at: cut(3), tr: 'glint', note: 'Balaji peeks up from behind the anthill; glint on his name', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); reset(); mound.visible = true; show(hiB); hiB.at(0.05, 0.32, -0.3);
    hiB.set({ mood: 'neutral', pose: 'stand', look: [Math.sin(t * 1.3) * 0.6, 0.2], blink: blinkOf(t) }); act(hiB, t, { lift: -0.5 * (1 - eo(clamp(lt / 0.7))) });
    go(HI, [hiB], { from: V3(1.7, 0.7, 4.2), to: V3(0.6, 1.0, 3.0), at: V3(0, 0.95, 0), k, t, look: LK.close, roll: [0.05, 0] }); blit();
    const w = Wd('Balaji', 3), a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 0.6) / 0.4)); if (a > 0) { const g = headAt(cam, hiB, 1.5); sparkleStar(ctx, g.x + 130, g.y - 40, 90 * a + 20, t * 1.5, a); } FX.motes(t, { n: 16, seed: 8 }); } });
  cue(cut(3), 'swoosh', { gain: 0.7 }); cue(Wd('Balaji', 3), 'sparkle', { gain: 0.8 });

  add({ id: 'S03b', at: cw('lived', 3), note: 'he ducks and peeks while the camera cranes up to show the hills', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); reset(); mound.visible = true; show(hiB); hiB.at(0.05, 0.32, -0.3);
    const peek = 0.5 - 0.5 * Math.cos(clamp(lt / d) * Math.PI * 3), hide = 1 - peek; hiB.set({ mood: hide > 0.5 ? 'worried' : 'neutral', pose: 'stand', look: [Math.sin(t * 2.1) * 0.7, 0.1], blink: blinkOf(t, 1) }); act(hiB, t, { lift: -0.5 * hide * 0.9 });
    go(HI, [hiB], { from: V3(0.4, 0.8, 3.6), to: V3(-1.2, 3.3, 9.5), at: V3(0, 0.95, 0), at2: V3(0, 1.0, -4), k, t, look: LK.soft }); blit(); FX.petals(t, { n: 7, seed: 9 }); } });

  // ── 4 · "and every day, a cow came and quietly gave him her milk." ───────────────────────────────────
  add({ id: 'S04a', at: cut(4), note: 'the cow walks across the hills, tracking shot', draw(lt, d, t, blit) {
    const k = clamp(lt / d); reset(); mound.visible = true; mound.position.set(1.0, 0, -0.6); show(hiCow, hiB); hiB.at(1.05, 0.32, -1.0); hiB.set({ mood: 'happy', pose: 'stand', blink: blinkOf(t) }); act(hiB, t, { lift: -0.35 });
    hiCow.at(lerp(-2.6, -0.6, k), 0, 0.4); hiCow.set({ mood: 'happy', flip: true }); act(hiCow, t, { hop: { rate: 2.4, h: 0.045 } });
    go(HI, [hiCow, hiB], { from: V3(-1.8, 0.9, 5.2), to: V3(0.2, 1.0, 5.4), at: V3(-1.2, 0.9, 0), at2: V3(0.3, 0.9, 0), k: eio(k), t }); blit(); FX.petals(t, { n: 6, seed: 10 }); } });
  cue(cut(4), 'swoosh', { gain: 0.6 });

  add({ id: 'S04b', at: cw('cow', 4), note: 'the cow arrives at the mound; Balaji peeks up happily', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); reset(); mound.visible = true; mound.position.set(0.5, 0, 0.1); show(hiCow, hiB); hiB.at(0.55, 0.32, -0.4); hiCow.at(-0.5, 0, 0.5);
    hiCow.set({ mood: 'happy', flip: true }); act(hiCow, t, { idle: 1.3 }); hiB.set({ mood: 'happy', pose: 'stand', blink: blinkOf(t) }); act(hiB, t, { lift: -0.4 * (1 - eo(clamp(lt / 0.5))) });
    go(HI, [hiB, hiCow], { from: V3(0.1, 1.1, 5.6), to: V3(0.1, 1.0, 4.2), at: V3(0, 1.0, 0), k, t, look: LK.soft }); blit(); } });

  add({ id: 'S04c', at: cw('gave', 4), note: 'milk drops, Balaji blissful; sparkle on "milk"', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); reset(); mound.visible = true; mound.position.set(0.5, 0, 0.1); show(hiCow, hiB); hiB.at(0.55, 0.32, -0.4); hiCow.at(-0.5, 0, 0.5);
    hiCow.set({ mood: 'happy', flip: true, bob: 14 }); act(hiCow, t, { idle: 1.5 }); hiB.set({ mood: 'serene', pose: 'stand' }); act(hiB, t, { lift: 0 });
    go(HI, [hiB, hiCow], { from: V3(0.9, 0.9, 4.0), to: V3(0.2, 1.05, 3.4), at: V3(0.2, 0.95, 0), k, t, look: LK.close, roll: [-0.03, 0.03] }); blit();
    const g = screenAt(cam, 0.55, 0.95, 0.3); FX.drops(t, g.x - 30, g.y - 160, clamp(lt / 0.2)); const w = Wd('milk', 4), a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 0.5) / 0.4)); if (a > 0) sparkleStar(ctx, g.x + 90, g.y - 260, 90 * a + 20, t * 2, a); } });
  cue(Wd('milk', 4), 'sparkle', { gain: 0.7 });

  // ── 5 · "But the cowherd didn't know why his cow was giving no milk," ────────────────────────────────
  add({ id: 'S05a', at: cut(5), note: 'the cowherd scratches his head, a "?" pops up', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); foC.at(-0.42, 0, 0); foCow.at(0.5, 0, 0.3); foC.set({ mood: 'worried', pose: 'stand', ...gesture.scratch(t), look: [0.8, 0.2], blink: blinkOf(t), sweat: 1 }); foCow.set({ mood: 'neutral', flip: false });
    act(foC, t, { idle: 1.2, nod: (Math.sin(t * 5) + 1) / 2 * 0.4 }); act(foCow, t, { idle: 1 });
    go(FO, [foC, foCow], { from: V3(0, 1.3, 5.9), to: V3(0.1, 1.25, 4.5), at: V3(0.05, 1.0, 0), k, t, roll: [-0.03, 0.02] }); blit(); const g = headAt(cam, foC, 1.85); FX.popMark((t - cut(5) - 0.25) / 1.1, g.x + 110, g.y - 60, '?'); } });
  cue(cut(5), 'swoosh', { gain: 0.5 });

  add({ id: 'S05b', at: cw('his', 5), note: 'low angle on the cow, the cowherd shrugs: no milk', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); foC.at(-0.55, 0, -0.2); foCow.at(0.45, 0, 0.5); foC.set({ mood: 'worried', pose: 'stand', armL: [70, -10], armR: [70, -10], look: [0.8, 0], blink: blinkOf(t), sweat: 1 }); foCow.set({ mood: 'happy', flip: false, bob: 6 });
    act(foC, t, { idle: 1.2, hop: { rate: 1.4, h: 0.025 } }); act(foCow, t, { idle: 1.2 });
    go(FO, [foC, foCow], { from: V3(0.9, 0.6, 4.6), to: V3(-0.1, 0.8, 4.2), at: V3(0, 1.0, 0), k, t, look: LK.close, roll: [0.04, -0.02] }); blit(); } });

  // ── 6 · "so he followed her, and in a rage he swung his axe." ────────────────────────────────────────
  add({ id: 'S06a', at: cut(6), note: 'tracking shot: the cow ambles ahead, the cowherd follows', draw(lt, d, t, blit) {
    const k = clamp(lt / d), x = lerp(-0.9, 0.9, k); foCow.at(x + 1.0, 0, 0.4); foC.at(x - 0.3, 0, 0.2); foCow.set({ mood: 'neutral', flip: true }); foC.set({ mood: 'sly', pose: 'stand', look: [1, 0], blink: blinkOf(t) });
    act(foCow, t, { hop: { rate: 2.2, h: 0.04 } }); act(foC, t, { hop: { rate: 2.6, h: 0.06 } });
    go(FO, [foC, foCow], { from: V3(x - 0.4, 1.1, 5.4), to: V3(x - 0.4, 1.1, 5.4), at: V3(x + 0.4, 1.0, 0), k, t, hand: 0.6 }); blit(); } });
  cue(cut(6), 'swoosh', { gain: 0.5 });

  add({ id: 'S06b', at: cw('and', 6), tr: 'whip', note: 'RAGE: close on his angry face, red tint, shake, anger marks', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); foC.at(0, 0, 0); foCow.group.visible = false; foC.set({ mood: 'angry', pose: 'stand', armR: [150, -10], holdR: AXE, look: [0, 0], blink: 0 }); act(foC, t, { shake: 0.7, idle: 0.3 });
    go(FO, [foC], { from: V3(-0.2, 1.45, 3.9), to: V3(0.1, 1.5, 2.6), at: V3(0, 1.42, 0), k, t, look: LK.close, roll: [-0.08, 0.06], hand: 0.8 }); blit(); const g = headAt(cam, foC, 1.9); FX.anger(t, g.x - 160, g.y - 80, clamp(lt / 0.2)); FX.tint('rgba(216,19,43,1)', 0.12 + 0.06 * Math.sin(t * 24)); foCow.group.visible = true; } });
  cue(cw('and', 6), 'rise', { gain: 0.7 });

  add({ id: 'S06c', at: cw('swung', 6, 0.35), tr: 'punch', note: 'low angle: the axe goes up, then swings on "swung"', draw(lt, d, t, blit) {
    const ws = Wd('swung', 6), sw = clamp((t - ws) / 0.16); foC.at(-0.3, 0, 0); foCow.at(0.9, 0, 0.3); foCow.set({ mood: 'neutral', flip: false });
    foC.set({ mood: 'angry', pose: 'stand', ...gesture.swing(sw), holdR: AXE, lean: lerp(-5, 10, sw), look: [0.9, 0] }); act(foC, t, { idle: 0.4, tilt: lerp(-0.04, 0.1, sw) }); act(foCow, t, { idle: 1 });
    const sh = t > ws ? Math.sin(t * 70) * 0.035 * (1 - clamp((t - ws) / 0.35)) : 0;
    go(FO, [foC, foCow], { from: V3(0.1 + sh, 0.55, 4.6), to: V3(0.1 + sh, 0.7, 3.9), at: V3(0.15, 1.2, 0), k: eo(clamp(lt / d)), t, look: LK.soft, hand: 0.5 }); blit(); FX.speedLines(t, clamp((t - ws) / 0.05) * (1 - clamp((t - ws - 0.12) / 0.3)), { cx: 540, cy: 900 }); } });
  cue(Wd('swung', 6) + 0.04, 'swoosh', { gain: 1.0 });

  // ── 7 · "The blow landed on Balaji's head instead," ──────────────────────────────────────────────────
  add({ id: 'S07a', at: cut(7), tr: 'flash', note: 'IMPACT on "blow": white flash, comic star, camera shake', draw(lt, d, t, blit) {
    const wb = Wd('blow', 7), hit = t > wb; reset(); mound.visible = true; show(hiB); hiB.at(0.05, 0.32, -0.3);
    hiB.set({ mood: hit ? 'shock' : 'neutral', pose: 'stand', hurt: hit ? 1 : 0, sweat: hit ? 1 : 0 }); act(hiB, t, { lift: hit ? -0.08 + 0.1 * Math.sin(clamp((t - wb) / 0.2) * Math.PI) : 0, shake: hit ? 1 - clamp((t - wb) / 0.5) : 0 });
    const sh = hit ? Math.sin(t * 80) * 0.04 * (1 - clamp((t - wb) / 0.4)) : 0;
    go(HI, [hiB], { from: V3(0.3 + sh, 1.0, 3.8), to: V3(0.1 + sh, 1.08, 3.0), at: V3(0.05, 1.05, 0), k: eo(clamp(lt / d)), t, look: LK.close, hand: 0.2 }); blit();
    const g = headAt(cam, hiB, 1.55); FX.impact((t - wb) / 0.5, g.x, g.y - 30, 300); FX.flash(hit ? 0.95 * (1 - clamp((t - wb) / 0.2)) : 0); } });
  cue(cut(7), 'swoosh', { gain: 0.5 }); cue(Wd('blow', 7), 'thud', { gain: 1.1 });

  add({ id: 'S07b', at: cw('on', 7), note: 'Balaji clutches his head, dizzy stars circle', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); reset(); show(hiB); hiB.at(0, 0, 0); hiB.set({ mood: 'dizzy', pose: 'stand', hurt: 1, sweat: 1, armR: [150, -80], lean: Math.sin(t * 5) * 4 }); act(hiB, t, { tilt: Math.sin(t * 5) * 0.05, idle: 1.2 });
    go(HI, [hiB], { from: V3(0.2, 1.0, 3.3), to: V3(0, 1.15, 5.0), at: V3(0, 1.05, 0), k, t }); blit(); const g = headAt(cam, hiB, 1.4);
    for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.57; sparkleStar(ctx, g.x + Math.cos(a) * 150, g.y - 70 + Math.sin(a) * 36, 36, t * 3 + i, 0.95); } } });

  // ── 8 · "and where it struck, his hair never grew back." ─────────────────────────────────────────────
  add({ id: 'S08a', at: cut(8), note: 'close on the plaster, a tear falls; slow push', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); reset(); show(hiB); hiB.at(0, 0, 0); hiB.set({ mood: 'sad', pose: 'stand', hurt: 1, tears: 1, blink: blinkOf(t) }); act(hiB, t, { idle: 1.2 });
    go(HI, [hiB], { from: V3(0.5, 1.2, 3.1), to: V3(0.1, 1.28, 2.0), at: V3(0, 1.22, 0), k, t, look: LK.close, roll: [0.03, -0.03] }); blit(); FX.motes(t, { n: 12, seed: 11, col: '255,200,150' }); } });
  cue(cut(8), 'swoosh', { gain: 0.4 });

  add({ id: 'S08b', at: cw('his', 8), note: 'he droops; a pull-back leaves him small on the empty hill', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); reset(); show(hiB); hiB.at(0, 0, 0); hiB.set({ mood: 'sad', pose: 'stand', hurt: 1, tears: 1, lean: 5 + 2 * Math.sin(t * 1.5), blink: blinkOf(t, 2) }); act(hiB, t, { idle: 0.6, tilt: 0.04 });
    go(HI, [hiB], { from: V3(-0.5, 1.0, 3.6), to: V3(0.8, 1.8, 7.4), at: V3(0, 1.05, 0), k, t }); blit(); FX.petals(t, { n: 6, seed: 12, cols: ['#FFD76A', '#F2B9A0'], speed: 90 }); } });

  // ── 9 · "A Gandharva princess named Neela Devi saw it happen." ──────────────────────────────────────
  add({ id: 'S09a', at: cut(9), tr: 'glint', note: 'Neela pops in with a glint, camera arcs low', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); reset(); show(hiN); hiN.at(0.3, 0, 0); hiN.set({ mood: 'happy', pose: 'namaste', flip: true, blink: blinkOf(t) }); act(hiN, t, { pop: clamp(lt / 0.45), idle: 1 });
    go(HI, [hiN], { from: V3(-2.4, 0.5, 5.2), to: V3(1.6, 0.7, 4.6), at: V3(0.3, 1.0, 0), k, t, look: LK.soft }); blit(); FX.petals(t, { n: 12, seed: 13 }); const a = clamp(1 - lt / 0.6); if (a > 0) sparkleStar(ctx, 600, 800, 160 * a + 20, t * 2, a); } });
  cue(cut(9), 'swoosh', { gain: 0.6 }); cue(cut(9) + 0.1, 'sparkle', { gain: 0.9 });

  add({ id: 'S09b', at: cw('named', 9), note: 'portrait of Neela; glints on her name; she gasps at "saw it happen"', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)), ws = Wd('saw', 9); reset(); show(hiN); hiN.at(0, 0, 0); hiN.set({ mood: t > ws ? 'shock' : 'serene', pose: 'namaste', flip: true, blink: blinkOf(t, 1) }); act(hiN, t, { idle: 1.2 });
    go(HI, [hiN], { from: V3(-0.5, 1.28, 3.6), to: V3(0.1, 1.3, 2.5), at: V3(0, 1.25, 0), k, t, look: LK.close }); blit(); const g = headAt(cam, hiN, 1.6);
    [['Neela', -140], ['Devi', 150]].forEach(([w, dx]) => { const a = clamp((t - Wd(w, 9)) / 0.18) * (1 - clamp((t - Wd(w, 9) - 0.5) / 0.4)); if (a > 0) sparkleStar(ctx, g.x + dx, g.y + 10, 80 * a + 20, t * 2, a); }); FX.motes(t, { n: 14, seed: 14 }); } });
  cue(Wd('Neela', 9), 'chime', { gain: 0.7 });

  // ── 10 · "She couldn't bear to see his beautiful face flawed," ───────────────────────────────────────
  add({ id: 'S10a', at: cut(10), note: 'Neela, tears, hands to her heart; push-in', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); reset(); show(hiN); hiN.at(0, 0, 0); hiN.set({ mood: 'sad', pose: 'namaste', tears: 1, flip: false, blink: blinkOf(t) }); act(hiN, t, { idle: 1.4, nod: (Math.sin(t * 2.2) + 1) / 2 * 0.3 });
    go(HI, [hiN], { from: V3(0.4, 1.2, 3.7), to: V3(-0.1, 1.25, 2.6), at: V3(0, 1.18, 0), k, t, look: LK.close, roll: [0.02, -0.03] }); blit(); } });
  cue(cut(10), 'swoosh', { gain: 0.4 });

  add({ id: 'S10b', at: cw('his', 10), note: "Balaji's wounded face, a soft glow on 'beautiful'", draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)), wb = Wd('beautiful', 10); reset(); show(hiB); hiB.at(0, 0, 0); hiB.set({ mood: 'sad', pose: 'stand', hurt: 1, glow: 0.35 * clamp((t - wb) / 0.4), blink: blinkOf(t, 1) }); act(hiB, t, { idle: 1 });
    go(HI, [hiB], { from: V3(-0.3, 1.2, 3.3), to: V3(0.1, 1.3, 2.2), at: V3(0, 1.22, 0), k, t, look: LK.close }); blit(); const a = clamp((t - wb) / 0.2) * (1 - clamp((t - wb - 0.5) / 0.4)); if (a > 0) { const g = headAt(cam, hiB, 1.4); sparkleStar(ctx, g.x + 150, g.y - 20, 80 * a + 20, t * 2, a); } } });

  // ── 11 · "so she cut a lock of her own hair and placed it on the wound." ─────────────────────────────
  add({ id: 'S11a', at: cut(11), note: 'a snip: Neela holds a lock of hair up with a glint', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)), wc = Wd('cut', 11); reset(); show(hiN); hiN.at(0, 0, 0);
    hiN.set({ mood: t > wc ? 'proud' : 'worried', pose: 'stand', armR: [lerp(20, 150, eo(clamp((t - wc + 0.4) / 0.5))), -10], holdR: t > wc ? MYTH_PROPS.lock : undefined, flip: false, blink: blinkOf(t) }); act(hiN, t, { idle: 1.2, pop: undefined });
    go(HI, [hiN], { from: V3(-0.5, 1.2, 3.8), to: V3(0.3, 1.3, 3.0), at: V3(0, 1.2, 0), k, t, look: LK.close }); blit();
    const a = clamp((t - wc) / 0.15) * (1 - clamp((t - wc - 0.5) / 0.4)); if (a > 0) sparkleStar(ctx, 700, 760, 100 * a + 20, t * 2, a);
    const sn = clamp((t - wc) / 0.12) * (1 - clamp((t - wc - 0.25) / 0.2)); if (sn > 0) { ctx.save(); ctx.strokeStyle = '#16081F'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.globalAlpha = sn; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(430 + i * 36, 720); ctx.lineTo(400 + i * 60, 680); ctx.stroke(); } ctx.restore(); } } });
  cue(cut(11), 'swoosh', { gain: 0.5 }); cue(Wd('cut', 11), 'chime', { gain: 0.8 });

  add({ id: 'S11b', at: cw('her', 11), tr: 'whip', note: 'two-shot: the lock arcs onto Balaji\'s head, a glow begins', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)), fly = clamp((lt - 0.15) / 1.4); reset(); show(hiN, hiB); hiN.at(0.52, 0, 0.1); hiB.at(-0.45, 0, 0);
    hiN.set({ mood: 'proud', pose: 'stand', armR: [fly < 1 ? 150 : 20, -10], flip: false }); hiB.set({ mood: 'sad', pose: 'stand', hurt: 1, glow: 0.5 * clamp((fly - 0.85) / 0.15), flip: false, blink: blinkOf(t) });
    act(hiN, t, { idle: 1 }); act(hiB, t, { idle: 1 }); go(HI, [hiB, hiN], { from: V3(0.6, 1.2, 5.6), to: V3(-0.2, 1.3, 4.5), at: V3(0, 1.1, 0), k, t }); blit();
    const a = headAt(cam, hiN, 1.5), b = headAt(cam, hiB, 1.45); FX.lockFly(fly, { x: a.x + 20, y: a.y + 20 }, { x: b.x + 10, y: b.y - 40 }); FX.motes(t, { n: 14, seed: 15 }); } });

  // ── 12 · "It healed at once." ────────────────────────────────────────────────────────────────────────
  add({ id: 'S12', at: cut(12), note: 'HEAL: flash, stars burst, glow, plaster vanishes, pull-back', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)), wh = Wd('healed', 12), on = t > wh; reset(); show(hiB, hiN); hiB.at(-0.42, 0, 0); hiN.at(0.45, 0, 0.1); rays.mesh.visible = on; rays.mesh.position.set(0, 1.5, -3.5);
    hiB.set({ mood: on ? 'laugh' : 'sad', pose: on ? 'abhaya' : 'stand', hurt: on ? 0 : 1, glow: on ? clamp((t - wh) / 0.3) : 0.5, flip: false }); hiN.set({ mood: 'happy', pose: 'namaste', flip: true, blink: blinkOf(t) });
    act(hiB, t, { idle: 1, pop: undefined, sy: on ? 1 + 0.06 * Math.sin(clamp((t - wh) / 0.3) * Math.PI) : 1 }); act(hiN, t, { idle: 1.2 });
    go(HI, [hiB, hiN], { from: V3(0, 1.15, 4.4), to: V3(0, 1.4, 6.6), at: V3(0, 1.1, 0), k, t, look: on ? LK.glow : LK.soft }); blit();
    if (on) { FX.rays2d(t, { a: 0.2 }); for (let i = 0; i < 6; i++) { const a = clamp((t - wh - i * 0.05) / 0.2) * (1 - clamp((t - wh - i * 0.05 - 0.25) / 0.5)); if (a > 0) sparkleStar(ctx, 540 + Math.cos(i * 1.7) * 360, 760 + Math.sin(i * 2.3) * 320, 50 + 30 * (i % 3), t * (1 + i * 0.3), a); } FX.motes(t, { n: 28, seed: 16 }); }
    FX.flash(on ? 0.6 * (1 - clamp((t - wh) / 0.25)) : 0); } });
  cue(Wd('healed', 12) - 0.9, 'rise'); cue(Wd('healed', 12), 'sparkle'); cue(Wd('healed', 12), 'chime');

  // ── 13 · "And Balaji made her a promise:" ────────────────────────────────────────────────────────────
  add({ id: 'S13a', at: cut(13), tr: 'glint', note: 'sunburst two-shot, slow orbit, chime on "promise"', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); reset(); show(hiB, hiN); hiB.at(-0.42, 0, 0); hiN.at(0.45, 0, 0.1); rays.mesh.visible = true; rays.mesh.position.set(0, 1.5, -3.5);
    hiB.set({ mood: 'serene', pose: 'abhaya', glow: 0.9, flip: false }); hiN.set({ mood: 'happy', pose: 'namaste', flip: true, blink: blinkOf(t) }); act(hiB, t, { idle: 0.8 }); act(hiN, t, { idle: 1.2 });
    go(HI, [hiB, hiN], { from: V3(-1.2, 1.15, 5.6), to: V3(0.9, 1.3, 4.8), at: V3(0, 1.1, 0), k, t, look: LK.glow, hand: 0.2 }); blit(); FX.motes(t, { n: 30, seed: 17 });
    const w = Wd('promise', 13), a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 0.7) / 0.5)); if (a > 0) sparkleStar(ctx, 540, 720, 110 * a + 20, t * 1.4, a); } });
  cue(cut(13), 'swoosh', { gain: 0.6 }); cue(Wd('promise', 13), 'chime');

  // ── 14 · "every strand his devotees offer from then on would go to her." ─────────────────────────────
  add({ id: 'S14a', at: cut(14), note: 'pilgrims at the gate, hair strands rise like sparks', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); goI.group.visible = false; devs.forEach((p, i) => { p.at(-2.2 + i * 1.1, 0, 0.5 + (i % 2) * 1.0); p.set({ pose: 'namaste' }); act(p, t, { idle: 1.3, nod: (Math.sin(t * 2 + i) + 1) / 2 * 0.3 }); });
    go(GO, devs, { from: V3(-0.8, 0.7, 6.6), to: V3(0.6, 1.0, 5.0), at: V3(0, 1.7, -2), k, t }); blit(); FX.strands(t, { n: 14, k: clamp(lt / 0.3), x0: 120, x1: 960, y0: 1420 }); FX.motes(t, { n: 14, seed: 18 }); } });
  cue(cut(14), 'swoosh', { gain: 0.5 }); cue(Wd('strand', 14), 'sparkle', { gain: 0.7 });

  add({ id: 'S14b', at: cw('from', 14), tr: 'whip', note: 'the strands stream up into the glow and arrive at Neela', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)), ar = clamp((lt - 0.5) / 0.8); reset(); show(hiN, hiB); hiN.at(0.35, 0, 0); hiB.at(-0.6, 0, -0.5); rays.mesh.visible = true; rays.mesh.position.set(0, 1.5, -3.5);
    hiN.set({ mood: 'serene', pose: 'namaste', glow: 0.9 * ar, flip: true, blink: blinkOf(t) }); hiB.set({ mood: 'happy', pose: 'abhaya', glow: 0.5, flip: false }); act(hiN, t, { idle: 1.2 }); act(hiB, t, { idle: 1 });
    go(HI, [hiB, hiN], { from: V3(-0.2, 0.7, 5.8), to: V3(0.2, 1.3, 3.6), at: V3(0.1, 1.1, 0), k, t, look: LK.glow }); blit(); FX.strands(t + 5, { n: 16, k: 1 - ar * 0.6, x0: 60, x1: 1020, y0: 1700, rise: 1200 }); FX.motes(t, { n: 30, seed: 19 });
    const w = Wd('her', 14), a = clamp((t - w) / 0.18) * (1 - clamp((t - w - 0.6) / 0.4)); if (a > 0) { const g = headAt(cam, hiN, 1.6); sparkleStar(ctx, g.x, g.y - 30, 110 * a + 20, t * 2, a); } } });
  cue(cw('from', 14), 'swoosh', { gain: 0.7 }); cue(Wd('her', 14), 'chime', { gain: 0.8 });

  // ── 15 · "So when you give your hair at Tirumala," ───────────────────────────────────────────────────
  add({ id: 'S15a', at: cut(15), tr: 'punch', note: 'a pilgrim from behind, a glint on the bald head at "hair"', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)); goI.group.visible = false; devs.forEach((p, i) => { if (i === 0) p.at(0, 0, 0.8); else p.at(-2.4 + i * 1.3, 0, -0.9 - (i % 2) * 0.7); p.set({ pose: 'stand' }); act(p, t, { idle: 1 }); });
    go(GO, devs, { from: V3(0.5, 1.5, 3.4), to: V3(-0.2, 1.48, 2.5), at: V3(0, 1.25, 0.8), k, t, look: LK.close, roll: [0.03, -0.03] }); blit();
    const w = Wd('hair', 15), a = clamp((t - w) / 0.18) * (1 - clamp((t - w - 0.5) / 0.4)); if (a > 0) { const g = headAt(cam, devs[0], 1.36); sparkleStar(ctx, g.x + 40, g.y - 10, 110 * a + 20, t * 1.6, a); } } });
  cue(cut(15), 'swoosh', { gain: 0.6 }); cue(Wd('hair', 15), 'sparkle', { gain: 0.8 });

  add({ id: 'S15b', at: cw('at', 15), note: 'crane down to the gate at golden hour; chime on "Tirumala"', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); goI.group.visible = false; devs.forEach((p, i) => { p.at(-2.2 + i * 1.1, 0, 0.6 + (i % 2) * 0.9); p.set({ pose: 'stand' }); act(p, t, { idle: 1 }); });
    go(GO, devs, { from: V3(0, 5.0, 9.4), to: V3(0, 1.4, 6.2), at: V3(0, 3.2, -5), at2: V3(0, 2.2, -6), k, t }); blit(); FX.rays2d(t, { a: 0.12 }); FX.petals(t, { n: 8, seed: 20 }); } });
  cue(Wd('Tirumala', 15), 'chime', { gain: 0.7 });

  // ── 16 · "you're not just giving it to Balaji." ──────────────────────────────────────────────────────
  add({ id: 'S16', at: cut(16), tr: 'glint', note: 'push through the doorway toward the glowing idol', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); devs.forEach((p, i) => { p.at(i === 2 ? 0 : (i - 2) * 1.1, 0, i === 2 ? 2.6 : 1.4 + (i % 2) * 0.6); p.set({ pose: 'stand' }); act(p, t, { idle: 1 }); });
    goI.group.visible = true; goI.set({ mood: 'serene', pose: 'abhaya', glow: 1 }); act(goI, t, { idle: 0.6 });
    go(GO, [...devs, goI], { from: V3(0, 1.4, 7.4), to: V3(0, 1.1, 3.4), at: V3(0, 1.0, -6.6), k, t, look: LK.glow, hand: 0.25 }); blit(); FX.motes(t, { n: 22, seed: 21 });
    const w = Wd('Balaji', 16), a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 0.7) / 0.5)); if (a > 0) sparkleStar(ctx, 540, 820, 100 * a + 20, t, a); } });
  cue(cut(16), 'swoosh', { gain: 0.6 }); cue(Wd('Balaji', 16), 'chime', { gain: 0.8 });

  // ── 17 · "You're repaying a debt, to the princess who gave first." ───────────────────────────────────
  add({ id: 'S17a', at: cut(17), tr: 'glint', note: 'night hills, lamps; gold coins rain on "debt"', draw(lt, d, t, blit) {
    const k = eo(clamp(lt / d)), wd = Wd('debt', 17); lamps.update(t); niN.at(0.45, 0, 0); niB.at(-0.45, 0, 0.1);
    niN.set({ mood: 'serene', pose: 'namaste', glow: 0.8, flip: true }); niB.set({ mood: 'happy', pose: 'namaste', flip: false, blink: blinkOf(t) }); act(niN, t, { idle: 1.2 }); act(niB, t, { idle: 1 });
    go(NI, [niN, niB], { from: V3(0, 0.7, 5.6), to: V3(0, 1.0, 4.4), at: V3(0, 1.1, 0), k, t, look: LK.night }); blit(); FX.embers(t); FX.coinRain(t, { k: clamp((t - wd + 0.1) / 0.3) * (1 - clamp((t - wd - 1.0) / 0.5)), speed: 560 }); } });
  cue(cut(17), 'swoosh', { gain: 0.5 }); cue(Wd('debt', 17), 'coins', { dur: 1.4, gain: 0.8 }); cue(T.dur - 2.4, 'bell');

  add({ id: 'S17b', at: cw('to', 17), note: 'Neela glowing, camera drifts across to her', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)); lamps.update(t); niN.at(0.2, 0, 0); niB.at(-0.75, 0, 0.1); niN.set({ mood: 'serene', pose: 'namaste', glow: 0.9 + 0.1 * Math.sin(t * 3), flip: true }); niB.set({ mood: 'happy', pose: 'namaste', flip: false, blink: blinkOf(t, 1) }); act(niN, t, { idle: 1.2 }); act(niB, t, { idle: 1 });
    go(NI, [niN, niB], { from: V3(-1.0, 1.0, 3.8), to: V3(0.5, 1.15, 3.0), at: V3(-0.2, 1.1, 0), at2: V3(0.2, 1.15, 0), k, t, look: LK.night }); blit(); FX.embers(t, { seed: 3 }); } });

  add({ id: 'S17c', at: cw('first', 17, 0.2), note: 'the star on "first"; a slow pull-back into the dark; lamps, petals', draw(lt, d, t, blit) {
    const k = eio(clamp(lt / d)), w = Wd('first', 17); lamps.update(t); niN.at(0.45, 0, 0); niB.at(-0.45, 0, 0.1); niN.set({ mood: 'serene', pose: 'namaste', glow: 1, flip: true }); niB.set({ mood: 'happy', pose: 'namaste', flip: false }); act(niN, t, { idle: 1.2 }); act(niB, t, { idle: 1 });
    go(NI, [niN, niB], { from: V3(0, 1.0, 4.4), to: V3(0, 2.4, 9.4), at: V3(0, 1.1, 0), k, t, look: LK.night, hand: 0.25 }); blit(); FX.embers(t, { seed: 5 }); FX.petals(t, { n: 9, seed: 22, cols: ['#FFD76A', '#FF9A1F'], speed: 70 });
    const a = clamp((t - w) / 0.2) * (1 - clamp((t - w - 1.4) / 0.9)); if (a > 0) sparkleStar(ctx, 540, 700, 90 + 40 * a, t * 0.8, a); } });
  cue(Wd('first', 17), 'sparkle');

  return { shots: S, cues: CUES };
}
