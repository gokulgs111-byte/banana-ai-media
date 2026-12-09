// KITCHEN / BEAT props for Mist videos (added 2026-12-09 for the Malayalam "ഒറ്റ അക്ഷരം മാറിയാൽ കറി കരിയും" chant video).
// Dark kitchen with a gas flame, a kadai that goes from curry to charcoal, shore at night, a shirt with a curry stain,
// a stage with light cones for chorus beats, falling letters, two-colour words. All original code art, no outlines.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rnd, TAU } from './lib.js';
import { M, glow, sky, rays, fog, mixHex } from './mist.js';

const fract = (v) => v - Math.floor(v);

/** soft drifting plume (steam: light, comp 'lighter' · smoke: dark grey, comp 'source-over') rising from (x, y) */
export function plume(x, y, t, { n = 14, rgb = '240,230,210', a = 0.16, h = 520, w = 90, r0 = 26, r1 = 95, speed = 0.16, seed = 7, comp = 'lighter', sway = 40 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = comp;
  for (let i = 0; i < n; i++) {
    const u = fract(t * speed + i / n + rnd(seed + i) * 0.3);
    const px = x + Math.sin(u * 5 + i * 1.7 + t * 0.8) * sway * u + (rnd(seed + i * 3) - 0.5) * w * u, py = y - u * h, r = lerp(r0, r1, u);
    const al = a * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.5);
    const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
  ctx.restore();
}

/** dark kitchen: shelf with jars, hanging ladles, warm bokeh, a counter whose top edge is at y = 1130. burn 0..1 turns the room cold and dim */
export function hearth(t, { burn = 0 } = {}) {
  const k = burn;
  sky([[0, mixHex('#04101a', '#05080b', k)], [0.5, mixHex('#0b1d26', '#0b0f12', k)], [1, mixHex('#12262f', '#0d1214', k)]]);
  glow(210, 360, 260, '255,180,90', 0.10 * (1 - k)); glow(880, 300, 300, '255,170,80', 0.08 * (1 - k)); glow(540, 700, 520, k > 0.5 ? '255,90,50' : '255,160,80', 0.07 + 0.08 * k);
  const sil = mixHex('#050d12', '#040608', k), rimc = `rgba(127,231,255,${0.16 * (1 - k * 0.5)})`;
  ctx.save();
  ctx.fillStyle = sil; ctx.fillRect(-40, 470, W + 80, 22); ctx.fillStyle = rimc; ctx.fillRect(-40, 468, W + 80, 3);
  [[110, 70, 110], [230, 54, 80], [335, 80, 130], [770, 66, 100], [870, 90, 140], [995, 60, 90]].forEach(([x, w, h]) => {
    ctx.fillStyle = sil; ctx.beginPath(); ctx.roundRect(x - w / 2, 470 - h, w, h, [w * 0.18, w * 0.18, 4, 4]); ctx.fill();
    ctx.fillRect(x - w * 0.36, 470 - h - 18, w * 0.72, 18); ctx.fillStyle = rimc; ctx.fillRect(x - w / 2, 470 - h + 8, 3, h - 16);
  });
  ctx.strokeStyle = sil; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-40, 214); ctx.lineTo(W + 40, 214); ctx.stroke();
  [[150, 150], [270, 110], [810, 140], [930, 100]].forEach(([x, len], i) => {
    ctx.strokeStyle = sil; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, 214); ctx.lineTo(x + Math.sin(t * 0.8 + i) * 2, 214 + len); ctx.stroke();
    ctx.fillStyle = sil; ctx.beginPath(); ctx.ellipse(x, 214 + len + 26, 30, 36, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = rimc; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, 214 + len + 26, 30, 36, 0, Math.PI * 0.6, Math.PI * 1.1); ctx.stroke();
  });
  ctx.fillStyle = mixHex('#08141a', '#05090c', k); ctx.fillRect(-40, 1130, W + 80, 900);
  ctx.fillStyle = `rgba(255,180,90,${0.35 * (1 - k * 0.6)})`; ctx.fillRect(-40, 1128, W + 80, 3);
  ctx.restore();
  fog(1120, t, { rgb: k > 0.5 ? '120,140,150' : '90,140,160', a: 0.10, h: 260 });
}

/** a kadai (cooking pot) on a gas flame. Rim centre (x, y), s scales (1 = 524 px wide). For the base to touch the counter use y = 1130 - 232 * s.
 *  burn 0 = bubbling curry with steam · 1 = black charcoal with embers and dark smoke. */
export function kadai(x, y, s, t, { burn = 0, steam = 1, flame = 1, a = 1 } = {}) {
  if (a <= 0) return;
  const hot = burn > 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  glow(0, 150, 440, hot ? '255,80,40' : '255,170,80', (hot ? 0.20 : 0.26) * flame);
  const g = ctx.createLinearGradient(-262, 0, 262, 0); g.addColorStop(0, '#0e191f'); g.addColorStop(0.3, '#22333b'); g.addColorStop(0.7, '#101b21'); g.addColorStop(1, '#060b0e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-262, 0); ctx.bezierCurveTo(-262, 150, -150, 234, 0, 234); ctx.bezierCurveTo(150, 234, 262, 150, 262, 0); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 13; i++) {                                   // gas flame licking the underside of the pot
    const fx = (i - 6) * 19, edge = 1 - Math.abs(i - 6) / 7, fh = (34 + 46 * rnd(i + 3)) * (0.6 + 0.6 * edge) * (1 + 0.3 * Math.sin(t * 9 + i * 2.1)) * (0.7 + 0.5 * flame) * (hot ? 1.3 : 1);
    const g2 = ctx.createLinearGradient(0, 238, 0, 238 - fh);
    g2.addColorStop(0, hot ? 'rgba(255,130,70,0)' : 'rgba(150,235,255,0)'); g2.addColorStop(0.14, hot ? 'rgba(255,130,70,0.95)' : 'rgba(150,235,255,0.95)'); g2.addColorStop(0.4, hot ? 'rgba(255,90,40,0.75)' : 'rgba(255,200,120,0.8)'); g2.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(fx - 11, 238); ctx.quadraticCurveTo(fx - 10, 238 - fh * 0.6, fx, 238 - fh); ctx.quadraticCurveTo(fx + 10, 238 - fh * 0.6, fx + 11, 238); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = `rgba(255,190,110,${0.6 * (1 - 0.65 * burn)})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-258, 20); ctx.bezierCurveTo(-250, 140, -160, 222, -40, 232); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.fillStyle = '#0a1317'; ctx.beginPath(); ctx.roundRect(sd * 262 - (sd < 0 ? 44 : 0), -14, 44, 28, 12); ctx.fill(); }
  ctx.fillStyle = '#0a1317'; ctx.beginPath(); ctx.ellipse(0, 0, 264, 52, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(255,214,150,${0.45 * (1 - 0.6 * burn)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -2, 262, 50, 0, Math.PI * 1.02, Math.PI * 1.55); ctx.stroke();
  const cg = ctx.createRadialGradient(-30, -6, 20, 0, 0, 250); cg.addColorStop(0, mixHex('#f0903a', '#17171a', burn)); cg.addColorStop(0.6, mixHex('#d8641f', '#0c0c0e', burn)); cg.addColorStop(1, mixHex('#9a3412', '#050506', burn));
  ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(0, 4, 240, 41, 0, 0, TAU); ctx.fill();
  if (burn < 0.95) {                                               // bubbles + oily sheen on the curry
    ctx.save(); ctx.globalAlpha *= 1 - burn;
    for (let i = 0; i < 9; i++) {
      const ph = fract(t * (0.5 + 0.4 * rnd(i)) + rnd(i + 9)), bx = (rnd(i + 20) - 0.5) * 380, by = (rnd(i + 40) - 0.5) * 36 + 4, r = 5 + 12 * rnd(i + 60) * Math.sin(Math.PI * ph);
      ctx.strokeStyle = 'rgba(255,224,170,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(bx, by, r * 1.5, r * 0.55, 0, 0, TAU); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,220,150,0.18)'; ctx.beginPath(); ctx.ellipse(-70, -8, 90, 9, -0.05, 0, TAU); ctx.fill(); ctx.restore();
  }
  if (burn > 0.05) {                                               // glowing embers on the black surface
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const ex = (rnd(i + 80) - 0.5) * 430, ey = (rnd(i + 120) - 0.5) * 56 + 4, f = 0.45 + 0.55 * Math.sin(t * (3 + rnd(i) * 5) + i * 3);
      ctx.fillStyle = `rgba(255,${100 + 80 * rnd(i + 5) | 0},50,${burn * clamp(f, 0, 1) * 0.9})`; ctx.beginPath(); ctx.arc(ex, ey, 3 + 4 * rnd(i + 7), 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
  if (steam > 0 && burn < 0.8) plume(x, y - 14 * s, t, { n: 12, rgb: '255,236,205', a: 0.20 * steam * (1 - burn / 0.8), h: 560 * s, w: 110 * s, r0: 24 * s, r1: 100 * s, seed: 9, sway: 46 * s });
  if (burn > 0.15) plume(x, y - 10 * s, t, { n: 16, rgb: '86,96,104', a: 0.42 * burn, h: 720 * s, w: 160 * s, r0: 30 * s, r1: 150 * s, speed: 0.12, seed: 21, comp: 'source-over', sway: 70 * s });
}

function palm(x, y, h, t, { lean = 0.1, seed = 1, col = '#03080b', rim = 'rgba(127,231,255,0.18)' } = {}) {
  const tx = x + lean * h, ty = y - h, cx = x - lean * h * 0.4, cy = y - h * 0.55;
  ctx.save(); ctx.fillStyle = col;
  const bw = 34, tw = 15, N = 14, L = [], R = [];
  for (let i = 0; i <= N; i++) { const u = i / N, px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * tx, py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * ty, w = lerp(bw, tw, u); L.push([px - w, py]); R.push([px + w, py]); }
  ctx.beginPath(); ctx.moveTo(...L[0]); L.forEach((p) => ctx.lineTo(...p)); R.reverse().forEach((p) => ctx.lineTo(...p)); ctx.closePath(); ctx.fill();
  const Lf = h * 0.46;
  for (let i = 0; i < 9; i++) {
    const th = -Math.PI * (0.98 - i * 0.12) + Math.sin(t * 0.9 + i + seed) * 0.045, ex = tx + Math.cos(th) * Lf, ey = ty + Math.sin(th) * Lf + Lf * 0.38;
    const mx = tx + Math.cos(th) * Lf * 0.55, my = ty + Math.sin(th) * Lf * 0.55 - Lf * 0.1;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(mx, my - 16, ex, ey); ctx.quadraticCurveTo(mx, my + 24, tx, ty); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(tx, ty + 6, 24, 0, TAU); ctx.fill(); ctx.restore();
}

/** a night shore: moon, stars, sea with moon glitter, wet sand with foam, palms. The camera should look at y 300-1250. */
export function shore(t, { a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  sky([[0, '#030a12'], [0.34, '#0a2230'], [0.5, '#0f3342'], [1, '#071419']]);
  for (let i = 0; i < 46; i++) { const f = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + rnd(i) * 1.2) + i)); ctx.fillStyle = `rgba(255,244,220,${0.55 * f})`; ctx.beginPath(); ctx.arc(rnd(i + 3) * W, 40 + rnd(i + 9) * 560, 1.2 + 1.8 * rnd(i + 5), 0, TAU); ctx.fill(); }
  glow(890, 300, 420, '190,220,255', 0.30);
  const mg = ctx.createRadialGradient(890, 300, 8, 890, 300, 92); mg.addColorStop(0, '#fffbe8'); mg.addColorStop(1, '#cfe0ee'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(890, 300, 90, 0, TAU); ctx.fill();
  ctx.fillStyle = '#071b26'; ctx.fillRect(-40, 780, W + 80, 700);
  for (let j = 0; j < 20; j++) {
    const yy = 790 + j * j * 1.15 + j * 8, amp = 3 + j * 0.9, al = 0.05 + j * 0.006;
    ctx.strokeStyle = `rgba(150,215,240,${al})`; ctx.lineWidth = 2 + j * 0.25; ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 24) { const y = yy + Math.sin(x * 0.012 + t * (0.8 + j * 0.05) + j) * amp; x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 22; j++) { const yy = 800 + j * j * 0.95 + j * 6, wd = 20 + j * 7 + Math.sin(t * 2 + j) * 10; ctx.fillStyle = `rgba(230,240,255,${0.10 + 0.08 * Math.sin(t * 3 + j * 1.7)})`; ctx.fillRect(890 - wd / 2 + Math.sin(t + j) * 8, yy, wd, 3 + j * 0.2); }
  ctx.restore();
  const fy = 1210 + Math.sin(t * 0.9) * 10;
  ctx.fillStyle = '#0c1c1f'; ctx.beginPath(); ctx.moveTo(-40, fy + 30); ctx.bezierCurveTo(260, fy - 60, 700, fy + 40, 1120, fy - 40); ctx.lineTo(1120, 1500); ctx.lineTo(-40, 1500); ctx.fill();
  ctx.strokeStyle = 'rgba(225,242,255,0.55)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, fy + 30); ctx.bezierCurveTo(260, fy - 60, 700, fy + 40, 1120, fy - 40); ctx.stroke();
  ctx.strokeStyle = 'rgba(225,242,255,0.22)'; ctx.lineWidth = 14; ctx.stroke();
  palm(120, 1330, 820, t, { lean: 0.16, seed: 1 }); palm(965, 1290, 600, t, { lean: -0.12, seed: 4 });
  ctx.restore();
}

/** a shirt on a hanger with a curry drop and a stain. stain 0..1 grows the blot, drop 0..1 is the falling drop (-1 hides it) */
export function shirt(x, y, s, t, { stain = 0, drop = -1, a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  const sway = Math.sin(t * 1.1) * 0.012; ctx.rotate(sway);
  ctx.strokeStyle = '#1a2a31'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -330); ctx.lineTo(0, -366); ctx.arc(0, -392, 26, Math.PI * 0.5, Math.PI * 2.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-170, -258); ctx.lineTo(0, -330); ctx.lineTo(170, -258); ctx.stroke();
  const P = [[-70, -262], [-150, -250], [-300, -150], [-250, -60], [-172, -108], [-165, 285], [165, 285], [172, -108], [250, -60], [300, -150], [150, -250], [70, -262]];
  const g = ctx.createLinearGradient(-300, 0, 300, 0); g.addColorStop(0, '#2c4651'); g.addColorStop(0.5, '#1c323c'); g.addColorStop(1, '#0f1f27');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...P[0]); for (let i = 1; i < 6; i++) ctx.lineTo(...P[i]); ctx.lineTo(-165, 285); ctx.lineTo(165, 285); for (let i = 7; i < 12; i++) ctx.lineTo(...P[i]);
  ctx.quadraticCurveTo(0, -190, -70, -262); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(127,231,255,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-150, -250); ctx.lineTo(-300, -150); ctx.lineTo(-250, -60); ctx.lineTo(-172, -108); ctx.lineTo(-165, 285); ctx.stroke();
  ctx.fillStyle = '#0a141a'; ctx.beginPath(); ctx.ellipse(0, -258, 72, 40, 0, 0, Math.PI); ctx.fill();
  if (stain > 0.001) {
    const R = 150 * eo(clamp(stain)), cx = 50, cy = 30, n = 26, pts = [];
    for (let i = 0; i < n; i++) { const th = i / n * TAU, rr = R * (0.72 + 0.34 * rnd(i + 31) + 0.16 * Math.sin(th * 3)); pts.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.9]); }
    const path = () => { ctx.beginPath(); pts.forEach(([px, py], i) => { const q = pts[(i + 1) % n], mx = (px + q[0]) / 2, my = (py + q[1]) / 2; i === 0 ? ctx.moveTo(mx, my) : ctx.quadraticCurveTo(px, py, mx, my); }); ctx.closePath(); };
    path(); const sg = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(R, 10)); sg.addColorStop(0, 'rgba(70,30,8,0.96)'); sg.addColorStop(0.7, 'rgba(120,56,14,0.94)'); sg.addColorStop(1, 'rgba(160,84,22,0.9)'); ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = 'rgba(30,12,4,0.8)'; ctx.lineWidth = 6; ctx.stroke(); glow(cx, cy, R * 1.6, '255,150,60', 0.14 * clamp(stain));
  }
  if (drop >= 0 && drop < 1) {
    const dy = lerp(-250, 20, drop * drop), dx = 50; glow(dx, dy, 60, '255,170,70', 0.5);
    ctx.fillStyle = '#e0782a'; ctx.beginPath(); ctx.moveTo(dx, dy - 34); ctx.quadraticCurveTo(dx + 22, dy + 4, dx, dy + 20); ctx.quadraticCurveTo(dx - 22, dy + 4, dx, dy - 34); ctx.fill();
  }
  ctx.restore();
}

/** a word in two colours: `left` in cream, `right` (the letter that matters) glowing. Centred at (x, y). */
export function pairWord(left, right, x, y, size, { lc = M.cream, rc = M.amber, rgb = '255,180,90', a = 1, sc = 1, rot = 0, shake = 0, split = 0, weight = 700, ts = 0 } = {}) {
  if (a <= 0) return;
  const fr = Math.floor(ts * 30);
  ctx.save(); ctx.translate(x + (shake ? (rnd(fr * 3 + 1) - 0.5) * shake : 0), y + (shake ? (rnd(fr * 3 + 2) - 0.5) * shake : 0)); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
  ctx.font = `${weight} ${size}px MistSerif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.letterSpacing = '0px';
  const wl = ctx.measureText(left).width, wr = ctx.measureText(right).width, x0 = -(wl + wr) / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 24; ctx.fillStyle = lc; ctx.fillText(left, x0 - split, 0);
  ctx.shadowColor = `rgba(${rgb},0.95)`; ctx.shadowBlur = 54; ctx.fillStyle = rc; ctx.fillText(right, x0 + wl + split, 0); ctx.shadowBlur = 14; ctx.fillText(right, x0 + wl + split, 0);
  ctx.restore();
}

/** one big glowing letter with a soft ring behind it */
export function glyph(ch, x, y, size, { rgb = '255,180,90', fill = M.amberHi, a = 1, sc = 1, rot = 0, ring = 0.5 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha *= a;
  glow(0, 0, size * 1.1, rgb, 0.30 * a);
  if (ring > 0) { ctx.strokeStyle = `rgba(${rgb},${ring})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, size * 0.68, 0, TAU); ctx.stroke(); }
  ctx.font = `700 ${size}px MistSerif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '0px';
  ctx.shadowColor = `rgba(${rgb},0.95)`; ctx.shadowBlur = 50; ctx.fillStyle = fill; ctx.fillText(ch, 0, 0); ctx.shadowBlur = 12; ctx.fillText(ch, 0, 0);
  ctx.restore();
}

/** a chorus stage: dark teal, two crossing light cones (colour per side), floor glow that thumps with `pulse` (0..1, use kick(t)) */
export function stage(t, { pulse = 0, rgbL = '127,231,255', rgbR = '255,180,90', floor = '255,180,90', base = 0, eq = true } = {}) {
  sky([[0, mixHex('#03080e', '#07090c', base)], [0.5, mixHex('#0a1e29', '#10171b', base)], [1, '#071217']]);
  rays(160, -60, t, { n: 6, spread: 0.6, len: 2300, rgb: rgbL, a: 0.15 + 0.16 * pulse, aim: Math.PI / 2 + 0.30 + Math.sin(t * 0.8) * 0.22, seed: 3 });
  rays(920, -60, t, { n: 6, spread: 0.6, len: 2300, rgb: rgbR, a: 0.15 + 0.16 * pulse, aim: Math.PI / 2 - 0.30 - Math.sin(t * 0.8) * 0.22, seed: 8 });
  glow(540, 1240, 800, floor, 0.22 + 0.2 * pulse);
  fog(1180, t, { rgb: '90,140,160', a: 0.10, h: 300 });
  if (eq) {                                                         // equaliser bars that jump on the beat (stay above the caption zone)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const n = 30, bw = 26, gap = 8, x0 = (W - n * (bw + gap) + gap) / 2;
    for (let i = 0; i < n; i++) {
      const wob = 0.5 + 0.5 * Math.sin(t * 9 + i * 1.7 + rnd(i) * 6), h = 14 + 150 * (0.25 + 0.75 * wob) * (0.35 + 0.65 * pulse), u = i / (n - 1);
      const c = `${Math.round(lerp(255, 127, u))},${Math.round(lerp(180, 231, u))},${Math.round(lerp(90, 255, u))}`;
      const g = ctx.createLinearGradient(0, 1228, 0, 1228 - h); g.addColorStop(0, `rgba(${c},0.55)`); g.addColorStop(1, `rgba(${c},0.05)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0 + i * (bw + gap), 1228 - h, bw, h, 8); ctx.fill();
    }
    ctx.restore();
  }
}

/** glowing letters falling behind the action (y 100 to 1200 only, so captions stay clear) */
export function letterRain(t, { chars = ['റ', 'ര'], n = 22, a = 0.5, size = 130, seed = 5, speed = 1, rgbA = '255,180,90', rgbB = '127,231,255' } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '0px';
  for (let i = 0; i < n; i++) {
    const sp = (240 + rnd(seed + i) * 240) * speed, ph = rnd(seed + i * 7) * 1100, y = 100 + ((t * sp + ph) % 1100), x = rnd(seed + i * 3) * W + Math.sin(t + i) * 30;
    const ch = chars[i % chars.length], col = i % chars.length === 0 ? rgbA : rgbB, fs = size * (0.55 + rnd(seed + i * 5) * 0.9);
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.4 + i) * 0.5);
    ctx.globalAlpha = a * (0.3 + 0.7 * rnd(seed + i * 11)) * Math.min(1, (y - 100) / 120, (1200 - y) / 160); ctx.font = `700 ${fs}px MistSerif`;
    ctx.shadowColor = `rgba(${col},0.9)`; ctx.shadowBlur = 26; ctx.fillStyle = `rgb(${col})`; ctx.fillText(ch, 0, 0); ctx.restore();
  }
  ctx.restore();
}

/** a bun and a saree drape on a K.person silhouette so it reads as Amma (same feet position, scale and rim as K.person) */
export function ammaDetails({ x, y, s, rim = '#FF9060', rimDir = 1, body = '#060b0f', t = 0, breathe = 0 }) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const draw = (col, dx, dy) => {
    ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(-52, -684 + Math.sin(t * 1.6) * breathe, 34, 0, TAU); ctx.fill();               // bun
    ctx.beginPath(); ctx.moveTo(-72, -548); ctx.quadraticCurveTo(10, -470, 74, -330); ctx.lineTo(112, -330); ctx.quadraticCurveTo(46, -500, -20, -566); ctx.closePath(); ctx.fill();   // pallu across the chest
    ctx.beginPath(); ctx.moveTo(-64, -330); ctx.lineTo(64, -330); ctx.lineTo(96, -34); ctx.lineTo(-96, -34); ctx.closePath(); ctx.fill();         // saree skirt over the legs
    ctx.restore();
  };
  draw(rim, rimDir * 6, -4); draw(body, 0, 0); ctx.restore();
}

/** a phone held in front of a K.person (hands near the chest): cyan screen glow lighting the head. Feet at (x, y), scale s. */
export function phone(x, y, s, t, { a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  glow(30, -470, 260, '127,231,255', 0.34); glow(10, -640, 190, '127,231,255', 0.18);
  ctx.fillStyle = '#0a1418'; ctx.beginPath(); ctx.roundRect(-4, -520, 70, 116, 12); ctx.fill();
  const g = ctx.createLinearGradient(0, -510, 0, -414); g.addColorStop(0, '#b9f3ff'); g.addColorStop(1, '#4fb8d6'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(2, -513, 58, 102, 8); ctx.fill();
  ctx.fillStyle = 'rgba(8,30,40,0.55)'; for (let i = 0; i < 4; i++) ctx.fillRect(10, -498 + i * 22 + (Math.sin(t * 3 + i) > 0.7 ? 2 : 0), 42 - (i % 2) * 14, 8);
  ctx.restore();
}

/** an "is not equal" sign drawn with shapes (the font may not have the glyph) */
export function notEqual(x, y, size, { rgb = '255,236,200', a = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.strokeStyle = `rgb(${rgb})`; ctx.lineWidth = size * 0.1; ctx.lineCap = 'round'; ctx.shadowColor = `rgba(${rgb},0.9)`; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.moveTo(-size * 0.4, -size * 0.18); ctx.lineTo(size * 0.4, -size * 0.18); ctx.moveTo(-size * 0.4, size * 0.18); ctx.lineTo(size * 0.4, size * 0.18); ctx.moveTo(size * 0.22, -size * 0.46); ctx.lineTo(-size * 0.22, size * 0.46); ctx.stroke();
  ctx.restore();
}
