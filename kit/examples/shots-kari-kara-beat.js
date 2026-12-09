// ഒറ്റ അക്ഷരം മാറിയാൽ കറി കരിയും! (One letter turns curry into charcoal): MIST style, beat-locked chant video, Malayalam narration.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
// Arc: curry pot burns when റ becomes ര (hook) → the two letters side by side → shore (കര) and stain (കറ) → Amma's "watch the curry"
//      → me on the phone, burnt pot → 2-beat build → chorus on the beat (letters slam, Amma gets angry: കലി) ×2 → "say it 3 times fast" → റ ≠ ര.
// Beat grid: 90 BPM, BT(n) = film time of beat n. Chorus words land on beats (voice_beat.py), shots cut on the beat.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Wd, T, LS, BT, BEAT, kick, lineWords } from './core/timing.js';
import * as K from './core/mist.js';
import * as KT from './core/kitchen.js';

const AMB = '255,180,90', CY = '127,231,255', RED = '255,106,77';
const cut = (i) => (i === 0 ? 0 : LS(i) - 0.06);
const wi = (line, idx) => lineWords(line)[idx].s;                    // start time of word number idx of a line
const pot = (s) => 1130 - 232 * s;                                   // rim y that puts the pot's base on the counter
// pop-in scale / alpha from a hit time
const pop = (t, t0, big = 0.6, dur = 0.22) => (t < t0 ? 1 : 1 + big * (1 - eob(seg(t - t0, 0, dur))));
const vis = (t, t0, fade = 0.05) => clamp((t - t0) / fade);
const ring = (x, y, t, t0, rgb, r1 = 460) => K.soundRings(x, y, t - t0, { n: 1, r0: 50, r1, a: t >= t0 && t - t0 < 0.8 ? 0.8 : 0, lw: 8, rgb, speed: 1.25 });
const me = (t, o = {}) => K.person({ x: 330, y: 1580, s: 1.15, pose: { L: [-20, -440], R: [55, -445] }, lean: 0.1, t, breathe: 3, rim: '#8FE8FF', rimDir: 1, ...o });
const punch = (t, k = 0.022) => { const s = 1 + k * kick(t); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-540, -900); };

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  for (const i of [1, 2, 3, 4]) cue(cut(i) - 0.02, 'whoosh', { gain: 0.25 });

  // ── 1 · HOOK: curry with an amber റി → the റ glitches into ര → the pot burns to charcoal ─────────────
  {
    const st = 0, mar = wi(0, 2) - st, swap = mar + 0.1, kar = wi(0, 4) - st;
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'hearth, steaming kadai, big "കറി" with amber റി; on "മാറിയാൽ" the റ glitches to ര; on "കരിയും" the pot burns',
      draw(lt, d, t) {
        const burn = eio(seg(lt, swap + 0.15, swap + 1.0));
        KT.hearth(t, { burn: burn * 0.8 });
        KT.kadai(540, pot(0.92), 0.92, t, { burn, flame: 1 });
        K.motes(t, { n: 40, rgb: burn > 0.4 ? '255,120,60' : '255,210,150', a: 0.5, size: 2.6, rise: 18, wind: 6, seed: 12, y0: 300, y1: 1200 });
        const g = lt > mar && lt < swap + 0.3, ch = lt < swap, a = vis(lt, 0.05, 0.08), sc = pop(lt, 0.05, 0.35, 0.3);
        if (g) {                                                       // RGB-split glitch around the swap
          const j = (rnd(Math.floor(t * 30)) - 0.5) * 26;
          KT.pairWord('ക', ch ? 'റി' : 'രി', 540 - 14 + j, 590, 430, { lc: 'rgba(255,60,90,0.7)', rc: 'rgba(255,60,90,0.7)', rgb: '255,60,90', a: 0.7 });
          KT.pairWord('ക', ch ? 'റി' : 'രി', 540 + 14 - j, 590, 430, { lc: 'rgba(60,200,255,0.7)', rc: 'rgba(60,200,255,0.7)', rgb: '60,200,255', a: 0.7 });
        }
        KT.pairWord('ക', ch ? 'റി' : 'രി', 540, 590, 430, { rc: ch ? K.M.amber : K.M.cyan, rgb: ch ? AMB : CY, a, sc, shake: g ? 10 : 0, ts: t });
        if (burn > 0.2) K.glow(540, 700, 520, RED, 0.12 * burn);
      } });
    cue(st + swap, 'sparkle', { gain: 0.5 }); cue(st + swap + 0.15, 'sizzle', { gain: 0.55, dur: 1.1 });
  }

  // ── 2 · റ = tasty curry, ര = charcoal in the hearth: two letters, two pots, side by side ───────────
  {
    const st = cut(1), tR = wi(1, 0), tKari = wi(1, 3), tRa = wi(1, 4), tKaari = wi(1, 7);
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.05, note: 'left: amber റ + fresh pot "കറി"; right: cyan ര + burnt pot "കരി"; each lands on its word',
      draw(lt, d, t) {
        KT.hearth(t, { burn: 0.15 });
        const tl = t, a1 = vis(tl, tR), a2 = vis(tl, tRa);
        const lg = ctx.createLinearGradient(0, 300, 0, 1100); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,236,200,0.28)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg; ctx.fillRect(537, 300, 6, 800);
        if (a1 > 0) { KT.kadai(290, pot(0.62), 0.62, t, { burn: 0, a: a1 }); KT.glyph('റ', 290, 520, 340, { rgb: AMB, fill: K.M.amberHi, a: a1, sc: pop(t, tR) }); ring(290, 520, t, tR, AMB, 330); }
        if (tl > tKari) KT.pairWord('ക', 'റി', 290, 800, 190, { a: vis(tl, tKari), sc: pop(t, tKari, 0.3) });
        if (a2 > 0) { KT.kadai(790, pot(0.62), 0.62, t, { burn: eio(seg(tl, tRa + 0.2, tRa + 1.1)), a: a2 }); KT.glyph('ര', 790, 520, 340, { rgb: CY, fill: '#D8F8FF', a: a2, sc: pop(t, tRa) }); ring(790, 520, t, tRa, CY, 330); }
        if (tl > tKaari) KT.pairWord('ക', 'രി', 790, 800, 190, { rc: K.M.cyan, rgb: CY, a: vis(tl, tKaari), sc: pop(t, tKaari, 0.3) });
      } });
    cue(tR, 'pop', { gain: 0.4 }); cue(tRa, 'pop', { gain: 0.4 }); cue(tRa + 0.25, 'sizzle', { gain: 0.4, dur: 0.9 });
  }

  // ── 3a · കര (shore): night shore with palms and a rolling sea ──────────────────────────────────
  {
    const st = cut(2), tK = wi(2, 0);
    add({ id: 'S03a', at: st, cam: [500, 800], zoom: 0.06, note: 'night shore, palms, moon; "കര" with a cyan ര',
      draw(lt, d, t) {
        KT.shore(t); K.motes(t, { n: 30, rgb: '200,230,255', a: 0.4, size: 2.2, rise: 6, wind: 8, seed: 23, y0: 150, y1: 1100 });
        KT.pairWord('ക', 'ര', 470, 520, 470, { rc: K.M.cyan, rgb: CY, a: vis(t, tK, 0.08), sc: pop(t, tK, 0.35, 0.28) });
        ring(880, 300, t, tK + 0.1, '200,225,255', 380);
      } });
    cue(tK, 'pop', { gain: 0.4 }); cue(wi(2, 1) - 0.1, 'slide', { gain: 0.3, dur: 1.0 });
  }

  // ── 3b · കറ (stain): a curry drop lands on a shirt and the stain spreads ───────────────────────
  {
    const st = BT(13) - 0.06, tK = wi(2, 3), tS = wi(2, 4), hitT = tS + 0.18;
    add({ id: 'S03b', at: st, cam: [540, 880], zoom: 0.05, note: '"കറ" with an amber റ; on "ഷർട്ടിലെ" a curry drop falls on the shirt, the stain spreads',
      draw(lt, d, t) {
        K.sky([[0, '#04101a'], [0.6, '#0a1d26'], [1, '#071217']]); K.glow(540, 860, 640, '255,170,90', 0.07); K.fog(1100, t, { rgb: '90,140,160', a: 0.1, h: 260 });
        KT.shirt(540, 930, 1.0, t, { stain: seg(t, hitT, hitT + 0.9), drop: t >= tS - 0.25 && t < hitT ? seg(t, tS - 0.25, hitT) : -1 });
        KT.pairWord('ക', 'റ', 540, 420, 470, { a: vis(t, tK, 0.08), sc: pop(t, tK, 0.35, 0.28) });
        ring(560, 960, t, hitT, AMB, 360);
      } });
    cue(tK, 'pop', { gain: 0.4 }); cue(hitT, 'plop', { gain: 0.7 });
  }

  // ── 4 · Amma at the stove: "watch the curry!" ────────────────────────────────────────────────
  {
    const st = cut(3), tNo = wi(3, 3);
    add({ id: 'S04', at: st, cam: [540, 900], zoom: 0.05, note: 'Amma (silhouette with bun and saree) points at the pot on the stove; amber "!" on "നോക്കണേ"',
      draw(lt, d, t) {
        KT.hearth(t, { burn: 0 }); KT.kadai(770, pot(0.62), 0.62, t, { burn: 0 });
        const k = eio(seg(lt, 0.15, 0.7)), pose = { L: [-96, -300], R: [lerp(96, 230, k), lerp(-300, -560, k)] };
        K.person({ x: 290, y: 1570, s: 1.12, pose, lean: 0.03, t, breathe: 3, rim: '#FFA860', rimDir: 1 });
        KT.ammaDetails({ x: 290, y: 1570, s: 1.12, rim: '#FFA860', rimDir: 1, t, breathe: 3 });
        K.glowText('!', 770, 480, 300, { fill: K.M.amberHi, rgb: AMB, a: vis(t, tNo, 0.08), sc: pop(t, tNo, 0.5, 0.25), weight: 700 });
      } });
    cue(tNo, 'pop', { gain: 0.5 });
  }

  // ── 5a · me on the phone, curry bubbling far behind ─────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05a', at: st, cam: [440, 950], zoom: 0.05, note: 'me, faceless, face lit by the phone; the pot steams in the background',
      draw(lt, d, t) {
        KT.hearth(t, { burn: 0 }); KT.kadai(830, pot(0.5), 0.5, t, { burn: 0, steam: 0.8 });
        me(t); KT.phone(330, 1580, 1.15, t);
        K.motes(t, { n: 30, rgb: '180,235,255', a: 0.35, size: 2.4, rise: 8, wind: 6, seed: 31, y0: 400, y1: 1300 });
      } });
  }

  // ── 5b · "തിരിഞ്ഞപ്പോൾ…" the pot is black: the big pot, smoke, and "കരി" slams in ────────────────
  {
    const st = BT(22) - 0.06, tTurn = wi(4, 3), tKari = wi(4, 5);
    add({ id: 'S05b', at: st, cam: [600, 900], zoom: 0.07, note: 'I turn, camera swings to the pot; it burns black on "കറിയില്ല"; "കരി" slams in cyan on "കരി മാത്രം"',
      draw(lt, d, t) {
        const burn = eio(seg(t, tTurn + 0.2, tKari - 0.05));
        KT.hearth(t, { burn: burn * 0.9 }); KT.kadai(640, pot(0.88), 0.88, t, { burn });
        K.person({ x: 170, y: 1590, s: 0.85, pose: { L: [-20, -440], R: [55, -445] }, lean: 0.02, t, breathe: 3, rim: '#8FE8FF', rimDir: 1 });
        K.motes(t, { n: 44, rgb: '255,120,60', a: 0.5 * burn, size: 2.8, rise: 24, wind: 4, seed: 41, y0: 250, y1: 1150 });
        if (t > tKari) { K.glow(540, 520, 560, RED, 0.16); KT.pairWord('ക', 'രി', 540, 500, 440, { rc: K.M.cyan, rgb: CY, a: vis(t, tKari, 0.05), sc: pop(t, tKari, 0.7, 0.26), shake: 14 * (1 - seg(t, tKari, tKari + 0.5)), ts: t }); ring(540, 520, t, tKari, CY, 520); }
      } });
    cue(tTurn + 0.2, 'sizzle', { gain: 0.5, dur: 1.2 }); cue(tKari, 'thud', { gain: 0.8 }); cue(tKari, 'slam', { gain: 0.35 });
  }

  // ── 6 · BUILD (2 beats): the two letters orbit faster and faster, then everything drops out ────
  {
    const st = BT(26) - 0.05;
    add({ id: 'S06', at: st, cam: [540, 800], zoom: 0.1, note: 'riser: റ and ര orbit faster in the dark, shaking; black dropout right before the drop',
      draw(lt, d, t) {
        K.sky([[0, '#03080e'], [1, '#0a1218']]); K.glow(540, 780, 700, '255,140,70', 0.08 + 0.1 * lt);
        KT.plume(540, 1180, t, { n: 14, rgb: '86,96,104', a: 0.35, h: 800, w: 260, r0: 40, r1: 190, speed: 0.2, seed: 5, comp: 'source-over' });
        const w = lt * lt * 7 + lt * 2, R = 250 - 40 * lt;
        for (let g = 4; g >= 0; g--) {
          const ws = w - g * 0.18, a = 1 - g * 0.22;
          KT.glyph('റ', 540 + Math.cos(ws) * R, 780 + Math.sin(ws) * R * 0.8, 300, { rgb: AMB, fill: K.M.amberHi, a: a * 0.9, ring: 0, rot: ws * 0.2 });
          KT.glyph('ര', 540 - Math.cos(ws) * R, 780 - Math.sin(ws) * R * 0.8, 300, { rgb: CY, fill: '#D8F8FF', a: a * 0.9, ring: 0, rot: ws * 0.2 });
        }
        K.motes(t, { n: 40, rgb: '255,200,140', a: 0.5, size: 2.6, rise: 30, wind: 10, seed: 51, y0: 200, y1: 1300 });
        ctx.fillStyle = '#000'; ctx.globalAlpha = eio(seg(lt, d - 0.18, d - 0.03)); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      } });
    cue(st + 0.05, 'slide', { gain: 0.35, dur: 1.2 });
  }

  // ── chorus helpers ─────────────────────────────────────────────────────────────────────────────
  // A = "റ റ കറി, ര ര കരി!"  (line a: words 0..5)   B = "ഒറ്റ അക്ഷരം, അമ്മയ്ക്ക് കലി!"  (line b: words 0..3)
  const chorusA = (line, o = {}) => (lt, d, t) => {
    const w = (i) => wi(line, i), flip = t >= w(3), kar = t >= w(5), pulse = kick(t);
    ctx.save(); punch(t, o.punch ?? 0.02);
    KT.stage(t, { pulse, rgbL: flip ? CY : AMB, rgbR: flip ? AMB : CY, floor: flip ? CY : AMB, base: flip ? 0.2 : 0 });
    if (o.rain) KT.letterRain(t, { a: o.rain, n: 24, seed: 9, speed: 1.1 });
    K.motes(t, { n: 36, rgb: flip ? '170,235,255' : '255,210,150', a: 0.5, size: 2.6, rise: 14, wind: 8, seed: 61, y0: 150, y1: 1200 });
    const ch = flip ? 'ര' : 'റ', rgb = flip ? CY : AMB, fill = flip ? '#D8F8FF' : K.M.amberHi, h1 = flip ? w(3) : w(0), h2 = flip ? w(4) : w(1);
    KT.glyph(ch, 300, 560, 400, { rgb, fill, a: vis(t, w(0)), sc: pop(t, h1) * (1 + 0.04 * pulse) });
    KT.glyph(ch, 780, 560, 400, { rgb, fill, a: vis(t, w(1)), sc: pop(t, h2) * (1 + 0.04 * pulse) });
    ring(300, 560, t, h1, rgb, 420); ring(780, 560, t, h2, rgb, 420);
    const tw = kar ? w(5) : w(2);
    if (t >= w(2)) {
      if (kar) KT.plume(540, 1110, t, { n: 10, rgb: '86,96,104', a: 0.4, h: 360, w: 180, r0: 30, r1: 120, speed: 0.25, seed: 14, comp: 'source-over' });
      KT.pairWord('ക', kar ? 'രി' : 'റി', 540, 1010, 400, { rc: kar ? K.M.cyan : K.M.amber, rgb: kar ? CY : AMB, a: vis(t, tw), sc: pop(t, tw, 0.45, 0.24) * (1 + 0.03 * pulse) });
      ring(540, 1010, t, tw, rgb, 460);
    }
    ctx.restore();
  };
  const chorusB = (line, o = {}) => (lt, d, t) => {
    const w = (i) => wi(line, i), swapped = t >= w(1), angry = t >= w(3), pulse = kick(t);
    ctx.save(); punch(t, o.punch ?? 0.02);
    KT.stage(t, { pulse, rgbL: CY, rgbR: angry ? RED : AMB, floor: angry ? RED : swapped ? CY : AMB, base: 0.1 });
    if (o.rain) KT.letterRain(t, { a: o.rain, n: 22, seed: 17, speed: 1.2 });
    K.motes(t, { n: 36, rgb: angry ? '255,150,110' : '255,210,150', a: 0.5, size: 2.6, rise: 14, wind: 8, seed: 71, y0: 150, y1: 1200 });
    if (angry) K.glow(540, 1000, 700, RED, 0.22 + 0.15 * pulse);
    // amma rises on "അമ്മയ്ക്ക്" (or dances from the start when o.dance)
    const up = o.dance ? 1 : eob(seg(t, w(2) - 0.1, w(2) + 0.3)), ay = lerp(520, 0, up), bob = o.dance ? -16 * pulse : 0, rim = angry ? '#FF7A50' : '#FFA860';
    if (up > 0.01) {
      const ax = o.dance ? 850 : 540, as = o.dance ? 0.95 : 1.2;
      K.person({ x: ax, y: 1590 + ay + bob, s: as, pose: 'hips', lean: angry ? 0.06 * Math.sin(t * 18) : 0, t, breathe: 4, rim, rimDir: -1 });
      KT.ammaDetails({ x: ax, y: 1590 + ay + bob, s: as, rim, rimDir: -1, t, breathe: 4 });
    }
    if (o.dance) {                                                  // me, dancing on the beat
      const b = Math.sin(Math.PI * (t - BT(0)) / BEAT());
      K.person({ x: 220, y: 1590 - 14 * pulse, s: 0.95, pose: 'open', lean: 0.12 * Math.sign(Math.sin(Math.PI * (t - BT(0)) / (2 * BEAT()))) * pulse, t, breathe: 3, rim: '#8FE8FF', rimDir: 1 });
    }
    // top word: കറി → കരി → കലി
    const word = angry ? 'ലി' : swapped ? 'രി' : 'റി', col = angry ? RED : swapped ? CY : AMB, hex = angry ? K.M.red : swapped ? K.M.cyan : K.M.amber, th = angry ? w(3) : swapped ? w(1) : w(0);
    const gl = !angry && t > w(1) && t < w(1) + 0.3;
    if (angry) KT.plume(540, 640, t, { n: 8, rgb: '86,96,104', a: 0.25, h: 260, w: 200, r0: 30, r1: 100, speed: 0.3, seed: 33, comp: 'source-over' });
    KT.pairWord('ക', word, 540, o.dance ? 470 : 500, 400, { rc: hex, rgb: col, a: vis(t, w(0), 0.06), sc: pop(t, th, angry ? 0.7 : 0.4, 0.24) * (1 + 0.03 * pulse), shake: gl ? 12 : angry ? 12 * (1 - seg(t, w(3), w(3) + 0.6)) : 0, ts: t });
    ring(540, o.dance ? 470 : 500, t, th, col, 520);
    if (angry) K.burst(540, 560, seg(t, w(3), w(3) + 0.7), { n: 36, r: 520, rgb: '255,150,100', seed: 90 });
    ctx.restore();
  };

  // ── 7 · CHORUS A (beats 28-32) ───────────────────────────────────────────────────────────────
  {
    const st = BT(28) - 0.03, a = 5;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.04, note: 'stage; amber റ റ slam on beats, "കറി"; then cyan ര ര, "കരി" with smoke', draw: chorusA(a) });
    for (const i of [0, 1, 2, 3, 4, 5]) cue(wi(a, i), 'pop', { gain: 0.35 });
  }
  // ── 8 · CHORUS B (beats 32-36): കറി → കരി → കലി, Amma rises angry ────────────────────────────
  {
    const st = BT(32) - 0.03, b = 6;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.04, note: 'top word kari → kari (cyan) → kali (red); Amma rises with hands on hips', draw: chorusB(b) });
    cue(wi(b, 0), 'pop', { gain: 0.35 }); cue(wi(b, 1), 'sparkle', { gain: 0.45 }); cue(wi(b, 2), 'whoosh', { gain: 0.35 }); cue(wi(b, 3), 'thud', { gain: 0.75 });
  }
  // ── 9 · CHORUS A again (beats 36-40): letters rain, both of us dance ──────────────────────────
  {
    const st = BT(36) - 0.03, a = 7;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.05, note: 'same chorus, bigger: falling letters, harder punch', draw: (lt, d, t) => chorusA(a, { rain: 0.55, punch: 0.034 })(lt, d, t) });
    for (const i of [0, 1, 2, 3, 4, 5]) cue(wi(a, i), 'pop', { gain: 0.35 });
  }
  // ── 10 · CHORUS B again (beats 40-44): both of us dancing, bigger കലി ─────────────────────────
  {
    const st = BT(40) - 0.03, b = 8;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.05, note: 'both silhouettes dance, letters rain, bigger red കലി', draw: (lt, d, t) => chorusB(b, { dance: true, rain: 0.5, punch: 0.034 })(lt, d, t) });
    cue(wi(b, 0), 'pop', { gain: 0.35 }); cue(wi(b, 1), 'sparkle', { gain: 0.45 }); cue(wi(b, 3), 'thud', { gain: 0.8 });
  }

  // ── 11 · CTA (beats 44-52): "say it 3 times fast" → കറി കരി കറി → റ ≠ ര ──────────────────────────
  {
    const st = BT(44) - 0.03, c = 9, tN = wi(c, 1), t1 = wi(c, 4), t2 = wi(c, 5), t3 = wi(c, 6), tEnd = BT(50);
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.05, note: 'three slots fill with കറി, കരി, കറി on the beat; at the last beat: റ ≠ ര',
      draw(lt, d, t) {
        const pulse = kick(t), fin = eio(seg(t, tEnd, tEnd + 0.6));
        ctx.save(); punch(t, 0.02);
        KT.stage(t, { pulse, rgbL: CY, rgbR: AMB, floor: AMB });
        K.motes(t, { n: 36, rgb: '255,210,150', a: 0.5, size: 2.6, rise: 14, wind: 8, seed: 81, y0: 150, y1: 1200 });
        const slots = [[210, t1, 'റി', K.M.amber, AMB], [540, t2, 'രി', K.M.cyan, CY], [870, t3, 'റി', K.M.amber, AMB]];
        ctx.save(); ctx.globalAlpha = 1 - 0.55 * fin;
        slots.forEach(([x, tt, rr, hex, rgb], i) => {
          const a0 = vis(t, tN + i * 0.05, 0.2) * 0.9;
          ctx.strokeStyle = `rgba(${rgb},${0.5 * a0})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, 700, 150, 0, TAU); ctx.stroke(); K.glow(x, 700, 230, rgb, 0.10 * a0);
          K.glowText(String(i + 1), x, 480, 110, { font: 'Cinzel', fill: K.M.cream, rgb, a: a0 * 0.9, weight: 600 });
          if (t >= tt) { KT.pairWord('ക', rr, x, 700, 150, { rc: hex, rgb, a: vis(t, tt), sc: pop(t, tt, 0.5, 0.2) }); ring(x, 700, t, tt, rgb, 300); }
        });
        ctx.restore();
        if (fin > 0) {
          const hitT = tEnd;
          KT.glyph('റ', 250, 1010, 330, { rgb: AMB, fill: K.M.amberHi, a: fin, sc: pop(t, hitT, 0.5, 0.3) });
          KT.notEqual(540, 1010, 190, { a: fin });
          KT.glyph('ര', 830, 1010, 330, { rgb: CY, fill: '#D8F8FF', a: fin, sc: pop(t, hitT, 0.5, 0.3) });
          ring(540, 1010, t, hitT, '255,236,200', 560);
        }
        ctx.restore();
      } });
    cue(tN, 'pop', { gain: 0.3 }); cue(t1, 'pop', { gain: 0.4 }); cue(t2, 'pop', { gain: 0.4 }); cue(t3, 'pop', { gain: 0.45 }); cue(tEnd, 'sparkle', { gain: 0.5 });
  }
  return { shots: S, cues: CUES };
}
