// Character acting for the myth cut-outs. Everything here is a pure function of film time t, so any frame can be rendered on its own.
//
//   act(p, t, opts)       call once per character per frame: breathing, sway, hops, squash/stretch, pop-in, shake. It moves the 3D
//                         transforms (pivot + group), so nothing is redrawn and it never "sticks" between shots.
//   gesture.xxx(t, f)     arm angles to feed into p.set({ armR, armL, ... }) while a character talks, worries, cheers, points...
//   blinkAt(t, off)       1 for the 0.12 s of a blink every 3.4 s
//   walkTo(p, x0, x1, k)  position helper for walking in / out (use with act(..., { hop: true }))
//   headAt(cam, p, dy)    screen position (x, y in 1080x1920) of a point above a character, for 2D overlays
//
// act() options: idle (0..1.5 breathing + sway amount, default 1), hop (true | { rate, h, lean }), tilt (radians), shake (0..1),
//   pop (0..1 growth with overshoot and squash), sx / sy (extra stretch), lift (metres), nod (0..1 quick bow), lean3 (radians, extra).
import * as THREE from 'three';
import { TAU, clamp, eob } from './lib.js';

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };
export const phase = (p) => (p._ph ??= hash(JSON.stringify(p.look || {})) * TAU);
export const blinkAt = (t, off = 0) => (((t + off) % 3.4) < 0.12 ? 1 : 0);

export function act(p, t, o = {}) {
  const f = phase(p), I = o.idle ?? 1;
  const br = Math.sin(t * 2.3 + f) * 0.012 * I;                          // breathing
  let rz = Math.sin(t * 1.5 + f) * 0.02 * I + (o.tilt || 0) + (o.lean3 || 0), px = 0, py = o.lift || 0, sx = o.sx ?? 1, sy = o.sy ?? 1;
  if (o.hop) {                                                            // walking hops with squash on landing
    const { rate = 3.4, h = 0.085, lean = 0.05 } = o.hop === true ? {} : o.hop, s = Math.abs(Math.sin(t * rate * Math.PI + f));
    py += s * h; rz += Math.cos(t * rate * Math.PI + f) * lean; const land = clamp(1 - s / 0.25); sy *= 1 - 0.05 * land; sx *= 1 + 0.04 * land;
  }
  if (o.shake) { const a = o.shake; px += Math.sin(t * 61 + f) * 0.012 * a; rz += Math.sin(t * 47 + f * 2) * 0.03 * a; }
  if (o.nod) { sy *= 1 - 0.05 * Math.sin(clamp(o.nod) * Math.PI); rz += 0.04 * Math.sin(clamp(o.nod) * Math.PI); }
  let gx = 1, gy = 1;
  if (o.pop != null) { const k = clamp(o.pop), s = Math.max(0.001, eob(k)), q = Math.sin(k * Math.PI) * 0.12; gx = s * (1 + q); gy = s * (1 - q); }
  p.pivot.rotation.z = rz; p.pivot.position.set(px, py, 0); p.pivot.scale.set(sx * (1 - br * 0.5), sy * (1 + br), 1); p.group.scale.set(gx, gy, gx);
  return p;
}

/** arm angles ([shoulder deg, elbow deg], 10/12 = relaxed). Spread into p.set({ ...gesture.explain(t) }). */
export const gesture = {
  explain: (t, f = 0) => ({ armR: [34 + 16 * Math.sin(t * 2.6 + f), 30 + 26 * Math.sin(t * 5.2 + f)], armL: [12 + 3 * Math.sin(t * 1.7 + f), 14] }),
  worry: (t, f = 0) => ({ armL: [28 + 6 * Math.sin(t * 7 + f), -70], armR: [28 + 6 * Math.sin(t * 7 + 1 + f), -70] }),
  cheer: (t, f = 0) => ({ armL: [128 + 14 * Math.sin(t * 9 + f), 20], armR: [128 + 14 * Math.sin(t * 9 + 1.4 + f), 20] }),
  point: (t, f = 0) => ({ armR: [74 + 3 * Math.sin(t * 4 + f), 4], armL: [10, 12] }),
  scratch: (t, f = 0) => ({ armR: [150, -80 + 12 * Math.sin(t * 9 + f)], armL: [10, 12] }),
  swing: (k) => ({ armR: [150 - 70 * clamp(k), -10] }),                   // k 0 = axe raised, 1 = axe thrown forward (stays in view)
  sway: (t, f = 0) => ({ armL: [10 + 4 * Math.sin(t * 2 + f), 12], armR: [10 + 4 * Math.sin(t * 2 + 1.6 + f), 12] }),
};

/** x position while walking in: eases out so the walker slows to a stop. */
export const walkTo = (p, x0, x1, k, y = 0, z = 0) => { const e = 1 - Math.pow(1 - clamp(k), 2); p.at(x0 + (x1 - x0) * e, y, z); return clamp(k) < 1; };

/** screen position (1080x1920) of the point `dy` metres above a character's feet */
export function headAt(cam, p, dy = 1.4) {
  const v = new THREE.Vector3(); p.group.getWorldPosition(v); v.y += dy; cam.updateMatrixWorld(true); v.project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}
export function screenAt(cam, x, y, z) {
  const v = new THREE.Vector3(x, y, z); cam.updateMatrixWorld(true); v.project(cam);
  return { x: (v.x * 0.5 + 0.5) * 1080, y: (-v.y * 0.5 + 0.5) * 1920 };
}
