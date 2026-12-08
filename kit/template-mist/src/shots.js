// വയർ ഇരമ്പുന്നത് എന്തുകൊണ്ട്? (Why does your stomach growl?): MIST style shot list, Malayalam narration.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
// Arc: night forest → body as a glowing x-ray → the cleaning wave in the gut → dawn light on the last line.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/mist.js';

const AMB = '255,180,90', CY = '127,231,255';
const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = cutAt;
  // a soft whoosh under every cut after the first
  for (let i = 1; i < T.lines.length; i++) cue(cut(i) - 0.02, 'whoosh', { gain: 0.3 });

  // ── 1 · HOOK: a lone figure in a misty night forest, hand on belly, the belly growls ─────────
  {
    const st = cut(0), g1 = 0.3, g2 = Wd('അറിയാമോ', 0) - st - 0.25;
    add({ id: 'S01', at: st, cam: [540, 1000], zoom: 0.1, note: 'night forest, figure holds belly, amber glow + sound rings pulse twice',
      draw(lt, d, t) {
        K.forest(lt, { mood: 'night' });
        K.motes(lt, { n: 55, rgb: '200,235,235', a: 0.5, size: 2.8, rise: 7, wind: 10, seed: 5, y0: 200, y1: 1500 });
        const q = lt > g2 ? lt - g2 : lt - g1, act = (lt > g1 && lt < g1 + 1.4) || (lt > g2 && lt < g2 + 1.1);
        const pulse = act ? Math.max(0, 1 - q * 0.7) : 0, shake = act ? Math.sin(lt * 60) * 3.2 * pulse : 0;
        K.person({ x: 540 + shake, y: 1590, s: 1.2, pose: 'belly', lean: 0.06, belly: 0.12 + 0.75 * pulse, t: lt, breathe: 3 });
        K.soundRings(540 + shake, 1090, q, { n: 3, r0: 90, r1: 480, a: act ? 1 : 0, lw: 8, rgb: AMB, speed: 0.8, squash: 0.8 });
      } });
    cue(st + g1, 'growl', { dur: 1.3 }); cue(st + g2, 'growl', { dur: 1.1, gain: 0.8 });
  }

  // ── 2 · not just hunger: an empty plate in a single beam, struck out ────────────────────────
  {
    const st = cut(1), x = Wd('മാത്രമല്ല', 1) - st - 0.05, q = Wd('കാരണം', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'empty plate in a spotlight beam, amber X strikes it on "മാത്രമല്ല", ? glows on "കാരണം"',
      draw(lt, d, t) {
        K.sky([[0, '#03070a'], [1, '#0b1a22']]); K.fog(900, lt, { rgb: '110,150,155', a: 0.14, h: 500, seed: 4, speed: 9 });
        K.rays(540, -120, lt, { n: 5, spread: 0.34, a: 0.3, rgb: '255,236,190', seed: 9, len: 2300 });
        K.glow(540, 1010, 560, '255,225,170', 0.28);
        const k = eo(clamp(lt / 0.5)), dim = clamp((lt - x) / 0.5);
        K.bowl(540, 1040 + (1 - k) * 60, 320, k, dim * 0.4);
        K.motes(lt, { n: 60, rgb: '255,240,200', a: 0.55, size: 2.6, rise: 6, wind: 5, seed: 12, y0: 0, y1: 1300 });
        if (lt > x) {
          const p = eo(seg(lt, x, x + 0.22));
          ctx.save(); ctx.translate(540, 1010); ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,106,77,1)'; ctx.shadowBlur = 36; ctx.strokeStyle = '#FF7A57'; ctx.lineWidth = 26;
          ctx.beginPath(); ctx.moveTo(-250, -250); ctx.lineTo(-250 + 500 * Math.min(1, p * 2), -250 + 500 * Math.min(1, p * 2)); ctx.stroke();
          if (p > 0.5) { const p2 = (p - 0.5) * 2; ctx.beginPath(); ctx.moveTo(250, -250); ctx.lineTo(250 - 500 * p2, -250 + 500 * p2); ctx.stroke(); }
          ctx.restore();
        }
        if (lt > q) K.glowText('?', 790, 560 + Math.sin(lt * 2) * 8, 330, { fill: K.M.amberHi, rgb: AMB, a: eo(seg(lt, q, q + 0.4)), sc: lerp(0.6, 1, eob(seg(lt, q, q + 0.3))), weight: 700 });
      } });
    cue(st + 0.1, 'pop', { gain: 0.45 }); cue(st + x + 0.1, 'slam', { gain: 0.6 }); cue(st + q, 'boing', { gain: 0.4 });
  }

  // ── 3 · muscles squeeze the gut: a glowing x-ray body, waves roll along the tube ─────────────
  {
    const st = cut(2), mus = Wd('പേശികൾ', 2) - st, gut = K.makeGut(540, 940, 520, 560);
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.07, note: 'x-ray torso, muscle waves squeeze the gut tube',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '60,130,150', a: 0.22 });
        K.torsoXray({ cx: 540, cy: 930, w: 740, h: 780 });
        const waves = [0, 0.5].map((o) => ((lt * 0.3 + o) % 1.25) - 0.12);
        const sq = (u) => waves.reduce((m, p) => Math.max(m, Math.exp(-(((u - p) / 0.055) ** 2))), 0);
        K.drawGut(gut, sq, lt);
        waves.forEach((p) => { gut.stroke(p - 0.06, p + 0.06, 96, `rgba(${AMB},0.28)`, 1); gut.stroke(p - 0.035, p + 0.035, 30, 'rgba(255,224,170,0.7)', 1); });
        const w0 = gut.at(clamp(waves[0])); K.glow(w0[0], w0[1], 160, AMB, 0.35);
        if (lt > mus) K.glow(540, 930, 700, AMB, 0.18 * (1 - eo(seg(lt, mus, mus + 0.8))));
      } });
    cue(st + mus - 0.1, 'slide', { gain: 0.4 }); cue(st + 0.2, 'growl', { dur: 1.0, gain: 0.4 });
  }

  // ── 4 · air and fluid are pushed along inside the tube ──────────────────────────────────────
  {
    const st = cut(3), air = Wd('വായുവും', 3) - st, liq = Wd('ദ്രാവകവും', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.07, note: 'close-up of the tube: bubbles drift, fluid rises, a muscle pinch pushes everything right',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '255,160,110', a: 0.16, cy: 820 });
        const cy = 820, xp = -300 + ((lt * 340) % 1700), hh = (x) => 150 - 70 * Math.exp(-(((x - xp) / 150) ** 2));
        const path = (k) => { const p = new Path2D(); for (let x = -60; x <= W + 60; x += 20) (x === -60 ? p.moveTo : p.lineTo).call(p, x, cy - hh(x) * k); for (let x = W + 60; x >= -60; x -= 20) p.lineTo(x, cy + hh(x) * k); p.closePath(); return p; };
        ctx.fillStyle = '#3a1218'; ctx.fill(path(1.22)); ctx.fillStyle = '#9a4650'; ctx.fill(path(1.1)); ctx.fillStyle = '#c9707a'; ctx.fill(path(1.0));
        const inner = path(0.84); ctx.fillStyle = '#2a0e14'; ctx.fill(inner);
        ctx.save(); ctx.clip(inner);
        const lvl = eo(seg(lt, liq - 0.1, liq + 0.9)), top = lerp(cy + 150, cy - 40, lvl);
        const fg = ctx.createLinearGradient(0, top, 0, cy + 150); fg.addColorStop(0, 'rgba(255,196,110,0.85)'); fg.addColorStop(1, 'rgba(190,100,60,0.9)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-60, cy + 200); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, top + Math.sin(x * 0.02 + lt * 3) * 7 + Math.sin(x * 0.007 - lt * 2) * 9); ctx.lineTo(W + 60, cy + 200); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 16; k++) {
          const born = air + rnd(k) * 0.9; if (lt < born) continue;
          const a = eo(clamp((lt - born) / 0.35)), r = 16 + rnd(k + 3) * 34, bx = ((rnd(k + 7) * W + (lt - born) * 150) % (W + 160)) - 80, by = cy - 70 + Math.sin(lt * 1.7 + k * 1.9) * 26 - rnd(k + 5) * 40;
          ctx.globalAlpha = a; ctx.fillStyle = 'rgba(220,245,255,0.22)'; ctx.strokeStyle = 'rgba(240,252,255,0.85)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        }
        ctx.restore();
        K.glow(xp, cy, 330, AMB, 0.22);
      } });
    cue(st + air, 'bubbles', { dur: 1.3, gain: 0.6 }); cue(st + liq, 'plop', { gain: 0.5 });
  }

  // ── 5 · that is the sound we hear: figure with a hand at the ear ────────────────────────────
  {
    const st = cut(4), gr = Wd('ഇരമ്പൽ', 4) - st - 0.15, listen = Wd('കേൾക്കുന്ന', 4) - st;
    add({ id: 'S05', at: st, cam: [600, 960], zoom: 0.09, note: 'figure lifts a hand to the ear, belly rings travel up',
      draw(lt, d, t) {
        K.forest(lt, { mood: 'night', sx: 400 });
        K.motes(lt, { n: 50, rgb: '200,235,235', a: 0.45, size: 2.6, rise: 6, wind: 9, seed: 21, y0: 200, y1: 1500 });
        const k = eio(seg(lt, listen - 0.35, listen + 0.15)), act = lt > gr && lt < gr + 1.6, q = lt - gr, pulse = act ? Math.max(0, 1 - q * 0.6) : 0;
        K.person({ x: 540, y: 1590, s: 1.2, pose: K.lerpPose('belly', 'ear', k), lean: 0.03, belly: 0.1 + 0.6 * pulse, t: lt, breathe: 3, rimDir: 1 });
        K.soundRings(540, 1090, q, { n: 3, r0: 90, r1: 460, a: act ? 0.9 : 0, lw: 7, rgb: AMB, speed: 0.8, squash: 0.8 });
        if (k > 0.5) { const a = (k - 0.5) * 2 * (0.6 + 0.4 * Math.sin(lt * 7)); ctx.save(); ctx.translate(540 + 112, 1590 - 650 * 1.2); K.soundRings(0, 0, lt, { n: 2, r0: 40, r1: 150, a, rgb: '255,236,200', lw: 5, squash: 1 }); ctx.restore(); }
      } });
    cue(st + gr, 'growl', { dur: 1.2, gain: 0.7 });
  }

  // ── 6 · full stomach still growls ───────────────────────────────────────────────────────────
  {
    const st = cut(5), full = Wd('നിറഞ്ഞിരിക്കുമ്പോഴും', 5) - st, ev = Wd('സംഭവിക്കും', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 780], zoom: 0.07, note: 'x-ray stomach fills with food, then rumbles softly',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '255,150,110', a: 0.18, cy: 780 });
        const fill = 0.78 * eo(seg(lt, full - 0.1, full + 1.0)), act = lt > ev ? Math.max(0, 1 - (lt - ev) * 0.8) : 0;
        K.stomach(540 + Math.sin(lt * 55) * 3 * act, 790, 2.55, lt, { fill, squeeze: act * 0.8 + 0.1 * Math.sin(lt * 2), rgb: '255,150,110', glowA: 0.4 });
        K.soundRings(540, 790, lt - ev, { n: 2, r0: 300, r1: 560, a: act * 0.45, lw: 5, rgb: AMB });
      } });
    cue(st + full, 'plop', { gain: 0.4 }); cue(st + ev, 'growl', { dur: 1.0, gain: 0.5 });
  }

  // ── 7 · empty stomach is louder: hollow walls, big rings ────────────────────────────────────
  {
    const st = cut(6), emp = Wd('ഒഴിഞ്ഞാൽ', 6) - st, loud = Wd('കൂടുതൽ', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 780], zoom: 0.08, note: 'x-ray stomach drains to hollow walls, rings grow louder on "കൂടുതൽ"',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '255,110,80', a: 0.2, cy: 780 });
        const fill = 0.78 * (1 - eo(seg(lt, 0.05, emp + 0.5))), hollow = eo(seg(lt, emp, emp + 0.6)), lo = lt > loud ? eo(seg(lt, loud, loud + 0.3)) : 0;
        const shake = lt > emp ? Math.sin(lt * 70) * (2 + 6 * lo) : 0;
        K.stomach(540 + shake, 790, 2.55, lt, { fill, squeeze: 0.2 + 0.5 * lo, rgb: '255,110,80', glowA: 0.35 + 0.5 * lo, hollow });
        const a = hollow * (0.55 + 0.45 * lo);
        K.soundRings(540, 790, lt, { n: 3, r0: 280, r1: 640 + 140 * lo, a, lw: 6 + 6 * lo, rgb: '255,150,100', speed: 0.9 });
        if (lo > 0) K.glow(540, 790, 800, '255,110,80', 0.2 * lo);
      } });
    cue(st + emp, 'growl', { dur: 1.2, gain: 0.8 }); cue(st + loud, 'growl', { dur: 1.5, gain: 1.0 });
  }

  // ── 8 · about two hours later: a glowing clock sweeps ───────────────────────────────────────
  {
    const st = cut(7), two = Wd('രണ്ട്', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.07, note: 'clock face, hands sweep two hours, a big 2 glows on "രണ്ട്"',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '70,150,180', a: 0.24, cy: 800 });
        const hours = 2 * eio(seg(lt, 0.2, two + 1.1)), a = eo(clamp(lt / 0.4));
        K.clock(540, 800, 340, hours, a, CY);
        K.glowText('2', 540, 330, 250, { fill: K.M.cream, rgb: CY, a: eo(seg(lt, two - 0.05, two + 0.3)), sc: lerp(0.6, 1, eob(seg(lt, two - 0.05, two + 0.3))), font: 'Cinzel', weight: 700 });
      } });
    for (let k = 0; k < 8; k++) cue(st + 0.35 + k * 0.17, 'tock', { gain: 0.4 });
  }

  // ── 9 · the cleaning wave: the camera flies down the gut, a cyan ring races past ─────────────
  {
    const st = cut(8), clean = Wd('ശുചീകരണ', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 840], zoom: 0.05, note: 'inside the gut tunnel, a bright cyan wave ring rushes toward camera from "ശുചീകരണ"',
      draw(lt, d, t) {
        const p = lt > clean ? ((lt - clean) * 0.5) : -1, wz = p >= 0 ? 0.04 + (p % 1) * 0.96 : -1, wa = p >= 0 ? Math.min(1, p * 4) * (1 - 0.8 * Math.max(0, (p % 1) - 0.85) / 0.15) : 0;
        K.tunnel(lt, { speed: 0.28, rgb: CY, waveZ: wz, waveA: wa * 0.9, warm: 0 });
        if (p >= 0) K.glow(540, 840, 1000, CY, 0.12 + 0.1 * Math.sin(lt * 5));
      } });
    cue(st + clean, 'whoosh', { gain: 0.9 }); cue(st + clean + 0.1, 'sparkle', { gain: 0.5 });
  }

  // ── 10 · every 90 to 120 minutes: pulses along a timeline ───────────────────────────────────
  {
    const st = cut(9), mins = Wd('തൊണ്ണൂറ്', 9) - st, rep = Wd('ആവർത്തിക്കും', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.06, note: 'glowing 90–120 numerals, a pulse hops along a line of nodes, loop ring on "ആവർത്തിക്കും"',
      draw(lt, d, t) {
        K.cavern(lt, { rgb: '70,150,180', a: 0.2, cy: 760 });
        const na = eo(seg(lt, mins - 0.05, mins + 0.4));
        K.glowText('90 – 120', 540, 470, 210, { fill: K.M.cream, rgb: CY, a: na, sc: lerp(0.8, 1, na), font: 'Cinzel', weight: 700, spacing: 6 });
        const xs = [150, 400, 650, 900], y = 900, ph = ((lt - 0.2) * 0.55) % 1.25;
        ctx.save(); ctx.strokeStyle = 'rgba(127,231,255,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(1000, y); ctx.stroke(); ctx.restore();
        xs.forEach((x) => {
          const hit = clamp(1 - Math.abs(ph * 1000 - x) / 160), lit = (lt - 0.2) * 0.55 > (x - 150) / 1000 ? 1 : 0;
          K.glow(x, y, 120 + 90 * hit, CY, 0.2 + 0.55 * hit * lit); ctx.fillStyle = lit ? K.M.cream : 'rgba(243,233,210,0.35)'; ctx.beginPath(); ctx.arc(x, y, 22 + 8 * hit, 0, TAU); ctx.fill();
        });
        K.glow(80 + ph * 920, y, 150, CY, 0.7);
        if (lt > rep) { const p = seg(lt, rep, rep + 0.8); ctx.save(); ctx.translate(540, 470); ctx.rotate(lt * 1.4); ctx.shadowColor = `rgba(${CY},1)`; ctx.shadowBlur = 24; ctx.strokeStyle = `rgba(${CY},${0.9 * (1 - 0.3 * p)})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU * 0.78 * eo(p)); ctx.stroke(); ctx.restore(); }
      } });
    cue(st + mins, 'pop', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + 0.2 + (k * 250 / 920) / 0.55, 'tock', { gain: 0.35 });
  }

  // ── 11 · pain with the rumble: see a doctor ─────────────────────────────────────────────────
  {
    const st = cut(10), pain = Wd('വേദനയുണ്ടെങ്കിൽ', 10) - st, doc = Wd('ഡോക്ടറെ', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 980], zoom: 0.08, note: 'figure hunches, belly glows red on "വേദന", a cyan cross appears on "ഡോക്ടറെ"',
      draw(lt, d, t) {
        K.forest(lt, { mood: 'dark', sx: 900, rayA: 0.6 });
        K.motes(lt, { n: 40, rgb: '170,215,225', a: 0.4, size: 2.4, rise: 5, wind: 7, seed: 33, y0: 200, y1: 1500 });
        const pa = lt > pain ? eo(seg(lt, pain, pain + 0.35)) : 0, flick = 0.65 + 0.35 * Math.sin(lt * 9);
        K.person({ x: 540, y: 1590, s: 1.2, pose: 'hunch', lean: 0.2 * eo(seg(lt, 0.1, 0.7)) + 0.05 * pa, belly: 0.1 + 0.8 * pa * flick, bellyRgb: '255,106,77', t: lt, breathe: 2, rim: '#9fd2e0' });
        K.cross(800, 560, 120, eo(seg(lt, doc, doc + 0.4)) * (0.85 + 0.15 * Math.sin(lt * 3)), CY);
      } });
    cue(st + pain, 'thud', { gain: 0.6 }); cue(st + doc, 'pop', { gain: 0.5 });
  }

  // ── 12 · the payoff: dawn breaks, the rumble is just the gut cleaning itself ─────────────────
  {
    const st = cut(11), d0 = Wd('ഇരമ്പൽ', 11) - st, clean = Wd('വൃത്തിയാക്കുന്ന', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 960], zoom: 0.1, note: 'dawn forest, figure opens arms, golden rays swell, spark burst',
      draw(lt, d, t) {
        const k = eio(seg(lt, clean - 0.1, clean + 0.7));
        K.forest(lt, { mood: 'dawn', rayA: 0.7 + 1.4 * k, fogA: 0.9 });
        K.motes(lt, { n: 90, rgb: '255,226,160', a: 0.6 + 0.3 * k, size: 3.4, rise: 14, wind: 12, seed: 61, y0: 100, y1: 1600 });
        K.person({ x: 540, y: 1590, s: 1.2, pose: K.lerpPose('belly', 'open', k), lean: -0.03 * k, belly: 0, t: lt, breathe: 3, rim: '#FFE2A0', rimDir: 1, body: '#080b0d' });
        K.glow(540, 1000, 900 + 300 * k, '255,214,150', 0.12 + 0.3 * k);
        K.burst(540, 1050, seg(lt, d0, d0 + 1.1), { n: 22, r: 360 });
        K.burst(540, 900, seg(lt, clean, clean + 1.3), { n: 34, r: 520, seed: 77 });
      } });
    cue(st + d0, 'sparkle', { gain: 0.5 }); cue(st + clean, 'sparkle', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
