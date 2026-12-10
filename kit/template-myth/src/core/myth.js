// Myth people: the devotional cut-out cast of the Tirumala look. Same idea as toon.js (flat 2D character with thick ink outline,
// living in a 3D world as a camera-facing cut-out) but built for gods, goddesses, kings and pilgrims:
// chibi proportions (huge head, small bean body), a tall gold kiritam crown, white-and-red namam on the forehead, black hair framing
// the face, gold hoop earrings, bead garlands, an orange sash, and a long yellow dhoti with pleats (no legs, just two little feet).
//
//   drawMyth(g, look, st)      draw one character into any 2D context (512 x 1024 box, feet at y 1000, crown tip near y 25)
//   new MythToon(look, { height, res })   a 3D cut-out, same API as Toon: .set(st) .face(cam) .at(x,y,z) .group .tint() .restyle()
//   MYTH_LOOKS                 ready-made looks: balaji, idol (the stone murti), varaha, padmavati, kubera, devotee (seen from behind)
//   MYTH_PROPS                 things held in a hand: garland, globe, diya, coins, lotus
//   sparkleStar(g, x, y, s)    the white four-point glint used on reveals
//
// look  = { kind, skin, hair, crown: 'kiritam'|'tiara'|'royal'|'none', namam, boar, fat, back, dhoti, hem, sash, sari, garland,
//           mustache, bindi, nosering, jewels, earrings, armbands, blush, stone, cloth }
// state = { mood: 'neutral'|'serene'|'happy'|'laugh'|'shock'|'worried'|'sad'|'smug'|'sly'|'proud'|'tired'|'dizzy'|'angry',
//           look: [dx, dy], blink, talk, sweat, tears, pose: 'stand'|'namaste'|'abhaya'|'hip'|'hold', armL / armR: [shoulder°, elbow°],
//           bob, lean, squash, glow (0..1 gold halo), lie (0..1 tips the whole body onto its side), flip, holdL / holdR }
import * as THREE from 'three';
import { Toon, shadeOf } from './toon.js';

export const INK = '#16081F';                 // plum-black, never pure black
const LW = 9, R2D = Math.PI / 180;
export const PAL = {
  gold: '#F5A81B', goldDark: '#C27412', goldLight: '#FFD76A', dhoti: '#F2AA05', dhotiLine: '#D68A00', hem: '#E4581A', sash: '#F28C1E',
  ruby: '#D8132B', emerald: '#2E9B4F', pearl: '#FFF3E6', marigold: '#FF9A1F', pink: '#F27B9A', sariRed: '#B3121C', white: '#FFFFFF',
  blue: '#5C8BC8', stone: '#4A4350', varaha: '#8091BE', devi: '#F0A07A', kubera: '#F0922F', devotee: '#C98A5E', hair: '#16081F',
};

export const MYTH_LOOKS = {
  balaji: { kind: 'deity', skin: PAL.blue, crown: 'kiritam', namam: true, jewels: true, earrings: true, armbands: true, blush: true },
  idol: { kind: 'deity', skin: PAL.stone, crown: 'kiritam', namam: true, jewels: true, earrings: true, armbands: true, stone: true },
  varaha: { kind: 'deity', skin: PAL.varaha, crown: 'kiritam', boar: true, jewels: true, earrings: true, armbands: true },
  padmavati: { kind: 'devi', skin: PAL.devi, crown: 'tiara', sari: PAL.sariRed, garland: true, bindi: true, nosering: true, jewels: true, earrings: true, armbands: true, blush: true, longHair: true },
  kubera: { kind: 'king', skin: PAL.kubera, crown: 'royal', fat: true, mustache: true, jewels: true, earrings: true, armbands: true, sash: PAL.sariRed, longHair: false },
  cowherd: { kind: 'king', skin: PAL.devotee, crown: 'turban', mustache: true, earrings: true, hair: INK, sash: '#FFFFFF', dhoti: '#F4EFE4', hem: '#C62828' },
  neela: { kind: 'devi', skin: '#E8A67E', crown: 'tiara', sari: '#2A8C7A', bindi: true, nosering: true, jewels: true, earrings: true, armbands: true, blush: true, longHair: true },
  devotee: { kind: 'devotee', skin: PAL.devotee, back: true, crown: 'none', cloth: '#3E5FA8', hair: INK },
};

// ---------- little helpers ----------
const fs = (g, fill, lw = LW) => { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
const dot = (g, x, y, r, fill, lw = 3) => { g.beginPath(); g.arc(x, y, r, 0, 7); fs(g, fill, lw); };
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

export function sparkleStar(g, x, y, s = 40, rot = 0, a = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a;
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.5); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.35, 'rgba(255,236,160,0.45)'); gr.addColorStop(1, 'rgba(255,236,160,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s * 1.5, 0, 7); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.12, -s * 0.12, s, 0); g.quadraticCurveTo(s * 0.12, s * 0.12, 0, s); g.quadraticCurveTo(-s * 0.12, s * 0.12, -s, 0); g.quadraticCurveTo(-s * 0.12, -s * 0.12, 0, -s); g.fill();
  g.restore();
}

// ---------- props held in a hand: (g, x, y, angle, side) ----------
export const MYTH_PROPS = {
  lock: (g, x, y) => { g.strokeStyle = INK; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 10, y - 10); g.bezierCurveTo(x + 40, y - 70, x - 40, y - 120, x + 20, y - 190); g.stroke(); g.strokeStyle = '#2A1633'; g.lineWidth = 12; g.stroke(); },
  garland: (g, x, y) => { for (let i = 0; i < 9; i++) { const a = i / 8; dot(g, x - 70 + a * 140, y + 30 + Math.sin(a * Math.PI) * 60, 15, i % 2 ? PAL.marigold : '#FFC83D', 3); } },
  globe: (g, x, y) => { g.save(); g.translate(x, y - 44); g.fillStyle = '#2F7FD1'; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#4CAF50';
    [[-14, -18, 22, 16], [18, 8, 20, 26], [-26, 20, 12, 9]].forEach(([cx, cy, rx, ry]) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, 0.5, 0, 7); g.fill(); }); g.restore();
    g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.stroke(); g.restore(); },
  diya: (g, x, y) => { g.fillStyle = '#C27412'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 36, y - 20); g.quadraticCurveTo(x, y + 20, x + 36, y - 20); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFD76A'; g.beginPath(); g.moveTo(x, y - 74); g.quadraticCurveTo(x + 18, y - 42, x, y - 22); g.quadraticCurveTo(x - 18, y - 42, x, y - 74); g.fill(); g.stroke(); },
  coins: (g, x, y) => { for (let i = 0; i < 4; i++) dot(g, x - 24 + (i % 2) * 40, y - 20 - i * 14, 26, PAL.gold, 4); },
  lotus: (g, x, y) => { g.save(); g.translate(x, y - 20); for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * 0.42); g.fillStyle = i % 2 ? '#F59AB5' : '#F27B9A'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -34, 16, 40, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } g.restore(); },
};

const POSES = { stand: [[10, 12], [10, 12]], namaste: [[-30, -150], [-30, -150]], abhaya: [[8, 10], [62, 150]], hip: [[10, 12], [38, -100]], hold: [[-14, -95], [-14, -95]] };

// ---------- the drawing ----------
export function drawMyth(g, look = {}, st = {}) {
  const L = { kind: 'deity', skin: PAL.blue, hair: INK, crown: 'none', dhoti: PAL.dhoti, hem: PAL.hem, sash: PAL.sash, extra: [], ...look };
  const S = { mood: 'neutral', look: [0, 0], blink: 0, talk: 0, pose: 'stand', bob: 0, lean: 0, squash: 0, ...st };
  const [pl, pr] = POSES[S.pose] || POSES.stand;
  const armL = S.armL || pl, armR = S.armR || pr;
  const hands = {};
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (S.flip) { g.translate(512, 0); g.scale(-1, 1); }
  if (S.lie) { const k = 1 - 0.5 * S.lie; g.translate(256, 520 + 380 * S.lie); g.rotate(S.lie * 88 * R2D); g.scale(k, k); g.translate(-256, -520); }
  g.translate(256, 1000); g.rotate((S.lean || 0) * R2D); g.translate(-256, -1000);
  const fat = L.fat ? 1.32 : 1, by = S.bob || 0;
  const bx = 256, top = 450 + by, bot = 650 + by, bw = 96 * fat, hx = 256, hy = 330 + by, r = 128 * (L.fat ? 1.06 : 1);
  const skin = L.skin, skinSh = shadeOf(skin, 0.82), skinHi = (L.stone ? '#6A6272' : shadeOf(skin, 1.12));

  // ---- glow halo (behind everything) ----
  if (S.glow) {                                   // elliptical halo that fades to nothing before the card edge (no hard rectangle)
    g.save(); g.translate(256, 520); g.scale(1, 1.9);
    const gr = g.createRadialGradient(0, 0, 10, 0, 0, 246); gr.addColorStop(0, `rgba(255,226,120,${0.9 * S.glow})`); gr.addColorStop(0.45, `rgba(255,190,60,${0.4 * S.glow})`); gr.addColorStop(1, 'rgba(255,190,60,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 246, 0, 7); g.fill(); g.restore();
  }

  // ---- back view: a pilgrim seen from behind (black hair, a bun, coloured cloth) ----
  if (L.back) { drawBack(g, L, S, bx, top, bot, hx, hy, r, hands, armL, armR); g.restore(); return hands; }

  // ---- long hair behind (goddess) ----
  if (L.longHair) { g.beginPath(); g.roundRect(hx - r * 1.02, hy - r * 0.2, r * 2.04, bot - hy + 20, [r, r, 60, 60]); fs(g, L.hair); }
  // ---- ears (boar: pointed, up on the head) ----
  if (L.boar) [-1, 1].forEach((s) => { poly(g, [[hx + s * r * 0.55, hy - r * 0.78], [hx + s * r * 1.02, hy - r * 1.18], [hx + s * r * 1.1, hy - r * 0.35]]); fs(g, shadeOf(skin, 0.9)); poly(g, [[hx + s * r * 0.68, hy - r * 0.74], [hx + s * r * 0.98, hy - r * 1.0], [hx + s * r * 1.0, hy - r * 0.46]]); g.fillStyle = '#C79AD6'; g.fill(); });
  else [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * (r - 2), hy + 24, 17, 30, 0, 0, 7); fs(g, skin, 7); });

  // ---- dhoti / sari skirt (long, flared, pleated), then the feet ----
  const skirtTop = bot - 60, hem = 985, sw = 98 * fat;
  const skirtCol = L.sari || L.dhoti;
  const skirt = new Path2D(); skirt.moveTo(bx - sw * 0.92, skirtTop); skirt.lineTo(bx + sw * 0.92, skirtTop); skirt.bezierCurveTo(bx + sw * 1.1, 740, bx + sw * 1.25, 900, bx + sw * 1.3, hem); skirt.lineTo(bx - sw * 1.3, hem); skirt.bezierCurveTo(bx - sw * 1.25, 900, bx - sw * 1.1, 740, bx - sw * 0.92, skirtTop); skirt.closePath();
  g.fillStyle = skirtCol; g.fill(skirt);
  g.save(); g.clip(skirt);
  g.strokeStyle = L.sari ? PAL.goldDark : PAL.dhotiLine; g.lineWidth = 5;
  for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(bx + k * sw * 0.26, skirtTop); g.lineTo(bx + k * sw * 0.36, hem); g.stroke(); }
  g.fillStyle = shadeOf(skirtCol, 0.8); g.globalAlpha = 0.55; g.beginPath(); g.ellipse(bx + sw * 1.1, 820, sw * 0.5, 230, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = L.sari ? PAL.gold : L.hem; g.fillRect(bx - sw * 2, hem - 58, sw * 4, 26);                // hem stripe
  if (L.sari) { g.fillStyle = PAL.gold; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(bx + k * 54, 770); g.lineTo(bx + k * 54 + 12, 800); g.lineTo(bx + k * 54, 830); g.lineTo(bx + k * 54 - 12, 800); g.fill(); } }
  g.restore(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(skirt);
  [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(bx + s * 44 * fat, hem + 6, 30, 14, 0, 0, 7); fs(g, skin, 7); });

  // ---- body (a bean) ----
  const body = new Path2D();
  body.moveTo(bx - 56, top);
  body.bezierCurveTo(bx - 84 * fat, top + 18, bx - bw - 8, bot - 110, bx - bw, bot - 46);
  body.bezierCurveTo(bx - bw + 4, bot + 14, bx + bw - 4, bot + 14, bx + bw, bot - 46);
  body.bezierCurveTo(bx + bw + 8, bot - 110, bx + 84 * fat, top + 18, bx + 56, top);
  body.bezierCurveTo(bx + 30, top - 14, bx - 30, top - 14, bx - 56, top); body.closePath();
  g.fillStyle = L.sari ? L.sari : skin; g.fill(body);
  g.save(); g.clip(body);
  if (L.sari) { g.fillStyle = PAL.gold; g.fillRect(bx - bw - 20, bot - 28, bw * 2 + 40, 20); }
  g.fillStyle = shadeOf(L.sari || skin, 0.8); g.globalAlpha = 0.8; g.beginPath(); g.ellipse(bx + bw + 36, (top + bot) / 2 + 10, 66, 240, 0, 0, 7); g.fill(); g.globalAlpha = 0.22; g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(bx - 52, top + 66, 14, 54, 0.2, 0, 7); g.fill(); g.globalAlpha = 1;
  g.restore(); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(body);
  if (L.kind === 'deity' || L.kind === 'king') { g.beginPath(); g.arc(bx, top + 170, 7, 0, 7); g.fillStyle = shadeOf(skin, 0.6); g.fill(); }        // navel
  // diagonal sash with a ruby
  const sc = typeof L.sash === 'string' ? L.sash : PAL.sash;
  if (!L.sari) {
    g.save(); g.clip(body); g.beginPath(); g.moveTo(bx - bw * 0.8, top + 8); g.lineTo(bx - bw * 0.35, top - 6); g.lineTo(bx + bw * 1.05, bot - 62); g.lineTo(bx + bw * 0.6, bot - 36); g.closePath(); g.fillStyle = sc; g.fill(); g.strokeStyle = PAL.goldLight; g.lineWidth = 4; g.beginPath(); g.moveTo(bx - bw * 0.58, top + 6); g.lineTo(bx + bw * 0.82, bot - 50); g.stroke(); g.restore();
    g.beginPath(); g.moveTo(bx - bw * 0.8, top + 8); g.lineTo(bx - bw * 0.35, top - 6); g.lineTo(bx + bw * 1.05, bot - 62); g.lineTo(bx + bw * 0.6, bot - 36); g.closePath(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    dot(g, bx + bw * 0.12, top + 84 * fat * 0.8 + 18, 15, PAL.ruby, 4);
  }
  // bead garlands (swags of red / gold / pearl / green beads)
  if (L.jewels) {
    const cols = [PAL.ruby, PAL.gold, PAL.pearl, PAL.emerald, PAL.pink];
    const swag = (y0, drop, n, rad, off = 0) => { for (let i = 0; i <= n; i++) { const a = i / n; const x = bx - 62 * fat + a * 124 * fat, y = y0 + Math.sin(a * Math.PI) * drop + Math.abs(a - 0.5) * 0; dot(g, x, y, rad, cols[(i + off) % cols.length], 3); } };
    swag(top + 6, 52, 8, 9); swag(top + 20, 96, 10, 10, 2);
  }
  if (L.garland) { for (let i = 0; i <= 11; i++) { const a = i / 11; dot(g, bx - 70 * fat + a * 140 * fat, top + 14 + Math.sin(a * Math.PI) * 120, 13, i % 2 ? PAL.marigold : '#FFC83D', 3); } }

  // ---- arms (skin-coloured, outlined, with gold bands) ----
  const arm = (side, [a, e], hold) => {
    const sx = bx + side * (bw - 6), sy = top + 40, u = 118, lo = 108;
    const a1 = a * R2D, a2 = (a + e) * R2D;
    const ex = sx + side * Math.sin(a1) * u, ey = sy + Math.cos(a1) * u, hx2 = ex + side * Math.sin(a2) * lo, hy2 = ey + Math.cos(a2) * lo;
    g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx2, hy2);
    const aw = L.fat ? 38 : 32; g.strokeStyle = INK; g.lineWidth = aw + 14; g.stroke(); g.strokeStyle = skin; g.lineWidth = aw; g.stroke();
    if (L.armbands) { const bxm = sx + (ex - sx) * 0.42 + side * 0, bym = sy + (ey - sy) * 0.42; g.save(); g.translate(bxm, bym); g.rotate(Math.atan2(ey - sy, ex - sx) + Math.PI / 2); g.fillStyle = PAL.gold; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-17, -8, 34, 16, 5); g.fill(); g.stroke(); g.restore();
      g.save(); g.translate(hx2 + (ex - hx2) * 0.18, hy2 + (ey - hy2) * 0.18); g.rotate(Math.atan2(ey - hy2, ex - hx2) + Math.PI / 2); g.fillStyle = PAL.gold; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-17, -7, 34, 14, 5); g.fill(); g.stroke(); g.restore(); }
    dot(g, hx2, hy2, 21, skin, 6);
    if (hold) { g.save(); hold(g, hx2, hy2, side * (a + e) * R2D, side); g.restore(); }
    hands[side < 0 ? 'L' : 'R'] = [hx2, hy2];
  };
  arm(-1, armL, S.holdL); arm(1, armR, S.holdR);

  // ---- head ----
  g.save(); g.translate(hx, hy); g.scale(1 + (S.squash || 0) * -0.3, 1 + (S.squash || 0)); g.translate(-hx, -hy);
  const head = new Path2D(); head.ellipse(hx, hy, r * (L.fat ? 1.04 : 1), r * 0.97, 0, 0, 7);
  g.fillStyle = skin; g.fill(head);
  g.save(); g.clip(head);
  g.fillStyle = skinSh; g.beginPath(); g.arc(hx + 52, hy + 44, r, 0, 7); g.rect(hx - 400, hy - 400, 800, 800); g.fill('evenodd');
  // black hair: a cap above the forehead + two crescents framing the face
  if (L.bald) { /* no hair */ } else if (L.crown !== 'royal') {
    g.fillStyle = L.hair; g.fillRect(hx - r * 1.2, hy - r * 1.2, r * 2.4, r * 0.62);
    [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * r * 0.98, hy - r * 0.05, r * 0.22, r * 0.66, 0, 0, 7); g.fill(); });
    if (L.boar) { g.fillStyle = skin; g.fillRect(hx - r * 1.2, hy - r * 1.2, r * 2.4, r * 0.62); }
  } else { g.fillStyle = shadeOf(L.hair, 1.0); [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * r * 1.0, hy - r * 0.1, r * 0.2, r * 0.5, 0, 0, 7); g.fill(); }); }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = LW + 1; g.stroke(head);

  drawFace(g, L, S, hx, hy, r, skin);
  if (L.boar) drawSnout(g, L, S, hx, hy, r, skin);
  if (L.earrings) [-1, 1].forEach((s) => { g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.ellipse(hx + s * (r + 8), hy + 62, 17, 24, 0, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = PAL.gold; g.stroke(); dot(g, hx + s * (r + 8), hy + 90, 6, PAL.gold, 3); });
  if (L.mustache) { g.fillStyle = INK; g.beginPath(); const my = hy + 78; g.moveTo(hx, my - 8); g.bezierCurveTo(hx - 24, my - 22, hx - 70, my - 8, hx - 80, my + 14); g.bezierCurveTo(hx - 52, my + 4, hx - 24, my + 6, hx, my + 2); g.bezierCurveTo(hx + 24, my + 6, hx + 52, my + 4, hx + 80, my + 14); g.bezierCurveTo(hx + 70, my - 8, hx + 24, my - 22, hx, my - 8); g.fill(); }
  if (L.bindi) dot(g, hx, hy - r * 0.34, 8, PAL.ruby, 2);
  if (L.nosering) { g.strokeStyle = PAL.gold; g.lineWidth = 4; g.beginPath(); g.arc(hx + 14, hy + 50, 9, 0, 6); g.stroke(); }
  if (L.namam) drawNamam(g, hx, hy, r);
  drawCrown(g, L, hx, hy, r);
  if (S.hurt) { g.save(); g.translate(hx + r * 0.46, hy - r * 0.62); g.rotate(0.5); g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-34, -14, 68, 28, 6); g.fill(); g.stroke(); g.fillStyle = PAL.ruby; g.beginPath(); g.arc(8, 0, 8, 0, 7); g.fill(); g.restore(); }
  g.restore();
  g.restore();
  return hands;
}

function drawNamam(g, hx, hy, r) {
  const y0 = hy - r * 0.56, h = 46;
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 17;
  g.beginPath(); g.moveTo(hx - 17, y0); g.lineTo(hx - 17, y0 + h); g.moveTo(hx + 17, y0); g.lineTo(hx + 17, y0 + h); g.moveTo(hx - 17, y0 + h); g.quadraticCurveTo(hx, y0 + h + 12, hx + 17, y0 + h); g.stroke();
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 10; g.stroke();
  g.strokeStyle = PAL.ruby; g.lineWidth = 8; g.beginPath(); g.moveTo(hx, y0 + 4); g.lineTo(hx, y0 + h - 2); g.stroke();
}

function drawCrown(g, L, hx, hy, r) {
  if (L.crown === 'kiritam') {
    // tiers from the forehead up: [yTop (× r above hy), halfWidth bottom, halfWidth top, fill, ornament]
    const T = [[0.62, 0.98, 0.94, PAL.goldDark, 'gems'], [0.90, 0.90, 0.62, PAL.gold, 'reds'], [1.40, 0.62, 0.44, PAL.goldDark, 'dots'], [1.75, 0.44, 0.26, PAL.gold, null], [2.05, 0.26, 0.0, PAL.goldLight, null]];
    const ys = [0.62, 0.90, 1.40, 1.75, 2.05, 2.42];
    for (let i = 0; i < 5; i++) {
      const yb = hy - ys[i] * r, yt = hy - ys[i + 1] * r, wb = T[i][1] * r, wt = (i < 4 ? T[i + 1][1] : 0) * r;
      const tier = i === 0 ? [[hx - T[0][1] * r, yb], [hx + T[0][1] * r, yb], [hx + 0.94 * r, yt], [hx - 0.94 * r, yt]] : [[hx - wb, yb], [hx + wb, yb], [hx + wt, yt], [hx - wt, yt]];
      poly(g, tier); fs(g, T[i][3], i === 0 ? 8 : 7);
      const ym = (yb + yt) / 2;
      if (T[i][4] === 'gems') [-4, -3, -2, -1, 0, 1, 2, 3, 4].forEach((k, j) => dot(g, hx + k * r * 0.2, ym, 8, [PAL.emerald, PAL.ruby, PAL.pearl][j % 3], 3));
      if (T[i][4] === 'reds') [-2, -1, 0, 1, 2].forEach((k) => dot(g, hx + k * r * 0.2, ym, 6, PAL.ruby, 2));
      if (T[i][4] === 'dots') [-1, 0, 1].forEach((k) => dot(g, hx + k * r * 0.14, ym, 5, PAL.goldLight, 2));
    }
    dot(g, hx, hy - 2.46 * r, 10, INK, 3);                                              // finial
    dot(g, hx, hy - 0.62 * r - 4, 14, PAL.ruby, 4);                                      // forehead jewel
  } else if (L.crown === 'tiara') {
    poly(g, [[hx - 0.72 * r, hy - 0.5 * r], [hx + 0.72 * r, hy - 0.5 * r], [hx + 0.34 * r, hy - 1.08 * r], [hx, hy - 1.32 * r], [hx - 0.34 * r, hy - 1.08 * r]]); fs(g, PAL.gold, 8);
    poly(g, [[hx - 0.72 * r, hy - 0.5 * r], [hx + 0.72 * r, hy - 0.5 * r], [hx + 0.66 * r, hy - 0.66 * r], [hx - 0.66 * r, hy - 0.66 * r]]); fs(g, PAL.goldDark, 6);
    dot(g, hx, hy - 0.9 * r, 13, PAL.ruby, 4); [-2, -1, 1, 2].forEach((k) => dot(g, hx + k * r * 0.2, hy - 0.58 * r, 7, k % 2 ? PAL.emerald : PAL.pearl, 3));
    for (let k = -4; k <= 4; k++) dot(g, hx + k * r * 0.17, hy - 0.5 * r + Math.abs(k) * 4 + 2, 6, PAL.pearl, 2);
  } else if (L.crown === 'turban') {
    g.fillStyle = '#C62828'; g.beginPath(); g.ellipse(hx, hy - 0.78 * r, 1.04 * r, 0.52 * r, 0, 0, 7); fs(g, '#C62828', 8);
    g.strokeStyle = '#8E1B1B'; g.lineWidth = 6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hx + k * 0.36 * r, hy - 1.26 * r); g.quadraticCurveTo(hx + k * 0.5 * r, hy - 0.78 * r, hx + k * 0.3 * r, hy - 0.3 * r); g.stroke(); }
    g.beginPath(); g.arc(hx, hy - 1.34 * r, 0.3 * r, Math.PI, 0); fs(g, '#D93636', 8); dot(g, hx, hy - 0.62 * r, 11, PAL.gold, 3);
  } else if (L.crown === 'royal') {
    const yb = hy - 0.66 * r, hw = 0.72 * r; const pts = [[hx - hw, yb]]; for (let k = 0; k < 5; k++) { const x0 = hx - hw + k * (hw * 0.4), top = k === 2 ? 1.5 : (k % 2 ? 1.05 : 1.18); pts.push([x0 + hw * 0.2, hy - top * r]); pts.push([x0 + hw * 0.4, yb - 14]); } pts.push([hx + hw, yb]);
    poly(g, pts); fs(g, PAL.gold, 8); poly(g, [[hx - hw, yb], [hx + hw, yb], [hx + hw, yb - 26], [hx - hw, yb - 26]]); fs(g, PAL.goldDark, 6);
    dot(g, hx, hy - 1.3 * r, 12, PAL.ruby, 4); dot(g, hx - hw * 0.5, hy - 0.8 * r, 8, '#2F6FD0', 3); dot(g, hx + hw * 0.5, hy - 0.8 * r, 8, '#2F6FD0', 3);
  }
}

function drawSnout(g, L, S, hx, hy, r, skin) {
  const sy = hy + 62;
  [-1, 1].forEach((s) => {                                                                         // curved ivory tusks
    g.beginPath(); g.moveTo(hx + s * 40, sy + 22); g.bezierCurveTo(hx + s * 92, sy + 30, hx + s * 118, sy - 6, hx + s * 100, sy - 52); g.bezierCurveTo(hx + s * 98, sy - 12, hx + s * 70, sy + 4, hx + s * 38, sy + 4); g.closePath(); fs(g, '#FFF6E2', 6);
  });
  g.beginPath(); g.ellipse(hx, sy, 66, 46, 0, 0, 7); fs(g, shadeOf(skin, 1.28), 8);
  [-1, 1].forEach((s) => { g.fillStyle = INK; g.beginPath(); g.ellipse(hx + s * 22, sy - 6, 9, 13, 0.2 * s, 0, 7); g.fill(); });
}

function eye(g, x, y, S, side, L, skin) {
  const [lx, ly] = S.look, m = S.mood, bl = S.blink || 0;
  g.fillStyle = INK; g.strokeStyle = INK;
  if (m === 'serene' || m === 'happy' || m === 'laugh' || bl > 0.6) {
    g.lineWidth = 9; g.beginPath();
    if (m === 'happy' || m === 'laugh') g.arc(x, y + 10, 20, Math.PI * 1.15, Math.PI * 1.85); else g.arc(x, y - 6, 19, Math.PI * 0.12, Math.PI * 0.88);
    g.stroke(); return;
  }
  if (m === 'dizzy') { g.lineWidth = 6; g.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr = a * 1.7; g.lineTo(x + Math.cos(a * side) * rr, y + Math.sin(a * side) * rr); } g.stroke(); return; }
  const big = m === 'shock';
  g.fillStyle = '#FFFFFF'; g.lineWidth = big ? 7 : 6; g.beginPath(); g.ellipse(x, y, big ? 31 : 23, big ? 38 : 29, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(x + lx * (big ? 9 : 7), y + ly * (big ? 9 : 8), big ? 7 : 11, big ? 8 : 14, 0, 0, 7); g.fill();
  if (!big) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + lx * 7 - 3, y + ly * 8 - 5, 3.4, 0, 7); g.fill(); }
  if (m === 'smug' || m === 'sly' || m === 'tired' || m === 'proud') { g.fillStyle = skin; g.fillRect(x - 28, y - 36, 56, 34 + (m === 'tired' ? 8 : 0)); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 24, y - 2 + (m === 'tired' ? 8 : 0)); g.lineTo(x + 24, y - 2 + (m === 'tired' ? 8 : 0)); g.stroke(); }
}

function drawFace(g, L, S, hx, hy, r, skin) {
  const m = S.mood, ex = 48, ey = hy + 12, t = S.talk || 0;
  const brow = { neutral: [4, 0], serene: [6, 0], smug: [-8, 10], happy: [8, 0], laugh: [10, 0], shock: [26, 0], worried: [10, -16], angry: [-10, 22], sad: [8, -18], sly: [-6, 12], proud: [6, 4], tired: [-2, 0], dizzy: [14, 0] }[m] || [4, 0];
  g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round';
  [-1, 1].forEach((s) => {
    let lift = brow[0], tilt = brow[1] * s; if ((m === 'smug' || m === 'sly') && s > 0) { lift = 16; tilt = -4; }
    const y = ey - 46 - lift; g.beginPath(); g.moveTo(hx + s * (ex - 26), y + tilt * 0.5); g.quadraticCurveTo(hx + s * ex, y - 7, hx + s * (ex + 26), y - tilt * 0.5); g.stroke();
  });
  eye(g, hx - ex, ey, S, -1, L, skin); eye(g, hx + ex, ey, S, 1, L, skin);
  g.strokeStyle = shadeOf(skin, 0.58); g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 6, ey + 24); g.quadraticCurveTo(hx + 12, ey + 40, hx - 4, ey + 46); g.stroke();   // nose
  if (L.blush && !L.stone && (m === 'happy' || m === 'laugh' || m === 'proud' || m === 'neutral' || m === 'serene')) { g.fillStyle = 'rgba(240,110,140,0.38)'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * 82, ey + 38, 20, 12, 0, 0, 7); g.fill(); }); }
  const my = ey + 64; g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 8;
  const open = (w, h) => { g.beginPath(); g.ellipse(hx, my + h * 0.3, w, Math.max(4, h), 0, 0, 7); g.fillStyle = '#4D0F1B'; g.fill(); g.stroke(); if (h > 12) { g.save(); g.clip(); g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(hx, my + h * 1.1, w * 0.7, h * 0.6, 0, 0, 7); g.fill(); g.restore(); } };
  if (L.boar) return;                                                                                  // the snout covers the mouth
  if (m === 'shock') open(18, 24 + t * 8);
  else if (m === 'laugh') { g.beginPath(); g.moveTo(hx - 42, my - 6); g.quadraticCurveTo(hx, my - 2, hx + 42, my - 6); g.quadraticCurveTo(hx + 36, my + 54, hx, my + 54); g.quadraticCurveTo(hx - 36, my + 54, hx - 42, my - 6); g.closePath(); g.fillStyle = '#4D0F1B'; g.fill(); g.save(); g.clip(); g.fillStyle = '#E2697A'; g.beginPath(); g.ellipse(hx, my + 52, 24, 18, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(hx - 42, my - 10, 84, 12); g.restore(); g.stroke(); }
  else if (t > 0.05) open(15 + t * 11, 6 + t * 20);
  else if (m === 'happy' || m === 'proud') { g.beginPath(); g.moveTo(hx - 30, my); g.quadraticCurveTo(hx, my + 28, hx + 30, my); g.stroke(); }
  else if (m === 'serene') { g.lineWidth = 7; g.beginPath(); g.moveTo(hx - 24, my + 2); g.quadraticCurveTo(hx, my + 18, hx + 24, my + 2); g.stroke(); }
  else if (m === 'smug' || m === 'sly') { g.beginPath(); g.moveTo(hx - 22, my + 6); g.quadraticCurveTo(hx + 4, my + 16, hx + 24, my - 4); g.stroke(); }
  else if (m === 'worried') { g.beginPath(); g.moveTo(hx - 26, my + 8); g.bezierCurveTo(hx - 12, my - 4, hx + 8, my + 14, hx + 26, my + 2); g.stroke(); }
  else if (m === 'angry') { g.beginPath(); g.moveTo(hx - 30, my + 12); g.quadraticCurveTo(hx, my - 8, hx + 30, my + 12); g.stroke(); }
  else if (m === 'sad') { g.beginPath(); g.moveTo(hx - 24, my + 12); g.quadraticCurveTo(hx, my - 4, hx + 24, my + 12); g.stroke(); }
  else if (m === 'tired' || m === 'dizzy') { g.beginPath(); g.moveTo(hx - 18, my + 6); g.lineTo(hx + 18, my + 6); g.stroke(); }
  else { g.beginPath(); g.moveTo(hx - 20, my + 2); g.quadraticCurveTo(hx, my + 14, hx + 20, my + 2); g.stroke(); }
  if (S.sweat || m === 'worried' || m === 'shock') { const k = S.sweat ?? 1; g.globalAlpha = Math.min(1, k); g.fillStyle = '#8FD3F4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); const sx = hx + 112, sy = hy - 84; g.moveTo(sx, sy - 26); g.quadraticCurveTo(sx + 18, sy, sx, sy + 12); g.quadraticCurveTo(sx - 18, sy, sx, sy - 26); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (S.tears || m === 'sad') { g.fillStyle = '#8FD3F4'; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * (ex + 6), ey + 44, 7, 15, 0, 0, 7); g.fill(); }); }
}

function drawBack(g, L, S, bx, top, bot, hx, hy, r, hands, armL, armR) {
  const cloth = L.cloth || '#3E5FA8', skin = L.skin;
  g.beginPath(); g.moveTo(bx - 92, 620); g.lineTo(bx + 92, 620); g.bezierCurveTo(bx + 104, 800, bx + 120, 900, bx + 128, 985); g.lineTo(bx - 128, 985); g.bezierCurveTo(bx - 120, 900, bx - 104, 800, bx - 92, 620); g.closePath(); fs(g, '#F2AA05');
  [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(bx + s * 40, 990, 28, 13, 0, 0, 7); fs(g, skin, 6); });
  const body = new Path2D(); body.moveTo(bx - 60, top); body.bezierCurveTo(bx - 90, top + 20, bx - 100, bot - 100, bx - 94, bot - 30); body.bezierCurveTo(bx - 90, bot + 20, bx + 90, bot + 20, bx + 94, bot - 30); body.bezierCurveTo(bx + 100, bot - 100, bx + 90, top + 20, bx + 60, top); body.closePath();
  g.fillStyle = cloth; g.fill(body); g.lineWidth = LW; g.strokeStyle = INK; g.stroke(body);
  [-1, 1].forEach((s) => { const sx = bx + s * 90, sy = top + 40; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + s * 30, sy + 70, sx + s * 18, sy + 150); g.strokeStyle = INK; g.lineWidth = 40; g.stroke(); g.strokeStyle = skin; g.lineWidth = 26; g.stroke(); hands[s < 0 ? 'L' : 'R'] = [sx + s * 18, sy + 150]; });
  if (!L.bald) { g.beginPath(); g.arc(hx, hy - r * 0.95, 50, 0, 7); fs(g, L.hair, 8); }                                // bun
  g.beginPath(); g.ellipse(hx, hy, r, r * 0.97, 0, 0, 7); fs(g, L.bald ? skin : L.hair, 10);
  if (!L.bald) { g.strokeStyle = '#3A2745'; g.lineWidth = 6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hx + k * 30, hy - r * 0.8); g.quadraticCurveTo(hx + k * 44, hy, hx + k * 36, hy + r * 0.8); g.stroke(); } }
  [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + s * (r - 4), hy + 30, 14, 24, 0, 0, 7); fs(g, skin, 6); });
  if (!L.bald) for (let k = 0; k < 5; k++) dot(g, hx - 56 + k * 28, hy - r * 0.9 + Math.abs(k - 2) * 7, 12, k % 2 ? PAL.marigold : '#FFC83D', 3);   // flowers in the hair
}

// ---------- the 3D cut-out ----------
const KEYFN = (k, v) => (typeof v === 'function' ? (v.name || String(v).length) : typeof v === 'number' ? Math.round(v * 100) / 100 : v);
export class MythToon extends Toon {
  /** height = metres from the feet to the very top (crown tip included, ≈1.6) */
  constructor(look = {}, opts = {}) { super(look, { height: 1.6, ...opts }); }
  set(st = {}) {
    const key = JSON.stringify(st, KEYFN);
    if (key === this.key) return this;
    this.key = key; this.st = st;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.scale(this.res, this.res); this.hands = drawMyth(g, this.look, st);
    this.tex.needsUpdate = true; return this;
  }
}

// ---------- any other 512 x 1024 cut-out (a cow, a pot, a mound ...): same API as MythToon ----------
export function drawCow(g, look = {}, st = {}) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; if (st.flip) { g.translate(512, 0); g.scale(-1, 1); }
  const by = 880 + (st.bob || 0), body = look.body || '#FFF6EA';
  g.translate(256, 1000); g.rotate((st.lean || 0) * R2D); g.translate(-256, -1000);
  [[-120, 1], [-60, 0.9], [78, 0.9], [138, 1]].forEach(([dx, k]) => { g.beginPath(); g.roundRect(256 + dx - 17, by + 40, 34, 1000 - by - 40 - 6, 10); fs(g, shadeOf(body, 0.92), 8); g.fillStyle = INK; g.beginPath(); g.roundRect(256 + dx - 19, 960, 38, 38, 8); g.fill(); });
  g.beginPath(); g.moveTo(404, by - 30); g.quadraticCurveTo(470, by - 20, 462, by + 70); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); dot(g, 462, by + 78, 14, INK, 2);
  g.beginPath(); g.ellipse(270, by, 170, 100, 0, 0, 7); fs(g, body, 9);
  g.save(); g.clip(); g.fillStyle = '#3A2A33'; g.beginPath(); g.ellipse(310, by - 30, 50, 38, 0.3, 0, 7); g.ellipse(210, by + 40, 40, 32, -0.2, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.ellipse(250, by + 90, 40, 22, 0, 0, 3.14); fs(g, '#F6B7C0', 6);
  const hx = 96, hy = by - 40; [-1, 1].forEach((s2) => { g.beginPath(); g.ellipse(hx + 60 + s2 * 0, hy - 70 + s2 * 6, 26, 14, s2 * 0.5, 0, 7); fs(g, shadeOf(body, 0.9), 6); });
  g.beginPath(); g.moveTo(hx + 12, hy - 70); g.quadraticCurveTo(hx - 6, hy - 118, hx + 30, hy - 112); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(hx + 78, hy - 70); g.quadraticCurveTo(hx + 96, hy - 118, hx + 62, hy - 112); g.stroke();
  g.beginPath(); g.ellipse(hx + 40, hy, 66, 60, 0, 0, 7); fs(g, body, 9);
  g.beginPath(); g.ellipse(hx + 20, hy + 36, 44, 30, 0, 0, 7); fs(g, '#F6B7C0', 7); [-1, 1].forEach((s2) => dot(g, hx + 20 + s2 * 14, hy + 34, 4.5, INK, 1));
  const m = st.mood || 'neutral';
  [-1, 1].forEach((s2) => { const ex = hx + 40 + s2 * 28, ey = hy - 14; if (m === 'happy' || m === 'serene') { g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(ex, ey + 4, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.fillStyle = '#FFFFFF'; g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.ellipse(ex, ey, 13, 16, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(ex + (st.look ? st.look[0] * 4 : 0), ey + 2, 6, 0, 7); g.fill(); } });
  g.restore();
}
export class Cutout extends MythToon {
  /** new Cutout(drawCow, { body: '#FFF6EA' }, { height: 3.4 }) */
  constructor(draw, look = {}, opts = {}) { super(look, opts); this.draw = draw; this.key = ''; this.set(opts.state || {}); }
  set(st = {}) {
    const key = JSON.stringify(st, KEYFN); if (key === this.key) return this; this.key = key; this.st = st;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.scale(this.res, this.res); this.hands = (this.draw || drawMyth)(g, this.look, st); this.tex.needsUpdate = true; return this;
  }
}
