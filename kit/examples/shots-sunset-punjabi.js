// ਸੂਰਜ ਡੁੱਬਣ ਵੇਲੇ ਅਸਮਾਨ ਲਾਲ ਕਿਉਂ ਹੁੰਦਾ ਹੈ? (Why is the sunset red?): MIST style shot list, Punjabi narration.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
// Arc: red sunset flips to the blue day → prism hides all colours → air scatters blue → Earth side view (noon vs low sun)
//      → blue peels off a long beam → only red and orange reach the eyes → payoff on a glowing dusk.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/mist.js';

const AMB = '255,180,90', CY = '127,231,255';
const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
const SPACE = [[0, '#02060a'], [1, '#07141b']];
const duskSun = (o = {}) => ({ x: 790, y: 790, r: 125, rgb: '255,110,45', core: '255,214,150', ...o });
const figure = (t, o = {}) => K.person({ x: 250, y: 1590, s: 1.2, pose: 'stand', lean: 0, t, breathe: 3, rim: '#FFA860', rimDir: 1, ...o });

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = cutAt;
  for (let i = 1; i < T.lines.length; i++) cue(cut(i) - 0.02, 'whoosh', { gain: 0.3 });

  // ── 1 · HOOK: a faceless figure watches a red sun sink, a glowing "?" appears ─────────────────
  {
    const st = cut(0), q = Wd('ਕਿਉਂ', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 980], zoom: 0.09, note: 'dusk forest, low red sun, figure watches it, amber ? on "ਕਿਉਂ"',
      draw(lt, d, t) {
        K.forest(t, { mood: 'dusk', sun: duskSun(), rayA: 0.35 });
        K.motes(t, { n: 60, rgb: '255,200,140', a: 0.5, size: 2.8, rise: 7, wind: 10, seed: 5, y0: 200, y1: 1500 });
        figure(t);
        if (lt > q) K.glowText('?', 770, 520 + Math.sin(lt * 2) * 8, 320, { fill: K.M.amberHi, rgb: AMB, a: eo(seg(lt, q, q + 0.4)), sc: lerp(0.6, 1, eob(seg(lt, q, q + 0.3))), weight: 700 });
      } });
    cue(st + q, 'pop', { gain: 0.45 });
  }

  // ── 2 · "…because by day it was blue": the whole sky flips from sunset to daylight ───────────
  {
    const st = cut(1), dine = Wd('ਦਿਨੇ', 1) - st, nila = Wd('ਨੀਲਾ', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 980], zoom: 0.08, note: 'sky flips dusk → day on "ਦਿਨੇ…ਨੀਲਾ", sun jumps up, blue rings on "ਨੀਲਾ"',
      draw(lt, d, t) {
        const k = eio(seg(lt, dine - 0.05, nila + 0.3));
        K.forest(t, { mood: 'dusk', sun: duskSun({ a: 1 - k }), rayA: 0.35 });
        if (k > 0.001) { ctx.globalAlpha = k; K.forest(t, { mood: 'day', sun: { x: lerp(790, 700, k), y: lerp(790, 330, k), r: 100, rgb: '255,236,180', core: '255,255,245' }, rayA: 0.9 }); ctx.globalAlpha = 1; }
        K.motes(t, { n: 60, rgb: k > 0.5 ? '255,250,230' : '255,200,140', a: 0.5, size: 2.8, rise: 7, wind: 10, seed: 5, y0: 200, y1: 1500 });
        figure(t, { rim: K.mixHex('#FFA860', '#CFE8FF', k), rimDir: 1 });
        K.soundRings(540, 640, lt - nila, { n: 2, r0: 80, r1: 780, a: lt > nila ? 0.75 : 0, lw: 9, rgb: '140,200,255', speed: 0.9, squash: 0.9 });
      } });
    cue(st + dine, 'whoosh', { gain: 0.5 }); cue(st + nila, 'sparkle', { gain: 0.4 });
  }

  // ── 3 · sunlight looks white but hides every colour: a prism splits it ─────────────────────
  {
    const st = cut(2), all = Wd('ਸਾਰੇ', 2) - st;
    add({ id: 'S03', at: st, cam: [560, 800], zoom: 0.07, note: 'white beam from the sun hits a prism, the colours fan out on "ਸਾਰੇ ਰੰਗ"',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '90,150,190', a: 0.2, cy: 760 });
        const b = eo(seg(lt, 0.1, 0.9)), sp = eio(seg(lt, all - 0.15, all + 1.0));
        K.sunDisc(90, 440, 62, { rgb: '255,236,180', core: '255,255,245', a: eo(clamp(lt / 0.4)) });
        K.prism(560, 780, 240, { beam: b, spread: sp, src: [90, 440] });
        K.motes(lt, { n: 40, rgb: '200,235,245', a: 0.4, size: 2.4, rise: 6, wind: 6, seed: 15, y0: 100, y1: 1300 });
      } });
    cue(st + 0.15, 'slide', { gain: 0.4 }); cue(st + all, 'sparkle', { gain: 0.6 });
  }

  // ── 4 · tiny air molecules push blue light about much more than red ───────────────────────
  {
    const st = cut(3), blu = Wd('ਨੀਲੇ', 3) - st, spr = Wd('ਖਿੰਡਾਉਂਦੇ', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.07, note: 'a beam through air: blue photons bounce off molecules, red ones pass straight through',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '70,130,160', a: 0.16, cy: 820 });
        const bn = Math.round(lerp(10, 30, eo(seg(lt, blu - 0.2, blu + 0.8)))), bo = 0.55 + 0.45 * eo(seg(lt, spr - 0.2, spr + 0.5));
        K.scatterBeam(lt, { y: 820, grad: 0, blueN: bn, redN: 10, bounce: bo, seed: 4 });
      } });
    cue(st + blu, 'pop', { gain: 0.4 }); cue(st + spr, 'zip', { gain: 0.5 });
  }

  // ── 5 · noon: sunlight crosses only a thin slice of air, the sky glows blue ───────────────
  {
    const st = cut(4), nil = Wd('ਨੀਲਾ', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 960], zoom: 0.06, note: 'Earth side view, sun overhead, short amber ruler, atmosphere glows blue on "ਨੀਲਾ"',
      draw(lt, d, t) {
        K.sky(SPACE);
        K.earthView(lt, { theta: 0, sc: 0.85, ox: 540, blue: eo(seg(lt, nil - 0.2, nil + 0.9)), scatter: eo(seg(lt, nil - 0.1, nil + 0.6)), bracket: eo(seg(lt, 0.3, 1.0)), packets: 1 });
      } });
    cue(st + nil, 'sparkle', { gain: 0.4 });
  }

  // ── 6 · evening: the sun sinks toward the horizon ──────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [620, 980], zoom: 0.06, note: 'the sun slides down the sky to the horizon, reddening, the beam swings flat',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.15, d - 0.3)), ox = lerp(540, 690, k);
        K.sky(SPACE);
        K.earthView(lt, { theta: lerp(0, 1.466, k), sc: 0.85, ox, blue: 1 - 0.6 * k, scatter: 0.35 * (1 - k), packets: 1 });
        K.glow(ox, 1030, 760, '255,110,55', 0.35 * k);
      } });
    cue(st + 0.2, 'slide', { gain: 0.5 });
  }

  // ── 7 · a low sun's light must travel a much longer way through the air ─────────────────
  {
    const st = cut(6), lam = Wd('ਲੰਮਾ', 6) - st;
    add({ id: 'S07', at: st, cam: [560, 980], zoom: 0.06, note: 'long amber ruler along the flat beam inside the air, dashed short noon path beside it',
      draw(lt, d, t) {
        K.sky(SPACE);
        K.earthView(lt, { theta: 1.466, sc: 0.85, ox: 690, blue: 0.4, packets: 1, bracket: eo(seg(lt, lam - 0.1, lam + 1.1)), ghost: eo(seg(lt, lam + 0.9, lam + 1.4)) });
        K.glow(690, 1030, 760, '255,110,55', 0.35);
      } });
    cue(st + lam, 'slide', { gain: 0.5 });
  }

  // ── 8 · on the long road the blue is scattered away, the beam turns red ──────────────────
  {
    const st = cut(7), kh = Wd('ਖਿੰਡ', 7) - st, bah = Wd('ਬਾਹਰ', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.07, note: 'close-up of the beam: blue sparks peel off, the beam shifts from white to red along its length',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '255,150,100', a: 0.12, cy: 900 });
        const g = eio(seg(lt, 0.2, bah + 0.8));
        K.scatterBeam(lt, { y: 900, grad: g, blueN: 34, redN: 12, bounce: 0.8 + 0.2 * eo(seg(lt, kh - 0.2, kh + 0.4)), seed: 9, molA: 0.9 });
      } });
    cue(st + kh, 'zip', { gain: 0.5 }); cue(st + bah, 'whoosh', { gain: 0.5 });
  }

  // ── 9 · only red and orange reach our eyes ───────────────────────────────────────────────
  {
    const st = cut(8), red = Wd('ਲਾਲ', 8) - st, ora = Wd('ਸੰਤਰੀ', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 980], zoom: 0.08, note: 'figure at dusk, a red then an orange light-orb travel from the sun to the head and flash',
      draw(lt, d, t) {
        K.forest(t, { mood: 'dusk', sun: duskSun({ y: 840, r: 150, rgb: '255,92,40', core: '255,196,120' }), rayA: 0.4 });
        K.motes(t, { n: 60, rgb: '255,190,130', a: 0.5, size: 2.8, rise: 7, wind: 10, seed: 5, y0: 200, y1: 1500 });
        figure(t, { rim: '#FF9A5A' });
        for (const [ts, rgb] of [[red - 0.8, '255,70,50'], [ora - 0.8, '255,150,60']]) {
          const p = eo(seg(lt, ts, ts + 0.8)); if (p <= 0) continue;
          if (p < 1) for (let j = 0; j < 6; j++) { const pj = Math.max(0, p - j * 0.05); K.glow(lerp(790, 282, pj), lerp(840, 826, pj) - Math.sin(pj * Math.PI) * 70, 46 - j * 4, rgb, 0.85 * (1 - j / 7)); }
          else K.glow(266, 826, 200, rgb, 0.55 * (1 - eo(seg(lt, ts + 0.8, ts + 1.5))));
        }
      } });
    cue(st + red, 'pop', { gain: 0.5 }); cue(st + ora, 'pop', { gain: 0.45 });
  }

  // ── 10 · payoff: the glow swells, the blue of the day is still up there ──────────────────
  {
    const st = cut(9), red = Wd('ਲਾਲ', 9) - st, nila = Wd('ਨੀਲਾ', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 960], zoom: 0.1, note: 'figure opens arms, golden rays swell on "ਲਾਲ", blue blooms at the top of the sky on "ਨੀਲਾ"',
      draw(lt, d, t) {
        const k = eio(seg(lt, red - 0.2, red + 0.8)), bl = eo(seg(lt, nila - 0.2, nila + 0.8));
        K.forest(t, { mood: 'dusk', sun: duskSun({ r: 130 + 20 * k }), rayA: 0.5 + 1.2 * k, fogA: 0.9 });
        K.glow(540, 160, 1200, '70,130,255', 0.8 * bl);
        K.motes(t, { n: 90, rgb: '255,210,150', a: 0.6 + 0.3 * k, size: 3.4, rise: 14, wind: 12, seed: 61, y0: 100, y1: 1600 });
        figure(t, { pose: K.lerpPose('stand', 'open', k), lean: -0.03 * k, rim: '#FFC080' });
        K.burst(790, 790, seg(lt, red, red + 1.2), { n: 26, r: 460 });
        K.burst(540, 700, seg(lt, nila, nila + 1.3), { n: 34, r: 560, rgb: '150,200,255', seed: 77 });
      } });
    cue(st + red, 'sparkle', { gain: 0.5 }); cue(st + nila, 'sparkle', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
