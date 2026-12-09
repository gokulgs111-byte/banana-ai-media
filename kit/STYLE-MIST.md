> SUPERSEDED on 2026-12-09: the default look is now LEGEND, see `kit/STYLE-LEGEND.md` and `kit/template-legend` (Goku asked for the flat-vector epic look of his new reference reel).
> Daily runs: build from `kit/template-legend`, not `kit/template-mist`. This file stays for reference and for beat/chant videos (`kit/template-mist`).

# MIST: the Banana AI look (default for every video)

Dark, cinematic, layered. Everything is drawn in code on a 1080x1920 canvas, no AI images, no stock footage.
Inspired by the general mood of dark mythology reels (fog, light rays, silhouettes, small serif subtitles), but every
character, scene and shape here is our own. Never trace, copy or recreate another creator's artwork, characters or scenes.

## Look rules
- Palette: deep teal night (#04101a to #376a70), amber warmth (#FFB45A), cyan for energy / "inside the body" (#7FE7FF),
  cream text (#F3E9D2), red-orange only for warnings (#FF6A4D). No bright flat colours, no white backgrounds.
- Depth: every scene has 3+ layers (sky glow, far, mid, near, fog between them, motes in front). The camera is always
  moving: slow push-in per shot (`zoom`), parallax drift, a gentle sway. Cuts dissolve in 0.22 s (main.js does it).
- People are faceless rim-lit silhouettes (`K.person`). Organs / insides glow in x-ray style.
- Arc: start dark and uneasy, get lit as the idea is explained, end on a warm payoff (dawn / gold light).
- Captions: cream serif, soft shadow, ONE amber word, 1-3 words, y 1340 (zone ~1230-1450). Keep key visuals above y 1200.
- Film finish (main.js): vignette, faint grain, fade from/to black.

## Files
- `src/core/mist.js`: the engine (below). `src/core/captions.js`: serif captions. `src/main.js`: camera, dissolve, cover.
- `src/shots.js`: the shot list; the stomach-growl file is the working reference for every pattern.
- `script.json`: `{voice, lead, outro, gap, music:"tension", cover:{t, text, tag?}, hook, sources, lines:[{text, caps}]}`.
- `index.html` fonts: MistSerif (Noto Serif Malayalam, has Latin + digits), Cinzel (numerals, tags).

## Engine (import * as K from './core/mist.js')
Backdrops: `forest(lt,{mood:'night'|'amber'|'dark'|'dawn', sx, rayA, fogA, horizon})` · `cavern(lt,{rgb,a,cy})` (dark inside-the-body room)
· `sky(stops)` · `tunnel(lt,{speed,rgb,waveZ,waveA,warm})` (camera flying down a tube; waveZ 0..1 = glowing ring racing at you).
Light: `glow(x,y,r,'r,g,b',a)` · `rays(ox,oy,t,{n,spread,a,rgb,aim})` · `fog(y,t,{rgb,a,h})` · `motes(t,{n,rgb,a,size,rise,wind,y0,y1})`
· `soundRings(x,y,t,{n,r0,r1,a,rgb,lw,squash})` · `burst(x,y,p,{n,r,rgb})` (p 0..1 spark burst).
People: `person({x,y,s,pose,lean,belly,bellyRgb,rim,rimDir,body,t,breathe})`, poses `stand belly ear open hunch hips`,
`lerpPose(a,b,k)` to move between poses (or pass `{L:[x,y],R:[x,y]}` hand targets, local coords, feet at 0,0, up = -y).
Anatomy: `torsoXray({cx,cy,w,h})` · `makeGut(cx,cy,w,h)` + `drawGut(gut, squeeze(u))` + `gut.stroke(u0,u1,w,col,a)` · `stomach(x,y,scale,t,{fill,squeeze,hollow,rgb,glowA})`.
Props: `clock(x,y,r,hours,a)` · `bowl(x,y,r,a,dim)` · `cross(x,y,r,a)` · `glowText(txt,x,y,size,{font:'Cinzel',rgb,a,sc})`.
Sunset / light-science props (added 2026-12-09 for the Punjabi "why is the sunset red" video; shot list in `kit/examples/shots-sunset-punjabi.js`):
`forest(..., {mood:'day'|'dusk', sun:{x,y,r,rgb,core,a}})` (sun sits behind the mountains and pines; cross-fade two forests with `ctx.globalAlpha = k`)
· `sunDisc(x,y,r,{rgb,core,a})` · `prism(x,y,r,{beam,spread,src})` (white ray in, 7 colours fan out) · `scatterBeam(t,{y,grad,blueN,redN,bounce,molA})`
(air molecules, blue photons bounce off, red pass through, `grad` turns the beam white to red) · `earthView(t,{theta,blue,scatter,bracket,ghost,packets,ox,sc})`
(Earth side view, atmosphere, observer, sun `theta` rad from overhead, amber path ruler, dashed noon path).
Add new props to mist.js in the same style (flat gradient shapes, glow, no outlines) when a topic needs them.

## Languages and fonts
- Captions use `MistSerif`: Noto Serif Malayalam (Malayalam + Latin + digits) with a Noto Serif Gurmukhi face layered on top by `unicode-range`
  (U+0A00-0A7F) in index.html, so Punjabi (Gurmukhi) captions and covers render with the same look. main.js preloads both scripts.
- For another script: download its Noto Serif font (raw.githubusercontent.com/google/fonts/main/ofl/...), add one more `@font-face` for `MistSerif`
  with that script's `unicode-range`, and add a `document.fonts.load('600 100px MistSerif', '<one letter>')` line in main.js.
- Captions: write `caps` by hand for non-Latin scripts (the auto-chunker only knows Latin). Never use a lone dash or symbol with spaces around it in a
  line `text` (ElevenLabs word timing is matched to whitespace-separated words).

## Music beds (script.json "music")
`bed` (default) · `tension` (low drone) · `punjabi` (original folk-style bed: tanpura-like drone on D, plucked tumbi-style riff in D Kafi, soft dhol
groove at 104 BPM; made with Karplus-Strong strings and synthesised drums, no samples, no copied tune) · `none` · `audio/file.mp3` (royalty-free only).

## Shot recipe
`const st = cut(i)` (L(i) - 0.08), key moments `Wd('word', i) - st`, draw uses `lt` (time in shot), end with `cue(t, type)`.
Cue types: growl whoosh slide pop plop gulp boing bubbles sizzle sparkle thud slam tock zip alarm. A soft whoosh under every cut is added
automatically. One idea per shot, picture changes just before its line, reveals land on their word.

## Hook and cover (every video)
- `hook` in script.json = the first spoken line. It must stop the scroll in under 3 seconds (see RUNBOOK "Hook rules").
- `cover: {t, text}`: `t` = a clean, striking frame in the first 3 s, `text` = the hook in <= 6 words over 2 lines, `*` marks the amber word.
  main.js renders the cover as the first 2 frames of the video (instagram + facebook take their thumbnail from the first frame).
  `node tools/capture.mjs cover renders/<slug>-cover.jpg <t> "*WORD WORD|WORD WORD"` writes the same cover as a JPG (for YouTube).
- Cover text sits in the central 3:4 area (instagram grid crop). Look at the JPG before posting.

## QA (same as always, plus)
Contact sheet every 1.5-2 s, then full-size frames of anything doubtful: silhouette readable against its backdrop, captions not
clipped, nothing bright showing through gaps between trees, no element overlapping the captions by accident, cover text readable on a phone.

## Beat videos (chant / sing-along, added 2026-12-09: Malayalam "ഒറ്റ അക്ഷരം മാറിയാൽ കറി കരിയും")
Worked example: `kit/examples/shots-kari-kara-beat.js` (+ script.json fields below).
- `kit/voice_beat.py <project> narration.mp3 words.json` lays ElevenLabs speech on a beat grid. script.json: `bpm`, `lead` (time of beat 0), `endBeats`,
  per line `beats` (slot length), `pre` (silent beats before it, for a build), `anchors` ({"wordIndex": beatOffset}: that word and the ones after it land on that beat),
  `src` (repeat another line's audio: a repeated chorus costs no extra characters). It writes data/lines.json with `bpm`, `t0` and each line's `slot`.
- timing.js adds `BT(n)` (film time of beat n), `LS(i)/LE(i)` (slot start/end), `kick(t)` (1 on a beat, decays) and `beatNo(t)`; use `kick` to pulse glyphs, rings, camera punch.
- `src/core/kitchen.js`: `hearth` (dark kitchen, counter top at y 1130), `kadai` (curry pot, `burn` 0..1 turns it to charcoal with embers and smoke; rim y = 1130 - 232*s puts it on the counter),
  `shore`, `shirt` (curry drop + stain), `pairWord` (word in two colours, the key letter glowing), `glyph`, `stage` (light cones, floor glow, equaliser bars on `pulse`), `letterRain`,
  `ammaDetails` (bun + saree on K.person), `phone`, `plume` (steam/smoke), `notEqual`.
- mix.py music `folk90`: original D Kafi bed on the grid (verse, 2-beat build with a dropout, chorus drop, calm end, closing hit); reads `bpm` and `lead` from script.json.
- Rule for chant videos: never copy a song. Match tempo and energy of a reference, write your own tune and words.
