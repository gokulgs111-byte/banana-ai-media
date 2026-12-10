# Myth kit

Drop-in files for a Tall Tale project (faceless-shorts skill). `scripts/new_myth_video.sh <name>` does all of this for you.

| file | goes to | what |
|---|---|---|
| `src/core/myth.js` | `<proj>/src/core/` | the cast: `MythToon`, `Cutout`, `drawCow`, `MYTH_LOOKS`, `MYTH_PROPS`, `sparkleStar`, `INK`, `PAL` |
| `src/core/mythworld.js` | `<proj>/src/core/` | sets and effects: `hillsSet`, `gopuramSet`, `forestSet`, `treasurySet`, `anthill`, `rayFan`, `diyas`, `pine`, `MP` |
| `src/core/animate.js` | `<proj>/src/core/` | acting: `act(p, t, {idle, hop, tilt, nod, shake, pop, lift, sx, sy})`, `gesture.{explain,worry,cheer,point,scratch,swing,sway}`, `walkTo`, `blinkAt`, `headAt(cam, p, dy)`, `screenAt(cam, x, y, z)` |
| `src/core/fx.js` | `<proj>/src/core/` | stateless 2D effects: `motes`, `petals`, `embers`, `rays2d`, `coinRain`, `strands`, `impact`, `speedLines`, `popMark`, `anger`, `lockFly`, `drops`, `flash`, `tint`, `vignette`, and the information graphics `stamp`, `labelCard`, `soundIcon`, `counter`, `rain`, `snow`, `lightning`, `ripples`, `routeMap` |
| `src/main.js` | `<proj>/src/main.js` | replaces the Tall Tale `main.js`: myth captions plus cut transitions. A shot may carry `tr: 'whip' \| 'glint' \| 'flash' \| 'punch'` (or `{type, dur, dir}`) |
| `src/core/mythcaps.js` | `<proj>/src/core/` | `buildCaptions`, `captionList`, `drawCaption`, `drawPill`, `CAP` (replaces `captions.js`) |
| `example/script.json` | `<proj>/script.json` | original 18-line legend, 57.7 s, voice `bm_lewis` + `voice_fx` |
| `example/src/shots.js` | `<proj>/src/shots.js` | its 36 shots (1-3 per line) |

Manual install: copy every `src/core/*.js` and replace `<proj>/src/main.js` with `src/main.js` (it already imports `./core/mythcaps.js`).

`mythworld.js` imports `sky, clouds, sunlight, tree, canvasTex, mat` from the project's `world.js`, `myth.js` imports `Toon`
from `toon.js`; both ship with the Tall Tale example.

## Shot anatomy (see `example/src/shots.js`)
```js
add({ id: 'S12', at: cut(12), tr: 'flash', note: 'glow, stars burst, wound gone; pull-back', draw(lt, d, t, blit) {
  // lt = seconds into this shot, d = shot length, t = film time
  hiB.set({ mood: 'laugh', pose: 'abhaya', glow: 1 });           // pose the cut-outs
  act(hiB, t, { idle: 1, pop: clamp(lt / 0.4) });                 // breathing, blink-free squash-and-pop
  go(HI, [hiB, hiN], { from, to, at, k, t, look: LK.glow, roll: [0, 0.03] });   // camera move, face the cut-outs to it, render
  blit();                                                         // 3D frame -> canvas, then 2D overlays (FX.*, sparkleStar)
} });
cue(Wd('healed', 12), 'sparkle');                                 // sound cue on the word
```
Helpers in the example: `mk(look, overrides, height)`, `go(set, people, {from, to, at, at2, k, t, look, roll, hand})` (camera move + roll + handheld shake + `set.anim(t)` + render), then `act(...)` / `gesture.*` on each cut-out and `FX.*` overlays after `blit()`.
Framing: figures at x of +-0.45 for two-shots with the camera 5 or more away; solo close-ups at 3-4.
