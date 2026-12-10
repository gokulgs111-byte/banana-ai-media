# Banana AI: Myth look runbook ("Tirumala myth look")

Look for devotional, mythology and temple-legend stories. It comes from Goku's skill `tirumala-myth-shorts` (Toon-Puranas style): flat chibi
cut-outs with thick plum-black outlines acting in sunlit low-poly 3D sets, the camera always moving, a new picture about every 1.6-2 s,
bold captions with the key word in gold, a soft temple drone with a few chimes. It is the 3D engine plus a myth kit, so the build, render
and posting steps are the same as `kit/RUNBOOK-3D.md`; this file lists only what is different. Project template: `kit/template-myth`
(a worked example: an original 18-line, 58 s legend about why pilgrims give their hair, as `script.json` + `src/shots.js`;
`kit/template-myth/README.md` describes every file of the myth kit and the shot anatomy).

If the skill `tirumala-myth-shorts` is available in your session you may read its `SKILL.md` and `references/` (story shape, style bible,
sound design). Do not depend on it: everything needed to build is in this folder, and the skill's local-voice steps (Kokoro, voice shaping,
`myth_cast.py`) do NOT work in the cloud.

## 0. Rules for myth content (non-negotiable)
- Respect first. Show deities kindly (serene, never mocked, never in a joke). Tell it as "the legend says" and name the tradition the telling follows.
- Check every story detail in at least two reliable sources and list them in `script.json` "sources". Original wording and original pictures only.
- No politics, no communal angle, no claims about other faiths, no invented miracles beyond the legend.

## 1. Script
- Shape: a hook that corrects a belief or poses a riddle, a mystery (the odd fact that needs explaining), the origin, a deal or vow, one obstacle,
  a kind act that resolves it, a "still true today" beat (the practice that exists because of it), and a last line that mirrors the hook.
- Malayalam: about 70-95 words, 600-850 characters (never over 1,000) for 40-55 s, as the Instagram/Facebook task says. English: about 2.6-2.8 words per second.
- A line is a CUT: split each sentence into 1-3 shots of 1.2-2.4 s. `script.json` fields as in the template: title, voice, lead 0.3, outro 1.2, gap 0.1,
  `"music": "myth"`, `"pill": "SERIES NAME · PART 1"` (the small series label at the top; it shows in the first 2.5 s and the last 8 s), sources, lines.
- Each line has `text` and `caps`: `|` starts the next caption, `*` marks the gold word, 1-3 words per caption. Latin captions are drawn in ALL CAPS;
  Malayalam captions are drawn as written (the template has a Malayalam font).
- DELETE `speed` and `voice_fx` from the example `script.json` (they belong to the local voice shaper). Keep `voice` only as the edge-tts voice name when you use edge-tts.

## 2. Voice (cloud: narrator only)
- Malayalam: ElevenLabs "Sandhosh", exactly as `kit/VOICE.md` says (one generation, word timings, `python3 kit/voice_eleven.py <project> narration.mp3 words.json`).
- English: edge-tts: set `"voice": "en-US-AndrewNeural"` and run `/home/claude/work/ttsenv/bin/python kit/voice_ml.py <project>` (build the venv with `bash kit/setup_tts.sh`),
  or ElevenLabs if the budget rule of the task allows it.
- Characters do not get separate voices in the cloud: the narrator tells the whole story, and what a character says goes in a caption of its own ("the legend says he told her: ...").

## 3. Build
1. Copy `kit/template-myth` into a NEW folder `/home/claude/work/<yyyy-mm-dd>-<slug>/` (cp -r, never rm -rf). Environment as in `kit/RUNBOOK-3D.md` section 1
   (always `export SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`; a 58 s video renders in about 12-16 minutes, so render in the background).
2. Rewrite `src/shots.js` for the new legend. Use the kit: `mk('balaji')` and the other cut-outs in `src/core/myth.js` (Balaji, the stone idol, Varaha, Padmavati, Kubera, a cowherd,
   Neela Devi, pilgrims seen from behind; moods, poses, props, glow), sets in `src/core/mythworld.js` (`hillsSet` dusk/day/night, `gopuramSet`, `forestSet`, `treasurySet`, `anthill`, `rayFan`, `diyas`),
   acting in `src/core/animate.js` (`act()`, `gesture.*`), 2D effects in `src/core/fx.js` (motes, petals, embers, rays, coin rain, impact star, stamps, label cards, rain, snow, lightning, route map).
   Characters outside that cast: draw them with the same `MythToon` look (flat fills, thick outline) and keep names and looks in `kit/posted.json` under "cast" with look "myth".
   2-3 shots per line, `tr:` transitions (`whip`, `glint`, `flash`, `punch`) on about one cut in four, every character acting all the time (`act(p, t, {idle|hop|nod|pop})`),
   every shot with camera motion and slight roll, `set.anim(t)` each frame. Framing: two-shots at x = +-0.45 with the camera 5 or more away; solo close-ups at 3-4; faces above the caption zone (y 1250-1550).
3. `node tools/capture.mjs check` (CHECK OK), `node tools/capture.mjs cues`, then `python3 tools/myth_audio.py mix .` (temple drone + effects + voice, about -14 LUFS; this replaces `tools/mix.py`).
   Cue types for `cue(t, type)`: chime (a name or holy word), sparkle (reveal, glint), coin/coins, rise (just before a reveal), swoosh (most cuts, soft), bell (open and close), thud; about one effect per 2-3 s.
4. QA: `node tools/capture.mjs sheet review/all.jpg 2 8` and read the whole sheet, then key frames full size. Every character fully inside the frame, faces above the captions, thick ink outline, flat fills,
   captions on the word being said and spelled right, the holy figure never the butt of a joke. `python3 tools/myth_audio.py check data/mix.wav`.
5. Render, cover and share copy exactly as `kit/RUNBOOK-3D.md` sections 3 (step 4) and 4. Post as `kit/RUNBOOK.md` section 5 says for the platforms of your task. Log in `kit/posted.json` with `"look": "myth"`.
