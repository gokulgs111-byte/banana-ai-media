// വയർ ഇരമ്പുന്നത് എന്തുകൊണ്ട്? (Why does your stomach growl?): LEGEND style shot list, Malayalam narration (Sandhosh).
// Look: faceted slate mountains, pale misty plain, flat-shaded faced figure with gold jewellery, glow rim, ray bursts, spark streaks.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/mist.js';
import * as LG from './core/legend.js';

const GOLD = '243,217,140', EMB = '255,178,90';
const cutAt = (i) => (i === 0 ? 0 : L(i) - 0.08);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = cutAt;
  for (let i = 1; i < T.lines.length; i++) cue(cut(i) - 0.02, 'whoosh', { gain: 0.3 });

  // ── 1 · HOOK: light burst clears, a traveller on a night plain holds his belly, it growls ─────
  {
    const st = cut(0), g1 = 0.7, g2 = Wd('അറിയാമോ', 0) - st - 0.25;
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.16, note: 'ray burst fades to a night mountain plain; figure hugs belly, amber glow + sound rings twice',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'night', horizon: 960 });
        const q = lt > g2 ? lt - g2 : lt - g1, act = (lt > g1 && lt < g1 + 1.4) || (lt > g2 && lt < g2 + 1.1), pulse = act ? Math.max(0, 1 - q * 0.7) : 0, shake = act ? Math.sin(lt * 60) * 3 * pulse : 0;
        LG.figure({ x: 540 + shake, y: 1300, s: 1.08, pose: 'belly', lean: 0.05, crown: 'turban', expr: lt > g1 ? 'wince' : 'calm', cape: 1, glow: 0.55, belly: 0.1 + 0.8 * pulse, t: lt, look: [0, 0.6] });
        K.soundRings(540 + shake, 940, q, { n: 3, r0: 90, r1: 470, a: act ? 1 : 0, lw: 7, rgb: EMB, speed: 0.8, squash: 0.8 });
        LG.dust(lt, { n: 30, a: 0.45, y0: 300, y1: 1300, seed: 5 });
        const b = 1 - eo(seg(lt, 0.0, 0.85)); LG.rayBurst(540, 760, lt, { a: b, spin: 0.08 });
      } });
    cue(st + g1, 'growl', { dur: 1.3 }); cue(st + g2, 'growl', { dur: 1.1, gain: 0.8 });
  }

  // ── 2 · not just hunger: an empty bowl in a beam, slashed out ───────────────────────────────
  {
    const st = cut(1), x = Wd('മാത്രമല്ല', 1) - st - 0.05, q = Wd('കാരണം', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.08, note: 'empty bowl in a gold beam, two light slashes cross it on "മാത്രമല്ല", ? glows on "കാരണം"',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 980, rgb: '255,226,160', a: 0.3 });
        K.rays(540, -120, lt, { n: 5, spread: 0.34, a: 0.3, rgb: '255,236,190', seed: 9, len: 2300 });
        const k = eo(clamp(lt / 0.5)), dim = clamp((lt - x) / 0.5);
        K.bowl(540, 1040 + (1 - k) * 60, 320, k, dim * 0.4);
        LG.slash([300, 780], [780, 1280], seg(lt, x, x + 0.2), { rgb: EMB, w: 20, al: 1 - 0.3 * seg(lt, x + 0.6, x + 1.4) });
        LG.slash([790, 780], [290, 1280], seg(lt, x + 0.12, x + 0.32), { rgb: EMB, w: 20, al: 1 - 0.3 * seg(lt, x + 0.6, x + 1.4) });
        LG.sparks(540, 1030, seg(lt, x + 0.15, x + 1.0), { n: 40, r: 380, seed: 21 });
        if (lt > q) K.glowText('?', 800, 570 + Math.sin(lt * 2) * 8, 330, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, q, q + 0.4)), sc: lerp(0.6, 1, eob(seg(lt, q, q + 0.3))), weight: 700 });
      } });
    cue(st + 0.1, 'pop', { gain: 0.45 }); cue(st + x + 0.1, 'slam', { gain: 0.6 }); cue(st + q, 'boing', { gain: 0.4 });
  }

  // ── 3 · muscles squeeze the gut: a gold-ringed window opens on the belly ─────────────────────
  {
    const st = cut(2), mus = Wd('പേശികൾ', 2) - st, gut = K.makeGut(540, 1010, 380, 330);
    add({ id: 'S03', at: st, cam: [540, 960], zoom: 0.18, note: 'figure stands, a gold ring opens on his belly showing the gut tube; muscle waves squeeze it',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'dark', horizon: 900, sx: 250, snowFall: 0.6 });
        LG.figure({ x: 540, y: 1560, s: 1.3, pose: 'stand', crown: 'turban', expr: 'wonder', cape: 1, glow: 0.4, t: lt, look: [0, 0.7] });
        const open = eio(seg(lt, 0.15, 0.75));
        LG.portal(540, 1050, 232, () => {
          LG.slateRoom(lt, { cy: 1040, rgb: EMB, a: 0.28, mist: 0.4 });
          ctx.save(); ctx.translate(540, 1050); ctx.scale(0.68, 0.68); ctx.translate(-540, -1010);
          const waves = [0, 0.5].map((o) => ((lt * 0.3 + o) % 1.25) - 0.12);
          const sq = (u) => waves.reduce((m, p) => Math.max(m, Math.exp(-(((u - p) / 0.055) ** 2))), 0);
          LG.gutL(gut, sq);
          waves.forEach((p) => { gut.stroke(p - 0.06, p + 0.06, 96, `rgba(${EMB},0.3)`, 1); gut.stroke(p - 0.035, p + 0.035, 30, 'rgba(255,230,180,0.8)', 1); });
          const w0 = gut.at(clamp(waves[0])); K.glow(w0[0], w0[1], 170, EMB, 0.4);
          ctx.restore();
        }, { open, spin: lt * 0.3 });
        if (lt > mus) K.glow(540, 1050, 700, EMB, 0.2 * (1 - eo(seg(lt, mus, mus + 0.8))));
      } });
    cue(st + 0.25, 'slide', { gain: 0.35 }); cue(st + mus - 0.1, 'slide', { gain: 0.4 }); cue(st + 0.5, 'growl', { dur: 1.0, gain: 0.4 });
  }

  // ── 4 · air and fluid are pushed along inside the tube ──────────────────────────────────────
  {
    const st = cut(3), air = Wd('വായുവും', 3) - st, liq = Wd('ദ്രാവകവും', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 860], zoom: 0.07, note: 'close-up of the tube: bubbles drift, gold fluid rises, a muscle pinch pushes everything right',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 860, rgb: EMB, a: 0.2, mist: 0.6 });
        const cy = 860, xp = -300 + ((lt * 340) % 1700), hh = (x) => 150 - 70 * Math.exp(-(((x - xp) / 150) ** 2));
        const path = (k) => { const p = new Path2D(); for (let x = -60; x <= W + 60; x += 20) (x === -60 ? p.moveTo : p.lineTo).call(p, x, cy - hh(x) * k); for (let x = W + 60; x >= -60; x -= 20) p.lineTo(x, cy + hh(x) * k); p.closePath(); return p; };
        ctx.fillStyle = '#0b1514'; ctx.fill(path(1.22)); ctx.fillStyle = '#3e6561'; ctx.fill(path(1.1)); ctx.fillStyle = '#6f9d95'; ctx.fill(path(1.0));
        const inner = path(0.84); ctx.fillStyle = '#0f1c1b'; ctx.fill(inner);
        ctx.save(); ctx.clip(inner);
        const lvl = eo(seg(lt, liq - 0.1, liq + 0.9)), top = lerp(cy + 150, cy - 40, lvl);
        const fg = ctx.createLinearGradient(0, top, 0, cy + 150); fg.addColorStop(0, 'rgba(243,206,120,0.9)'); fg.addColorStop(1, 'rgba(176,112,52,0.95)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(-60, cy + 200); for (let x = -60; x <= W + 60; x += 20) ctx.lineTo(x, top + Math.sin(x * 0.02 + lt * 3) * 7 + Math.sin(x * 0.007 - lt * 2) * 9); ctx.lineTo(W + 60, cy + 200); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 16; k++) {
          const born = air + rnd(k) * 0.9; if (lt < born) continue;
          const a = eo(clamp((lt - born) / 0.35)), r = 16 + rnd(k + 3) * 34, bx = ((rnd(k + 7) * W + (lt - born) * 150) % (W + 160)) - 80, by = cy - 70 + Math.sin(lt * 1.7 + k * 1.9) * 26 - rnd(k + 5) * 40;
          ctx.globalAlpha = a; ctx.fillStyle = 'rgba(225,238,230,0.2)'; ctx.strokeStyle = 'rgba(240,248,240,0.85)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        }
        ctx.restore();
        K.glow(xp, cy, 330, EMB, 0.22);
      } });
    cue(st + air, 'bubbles', { dur: 1.3, gain: 0.6 }); cue(st + liq, 'plop', { gain: 0.5 });
  }

  // ── 5 · that is the sound we hear: a hand at the ear, rings travel up ───────────────────────
  {
    const st = cut(4), gr = Wd('ഇരമ്പൽ', 4) - st - 0.15, listen = Wd('കേൾക്കുന്ന', 4) - st;
    add({ id: 'S05', at: st, cam: [600, 900], zoom: 0.2, note: 'figure lifts a hand to his ear, belly rings travel up, face turns curious',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'dusk', horizon: 980, sx: 600 });
        const k = eio(seg(lt, listen - 0.35, listen + 0.15)), act = lt > gr && lt < gr + 1.6, q = lt - gr, pulse = act ? Math.max(0, 1 - q * 0.6) : 0;
        LG.figure({ x: 540, y: 1300, s: 1.08, pose: LG.lerpPose('belly', 'ear', k), lean: 0.03, crown: 'turban', expr: k > 0.5 ? 'wonder' : 'calm', cape: 1, glow: 0.5, belly: 0.1 + 0.6 * pulse, t: lt, look: [0.7, -0.2] });
        K.soundRings(540, 940, q, { n: 3, r0: 90, r1: 460, a: act ? 0.9 : 0, lw: 7, rgb: EMB, speed: 0.8, squash: 0.8 });
        if (k > 0.5) { const a = (k - 0.5) * 2 * (0.6 + 0.4 * Math.sin(lt * 7)); ctx.save(); ctx.translate(540 + 100 * 1.08, 1300 - 660 * 1.08); K.soundRings(0, 0, lt, { n: 2, r0: 40, r1: 150, a, rgb: '255,236,200', lw: 5, squash: 1 }); ctx.restore(); }
        LG.dust(lt, { n: 26, a: 0.4, y0: 300, y1: 1300, seed: 21 });
      } });
    cue(st + gr, 'growl', { dur: 1.2, gain: 0.7 });
  }

  // ── 6 · full stomach still growls ───────────────────────────────────────────────────────────
  {
    const st = cut(5), full = Wd('നിറഞ്ഞിരിക്കുമ്പോഴും', 5) - st, ev = Wd('സംഭവിക്കും', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 820], zoom: 0.07, note: 'stomach (slate + gold outline) fills with food, then rumbles softly',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 800, rgb: EMB, a: 0.22 });
        const fill = 0.78 * eo(seg(lt, full - 0.1, full + 1.0)), act = lt > ev ? Math.max(0, 1 - (lt - ev) * 0.8) : 0;
        LG.stomachL(540 + Math.sin(lt * 55) * 3 * act, 830, 2.55, lt, { fill, squeeze: act * 0.8 + 0.1 * Math.sin(lt * 2), rgb: EMB, glowA: 0.4 });
        K.soundRings(540, 830, lt - ev, { n: 2, r0: 300, r1: 560, a: act * 0.45, lw: 5, rgb: EMB });
      } });
    cue(st + full, 'plop', { gain: 0.4 }); cue(st + ev, 'growl', { dur: 1.0, gain: 0.5 });
  }

  // ── 7 · an empty stomach is louder ──────────────────────────────────────────────────────────
  {
    const st = cut(6), emp = Wd('ഒഴിഞ്ഞാൽ', 6) - st, loud = Wd('കൂടുതൽ', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 820], zoom: 0.08, note: 'stomach drains to hollow walls, rings grow louder on "കൂടുതൽ"',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 800, rgb: '255,140,90', a: 0.24 });
        const fill = 0.78 * (1 - eo(seg(lt, 0.05, emp + 0.5))), hollow = eo(seg(lt, emp, emp + 0.6)), lo = lt > loud ? eo(seg(lt, loud, loud + 0.3)) : 0;
        const shake = lt > emp ? Math.sin(lt * 70) * (2 + 6 * lo) : 0;
        LG.stomachL(540 + shake, 830, 2.55, lt, { fill, squeeze: 0.2 + 0.5 * lo, rgb: '255,150,100', glowA: 0.35 + 0.5 * lo, hollow });
        const a = hollow * (0.55 + 0.45 * lo);
        K.soundRings(540, 830, lt, { n: 3, r0: 280, r1: 640 + 140 * lo, a, lw: 6 + 6 * lo, rgb: '255,160,110', speed: 0.9 });
        if (lo > 0) { K.glow(540, 830, 800, '255,130,90', 0.2 * lo); LG.sparks(540, 830, seg(lt, loud, loud + 0.9), { n: 40, r: 520, seed: 33, rgb: '255,176,110' }); }
      } });
    cue(st + emp, 'growl', { dur: 1.2, gain: 0.8 }); cue(st + loud, 'growl', { dur: 1.5, gain: 1.0 });
  }

  // ── 8 · about two hours later: a gold clock sweeps ──────────────────────────────────────────
  {
    const st = cut(7), two = Wd('രണ്ട്', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 820], zoom: 0.07, note: 'clock face in gold, hands sweep two hours, a big 2 glows on "രണ്ട്"',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 820, rgb: GOLD, a: 0.24 });
        const hours = 2 * eio(seg(lt, 0.2, two + 1.1)), a = eo(clamp(lt / 0.4));
        K.clock(540, 840, 340, hours, a, GOLD);
        K.glowText('2', 540, 330, 250, { fill: '#FFF1C8', rgb: GOLD, a: eo(seg(lt, two - 0.05, two + 0.3)), sc: lerp(0.6, 1, eob(seg(lt, two - 0.05, two + 0.3))), font: 'Cinzel', weight: 700 });
        LG.sparks(540, 330, seg(lt, two, two + 0.9), { n: 30, r: 300, seed: 3 });
      } });
    for (let k = 0; k < 8; k++) cue(st + 0.35 + k * 0.17, 'tock', { gain: 0.4 });
  }

  // ── 9 · the cleaning wave: flying down the gut, a gold ring races past ──────────────────────
  {
    const st = cut(8), clean = Wd('ശുചീകരണ', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 860], zoom: 0.05, note: 'inside the gut tunnel, a bright gold wave ring rushes toward camera from "ശുചീകരണ"',
      draw(lt, d, t) {
        const p = lt > clean ? ((lt - clean) * 0.5) : -1, wz = p >= 0 ? 0.04 + (p % 1) * 0.96 : -1, wa = p >= 0 ? Math.min(1, p * 4) * (1 - 0.8 * Math.max(0, (p % 1) - 0.85) / 0.15) : 0;
        K.tunnel(lt, { speed: 0.28, rgb: GOLD, waveZ: wz, waveA: wa * 0.9, warm: 0, vy: 860 });
        if (p >= 0) K.glow(540, 860, 1000, GOLD, 0.12 + 0.1 * Math.sin(lt * 5));
        if (p >= 0) LG.sparks(540, 860, (lt - clean) % 1.1 / 1.1, { n: 36, r: 700, seed: 14, up: 0 });
      } });
    cue(st + clean, 'whoosh', { gain: 0.9 }); cue(st + clean + 0.1, 'sparkle', { gain: 0.5 });
  }

  // ── 10 · every 90 to 120 minutes: a pulse hops along a timeline ─────────────────────────────
  {
    const st = cut(9), mins = Wd('തൊണ്ണൂറ്', 9) - st, rep = Wd('ആവർത്തിക്കും', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 780], zoom: 0.06, note: 'glowing 90–120 numerals, a pulse hops along a line of nodes, loop ring on "ആവർത്തിക്കും"',
      draw(lt, d, t) {
        LG.slateRoom(lt, { cy: 780, rgb: GOLD, a: 0.2 });
        const na = eo(seg(lt, mins - 0.05, mins + 0.4));
        K.glowText('90 – 120', 540, 470, 210, { fill: '#FFF1C8', rgb: GOLD, a: na, sc: lerp(0.8, 1, na), font: 'Cinzel', weight: 700, spacing: 6 });
        const xs = [150, 400, 650, 900], y = 900, ph = ((lt - 0.2) * 0.55) % 1.25;
        ctx.save(); ctx.strokeStyle = 'rgba(243,217,140,0.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(1000, y); ctx.stroke(); ctx.restore();
        xs.forEach((x) => {
          const hit = clamp(1 - Math.abs(ph * 1000 - x) / 160), lit = (lt - 0.2) * 0.55 > (x - 150) / 1000 ? 1 : 0;
          K.glow(x, y, 120 + 90 * hit, GOLD, 0.2 + 0.55 * hit * lit); ctx.fillStyle = lit ? '#FFF1C8' : 'rgba(239,232,210,0.35)'; ctx.beginPath(); ctx.arc(x, y, 22 + 8 * hit, 0, TAU); ctx.fill();
        });
        K.glow(80 + ph * 920, y, 150, GOLD, 0.7);
        if (lt > rep) { const p = seg(lt, rep, rep + 0.8); ctx.save(); ctx.translate(540, 470); ctx.rotate(lt * 1.4); ctx.shadowColor = `rgba(${GOLD},1)`; ctx.shadowBlur = 24; ctx.strokeStyle = `rgba(${GOLD},${0.9 * (1 - 0.3 * p)})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU * 0.78 * eo(p)); ctx.stroke(); ctx.restore(); }
      } });
    cue(st + mins, 'pop', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + 0.2 + (k * 250 / 920) / 0.55, 'tock', { gain: 0.35 });
  }

  // ── 11 · pain with the rumble: close-up, wincing, see a doctor ───────────────────────────────
  {
    const st = cut(10), pain = Wd('വേദനയുണ്ടെങ്കിൽ', 10) - st, doc = Wd('ഡോക്ടറെ', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 930], zoom: 0.3, note: 'figure hunches, belly glows red on "വേദന", a gold cross appears on "ഡോക്ടറെ"',
      draw(lt, d, t) {
        LG.peaks(lt, { mood: 'dark', horizon: 940, sx: 900 });
        const pa = lt > pain ? eo(seg(lt, pain, pain + 0.35)) : 0, flick = 0.65 + 0.35 * Math.sin(lt * 9);
        LG.figure({ x: 540, y: 1330, s: 1.12, pose: 'hunch', lean: 0.16 * eo(seg(lt, 0.1, 0.7)) + 0.05 * pa, crown: 'turban', expr: pa > 0.2 ? 'wince' : 'calm', cape: 1, glow: 0.35, belly: 0.08 + 0.85 * pa * flick, bellyRgb: '255,106,77', t: lt, look: [0, 0.8] });
        K.cross(830, 560, 120, eo(seg(lt, doc, doc + 0.4)) * (0.85 + 0.15 * Math.sin(lt * 3)), GOLD);
      } });
    cue(st + pain, 'thud', { gain: 0.6 }); cue(st + doc, 'pop', { gain: 0.5 });
  }

  // ── 12 · the payoff: dawn, a smile, arms open, light bursts, rock chips float up ─────────────
  {
    const st = cut(11), d0 = Wd('ഇരമ്പൽ', 11) - st, clean = Wd('വൃത്തിയാക്കുന്ന', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 880], zoom: 0.14, note: 'gold dawn, figure opens arms and smiles, ray burst + sparks, debris drifts up',
      draw(lt, d, t) {
        const k = eio(seg(lt, clean - 0.1, clean + 0.7));
        LG.peaks(lt, { mood: 'gold', horizon: 960, sunR: 70 + 20 * k, sunX: 540, snowFall: 0.4, fogA: 1.1 });
        LG.rayBurst(540, 820, lt, { a: 0.18 + 0.5 * k, bg: false, core: 0.6 + 0.6 * k, rgb: '255,236,190', n: 70 });
        LG.debris(lt, { n: 22, a: 0.9, y0: 100, y1: 1300, seed: 12, drift: 1 });
        LG.figure({ x: 540, y: 1300, s: 1.08, pose: LG.lerpPose('belly', 'open', k), lean: -0.03 * k, crown: 'turban', expr: k > 0.3 ? 'smile' : 'calm', cape: 1, glow: 0.7, rim: '255,236,190', t: lt, look: [0, -0.3] });
        LG.dust(lt, { n: 70, a: 0.7, size: 3.2, rise: 16, y0: 100, y1: 1500, seed: 61, rgb: '255,226,160' });
        LG.sparks(540, 760, seg(lt, d0, d0 + 1.1), { n: 50, r: 460, seed: 5 });
        LG.sparks(540, 700, seg(lt, clean, clean + 1.3), { n: 80, r: 700, seed: 77, len: 60 });
      } });
    cue(st + d0, 'sparkle', { gain: 0.5 }); cue(st + clean, 'sparkle', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
