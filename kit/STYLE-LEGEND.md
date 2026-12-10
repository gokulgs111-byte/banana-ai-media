> ON HOLD since 2026-12-10: Goku asked to stop using this flat-vector look until he says otherwise. Do not build daily videos from `kit/template-legend`; use the 3D look (`kit/RUNBOOK-3D.md`) or, for myth stories, `kit/RUNBOOK-MYTH.md`.

# LEGEND: the Banana AI look (default for every video from 2026-12-09)

Flat-vector "epic illustration" look, drawn in code on a 1080x1920 canvas. No AI images, no stock footage.
Goku's reference: a dark-mythology reel (faceted grey mountains, flat-shaded figures with faces and gold jewellery, glowing
outlines, ray burst, spark streaks, small serif subtitles). Only the general look is borrowed. Every figure, crown, scene and
shape here is our own design. Never trace, copy or recreate another creator's artwork, characters or scenes, and never name the
reference creator or its characters in a video, caption or script.

## Look rules
- Palette: slate-teal (#0b1215 to #6e7d7a), pale mist plain (#a4aea5 / #c3c2ae), snow (#e1e4d6), gold (#c9a24b, hi #f3d98c),
  ember (#ffb25a) for warmth and sound, red-orange (#e8664a) only for pain/warnings. Skin is grey-teal (#7f9298). No bright flat colours.
- Every scene has depth: starry sky, three faceted mountain ranges (parallax), mist bands, plain, falling streaks, drifting dust.
  The camera never stops (slow push-in per shot, plus a sway); close-up pushes (`zoom` 0.2-0.3) on faces for emotion.
- Figures have faces (expressions calm / fierce / wonder / wince / smile), gold jewellery, a rim glow, a cape. Organs and insides are slate-teal
  with a gold outline and a warm inner glow, shown through a gold-ringed round window (`portal`) when a figure is on screen.
- Arc: dark and uneasy at the start, lit as the idea is explained, a gold dawn + ray burst + sparks on the payoff.
- Opening: the first shot starts inside a `rayBurst` that fades out over ~0.8 s (the light-burst opening).
- Captions (captions.js): small serif (70 px), y 1400, 1-3 words, normal words soft cream weight 500, ONE key word bold bright cream with a gold glow.
  Keep key visuals above y 1250.
- Film finish (main.js): vignette 0.6, faint grain, fade from/to black, 0.22 s dissolve between shots.

## Files
- `kit/template-legend/`: the working project. `src/core/legend.js` (this style), `src/core/mist.js` (shared light/atmosphere/anatomy helpers it builds on),
  `src/core/captions.js`, `src/main.js`, `src/shots.js` (full worked example: Malayalam "why your stomach growls").
- Worked example copy: `kit/examples/shots-stomach-legend.js`. `script.json` format and timing files are the same as in RUNBOOK.

## Engine (import * as LG from './core/legend.js'; import * as K from './core/mist.js')
Backdrops: `peaks(lt,{mood:'night'|'dusk'|'dark'|'gold', horizon, sx, snowFall, starsA, fogA, sunR, sunX})` (sx drifts the mountains for parallax between shots)
· `slateRoom(lt,{cy, rgb, a, mist})` (dark slate room with faint shards, for inside-the-body and prop shots) · `fall(t,{...})` (streaks).
Light and particles: `rayBurst(x,y,t,{n,a,rgb,core,bg})` (radiating thin rays, `bg:false` to overlay on a scene) · `sparks(x,y,p,{n,r,rgb,seed,len,up})` (p 0..1)
· `slash(a,b,p,{rgb,w,al})` (glowing light slash, draw two for an X) · `dust(t,{...})` · `debris(t,{n,a,y0,y1,seed,size,drift})` (floating rock chips)
· `portal(x,y,r,inner,{open,rgb,spin})` (gold-ringed window; `inner()` draws what is inside).
Figures: `figure({x,y,s,pose,lean,crown,expr,look,glow,rim,cape,belly,bellyRgb,t,flip,tone,mustache})`. Feet at (x,y), s=1 is about 720 px tall.
Poses: `stand belly hold ear open hunch fist cross point`; `lerpPose(a,b,k)` blends two poses, or pass `{L:[x,y],R:[x,y]}` hand targets in local coords (feet 0,0, up = -y; shoulders at +-84,-535).
Crowns: `turban rays crest band`. `belly` = warm glow on the stomach (0..1).
Organs: `stomachL(x,y,scale,t,{fill,squeeze,hollow,rgb,glowA})`, `gutL(gut, squeeze(u))` with `K.makeGut(cx,cy,w,h)`.
Reused from mist.js: `K.glow K.rays K.fog K.soundRings K.clock K.bowl K.cross K.glowText K.tunnel` (pass gold `'243,217,140'` instead of cyan so they match).
Colours: `LG.G` (palette). Add new props to legend.js in the same style (flat polygons with a lit and a shaded face, gold trim, glow, no outlines).
Space props (`import * as SP from './core/space.js'`, added 2026-12-09, worked example `kit/examples/shots-geminids-legend.js`):
`SP.rock(x,y,r,{rot,heat,heatDir,seed})` faceted asteroid with ember side-glow · `SP.comet(x,y,ang,len,{a})` · `SP.streak(x0,y0,x1,y1,p,{tail,w,rgb})` shooting-star streak (p runs 0..1+tail)
· `SP.earthGlobe(x,y,r,{rot})` · `SP.crescent(x,y,r,{frac,tilt})` · `SP.limb(topY)` Earth horizon arc (returns y-of-limb(x)) · `SP.stars(t,y1,a,n,seed)`.
`LG.peaks(..., { behind: () => {...} })` draws sky objects (moon, rock, comet) after the sky and before the mountains so they set behind the peaks.
Gotcha: `mixHex` needs 6-digit hex ('#000000', not '#000'); a bad colour string makes canvas silently keep the previous fill.

## Shot recipe
`const st = cut(i)` (L(i) - 0.08), key moments `Wd('word', i) - st`, draw uses `lt` (time in shot), end each shot with `cue(t, type)`.
Cue types: growl whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm. A soft whoosh under every cut is automatic.
One idea per shot, the picture changes just before its line, reveals land on their word. Mix figure shots (hook, listening, pain, payoff) with prop/organ shots.
Use a different crown/pose/expression when a second figure is needed; keep one hero figure per video.

## QA (same as always, plus)
Contact sheet every 1.5 s then full-size frames of anything doubtful: face visible (not covered by a portal or hand), skin grey-teal (not yellow/black = colour bug),
no ghost outline offset from the body (glow pass must use the same lean), captions readable and on the word, nothing clipped by the portal ring,
sparks and ray burst not hiding the captions.
