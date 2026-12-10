// 2D effects drawn over the 3D frame, all pure functions of film time (no state), all in the Tirumala palette.
// Draw them after blit() and before the captions (main.js draws captions last).
//
//   motes(t, o)            soft golden dust drifting up through the light           petals(t, o)     marigold petals tumbling down
//   rays2d(t, o)           slow light shafts from the top corner                    coinRain(t, o)   gold coins falling and spinning
//   embers(t, o)           rising sparks (night / lamps)                            strands(t, o)    hair strands floating up with glints
//   impact(k, x, y, r)     comic hit burst with ink outline (k 0..1)                speedLines(t, k, o)   radial rush lines
//   popMark(k, x, y, ch)   a "?" or "!" that pops over a head                       anger(t, x, y, k)  steam puffs and a throbbing vein mark
//   lockFly(k, a, b)       a lock of hair arcing from point a to point b            drops(t, x, y, k)   white milk drops
//   flash(a)               white flash                                              vignette(a)       soft dark corners
//   tint(col, a)           colour wash (red for rage, gold for glow)
//
// Information graphics and weather (the Toon-Puranas look). k = seconds since the shot began unless noted:
//   stamp(k, text, o)      gold pop-in stamp for time and place ("21 DAYS", "JUNE 17, 2013")      labelCard(k, text, o)   dark label card ("CLOSES FIRST")
//   soundIcon(t, kind, x, y, o)   note with arcs ('waves') or crossed-out note ('muted')           counter(k, n, x, y, o)  number over a rising dotted beam
//   routeMap(k01, stops, o)       parchment map; k01 0..1 draws the dotted route town to town     rain(t, o) / snow(t, o)  weather layers
//   lightning(k01, x, o)          bolt and white flash (k01 0..1)                                  ripples(t, o)            splash rings on the ground
import { ctx, W, H, TAU, clamp, lerp, eo, eob, rnd } from './lib.js';
import { sparkleStar } from './myth.js';

const INK = '#16081F';
const cycle = (v, n) => ((v % n) + n) % n;

export function motes(t, { n = 34, col = '255,226,140', size = [2, 7], speed = 38, sway = 46, seed = 1, alpha = 0.85 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const r = (k) => rnd(seed * 97 + i * 7.31 + k), s = size[0] + r(1) * (size[1] - size[0]), v = speed * (0.5 + r(2));
    const y = H + 40 - cycle(r(3) * (H + 80) + t * v, H + 80), x = r(4) * W + Math.sin(t * (0.5 + r(5)) + r(6) * 6) * sway;
    const tw = 0.55 + 0.45 * Math.sin(t * (2 + r(7) * 3) + r(8) * 6);
    const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3); g.addColorStop(0, `rgba(${col},${alpha * tw})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

export function petals(t, { n = 14, cols = ['#FF9A1F', '#F27B9A', '#FFD76A'], speed = 150, size = [16, 30], seed = 3, alpha = 0.95, from = 'top' } = {}) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const r = (k) => rnd(seed * 53 + i * 5.77 + k), s = size[0] + r(1) * (size[1] - size[0]), v = speed * (0.6 + r(2) * 0.8);
    const y = -60 + cycle(r(3) * (H + 120) + t * v, H + 120), x = r(4) * W + Math.sin(t * (0.8 + r(5)) + r(6) * 6) * 90 + (y * 0.12);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + r(7) * 2) * (r(8) > 0.5 ? 1 : -1) + r(9) * 6); ctx.scale(1, 0.55 + 0.45 * Math.sin(t * (2 + r(10) * 2) + r(11) * 6));
    ctx.globalAlpha = alpha; ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.8, -s * 0.2, 0, s); ctx.quadraticCurveTo(-s * 0.8, -s * 0.2, 0, -s); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

export function embers(t, o = {}) { motes(t, { n: 22, col: '255,170,70', size: [2, 5], speed: 90, sway: 30, seed: 9, alpha: 0.9, ...o }); }

export function rays2d(t, { a = 0.16, n = 5, x = 1000, y = -120 } = {}) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = Math.PI * (0.62 + i * 0.075) + Math.sin(t * 0.3 + i) * 0.03, w = 90 + i * 28, L = 2600;
    const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.addColorStop(0, `rgba(255,226,150,${a * (0.7 + 0.3 * Math.sin(t * 0.8 + i * 2))})`); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang - 0.03) * L + w, y + Math.sin(ang - 0.03) * L); ctx.lineTo(x + Math.cos(ang + 0.03) * L - w, y + Math.sin(ang + 0.03) * L); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function coinRain(t, { n = 22, speed = 520, seed = 5, k = 1 } = {}) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const r = (q) => rnd(seed * 31 + i * 3.9 + q), s = 26 + r(1) * 22, y = -80 + cycle(r(2) * (H + 160) + t * speed * (0.7 + r(3) * 0.6), H + 160), x = r(4) * W;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(x, y); const w = Math.abs(Math.cos(t * (4 + r(5) * 4) + r(6) * 6)) * s + 3;
    ctx.fillStyle = '#F5A81B'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, w, s, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#FFD76A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.6, s * 0.7, 0, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** hair strands drifting up and glinting: curved ink lines with a sparkle at the tip */
export function strands(t, { n = 12, seed = 7, k = 1, x0 = 140, x1 = 940, y0 = 1500, rise = 900 } = {}) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r = (q) => rnd(seed * 41 + i * 2.7 + q), u = cycle(t * (0.25 + r(1) * 0.2) + r(2), 1), x = lerp(x0, x1, r(3)) + Math.sin(u * 5 + r(4) * 6) * 40, y = y0 - u * rise * (0.7 + r(5) * 0.5), len = 110 + r(6) * 90;
    const a = Math.sin(u * Math.PI) * k; ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 40, y - len * 0.3, x - 40, y - len * 0.7, x + 14, y - len); ctx.stroke();
    ctx.strokeStyle = '#3A2A55'; ctx.lineWidth = 3; ctx.stroke();
    if (r(7) > 0.4) sparkleStar(ctx, x + 14, y - len, 22 + 14 * Math.sin(t * 6 + i), t * 2 + i, a);
  }
  ctx.restore();
}

export function impact(k, x, y, r = 260) {
  if (k <= 0 || k >= 1) return; const e = eo(clamp(k * 2.2)), a = 1 - clamp((k - 0.45) / 0.55), R = r * (0.5 + 0.7 * e);
  ctx.save(); ctx.translate(x, y); ctx.rotate(k * 0.4); ctx.globalAlpha = a;
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath(); const N = 14; for (let i = 0; i < N * 2; i++) { const ang = (i / (N * 2)) * TAU, rr = i % 2 ? R * 0.52 : R * (pass ? 0.8 : 1); ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } ctx.closePath();
    ctx.fillStyle = pass ? '#FFFFFF' : '#FFD93B'; ctx.strokeStyle = INK; ctx.lineWidth = pass ? 0 : 10; ctx.fill(); if (!pass) ctx.stroke();
  }
  ctx.restore();
}

export function speedLines(t, k = 1, { n = 26, cx = W / 2, cy = H * 0.45, inner = 380, col = '255,255,255' } = {}) {
  if (k <= 0) return; ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * TAU + rnd(i) * 0.2, r0 = inner + rnd(i * 3 + Math.floor(t * 24)) * 160, r1 = r0 + 300 + rnd(i * 7) * 400;
    ctx.strokeStyle = `rgba(${col},${0.55 * k})`; ctx.lineWidth = 5 + rnd(i * 5) * 9; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.stroke();
  }
  ctx.restore();
}

/** a "?" or "!" bubble that pops with overshoot, wobbles, then shrinks away. k = 0..1 across its life */
export function popMark(k, x, y, ch = '?', col = '#FFD93B') {
  if (k <= 0 || k >= 1) return; const s = Math.max(0.01, eob(clamp(k * 4))) * (1 - clamp((k - 0.8) / 0.2));
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(k * 18) * 0.12 * (1 - k)); ctx.scale(s, s);
  ctx.font = '900 190px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.strokeText(ch, 0, 0); ctx.fillStyle = col; ctx.fillText(ch, 0, 0); ctx.restore();
}

export function anger(t, x, y, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 3; i++) { const u = cycle(t * 1.6 + i / 3, 1), r = 18 + u * 40; ctx.globalAlpha = (1 - u) * 0.9 * k; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc((i - 1) * 90 + Math.sin(u * 6 + i) * 16, -u * 150, r, 0, TAU); ctx.fill(); ctx.stroke(); }
  const th = 1 + 0.18 * Math.sin(t * 22); ctx.globalAlpha = k; ctx.translate(120, -40); ctx.scale(th, th); ctx.strokeStyle = INK; ctx.lineWidth = 22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-40, -40); ctx.quadraticCurveTo(-4, -14, -4, -4); ctx.moveTo(40, -40); ctx.quadraticCurveTo(4, -14, 4, -4); ctx.moveTo(-40, 40); ctx.quadraticCurveTo(-4, 14, -4, 4); ctx.moveTo(40, 40); ctx.quadraticCurveTo(4, 14, 4, 4); ctx.stroke();
  ctx.strokeStyle = '#D8132B'; ctx.lineWidth = 11; ctx.stroke(); ctx.restore();
}

export function lockFly(k, a, b, { arc = 260 } = {}) {
  if (k <= 0 || k >= 1) return; const e = k * k * (3 - 2 * k), x = lerp(a.x, b.x, e), y = lerp(a.y, b.y, e) - Math.sin(e * Math.PI) * arc, ang = -0.6 + e * 1.4;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(30, -30, -30, 20, 0, 70); ctx.stroke();
  ctx.strokeStyle = '#3A2A55'; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = '#6A5A8A'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, -56); ctx.bezierCurveTo(22, -26, -22, 16, -2, 52); ctx.stroke(); ctx.restore();
  sparkleStar(ctx, x + 40, y - 70, 40 + 20 * Math.sin(k * 30), k * 9, 1);
}

export function drops(t, x, y, k = 1, { n = 7 } = {}) {
  ctx.save();
  for (let i = 0; i < n; i++) { const u = cycle(t * 1.7 + i / n, 1), dx = (rnd(i) - 0.5) * 60; ctx.globalAlpha = Math.sin(u * Math.PI) * k; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x + dx, y + u * 220, 11, 17, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

export const flash = (a) => { if (a > 0.01) { ctx.save(); ctx.fillStyle = `rgba(255,255,255,${Math.min(1, a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
export const tint = (col, a) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
export function vignette(a = 0.3) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(20,6,26,0)'); g.addColorStop(1, `rgba(20,6,26,${a})`);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ── information graphics seen in the four "Toon Puranas" reference shorts ───────────────────────────────────────────────
//   stamp(k, text, o)        big gold pop-in text:  "21 DAYS", "DAY 14", "JUNE 17, 2013", "3,680 M", "6 MONTHS"   (k = seconds since it appeared)
//   labelCard(k, text, o)    small dark plate with gold text over a place or a rule ("CLOSES FIRST", "DOLESHWAR")
//   soundIcon(t, kind, x, y) kind 'waves' (a sound heard behind a door) or 'muted' (a note with a red slash: silence)
//   counter(k, n, x, y)      big numeral with a dotted light column rising from it (1, 2, 3 above the mountains)
//   rain(t, o) snow(t, o)    weather particle layers;   lightning(k, x)   a bolt with a flash;   ripples(t, o)   splash rings on water
//   routeMap(k, stops, o)    parchment map card, a dotted red route that draws itself stop to stop with a travelling gold dot
export function stamp(k, text, { x = W / 2, y = 260, size = 120, col = '#FFD93B', out = 1 } = {}) {
  if (k <= 0 || out <= 0) return; const s = (0.55 + 0.45 * eob(clamp(k / 0.35))) * (0.8 + 0.2 * out), a = clamp(k / 0.12) * out;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.font = `900 ${size}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.2; ctx.strokeStyle = INK; ctx.strokeText(text, 0, 6); ctx.lineWidth = size * 0.1; ctx.strokeStyle = '#7A4A00'; ctx.strokeText(text, 0, 0);
  const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, '#FFF2A8'); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillText(text, 0, 0); ctx.restore();
}

export function labelCard(k, text, { x = W / 2, y = 330, size = 52, out = 1 } = {}) {
  if (k <= 0 || out <= 0) return; const s = eob(clamp(k / 0.3)), a = clamp(k / 0.1) * out; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width + 70, h = size + 36;
  ctx.fillStyle = 'rgba(22,8,31,0.82)'; ctx.strokeStyle = '#FFD93B'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFD93B'; ctx.fillText(text, 0, 3); ctx.restore();
}

export function soundIcon(t, kind = 'waves', x = W / 2, y = 560, { size = 150, k = 1 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); const s = eob(clamp(k * 4)); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const note = () => { ctx.beginPath(); ctx.ellipse(-size * 0.22, size * 0.25, size * 0.2, size * 0.15, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-size * 0.05, size * 0.2); ctx.lineTo(-size * 0.05, -size * 0.4); ctx.quadraticCurveTo(size * 0.2, -size * 0.3, size * 0.2, -size * 0.1); ctx.lineWidth = size * 0.09; ctx.stroke(); };
  ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#FFFFFF'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 14; note(); ctx.shadowBlur = 0;
  if (kind === 'waves') for (let i = 0; i < 3; i++) { const u = cycle(t * 1.4 - i * 0.3, 1); ctx.globalAlpha = (1 - u) * 0.95; ctx.lineWidth = size * 0.07; ctx.beginPath(); ctx.arc(size * 0.12, 0, size * (0.34 + 0.28 * u + i * 0.12), -0.7, 0.7); ctx.stroke(); }
  else { ctx.globalAlpha = 1; ctx.strokeStyle = '#E02020'; ctx.lineWidth = size * 0.12; ctx.beginPath(); ctx.moveTo(-size * 0.5, -size * 0.5); ctx.lineTo(size * 0.5, size * 0.5); ctx.stroke(); }
  ctx.restore();
}

export function counter(k, n, x, y, { size = 150, beam = 420 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 9; i++) { const u = clamp(k * 3 - i * 0.12); ctx.globalAlpha = u * (1 - i / 10); ctx.fillStyle = '#FFE9A0'; ctx.beginPath(); ctx.arc(Math.sin(i) * 4, 70 + i * (beam / 9), 11 - i * 0.7, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore(); stamp(k, String(n), { x, y, size });
}

export function rain(t, { n = 120, angle = 0.22, speed = 1900, a = 0.55, seed = 11, k = 1 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.strokeStyle = `rgba(235,242,255,${a * k})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const r = (j) => rnd(seed * 31 + i * 5.17 + j), len = 60 + r(1) * 80, u = cycle(t * (speed / (H + 200)) * (0.8 + r(2) * 0.5) + r(3), 1), y = -100 + u * (H + 200), x = r(4) * (W + 300) - 150 + y * angle; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len * angle, y + len); ctx.stroke(); }
  ctx.restore();
}

export function snow(t, { n = 70, a = 0.9, seed = 13, k = 1 } = {}) {
  if (k <= 0) return; ctx.save(); ctx.fillStyle = `rgba(255,255,255,${a * k})`;
  for (let i = 0; i < n; i++) { const r = (j) => rnd(seed * 17 + i * 3.9 + j), s = 3 + r(1) * 7, u = cycle(t * (0.05 + r(2) * 0.09) + r(3), 1), y = -20 + u * (H + 40), x = r(4) * W + Math.sin(t * (0.6 + r(5)) + r(6) * 6) * 50; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill(); }
  ctx.restore();
}

export function lightning(k, x = 760, { a = 1 } = {}) {
  if (k <= 0 || k >= 1) return; const on = k < 0.18 || (k > 0.3 && k < 0.42); flash((on ? 0.55 : 0) * a * (1 - k));
  ctx.save(); ctx.globalAlpha = (1 - k) * a; ctx.strokeStyle = '#FFF6B0'; ctx.shadowColor = '#FFE45C'; ctx.shadowBlur = 30; ctx.lineWidth = 12; ctx.lineJoin = 'miter'; ctx.beginPath(); let px = x, py = -20; ctx.moveTo(px, py);
  for (let i = 0; i < 9; i++) { px += (rnd(i * 3.7 + Math.floor(x)) - 0.5) * 150; py += 140 + rnd(i * 1.3) * 60; ctx.lineTo(px, py); } ctx.stroke(); ctx.restore();
}

export function ripples(t, { n = 7, y0 = 1180, y1 = 1500, seed = 4, a = 0.9 } = {}) {
  ctx.save(); ctx.strokeStyle = `rgba(240,248,255,${a})`; ctx.lineWidth = 4;
  for (let i = 0; i < n; i++) { const r = (j) => rnd(seed * 13 + i * 2.3 + j), u = cycle(t * (0.8 + r(1)) + r(2), 1), x = 80 + r(3) * (W - 160), y = y0 + r(4) * (y1 - y0), w = 20 + u * 70 * (0.6 + y / H); ctx.globalAlpha = (1 - u) * a; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.28, 0, 0, TAU); ctx.stroke(); }
  ctx.restore();
}

export function routeMap(k, stops, { title = '', x = 70, y = 190, w = W - 140, h = 1000, dot = '#C21E2E' } = {}) {
  // stops: [{ name, x, y }] in 0..1 inside the card; the route draws stop to stop as k goes 0..1
  if (k <= 0) return; const a = clamp(k / 0.08) * (1 - clamp((k - 0.96) / 0.04)); ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = '#EFE0B4'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(x, y, w, h, 28); ctx.fill(); ctx.stroke(); ctx.clip();
  ctx.fillStyle = '#A9B8C9'; ctx.beginPath(); ctx.moveTo(x, y + 150); for (let i = 0; i <= 6; i++) { ctx.lineTo(x + (i + 0.5) * w / 6.5, y + 50 + (i % 2) * 70); ctx.lineTo(x + (i + 1) * w / 6.5, y + 150); } ctx.lineTo(x + w, y); ctx.lineTo(x, y); ctx.fill();
  ctx.fillStyle = 'rgba(160,190,150,0.5)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(x + w * (0.25 + 0.5 * (i % 2)), y + 260 + i * 130, 220, 60, 0, 0, TAU); ctx.fill(); }
  const P = stops.map((s) => ({ ...s, px: x + s.x * w, py: y + s.y * h })), seg = P.length - 1, pos = clamp((k - 0.1) / 0.8) * seg;
  ctx.lineCap = 'round'; ctx.setLineDash([2, 26]); ctx.lineWidth = 14; ctx.strokeStyle = dot; ctx.beginPath(); ctx.moveTo(P[0].px, P[0].py);
  for (let i = 1; i <= seg; i++) { if (pos >= i) ctx.lineTo(P[i].px, P[i].py); else if (pos > i - 1) { const u = pos - (i - 1); ctx.lineTo(lerp(P[i - 1].px, P[i].px, u), lerp(P[i - 1].py, P[i].py, u)); break; } } ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '900 46px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  P.forEach((s, i) => { const on = pos >= i - 0.01, u = clamp(pos - i + 1); if (!on && u <= 0) return; ctx.globalAlpha = a * clamp(u * 3); ctx.fillStyle = on ? '#FFD93B' : '#8A6A3A'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(s.px, s.py, 20, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 12; ctx.strokeText(s.name, s.px, s.py - 40); ctx.fillStyle = '#FFFFFF'; ctx.fillText(s.name, s.px, s.py - 40); });
  const c = Math.min(seg - 1e-6, pos), i0 = Math.floor(c), u0 = c - i0; ctx.globalAlpha = a; ctx.fillStyle = '#FFE45C'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lerp(P[i0].px, P[i0 + 1].px, u0), lerp(P[i0].py, P[i0 + 1].py, u0), 17 + 4 * Math.sin(k * 60), 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}
