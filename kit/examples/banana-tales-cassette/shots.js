// BANANA TALES · "A banana fixed a thirty year old cassette with one pencil" (English, edge-tts Andrew, Legend look + the Banana cast)
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/mist.js';
import * as LG from './core/legend.js';
import * as TL from './core/tale.js';

const GOLD = '243,217,140', EMB = '255,178,90', WARM = '255,196,110', RED = '232,102,74';
const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);
// the cast
const UNNI = (o) => LG.figure({ crown: 'crop', hair: '#10181a', glow: 0.4, rim: '255,226,170', ...o });
const APPO = (o) => LG.figure({ crown: 'grey', hair: '#c3c7bd', mustache: '#e6e9e0', glow: 0.4, rim: '255,226,170', ...o });
const AMMA = (o) => LG.figure({ crown: 'band', glow: 0.45, rim: '255,226,170', ...o });
const GIRL = (o) => LG.figure({ crown: 'band', hair: '#10181a', glow: 0.2, rim: '255,226,170', ...o });
const dark = (a) => { if (a <= 0) return; ctx.fillStyle = `rgba(3,6,9,${a})`; ctx.fillRect(-300, -300, W + 600, H + 600); };
const staff = TL.staff;

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = cutAt;
  for (let i = 1; i < T.lines.length; i++) cue(cut(i) - 0.02, 'whoosh', { gain: 0.3 });

  // ── 1 · HOOK: banana with a pencil and a glowing cassette, light burst clears ───────────────────
  {
    const st = cut(0), wB = Wd('banana', 0) - st, wC = Wd('cassette', 0) - st, wP = Wd('pencil', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 1000], zoom: 0.09, note: 'ray burst clears; Banana hops on "banana", cassette glows on "cassette", pencil lights up on "pencil"',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 980, rgb: WARM, a: 0.4, mist: 0.8 });
        K.rays(540, 100, lt, { n: 7, spread: 0.6, a: 0.28, rgb: '255,226,170', seed: 4, len: 2300 });
        const kc = eob(seg(lt, 0.1, 0.65)), hop = lt > wB && lt < wB + 0.5 ? Math.sin(((lt - wB) / 0.5) * Math.PI) * 60 : 0, sq = lt > wB - 0.2 && lt < wB ? 0.6 : 0;
        TL.cassette(240, 800 + Math.sin(lt * 1.6) * 12, 1.3 * kc, { rot: -0.2 + Math.sin(lt * 1.1) * 0.03, glowA: 0.5 + 0.4 * seg(lt, wC - 0.1, wC + 0.4), dust: 0.25, reelA: lt * 0.3 });
        const bx = 570, by = 1330 - hop, bs = 2.25, pose = 'hold';
        TL.banana({ x: bx, y: by, s: bs, expr: lt > wP ? 'happy' : 'proud', pose, t: lt, glowA: 0.75, squash: sq });
        const [hx, hy] = TL.bananaHand(bx, by, bs, pose, 'R'), ang = -1.05;
        TL.pencil(hx - Math.cos(ang) * 110, hy - Math.sin(ang) * 110, 430, ang, { glowA: 0.45 * seg(lt, wP - 0.1, wP + 0.3) });
        TL.handDot(hx, hy, 18 * bs);
        LG.sparks(240, 800, seg(lt, wC, wC + 1.0), { n: 40, r: 360, seed: 8 }); LG.sparks(hx + 120, hy - 280, seg(lt, wP, wP + 1.0), { n: 40, r: 330, seed: 31 });
        LG.dust(lt, { n: 36, a: 0.55, y0: 200, y1: 1400, seed: 5 });
        LG.rayBurst(560, 820, lt, { a: 1 - eo(seg(lt, 0, 0.8)), spin: 0.08 });
      } });
    cue(st + wB, 'boing', { gain: 0.5 }); cue(st + wC, 'sparkle', { gain: 0.45 }); cue(st + wP, 'sparkle', { gain: 0.5 });
  }

  // ── 2 · the night before the exam: study lamp, then the power cut ───────────────────────────────
  {
    const st = cut(1), tOut = Wd('out', 1) - st - 0.04, wCh = Wd('christmas', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.07, note: 'Unni at his book under a bulb, paper Christmas star in the window; bulb flickers and dies on "out"',
      draw(lt, d, t) {
        const lit = lt < tOut - 0.3 ? 1 : lt < tOut ? 0.45 + 0.55 * Math.abs(Math.sin(lt * 48)) : 0;
        TL.room(lt, { lit: Math.max(lit, 0.12) * 0.95, lamp: [480, 420], wx: 850, wy: 320, star: { lit } });
        // sleeping Banana in the fruit bowl (foreshadowing)
        TL.banana({ x: 138, y: 1205, s: 0.5, expr: lt > tOut ? 'worry' : 'sleep', pose: 'stand', t: lt, glowA: 0.2, shadow: false });
        TL.bowl(138, 1262, 0.64, lt);
        UNNI({ x: 470, y: 1562, s: 1.0, pose: LG.lerpPose('hold', { L: [-70, -380], R: [70, -380] }, 0.5), expr: lt > tOut ? 'wonder' : 'calm', t: lt, look: [0, 0.7], glow: 0.35 * (0.3 + 0.7 * lit) });
        TL.tableFront(-60, 1140, 1232);
        TL.book(470, 1214, 0.95);
        TL.bulb(480, 330, lit, lt);
        dark(lt > tOut ? 0.62 : 0.62 * (1 - lit));
        if (lt > tOut) { K.glow(850, 520, 520, '120,170,205', 0.22); }
        if (lt > wCh && lt < tOut) K.glow(470, 900, 700, WARM, 0.1);
      } });
    cue(st + tOut, 'poweroff', { gain: 0.9 }); cue(st + tOut - 0.35, 'crackle', { dur: 0.35, gain: 0.5 });
  }

  // ── 3 · the drawer opens and spills gold light ───────────────────────────────────────────────────
  {
    const st = cut(2), wD = Wd('drawer', 2) - st;
    add({ id: 'S03', at: st, cam: [640, 980], zoom: 0.14, note: 'dark room, Unni reaches for an old chest of drawers; the top drawer slides open with gold light',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.14, win: true, wx: 190, wy: 380, lamp: [760, 900] });
        const open = eio(seg(lt, 0.35, 1.25));
        TL.drawerUnit(770, 1000, 1.0, open, lt, 1);
        UNNI({ x: 300, y: 1540, s: 0.98, pose: { L: [-90, -300], R: LG.lerpPose('stand', { L: [0, 0], R: [180, -470] }, open).R }, lean: 0.06 * open, expr: 'wonder', t: lt, look: [0.9, 0], glow: 0.25 + 0.5 * open, rim: '255,214,150' });
        K.glow(770, 760, 700, WARM, 0.35 * open);
        LG.dust(lt, { n: 40, a: 0.6, y0: 500, y1: 1300, seed: 9, rgb: '255,226,170' });
        K.glow(190, 560, 480, '120,170,205', 0.2);
      } });
    cue(st + 0.4, 'slide', { gain: 0.5 }); cue(st + wD, 'sparkle', { gain: 0.3 });
  }

  // ── 4 · no candle, just a dusty cassette ─────────────────────────────────────────────────────────
  {
    const st = cut(3), wCa = Wd('candle', 3) - st, wJ = Wd('just', 3) - st, wLb = Wd('label', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 880], zoom: 0.1, note: 'a candle gets crossed out; a big dusty cassette with a blank label pops in and glows',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 900, rgb: WARM, a: 0.3, mist: 0.6 });
        const ca = 1 - eo(seg(lt, wJ - 0.05, wJ + 0.25)); ctx.save(); ctx.globalAlpha = ca * eo(seg(lt, 0, 0.3)); TL.candleX(540, 880, 2.3, 0); ctx.restore();
        LG.slash([260, 560], [820, 1260], seg(lt, wCa, wCa + 0.2), { rgb: RED, w: 22, al: ca }); LG.slash([820, 560], [260, 1260], seg(lt, wCa + 0.1, wCa + 0.3), { rgb: RED, w: 22, al: ca });
        const kc = eob(seg(lt, wJ, wJ + 0.55));
        TL.cassette(540, 880, 2.75 * kc, { rot: -0.05 + Math.sin(lt * 0.9) * 0.02, dust: 1, glowA: 0.7 * kc, reelA: 0.4 });
        if (lt > wLb) K.glowText('?', 540, 560 + Math.sin(lt * 2) * 6, 230, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, wLb, wLb + 0.35)), sc: lerp(0.6, 1, eob(seg(lt, wLb, wLb + 0.3))), weight: 700 });
        LG.dust(lt, { n: 70, a: 0.8, size: 3.4, y0: 250, y1: 1450, seed: 12, rgb: '255,236,200', rise: 6, wind: 24 });
      } });
    cue(st + wCa, 'slam', { gain: 0.45 }); cue(st + wJ, 'pop', { gain: 0.5 }); cue(st + wJ + 0.1, 'sparkle', { gain: 0.35 });
  }

  // ── 5 · Appooppan snoring in his chair; a hand presses PLAY ──────────────────────────────────────
  {
    const st = cut(4), wPr = Wd('pressed', 4) - st, wPl = Wd('play', 4) - st;
    add({ id: 'S05', at: st, cam: [560, 960], zoom: 0.08, note: 'Appooppan asleep in his chair (z z z), tape recorder on the table; a hand reaches in and presses PLAY',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.16, wx: 880, wy: 300, lamp: [300, 900] });
        ctx.fillStyle = '#2b1c12'; ctx.beginPath(); ctx.roundRect(520, 600, 380, 700, 22); ctx.fill(); ctx.fillStyle = '#3d2918'; ctx.beginPath(); ctx.roundRect(540, 624, 340, 640, 16); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(548, 640 + i * 34); ctx.lineTo(872, 640 + i * 34); ctx.stroke(); }
        APPO({ x: 712, y: 1540, s: 1.08, pose: 'cross', lean: -0.03 + Math.sin(lt * 1.4) * 0.012, expr: 'sleep', t: lt, glow: 0.3, rim: '200,225,235' });
        TL.tableFront(560, 1000, 1236, { col: '#3a2a1c', hi: '#6a4a30', dark: '#1d140c' });
        TL.zzz(760, 620, lt);
        TL.tableFront(-60, 560, 1262);
        const pr = eio(seg(lt, wPr - 0.2, wPl + 0.1)), pd = seg(lt, wPl - 0.05, wPl + 0.12) * (1 - seg(lt, wPl + 0.3, wPl + 0.5));
        K.glow(250, 1130, 520, WARM, 0.3 * seg(lt, wPl, wPl + 0.3));
        TL.recorder(250, 1100, 0.62, { play: pd > 0.4 ? 1 : 0, led: lt > wPl ? 0.9 : 0.2, cass: true, reelA: lt > wPl ? lt * 6 : 0, tape: 0.6 });
        if (pr > 0) { const ax = lerp(-80, 250, pr), ay = lerp(1130, 1186 + pd * 6, pr); ctx.strokeStyle = LG.G.skinSh; ctx.lineWidth = 56; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-120, 1060); ctx.lineTo(ax, ay); ctx.stroke(); ctx.strokeStyle = LG.G.skin; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-120, 1060); ctx.lineTo(ax, ay); ctx.stroke(); const dx = ax + 120, dy = ay - 1060, dl = Math.hypot(dx, dy) || 1, px = ax - (dx / dl) * 80, py = ay - (dy / dl) * 80, nx = -dy / dl, ny = dx / dl; ctx.strokeStyle = LG.G.gold; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(px + nx * 28, py + ny * 28); ctx.lineTo(px - nx * 28, py - ny * 28); ctx.stroke(); ctx.fillStyle = LG.G.skinHi; ctx.beginPath(); ctx.arc(ax, ay, 26, 0, TAU); ctx.fill(); }
        K.glow(880, 480, 520, '120,170,205', 0.2);
      } });
    cue(st + 0.3, 'inhale', { dur: 1.3, gain: 0.5 }); cue(st + 1.9, 'inhale', { dur: 1.2, gain: 0.45 }); cue(st + wPl, 'pop', { gain: 0.6 });
  }

  // ── 6 · Crrrk: the player chews the tape and dies ────────────────────────────────────────────────
  {
    const st = cut(5), wC = Wd('crrrk', 5) - st, wCh = Wd('chewed', 5) - st, wD = Wd('died', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 960], zoom: 0.1, note: 'close-up of the recorder: it shudders, brown tape spills out, the light dies and smoke curls up',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 980, rgb: lt < wD ? WARM : '120,150,160', a: 0.3, mist: 0.5 });
        const sh = lt > wC && lt < wD ? 4 + 6 * Math.sin(lt * 9) : 0, tang = eo(seg(lt, wCh - 0.1, wCh + 0.9)), led = lt < wD ? 0.95 : Math.max(0, 1 - (lt - wD) * 6);
        TL.recorder(540, 1000, 1.18, { play: lt < wD ? 1 : 0, led, cass: true, reelA: lt < wCh ? lt * 8 : 0, shake: sh, tangle: tang, smoke: seg(lt, wD, wD + 0.6), t: lt });
        const a = eo(seg(lt, wC, wC + 0.12)) * (1 - seg(lt, wCh + 0.5, wCh + 1.0));
        K.glowText('CRRRK!', 540 + Math.sin(lt * 50) * 5 * (lt < wC + 0.6 ? 1 : 0), 360, 190, { fill: '#FFE2B0', rgb: RED, a, sc: lerp(1.5, 1, eob(seg(lt, wC, wC + 0.2))), weight: 800, font: 'MistSerif', spacing: 6 });
      } });
    cue(st + wC, 'chew', { dur: 1.4, gain: 0.8 }); cue(st + wD, 'sizzle', { dur: 1.0, gain: 0.5 }); cue(st + wD, 'poweroff', { gain: 0.6 });
  }

  // ── 7 · Banana bursts out of the fruit bowl with a pencil ────────────────────────────────────────
  {
    const st = cut(6), wJ = Wd('jumped', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 960], zoom: 0.08, note: 'sad Unni at the table; Banana peeks from the fruit bowl, squashes, springs out in an arc with a pencil and lands',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.18, wx: 880, wy: 300, lamp: [600, 900] });
        K.glow(660, 1100, 700, WARM, 0.25);
        UNNI({ x: 190, y: 1548, s: 0.98, pose: 'hold', expr: lt > wJ - 0.2 ? 'wonder' : 'sad', t: lt, look: [0.9, -0.1], glow: 0.35 });
        TL.tableFront(-60, 1140, 1262);
        const p = seg(lt, wJ, wJ + 1.0), air = lt >= wJ && p < 1, bs = lerp(1.0, 1.35, eo(p));
        const bx = lerp(720, 470, eio(p)), by = lerp(1235, 1262, p) - (air ? 560 * Math.sin(Math.PI * p) : 0), sq = lt > wJ - 0.3 && lt < wJ ? 0.8 * seg(lt, wJ - 0.3, wJ) : p >= 1 ? Math.max(0, 0.7 * (1 - seg(lt, wJ + 1.0, wJ + 1.25))) : 0;
        const wobble = lt > wJ ? Math.max(0, 1 - (lt - wJ) * 1.2) : 0;
        if (lt < wJ) TL.banana({ x: 720, y: 1170 + 15 * seg(lt, wJ - 0.3, wJ), s: 1.0, expr: 'worry', pose: 'stand', t: lt, glowA: 0.2, shadow: false, squash: sq, look: [-0.7, 0.2] });
        TL.bowl(720, 1245, 1.65, lt, { wob: wobble });
        if (lt >= wJ) {
          TL.banana({ x: bx, y: by, s: bs, expr: air ? 'proud' : 'happy', pose: air ? 'jump' : 'hold', t: lt, glowA: 0.6, squash: sq, shadow: !air });
          const [hx, hy] = TL.bananaHand(bx, by, bs, air ? 'jump' : 'hold', 'R'), ang = -1.1;
          TL.pencil(hx - Math.cos(ang) * 90, hy - Math.sin(ang) * 90, 360, ang, {}); TL.handDot(hx, hy, 18 * bs);
          LG.sparks(bx, by - 200, seg(lt, wJ, wJ + 0.9), { n: 40, r: 300, seed: 3 });
        }
      } });
    cue(st + wJ, 'boing', { gain: 0.8 }); cue(st + wJ + 1.0, 'thud', { gain: 0.4 }); cue(st + wJ - 0.3, 'whoosh', { gain: 0.25 });
  }

  // ── 8 · the old trick: pencil in the reel hole, turn slowly ──────────────────────────────────────
  {
    const st = cut(7), wPe = Wd('pencil', 7) - st, wHo = Wd('hole', 7) - st;
    add({ id: 'S08', at: st, cam: [560, 900], zoom: 0.06, note: 'macro cassette; Banana slides in and pushes the pencil into the glowing hexagon hole, then turns it; a gold arrow circles the reel',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 880, rgb: WARM, a: 0.35, mist: 0.5 });
        const cs = 3.3, cx = 520, cy = 800, hxw = cx - 52 * cs, hyw = cy - 9 * cs, ins = eio(seg(lt, wPe, wHo + 0.25)), turn = Math.max(0, lt - (wHo + 0.25));
        const reelA = turn * 2.4;
        TL.cassette(cx, cy, cs, { rot: 0, reelA, tapeL: 0.3, hole: 0.4 + 0.6 * seg(lt, wPe - 0.2, wHo), glowA: 0.4 });
        const bx = 880 + (1 - ins) * 330, by = 1500, bs = 1.7, [hx, hy] = TL.bananaHand(bx, by, bs, 'hold', 'R');
        const ux = hx - hxw, uy = hy - hyw, ul = Math.hypot(ux, uy), ang = Math.atan2(-uy, -ux);
        TL.banana({ x: bx, y: by, s: bs, expr: 'focus', pose: 'hold', t: lt, glowA: 0.5, look: [-0.8, -0.5] });
        TL.pencil(hx, hy, ul, ang, { spin: reelA * 1.5, glowA: 0.2 * ins });
        TL.handDot(hx, hy, 18 * bs);
        if (turn > 0) { ctx.save(); ctx.translate(hxw, hyw); ctx.strokeStyle = `rgba(${GOLD},0.9)`; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.shadowColor = `rgba(${GOLD},0.9)`; ctx.shadowBlur = 24; const a0 = reelA * 0.9; ctx.beginPath(); ctx.arc(0, 0, 150, a0, a0 + 4.2); ctx.stroke(); const ea = a0 + 4.2; ctx.fillStyle = `rgb(${GOLD})`; ctx.beginPath(); ctx.moveTo(Math.cos(ea) * 150 + Math.cos(ea + 1.57) * 34, Math.sin(ea) * 150 + Math.sin(ea + 1.57) * 34); ctx.lineTo(Math.cos(ea) * 150 + Math.cos(ea - 1.57) * 30, Math.sin(ea) * 150 + Math.sin(ea - 1.57) * 30); ctx.lineTo(Math.cos(ea) * 150 + Math.cos(ea + 0.2) * 44, Math.sin(ea) * 150 + Math.sin(ea + 0.2) * 44); ctx.closePath(); ctx.fill(); ctx.restore(); }
        LG.sparks(hxw, hyw, seg(lt, wHo + 0.2, wHo + 1.0), { n: 34, r: 280, seed: 22 });
      } });
    cue(st + wPe, 'zip', { gain: 0.5 }); cue(st + wHo + 0.2, 'pop', { gain: 0.6 }); for (let k = 0; k < 8; k++) cue(st + wHo + 0.5 + k * 0.28, 'tock', { gain: 0.4 });
  }

  // ── 9 · the brown tape creeps back inside ────────────────────────────────────────────────────────
  {
    const st = cut(8), wIn = Wd('inside', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 920], zoom: 0.07, note: 'tangled tape loops slide back into the cassette, reels spin, sparkle when done; Banana grins in the corner',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 900, rgb: WARM, a: 0.35, mist: 0.5 });
        const back = eio(seg(lt, 0.1, wIn + 0.55)), tang = 1 - back;
        TL.cassette(540, 840, 2.6, { reelA: -lt * 5 * (1 - 0.6 * back), tapeL: lerp(0.28, 0.6, back), tangle: tang * 0.95, glowA: 0.45, seed: 4 });
        LG.sparks(540, 840, seg(lt, wIn + 0.35, wIn + 1.3), { n: 50, r: 460, seed: 14 });
        TL.banana({ x: 900, y: 1560, s: 1.15, expr: lt > wIn + 0.3 ? 'proud' : 'focus', pose: lt > wIn + 0.3 ? 'cheer' : 'hold', t: lt, glowA: 0.45, look: [-0.7, -0.6] });
        LG.dust(lt, { n: 40, a: 0.5, y0: 300, y1: 1400, seed: 33 });
      } });
    cue(st + 0.1, 'zip', { gain: 0.6 }); for (let k = 0; k < 6; k++) cue(st + 0.3 + k * 0.3, 'tock', { gain: 0.35 }); cue(st + wIn + 0.4, 'sparkle', { gain: 0.6 });
  }

  // ── 10 · Unni holds his breath and presses play again ────────────────────────────────────────────
  {
    const st = cut(9), wBr = Wd('breath', 9) - st, wPl = Wd('play', 9) - st;
    add({ id: 'S10', at: st, cam: [600, 940], zoom: 0.07, note: 'huge Unni face, eyes on a glowing gold PLAY button that pulses and is pressed on "play"',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.12, win: false, lamp: [800, 1100] });
        K.glow(800, 1130, 800, WARM, 0.4);
        UNNI({ x: 440, y: 2270, s: 2.3, pose: 'stand', lean: 0.02, expr: 'wonder', t: lt, look: [0.9, 0.75], glow: 0.3 + 0.35 * seg(lt, wPl, wPl + 0.3), rim: '255,214,150' });
        const press = lt > wPl ? 1 - 0.18 * Math.sin(Math.PI * clamp((lt - wPl) / 0.3)) : 1, pulse = 1 + 0.05 * Math.sin(lt * 6);
        ctx.save(); ctx.translate(850, 1130); ctx.scale(pulse * press, pulse * press); K.glow(0, 0, 260, GOLD, 0.6); ctx.fillStyle = '#10181a'; ctx.beginPath(); ctx.arc(0, 0, 118, 0, TAU); ctx.fill(); ctx.strokeStyle = `rgb(${GOLD})`; ctx.lineWidth = 12; ctx.shadowColor = `rgba(${GOLD},0.9)`; ctx.shadowBlur = 24; ctx.stroke(); ctx.fillStyle = '#FFF1C8'; ctx.beginPath(); ctx.moveTo(-32, -54); ctx.lineTo(62, 0); ctx.lineTo(-32, 54); ctx.closePath(); ctx.fill(); ctx.restore();
        if (lt > wPl) K.soundRings(850, 1130, lt - wPl, { n: 2, r0: 130, r1: 380, a: 0.9, rgb: GOLD, lw: 8, speed: 0.9 });
        LG.dust(lt, { n: 30, a: 0.4, y0: 200, y1: 1300, seed: 71 });
      } });
    cue(st + wPl, 'pop', { gain: 0.7 }); cue(st + wBr, 'inhale', { dur: 0.8, gain: 0.4 });
  }

  // ── 11 · crackle, then a tiny voice from the speakers ────────────────────────────────────────────
  {
    const st = cut(10), wCr = Wd('crackle', 10) - st, wTi = Wd('tiny', 10) - st, wRe = Wd('recording', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 980], zoom: 0.09, note: 'recorder alone: sparks crackle from the speakers, gold sound rings ripple, a red REC light blinks on "recording"',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 980, rgb: WARM, a: 0.35, mist: 0.6 });
        const beat = lt > wTi ? Math.abs(Math.sin(lt * 14)) * 0.8 : 0, rec = lt > wRe ? (Math.sin(lt * 9) > -0.2 ? 1 : 0.15) : 0.15;
        TL.recorder(540, 1010, 1.05, { play: 1, led: rec, ledRgb: '255,64,48', pulse: beat, cass: true, reelA: lt * 3.6, tape: 0.55 });
        for (const sx of [324, 756]) { if (lt > wCr) LG.sparks(sx, 1016, seg(lt, wCr, wCr + 0.7), { n: 22, r: 150, seed: sx, len: 22 }); if (lt > wTi) K.soundRings(sx, 1016, lt - wTi, { n: 3, r0: 60, r1: 330, a: 0.9, rgb: GOLD, lw: 6, speed: 0.7 }); }
        if (lt > wRe) K.glowText('?', 540, 520 + Math.sin(lt * 2.4) * 8, 240, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, wRe, wRe + 0.3)), sc: lerp(0.6, 1, eob(seg(lt, wRe, wRe + 0.3))), weight: 700 });
      } });
    cue(st + wCr, 'crackle', { dur: 1.0, gain: 0.8 }); cue(st + wTi, 'sparkle', { gain: 0.3 });
  }

  // ── 12 · flashback window: a little girl sings badly; the notes drift off the staff ─────────────
  {
    const st = cut(11), wSi = Wd('sing', 11) - st, wOut = Wd('out', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 860], zoom: 0.08, note: 'gold-ringed flashback window: a little girl singing with her mouth wide open; below it golden notes wobble off a staff',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 800, rgb: WARM, a: 0.3, mist: 0.6 });
        const open = eio(seg(lt, 0.05, 0.6));
        LG.portal(540, 700, 340, () => {
          const g = ctx.createLinearGradient(0, 360, 0, 1040); g.addColorStop(0, '#c99a60'); g.addColorStop(1, '#7c5230'); ctx.fillStyle = g; ctx.fillRect(160, 340, 760, 720);
          ctx.fillStyle = 'rgba(160,60,50,0.55)'; ctx.fillRect(160, 340, 120, 720); ctx.fillStyle = 'rgba(160,60,50,0.4)'; for (let i = 0; i < 6; i++) ctx.fillRect(160 + 20 * i, 340, 6, 720);
          ctx.fillStyle = '#4a2f1b'; ctx.fillRect(160, 1010, 760, 60);
          GIRL({ x: 540, y: 1012, s: 0.8, pose: 'hold', expr: 'laugh', t: lt, glow: 0.2, lean: Math.sin(lt * 5) * 0.04, look: [0, -0.2] });
          ctx.fillStyle = 'rgba(255,190,110,0.12)'; ctx.fillRect(160, 340, 760, 720);
        }, { open, spin: lt * 0.4 });
        staff(1170, eo(seg(lt, 0.3, 0.8)));
        for (let i = 0; i < 7; i++) {
          const born = wSi - 0.2 + i * 0.26; if (lt < born) continue; const a = eo(seg(lt, born, born + 0.25)), nx = 150 + i * 130, base = 1264 - [2, 3, 1, 4, 0, 3, 2][i] * 12, wob = Math.sin(lt * 4 + i * 1.9) * (14 + 16 * seg(lt, wOut, wOut + 1)) + (rnd(i + 3) - 0.5) * 60 * seg(lt, wOut - 0.4, wOut + 0.6);
          TL.note(nx, base + wob, 0.9, { a, rot: Math.sin(lt * 3 + i) * 0.2 });
        }
      } });
    cue(st + wSi - 0.2, 'tune', { dur: 3.2, off: 1.0, gain: 0.55 });
  }

  // ── 13 · Appooppan wakes up and freezes ──────────────────────────────────────────────────────────
  {
    const st = cut(12), wW = Wd('woke', 12) - st, wF = Wd('froze', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 860], zoom: 0.06, note: 'giant Appooppan asleep; jolts awake on "woke" (a "!" pops), then everything stops and frosts over on "froze"',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.2, win: false, lamp: [300, 1300] });
        ctx.fillStyle = '#2b1c12'; ctx.beginPath(); ctx.roundRect(150, 360, 780, 1500, 30); ctx.fill(); ctx.fillStyle = '#3d2918'; ctx.beginPath(); ctx.roundRect(180, 400, 720, 1440, 24); ctx.fill();
        K.glow(160, 1500, 800, WARM, 0.3);
        const jolt = lt > wW ? Math.exp(-(lt - wW) * 5) : 0, ft = lt > wF ? Math.min(lt, wF) : lt, fr = seg(lt, wF, wF + 0.5);
        APPO({ x: 540, y: 1930 + jolt * 16 * Math.sin(lt * 40), s: 1.85, pose: 'cross', lean: lt > wW ? -0.1 * Math.min(1, (lt - wW) * 10) + 0.04 * (1 - fr) * Math.sin(lt * 30) * jolt : 0.03, expr: lt > wW ? 'wonder' : 'sleep', t: ft, look: [0.8, 0.4], glow: 0.35 + 0.3 * fr, rim: fr > 0 ? '190,230,255' : '255,226,170' });
        if (lt < wW) TL.zzz(720, 520, lt);
        if (lt > wW) K.glowText('!', 840, 420, 320, { fill: '#FFF1C8', rgb: EMB, a: eo(seg(lt, wW, wW + 0.15)) * (1 - 0.4 * fr), sc: lerp(0.5, 1, eob(seg(lt, wW, wW + 0.25))), weight: 800 });
        if (fr > 0) { ctx.fillStyle = `rgba(160,215,255,${0.16 * fr})`; ctx.fillRect(-300, -300, W + 600, H + 600); LG.fall(lt, { n: 40, a: 0.5 * fr, rgb: '200,235,255', speed: 140, len: 18, ang: 0.1 }); }
      } });
    cue(st + wW, 'thud', { gain: 0.6 }); cue(st + wW, 'boing', { gain: 0.3 }); cue(st + wF, 'zip', { gain: 0.4 });
  }

  // ── 14 · that was his daughter: a framed photo of a six year old ────────────────────────────────
  {
    const st = cut(13), wDa = Wd('daughter', 13) - st, wSix = Wd('six', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 860], zoom: 0.1, note: 'old gold photo frame with the little girl; a big gold 6 glows on "six"',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.22, win: false, lamp: [540, 800] });
        K.glow(540, 820, 800, WARM, 0.4);
        const k = eob(seg(lt, 0.0, 0.45));
        TL.frame(540, 800, 430 * k, 540 * k, () => {
          const g = ctx.createLinearGradient(0, -270, 0, 270); g.addColorStop(0, '#d9b07a'); g.addColorStop(1, '#a8743f'); ctx.fillStyle = g; ctx.fillRect(-215, -270, 430, 540);
          ctx.fillStyle = 'rgba(160,60,50,0.4)'; ctx.fillRect(-215, -270, 70, 540);
          GIRL({ x: 10, y: 268, s: 0.72, pose: 'hold', expr: 'smile', t: lt, glow: 0.15, look: [0, 0] });
          ctx.fillStyle = 'rgba(255,200,130,0.14)'; ctx.fillRect(-215, -270, 430, 540);
        });
        LG.sparks(540, 800, seg(lt, wDa, wDa + 1.1), { n: 40, r: 480, seed: 5 });
        K.glowText('6', 880, 520, 330, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, wSix, wSix + 0.3)), sc: lerp(0.5, 1, eob(seg(lt, wSix, wSix + 0.3))), font: 'Cinzel', weight: 700 });
        LG.dust(lt, { n: 40, a: 0.5, y0: 200, y1: 1400, seed: 41, rgb: '255,226,170' });
      } });
    cue(st + wDa, 'sparkle', { gain: 0.45 }); cue(st + wSix, 'pop', { gain: 0.5 });
  }

  // ── 15 · Amma, who never sings, at the door with a lantern ───────────────────────────────────────
  {
    const st = cut(14), wAm = Wd('amma', 14) - st, wNe = Wd('never', 14) - st, wDo = Wd('door', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 920], zoom: 0.08, note: 'wooden doorway, Amma with a lantern; a golden note is crossed out on "never"',
      draw(lt, d, t) {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05090b'); g.addColorStop(1, '#0d1716'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.fillStyle = '#0a1111'; ctx.fillRect(250, 300, 580, 1260); LG.dust(lt, { n: 30, a: 0.35, y0: 300, y1: 1500, seed: 8 });
        K.glow(540, 960, 760, WARM, 0.35 * eo(seg(lt, 0, 0.6)));
        AMMA({ x: 540, y: 1540, s: 1.22, pose: 'hold', expr: lt > wDo ? 'wonder' : 'calm', t: lt, look: [0, 0.2], glow: 0.55, rim: '255,214,150', lean: 0.01 });
        TL.lantern(606, 1030, 0.95, lt);
        ctx.fillStyle = '#3a2517'; ctx.fillRect(210, 280, 50, 1300); ctx.fillRect(820, 280, 50, 1300); ctx.fillRect(210, 260, 660, 60); ctx.fillStyle = '#573822'; ctx.fillRect(210, 260, 660, 14);
        if (lt > wNe) { const a = eo(seg(lt, wNe, wNe + 0.25)); TL.note(850, 760, 1.8, { a }); LG.slash([760, 560], [960, 820], seg(lt, wNe + 0.25, wNe + 0.45), { rgb: RED, w: 20, al: 1 }); LG.slash([960, 560], [760, 820], seg(lt, wNe + 0.35, wNe + 0.55), { rgb: RED, w: 20, al: 1 }); }
      } });
    cue(st + wAm, 'pop', { gain: 0.3 }); cue(st + wNe + 0.25, 'slam', { gain: 0.4 });
  }

  // ── 16 · Amma laughs and wipes her eyes ──────────────────────────────────────────────────────────
  {
    const st = cut(15), wLa = Wd('laughed', 15) - st, wWi = Wd('wiped', 15) - st, wEy = Wd('eyes', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 860], zoom: 0.07, note: 'close-up of Amma: laughs, lifts a hand to wipe her eyes, a tear glints',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.35, win: false, lamp: [300, 1250] });
        K.glow(240, 1500, 900, WARM, 0.5);
        const k = eio(seg(lt, wWi - 0.2, wWi + 0.25));
        AMMA({ x: 560, y: 1946, s: 1.8, pose: LG.lerpPose('hold', { L: [-60, -360], R: [30, -668] }, k), lean: 0.02, expr: lt > wLa ? 'laugh' : 'smile', t: lt, look: [0, 0.2], glow: 0.55, rim: '255,214,150' });
        if (lt > wEy) LG.sparks(610, 780, seg(lt, wEy, wEy + 0.9), { n: 24, r: 160, seed: 12, len: 24 });
        LG.dust(lt, { n: 40, a: 0.6, y0: 100, y1: 1400, seed: 77, rgb: '255,226,170' });
      } });
    cue(st + wEy, 'sparkle', { gain: 0.4 });
  }

  // ── 17 · "I sounded terrible" ────────────────────────────────────────────────────────────────────
  {
    const st = cut(16), wSo = Wd('sounded', 16) - st, wTe = Wd('terrible', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 900], zoom: 0.07, note: 'embarrassed Amma with a hand over her mouth; a speech bubble with a wobbly off-key squiggle',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.35, win: false, lamp: [300, 1250] });
        K.glow(240, 1500, 900, WARM, 0.45);
        AMMA({ x: 400, y: 1560, s: 1.25, pose: { L: [-60, -360], R: [24, -600] }, expr: 'wince', t: lt, look: [0.3, 0.1], glow: 0.5, rim: '255,214,150' });
        const k = eob(seg(lt, wSo - 0.1, wSo + 0.3));
        if (k > 0) { ctx.save(); ctx.translate(790, 560); ctx.scale(k, k); ctx.translate(-790, -560); TL.speechBubble(790, 560, 420, 230, { tail: [-110, 110] }); ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (let x = -150; x <= 150; x += 6) { const y = Math.sin(x * 0.06 + lt * 6) * (14 + 26 * Math.abs(Math.sin(x * 0.021))) + (rnd(Math.floor(x / 6) + 3) - 0.5) * 8; x === -150 ? ctx.moveTo(790 + x, 560 + y) : ctx.lineTo(790 + x, 560 + y); } ctx.stroke(); ctx.restore(); }
        if (lt > wTe) K.glowText('!?', 190, 560, 150, { fill: '#FFE2B0', rgb: EMB, a: eo(seg(lt, wTe, wTe + 0.2)) * 0.9, sc: lerp(0.6, 1, eob(seg(lt, wTe, wTe + 0.25))), weight: 800 });
      } });
    cue(st + wSo, 'boing', { gain: 0.3 });
  }

  // ── 18 · "You sounded perfect" ───────────────────────────────────────────────────────────────────
  {
    const st = cut(17), wPe = Wd('perfect', 17) - st;
    add({ id: 'S18', at: st, cam: [540, 880], zoom: 0.08, note: 'Appooppan smiles warmly with open arms; five gold stars pop above him on "perfect"',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.45, win: false, lamp: [540, 800] });
        K.glow(540, 800, 900, WARM, 0.5);
        APPO({ x: 540, y: 1560, s: 1.32, pose: { L: [-170, -430], R: [170, -430] }, expr: 'smile', t: lt, look: [0, 0], glow: 0.55, rim: '255,214,150' });
        for (let i = 0; i < 5; i++) { const a = wPe + i * 0.12, k = eob(seg(lt, a, a + 0.3)); if (k > 0) TL.star(190 + i * 175, 360 + Math.abs(i - 2) * 46, 56 * k, { pts: 5, inner: 0.42, rot: Math.sin(lt * 2 + i) * 0.1, lit: 1 }); }
        LG.sparks(540, 420, seg(lt, wPe, wPe + 1.1), { n: 50, r: 520, seed: 17 });
        LG.dust(lt, { n: 40, a: 0.6, y0: 100, y1: 1400, seed: 19, rgb: '255,226,170' });
      } });
    for (let i = 0; i < 5; i++) cue(st + wPe + i * 0.12, 'pop', { gain: 0.35 });
  }

  // ── 19 · PAYOFF: Amma sings in tune, notes line up on the staff, everyone glows ──────────────────
  {
    const st = cut(18), wFi = Wd('first', 18) - st, wSi = Wd('sing', 18) - st;
    add({ id: 'S19', at: st, cam: [540, 900], zoom: 0.08, note: 'gold dawn feel: Amma sings with her mouth open, Unni listens with a hand at his ear, Banana sways; golden notes line up neatly on a staff, light burst on "sing"',
      draw(lt, d, t) {
        TL.room(lt, { lit: 0.7, win: false, lamp: [540, 900] });
        const k = eo(seg(lt, wFi, wFi + 1.6)); K.glow(540, 900, 1000, WARM, 0.5 + 0.2 * k);
        LG.rayBurst(540, 780, lt, { a: 0.1 + 0.4 * seg(lt, wSi - 0.2, wSi + 0.4), bg: false, core: 0.7, rgb: '255,236,190', n: 70 });
        staff(300, eo(seg(lt, wFi - 0.3, wFi + 0.2)));
        const H8 = [0, 2, 4, 2, 1, 3, 5, 4];
        for (let i = 0; i < 8; i++) { const born = wFi + i * 0.38; if (lt < born) continue; TL.note(130 + i * 120, 396 - H8[i] * 12 + Math.sin(lt * 2 + i) * 3, 0.95, { a: eo(seg(lt, born, born + 0.2)) }); }
        AMMA({ x: 400, y: 1540, s: 1.1, pose: 'hold', expr: lt > wFi ? 'laugh' : 'smile', t: lt, look: [0.2, -0.1], glow: 0.7, rim: '255,236,190', lean: Math.sin(lt * 2.2) * 0.02 });
        UNNI({ x: 740, y: 1560, s: 0.78, pose: LG.lerpPose('stand', 'ear', 0.9), expr: 'smile', t: lt, look: [-0.5, 0], glow: 0.6, rim: '255,236,190' });
        TL.banana({ x: 915, y: 1560, s: 0.85, expr: 'proud', pose: 'stand', t: lt, tilt: Math.sin(lt * 2.2) * 0.1, glowA: 0.7 });
        LG.sparks(540, 760, seg(lt, wSi, wSi + 1.2), { n: 70, r: 760, seed: 77, len: 60 });
        LG.dust(lt, { n: 70, a: 0.7, size: 3.2, rise: 16, y0: 100, y1: 1500, seed: 61, rgb: '255,226,160' });
      } });
    cue(st + wFi - 0.15, 'tune', { dur: 3.3, off: 0.0, gain: 0.7 }); cue(st + wSi, 'sparkle', { gain: 0.6 });
  }

  // ── 20 · next morning: he still passed the exam ──────────────────────────────────────────────────
  {
    const st = cut(19), wPa = Wd('passed', 19) - st;
    add({ id: 'S20', at: st, cam: [540, 960], zoom: 0.07, note: 'bright morning; Unni proudly shows an exam paper, a big red A+ stamp slams on "passed", Banana cheers on the desk',
      draw(lt, d, t) {
        TL.room(lt, { lit: 1, day: 1, wx: 210, wy: 280, lamp: [540, 500], lampRgb: '255,236,190' });
        K.rays(210, 280, lt, { n: 6, spread: 0.5, a: 0.18, rgb: '255,240,200', seed: 2, len: 2000, aim: 1.0 });
        UNNI({ x: 330, y: 1540, s: 1.0, pose: { L: [-60, -300], R: [200, -560] }, expr: lt > wPa ? 'laugh' : 'smile', t: lt, look: [0.7, 0], glow: 0.25, rim: '255,240,200' });
        TL.tableFront(-60, 1140, 1330, { col: '#8a6a45', hi: '#b98d5a', dark: '#4e3926' });
        const pk = eob(seg(lt, 0.1, 0.55));
        ctx.save(); ctx.translate(690, 860); ctx.rotate(-0.06 + Math.sin(lt * 1.2) * 0.01); ctx.scale(pk, pk); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 30; ctx.fillStyle = '#f6f1e0'; ctx.fillRect(-210, -290, 420, 580); ctx.shadowBlur = 0;
        ctx.fillStyle = '#c9c2a8'; for (let i = 0; i < 12; i++) ctx.fillRect(-170, -230 + i * 38, i % 3 === 2 ? 220 : 340, 7); ctx.fillStyle = '#2f5d8a'; ctx.fillRect(-170, -270, 150, 10);
        const sp = seg(lt, wPa, wPa + 0.18), ss = lerp(2.6, 1, eo(sp)); if (sp > 0) { ctx.save(); ctx.translate(40, 90); ctx.rotate(-0.22); ctx.scale(ss, ss); ctx.globalAlpha = Math.min(1, sp * 3); ctx.strokeStyle = '#d8442f'; ctx.fillStyle = '#d8442f'; ctx.lineWidth = 16; ctx.beginPath(); ctx.roundRect(-150, -90, 300, 180, 26); ctx.stroke(); ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A+', 0, 6); ctx.restore(); } ctx.restore();
        TL.banana({ x: 930, y: 1332, s: 0.95, expr: 'proud', pose: 'cheer', t: lt, glowA: 0.4, squash: lt > wPa && lt < wPa + 0.3 ? 0.6 : 0 });
        if (lt > wPa) LG.sparks(690, 900, seg(lt, wPa + 0.1, wPa + 1.0), { n: 50, r: 480, seed: 4 });
      } });
    cue(st + wPa + 0.05, 'slam', { gain: 0.7 }); cue(st + wPa + 0.3, 'sparkle', { gain: 0.4 });
  }

  // ── 21 · loop: Banana, the pencil and the cassette again ─────────────────────────────────────────
  {
    const st = cut(20), wBa = Wd('banana', 20) - st, wTh = Wd('thirty', 20) - st, wPe = Wd('pencil', 20) - st, tEnd = Le(20) - st;
    add({ id: 'S21', at: st, cam: [540, 1000], zoom: 0.08, note: 'echo of the opening: Banana with the pencil, repaired cassette glowing, a gold 30 on "thirty", light burst on "pencil", BANANA TALES wordmark',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 980, rgb: WARM, a: 0.45, mist: 0.8 });
        K.rays(540, 100, lt, { n: 7, spread: 0.6, a: 0.3, rgb: '255,226,170', seed: 4, len: 2300 });
        TL.cassette(240, 800 + Math.sin(lt * 1.6) * 12, 1.3, { rot: -0.2 + Math.sin(lt * 1.1) * 0.03, glowA: 0.8, dust: 0, reelA: lt * 1.2, tapeL: 0.5 });
        const hop = lt > wBa && lt < wBa + 0.5 ? Math.sin(((lt - wBa) / 0.5) * Math.PI) * 50 : 0, bx = 570, by = 1330 - hop, bs = 2.25;
        TL.banana({ x: bx, y: by, s: bs, expr: 'proud', pose: 'hold', t: lt, glowA: 0.8 });
        const [hx, hy] = TL.bananaHand(bx, by, bs, 'hold', 'R'), ang = -1.05;
        TL.pencil(hx - Math.cos(ang) * 110, hy - Math.sin(ang) * 110, 430, ang, { glowA: 0.5 * seg(lt, wPe, wPe + 0.3) }); TL.handDot(hx, hy, 18 * bs);
        K.glowText('30', 250, 470, 300, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, wTh, wTh + 0.3)), sc: lerp(0.5, 1, eob(seg(lt, wTh, wTh + 0.3))), font: 'Cinzel', weight: 700 });
        LG.sparks(240, 800, seg(lt, wBa, wBa + 1.2), { n: 36, r: 330, seed: 8 }); LG.sparks(hx + 120, hy - 280, seg(lt, wPe, wPe + 1.1), { n: 60, r: 600, seed: 31, len: 50 });
        LG.rayBurst(560, 800, lt, { a: 0.1 + 0.4 * seg(lt, wPe - 0.1, wPe + 0.5) * (1 - seg(lt, wPe + 0.5, wPe + 1.4)), bg: false, core: 0.7, rgb: '255,236,190', n: 70 });
        K.glowText('BANANA TALES', 540, 1580, 64, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, tEnd - 0.1, tEnd + 0.4)), font: 'Cinzel', weight: 700, spacing: 12 });
        LG.dust(lt, { n: 50, a: 0.6, y0: 150, y1: 1450, seed: 15 });
      } });
    cue(st + wBa, 'boing', { gain: 0.4 }); cue(st + wTh, 'pop', { gain: 0.5 }); cue(st + wPe, 'sparkle', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
