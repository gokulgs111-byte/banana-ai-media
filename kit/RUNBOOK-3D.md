# Banana AI: 3D look runbook ("Tall Tale 3D")

The 3D look is the default look for every daily video since 2026-12-10 (Goku: "the 3D is good"; the Legend and Mist looks are on hold). Devotional and mythology stories use the myth look in `kit/RUNBOOK-MYTH.md`, which is this engine plus a myth kit. Everything is still code (three.js in headless Chrome, ffmpeg, numpy sound).
The voice comes from ElevenLabs when the paid Starter plan has enough characters (see `kit/VOICE.md`), otherwise from the free edge-tts voice.

Look = flat 2D cartoon people (big round heads, ink outlines) acting inside a sunny 3D small-town world, the camera always moving,
one-word captions, a new shot every ~1.7-3 s. Manual for the engine: `kit/STYLE-TALLTALE-3D.md`. Project template:
`kit/template-3d-talltale` (it contains a worked example, "The Girl Who Was Mailed To Grandma", as `script.json` + `src/shots.js`).
Sets in the engine: mainStreet, interior, meadow. If the story does not fit those sets and props, build the missing props or set in the same look (flat fills, thick ink outline) or pick another story.

## 0. When to use it
- 3D is the look of every daily video except devotional / mythology / temple-legend stories (those use `kit/RUNBOOK-MYTH.md`). Log `look: "3d"`.
- Voice: ElevenLabs where the budget allows (see below and `kit/VOICE.md`). If `account_get_usage` shows a free tier or too few characters, or the Malayalam word timings cannot be matched (step 2), still make the 3D video but with the free edge-tts narration (`voice_ml.py`; voice en-US-AndrewNeural, so an English video on a Malayalam day) and say so in the report. If the 3D shots cannot be made clean after two rounds of fixes, post nothing that day and say why.
- Malayalam captions work: the template carries a Malayalam font, and caption text is drawn as written.
- The lane (A explainer / B Banana Tales) and language rules of the daily task still decide the topic. Tell the topic as a short story with one or two cartoon characters (a "what happens when" can be a person living through it). The story is original; take the format, never another channel's script, characters, shots or jokes.

## 1. Environment (one-time per session)
- node 22+, ffmpeg, /usr/bin/google-chrome, python3 with numpy, scipy, Pillow (`pip install --break-system-packages numpy scipy pillow`).
- No GPU in the cloud, so always render with software GL: `export SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`.
  Measured 2026-12-10: contact sheet of 34 frames = 25 s; a full 52 s video (1,236 frames) = about 11 minutes, 1080x1920, 30 MB master.
- Project = copy of `kit/template-3d-talltale` into `/home/claude/work/<yyyy-mm-dd>-<slug>/` (cp -r into a NEW folder, never rm -rf).

## 2. Script and voice
- Script: 40-60 s. English about 130-160 words (about 2.7 words per second); Malayalam about 95-125 words (about 1.7 words per second). A line is a CUT (1.5-3.5 s); `script.json` fields as in the template: title, voice (ignored for ElevenLabs), lead 0.3, outro 1.2, gap 0.18, music "bounce", sources, lines. The first line is the hook (true, paid off at the end, never "Do you know..."), the last line loops back to it.
- ONE ElevenLabs generation (never retry): load `mcp__ElevenLabs__creative_generate_speech`, `creative_get_flow_run_status`, `creative_transcribe_audio`, `creative_list_voices` with ToolSearch.
  - English voice: "Roaming Parks - Expressive Narrator", voice_id `Hi6oWB3tMcfAzi309iAU`, model `eleven_v4`, generations_count 1, prompt = all `lines[].text` joined with single spaces (a 151-word script = 831 credits, 50 s).
  - Malayalam voice: Sandhosh (see `kit/VOICE.md`).
- Download the mp3 from `creative_get_flow_run_status` (media[0].url). Word timings: use `media[0].words` if present. It is often missing, so then transcribe the same audio:
  `creative_transcribe_audio` (model eleven_scribe_v1, connect_from = the speech node_id, same flow_id; it costs 0 credits), then `creative_get_flow_run_status(flow_id, session_ids=[<transcribe session>])` and read `transcripts[0].words`.
  Keep only entries with `type == "word"` and save them as a JSON list `words.json` of `{text,start,end}`. The count must equal the script's whitespace-separated word count.
- `python3 kit/voice_eleven.py <project> narration.mp3 words.json` builds data/narration.wav, lines.json and words.json (24 kHz, lead and outro silence). It stops on a word-count mismatch: then make the video in English with the edge-tts voice (`kit/voice_ml.py`) instead of guessing.

## 3. Shots and QA
1. Rewrite `src/shots.js` for the new story: one shot per line (two for long lines), key moments on words with `Wd('word', line)`, reuse the kit in `src/core` and the manual in `kit/STYLE-TALLTALE-3D.md`. Keep the new story visibly different from the last 5 posts (opening shot, set order, props).
2. `node tools/capture.mjs check` must print CHECK OK; then `node tools/capture.mjs cues` and `python3 tools/mix.py .`
3. `node tools/capture.mjs sheet review/all.jpg 1.5 8` (about 25 s) and LOOK at it with Read: captions on the word being said, nothing cut off, nothing colliding with the caption zone, one clear subject per shot, props move with their holders. Fix and repeat. Look at doubtful frames full size: `node tools/capture.mjs frames review/f "4.2,9.0"`.
4. Render in the background so the run is not blocked: `nohup node tools/capture.mjs video renders/<slug>.mp4 > render.log 2>&1 &`, poll `tr '\r' '\n' < render.log | tail -1` (about 11-16 minutes for 50 s). Stop only processes you started.

## 4. Cover (the first 2 frames) and share copy
- Clean frame (no captions): `QS='&res=0.6&aa=0&shadow=1024&nocap=1' SOFTWARE_GL=1 node tools/capture.mjs frames review/cov "<t>"` with a striking, readable `t` (a big face or the key prop, not a wide shot).
- Text on it: `python3 tools/cover.py review/cov/t<t>.jpg "LINE ONE" "LINE TWO" renders/<slug>-cover.jpg` (2 short lines, 4 words or fewer in total, true to the hook). LOOK at the jpg.
- Share copy with the cover on the first two frames (one pass from the master, under 25 MB):
  `ffmpeg -y -i renders/<slug>.mp4 -i renders/<slug>-cover.jpg -filter_complex "[1:v]scale=1080:1920,format=yuv420p[c];[0:v][c]overlay=enable='lt(t,0.09)',format=yuv420p[v]" -map "[v]" -map 0:a -c:v libx264 -crf 25 -preset slow -c:a aac -b:a 160k -movflags +faststart renders/<slug>-share.mp4`
  Then grab frames at t=0 and t=0.3 and check that the first is the cover and the second is the real opening.

## 5. Post
Same as `kit/RUNBOOK.md` section 5 (host share mp4 + cover jpg in `videos/`, post YouTube with the cover as `thumbnail`, Instagram, Facebook, wait about 10 minutes, `git rm` the files, update `kit/posted.json`). YouTube title: plain searchable phrase first, under about 70 characters, ending " #shorts"; description: hook line, one plain sentence, 3-5 hashtags. Log the post with `"look": "3d"`, `"lane"`, `"duration_s"`, `"voice": "elevenlabs"` and `"characters"` (credits used).

## 6. First 3D post (2026-12-10)
"The Girl Who Was Mailed To Grandma" (the template's example story, re-voiced with ElevenLabs), 51.5 s, YouTube Pz1Pl-1kVKc.
