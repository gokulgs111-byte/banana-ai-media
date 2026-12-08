// വയർ ഇരമ്പുന്നത് എന്തുകൊണ്ട്? (Why does your stomach growl?): shot list, Malayalam narration.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) } · lt = time in shot, d = shot length, t = film time.
// Cut = L(i) - 0.08 (picture changes just before the line).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, TAU, rr, circle, ell, line, fillAll } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const BELLY = { e: [172, 64], h: [28, 122] };       // both hands on the belly
const EAR = { e: [236, -100], h: [112, -325] };     // hand cupped at the ear

/** concentric sound arcs left and right of (x, y) */
function rings(x, y, t, n, r0, r1, a, color = C.ink, lw = 12, span = 0.62) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    const p = (t * 0.9 + i / n) % 1; ctx.globalAlpha = (1 - p) * a; ctx.lineWidth = lw;
    const r = lerp(r0, r1, p);
    for (const base of [0, Math.PI]) { ctx.beginPath(); ctx.arc(x, y, r, base - span, base + span); ctx.stroke(); }
  }
  ctx.restore();
}
/** highlight a stretch (u0..u1) of a makeGut() path */
function band(gut, u0, u1, color, w, a = 1) {
  const a0 = clamp(u0), a1 = clamp(u1); if (a1 <= a0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = w;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const q = gut.at(lerp(a0, a1, i / 40)); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
  ctx.stroke(); ctx.restore();
}
/** 4-point sparkle */
function spark(x, y, s, rot = 0, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(6, -6, 40, 0); ctx.quadraticCurveTo(6, 6, 0, 40); ctx.quadraticCurveTo(-6, 6, -40, 0); ctx.quadraticCurveTo(-6, -6, 0, -40);
  ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
/** wobbling growl word */
const growlText = (txt, x, y, size, lt, sc = 1, rot = -0.12) => bigText(txt, x + Math.sin(lt * 55) * 4, y + Math.cos(lt * 47) * 3, size, C.white, rot + Math.sin(lt * 31) * 0.03, sc);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · HOOK: he holds his belly, it growls ─────────────────────────────
  {
    const st = cut(0), g1 = 0.25, g2 = Wd('അറിയാമോ', 0) - st - 0.2;
    add({ id: 'S01', at: st, cam: [540, 900], note: 'room, hand on belly, belly growls twice',
      draw(lt) {
        K.room();
        const act = (lt > g1 && lt < g1 + 1.3) || (lt > g2 && lt < g2 + 1.1);
        const q = lt > g2 ? lt - g2 : lt - g1;
        const shake = act ? Math.sin(lt * 62) * 5 * Math.max(0, 1 - q * 0.8) : 0;
        K.man({ x: 540 + shake, y: 900, s: 1.5, arm: BELLY, armL: BELLY, mouth: 'flat', eyes: lt > g1 ? 'wide' : 'n', brow: act ? 0.8 : 0.2, look: 0 });
        rings(540, 1065, lt, 3, 90, 360, act ? 1 : 0, C.ink, 14);
        if (act) growlText('GRRR!', 825, 1130, 112, lt, eob(seg(q, 0, 0.18)));
      } });
    cue(st + g1, 'growl', { dur: 1.3 }); cue(st + g2, 'growl', { dur: 1.1, gain: 0.8 });
  }

  // ── 2 · not just hunger: plate with a red X ─────────────────────────────
  {
    const st = cut(1), x = Wd('മാത്രമല്ല', 1) - st - 0.05, q = Wd('കാരണം', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], note: 'empty plate, HUNGER pill, red X slams on "മാത്രമല്ല", ? on "കാരണം"',
      draw(lt) {
        fillAll(C.bg);
        const shake = lt > x ? Math.sin(lt * 90) * 14 * Math.max(0, 1 - (lt - x) * 4) : 0;
        ctx.save(); ctx.translate(shake, 0);
        circle(540, 830, 330, C.ink); circle(540, 830, 318, C.white); circle(540, 830, 230, '#EDE7DB'); circle(540, 830, 214, C.white);
        rr(160, 740, 26, 230, 13); ctx.fillStyle = C.ink; ctx.fill();
        for (const dx of [-26, 0, 26]) { rr(160 + dx - 4, 640, 8, 130, 4); ctx.fillStyle = C.ink; ctx.fill(); }
        rr(890, 740, 28, 240, 14); ctx.fillStyle = C.ink; ctx.fill(); rr(884, 640, 40, 140, [20, 20, 6, 6]); ctx.fill();
        K.pill('വിശപ്പ്', 540, 400, 92, C.ink, C.white, eob(seg(lt, 0.08, 0.4)));
        if (lt > x) { const p = seg(lt, x, x + 0.2); K.redX(540, 830, lerp(1.7, 0.95, eo(p)), clamp(p * 3)); }
        ctx.restore();
        if (lt > q) bigText('?', 860, 470, 300, C.yellow, 0.18, eob(seg(lt, q, q + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.6 }); cue(st + x + 0.1, 'slam'); cue(st + q, 'boing', { gain: 0.5 });
  }

  // ── 3 · muscles squeeze the gut ─────────────────────────────────────────
  {
    const st = cut(2), gut = K.makeGut(), mus = Wd('പേശികൾ', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 740], note: 'x-ray gut, squeeze waves roll along it, MUSCLES pill',
      draw(lt, d, t) {
        K.xray(t); gut.draw();
        for (const off of [0, 0.35]) {
          const u = lerp(0.05, 1.05, ((lt * 0.28 + off) % 1));
          band(gut, u - 0.05, u + 0.05, C.red, 112, 0.45);
          band(gut, u - 0.03, u + 0.03, C.pinkDark, 50, 1);
        }
        K.pill('പേശികൾ', 720, 170, 76, C.ink, C.white, lt > mus ? eob(seg(lt, mus, mus + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: L(3) - st - 0.4, gain: 0.5 }); cue(st + mus, 'pop', { gain: 0.6 });
  }

  // ── 4 · air and liquid get pushed along ─────────────────────────────────
  {
    const st = cut(3), air = Wd('വായുവും', 3) - st, liq = Wd('ദ്രാവകവും', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 800], note: 'close gut tube, air bubbles and fluid drops flow right, two pills',
      draw(lt, d, t) {
        K.xray(t); K.gutTube(800, t, 330);
        for (let i = 0; i < 8; i++) {
          const x = ((lt * 300 + i * 190) % 1400) - 160, y = 800 + Math.sin(x * 0.012 + i * 2) * 70 - 40 + (i % 3) * 30, r = 34 + rnd(i) * 26;
          ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.stroke();
          circle(x - r * 0.3, y - r * 0.35, r * 0.2, C.white);
        }
        for (let i = 0; i < 12; i++) {
          const x = ((lt * 210 + i * 125) % 1400) - 160, y = 860 + Math.sin(x * 0.01 + i) * 40 + (i % 4) * 22;
          circle(x, y, 13 + rnd(i + 3) * 8, C.yellow);
        }
        K.speedLines(1180, 640, 0.5 + 0.3 * Math.sin(lt * 8));
        K.pill('വായു', 330, 470, 80, C.ink, C.white, lt > air ? eob(seg(lt, air, air + 0.3)) : 0);
        K.pill('ദ്രാവകം', 740, 1120, 80, C.ink, C.white, lt > liq ? eob(seg(lt, liq, liq + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: L(4) - st - 0.2 }); cue(st + air, 'pop', { gain: 0.5 }); cue(st + liq, 'pop', { gain: 0.5 });
  }

  // ── 5 · that is the growl we hear ───────────────────────────────────────
  {
    const st = cut(4), gr = Wd('ഇരമ്പൽ', 4) - st - 0.15, listen = Wd('കേൾക്കുന്ന', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 900], note: 'hand to ear, sound arcs, GRRR on "ഇരമ്പൽ"',
      draw(lt) {
        K.room();
        const p = eio(seg(lt, listen - 0.3, listen + 0.2));
        const act = lt > gr;
        K.man({ x: 540, y: 900, s: 1.5, arm: K.armPose(BELLY, EAR, p), armL: BELLY, mouth: 'flat', eyes: 'wide', brow: 0.5, look: -0.6 });
        rings(540, 1065, lt, 3, 90, 380, act ? 1 : 0.35, C.ink, 14);
        if (act) { growlText('GRRR!', 860, 800, 118, lt, eob(seg(lt, gr, gr + 0.18))); growlText('grr...', 215, 960, 72, lt + 1, eob(seg(lt, gr + 0.1, gr + 0.3)), 0.2); }
      } });
    cue(st, 'whoosh'); cue(st + gr, 'growl', { dur: 1.2 });
  }

  // ── 6 · inside a FULL stomach it still happens ──────────────────────────
  {
    const st = cut(5), full = Wd('നിറഞ്ഞിരിക്കുമ്പോഴും', 5) - st, ev = Wd('സംഭവിക്കും', 5) - st;
    const cols = [C.skin, C.yellow, C.leaf, C.pot, C.white];
    add({ id: 'S06', at: st, cam: [540, 880], note: 'inside the stomach, food piles up, small grr on "സംഭവിക്കും"',
      draw(lt, d, t) {
        K.insideStomach(t + 5, 0.3);
        for (let i = 0; i < 24; i++) {
          const p = eo(seg(lt, i * 0.025, i * 0.025 + 0.4)); if (p <= 0) continue;
          const tx = 190 + (i % 7) * 110 + rnd(i) * 40, ty = 1190 - Math.floor(i / 7) * 92 - rnd(i + 3) * 26, r = 52 + rnd(i + 7) * 20;
          const y = lerp(-120, ty, p);
          circle(tx, y, r + 6, C.ink); circle(tx, y, r, cols[i % 5]);
        }
        K.pill('നിറഞ്ഞ വയർ', 540, 330, 82, C.ink, C.white, lt > full ? eob(seg(lt, full, full + 0.3)) : 0);
        if (lt > ev) { rings(540, 860, lt, 2, 70, 240, 0.9, C.white, 12); growlText('grr', 540, 700, 100, lt, eob(seg(lt, ev, ev + 0.2)), 0.08); }
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 24; i += 4) cue(st + i * 0.025 + 0.3, 'plop', { gain: 0.45 }); cue(st + ev, 'growl', { dur: 0.9, gain: 0.5 });
  }

  // ── 7 · EMPTY stomach: the sound is louder ──────────────────────────────
  {
    const st = cut(6), emp = Wd('ഒഴിഞ്ഞാൽ', 6) - st, loud = Wd('കൂടുതൽ', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 880], note: 'empty stomach, big echo rings, huge GRRRR on "കൂടുതൽ"',
      draw(lt, d, t) {
        K.insideStomach(t + 9, 0.12);
        K.pill('ഒഴിഞ്ഞ വയർ', 540, 330, 82, C.ink, C.white, lt > emp ? eob(seg(lt, emp, emp + 0.3)) : 0);
        if (lt > loud - 0.15) {
          const a = clamp((lt - loud + 0.15) * 4);
          rings(540, 880, lt, 4, 90, 560, a, C.white, 20, 0.9);
          const sh = Math.sin(lt * 70) * 7;
          bigText('GRRRR!!', 540 + sh, 800, 190, C.white, -0.08, eob(seg(lt, loud - 0.15, loud + 0.1)));
        }
      } });
    cue(st, 'whoosh'); cue(st + emp, 'pop', { gain: 0.5 }); cue(st + loud - 0.15, 'growl', { dur: 1.6, gain: 1.15 });
  }

  // ── 8 · about two hours later ───────────────────────────────────────────
  {
    const st = cut(7), two = Wd('രണ്ട്', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'stopwatch spins, "2 മണിക്കൂർ" pill on "രണ്ട്"',
      draw(lt) {
        fillAll(C.bg);
        const pop = lt < 0.3 ? eob(seg(lt, 0, 0.3)) : 1;
        K.stopwatch(540, 700, 1.25 * pop, lt * 5.2);
        K.pill('2 മണിക്കൂർ', 540, 1120, 92, C.ink, C.white, lt > two ? eob(seg(lt, two, two + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); for (let i = 1; i < 6; i++) cue(st + i * 0.45, 'tock'); cue(st + two, 'pop', { gain: 0.6 });
  }

  // ── 9 · the stomach sends a cleaning wave ───────────────────────────────
  {
    const st = cut(8), gut = K.makeGut(), clean = Wd('ശുചീകരണ', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 740], note: 'x-ray gut, cyan cleaning wave sweeps crumbs away, sparkles behind it',
      draw(lt, d, t) {
        K.xray(t); gut.draw();
        const front = lerp(0.04, 1.02, eio(seg(lt, 0.15, d - 0.15)));
        for (let i = 0; i < 46; i++) {
          const u = 0.07 + i * 0.02, q = gut.at(u), ox = (rnd(i) - 0.5) * 30, oy = (rnd(i + 4) - 0.5) * 30;
          if (u > front + 0.02) circle(q[0] + ox, q[1] + oy, 8 + rnd(i + 2) * 6, C.yellow);
          else if (u > front - 0.1) spark(q[0] + ox, q[1] + oy, 0.45, lt * 3 + i, clamp((u - (front - 0.1)) * 10) * 0.9);
        }
        band(gut, front - 0.09, front, C.cyan, 108, 0.9);
        band(gut, front - 0.06, front, C.white, 52, 0.85);
        K.pill('ശുചീകരണ തരംഗം', 640, 160, 70, C.ink, C.white, lt > clean ? eob(seg(lt, clean, clean + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: L(9) - st - 0.3, gain: 0.7 }); cue(st + clean, 'pop', { gain: 0.6 }); cue(st + 1.0, 'sparkle', { dur: 1.2, gain: 0.7 });
  }

  // ── 10 · and it repeats every 90 to 120 minutes ─────────────────────────
  {
    const st = cut(9), mins = Wd('തൊണ്ണൂറ്', 9) - st, rep = Wd('ആവർത്തിക്കും', 9) - st;
    const ts = [0.5, 1.4, Math.max(rep - 0.1, 2.3)];
    add({ id: 'S10', at: st, cam: [540, 760], note: 'stopwatch, 90-120 pill, three growl pulses on a timeline repeat',
      draw(lt) {
        fillAll(C.bg);
        K.stopwatch(540, 500, 0.82, lt * 4.5);
        K.pill('90 – 120 മിനിറ്റ്', 540, 860, 86, C.ink, C.white, lt > mins ? eob(seg(lt, mins, mins + 0.3)) : 0);
        line([[110, 1090], [970, 1090]], C.ink, 12);
        [250, 540, 830].forEach((x, i) => {
          const p = eob(seg(lt, ts[i], ts[i] + 0.35)); if (p <= 0) return;
          ctx.save(); ctx.translate(x, 1090); ctx.scale(p, p); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); for (let k = -80; k <= 80; k += 4) { const yy = -Math.sin(k / 80 * Math.PI * 3) * (1 - Math.abs(k) / 80) * 90; k === -80 ? ctx.moveTo(k, yy) : ctx.lineTo(k, yy); }
          ctx.strokeStyle = C.ink; ctx.lineWidth = 26; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
        });
      } });
    cue(st, 'whoosh'); cue(st + mins, 'pop', { gain: 0.6 });
    ts.forEach((v) => cue(st + v, 'growl', { dur: 0.7, gain: 0.45 }));
  }

  // ── 11 · pain with it? see a doctor ─────────────────────────────────────
  {
    const st = cut(10), pain = Wd('വേദനയുണ്ടെങ്കിൽ', 10) - st, doc = Wd('ഡോക്ടറെ', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 880], note: 'worried man, red pain burst on "വേദന", medical cross on "ഡോക്ടറെ"',
      draw(lt) {
        K.room();
        const hurt = lt > pain;
        K.man({ x: 540 + (hurt ? Math.sin(lt * 50) * 3 : 0), y: 900, s: 1.5, arm: BELLY, armL: BELLY, mouth: hurt ? 'o' : 'flat', eyes: hurt ? 'closed' : 'n', brow: hurt ? 1 : 0.4, frown: true });
        if (hurt) { K.burst(540, 1070, 1.15, clamp((lt - pain) * 5)); K.pill('വേദന', 840, 620, 84, C.red, C.white, eob(seg(lt, pain, pain + 0.3))); }
        if (lt > doc) {
          const p = eob(seg(lt, doc, doc + 0.35));
          ctx.save(); ctx.translate(220, 700); ctx.scale(p, p);
          rr(-120, -120, 240, 240, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
          rr(-26, -84, 52, 168, 12); ctx.fillStyle = C.red; ctx.fill(); rr(-84, -26, 168, 52, 12); ctx.fill();
          ctx.restore();
        }
      } });
    cue(st, 'whoosh'); cue(st + pain, 'boing', { gain: 0.6 }); cue(st + doc, 'pop', { gain: 0.6 });
  }

  // ── 12 · so the growl is your belly cleaning up ─────────────────────────
  {
    const st = cut(11), clean = Wd('വൃത്തിയാക്കുന്ന', 11) - st, d0 = Wd('ഇരമ്പൽ', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 880], note: 'happy man, soft cyan rings, sparkles and CLEANING pill',
      draw(lt) {
        K.room();
        K.man({ x: 540, y: 900, s: 1.5, arm: BELLY, armL: BELLY, mouth: 'grin', eyes: 'n', brow: 0.1, look: 0 });
        rings(540, 1065, lt, 3, 90, 330, lt > d0 ? 0.8 : 0, C.cyan, 14);
        if (lt > clean) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + lt * 1.2, r = 250 + Math.sin(lt * 4 + i) * 20; spark(540 + Math.cos(a) * r, 1065 + Math.sin(a) * r * 0.55, 0.9 + 0.2 * Math.sin(lt * 6 + i), lt * 2 + i, clamp((lt - clean) * 4)); }
        K.pill('വയർ ക്ലീനിങ്', 760, 600, 62, C.ink, C.white, lt > clean ? eob(seg(lt, clean, clean + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + d0, 'growl', { dur: 0.9, gain: 0.5 }); cue(st + clean, 'sparkle', { dur: 1.4 });
  }

  return { shots: S, cues: CUES };
}
