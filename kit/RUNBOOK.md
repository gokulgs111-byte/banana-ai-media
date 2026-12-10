# Banana AI daily Short: runbook

One original ~30-45 s vertical Short per day, alternating Malayalam (odd day of month) and English (even day),
posted to YouTube, the Banana AI Facebook Page and the banana_ai_official Instagram. Everything is code: canvas
drawing, headless Chrome capture, edge-tts narration, numpy sound. No AI images or video.
Look = 3D (Tall Tale 3D: `kit/RUNBOOK-3D.md`, template `kit/template-3d-talltale`) for everything, and the MYTH look (`kit/RUNBOOK-MYTH.md`, template `kit/template-myth`, from Goku's skill tirumala-myth-shorts) for devotional, mythology and temple-legend stories. The older 2D looks are ON HOLD since 2026-12-10 at Goku's request: MIST (`kit/STYLE-MIST.md`, `kit/template-mist`, Goku said it needs to change) and LEGEND (flat vector, `kit/STYLE-LEGEND.md`, `kit/template-legend`). Do not use them until he says so. Build steps: the runbook of the look (sections 0-4 below are the older 2D build and are kept for reference); topic, hook and script rules (sections 1-3) and posting (section 5) apply to every look. Voice = see `kit/VOICE.md` first (it can override the language).

## 0. Environment (a fresh session may have none of it)
- Need: node 22+, ffmpeg, /usr/bin/google-chrome (or set CHROME=), python3 with numpy + scipy, Pillow optional
  (`pip install --break-system-packages numpy scipy` if missing).
- `bash kit/setup_tts.sh` builds /home/claude/work/ttsenv (edge-tts). Re-run it any time; it is idempotent.
- (Older 2D build, on hold) Project = copy of `kit/template-mist` into `/home/claude/work/<yyyy-mm-dd>-<slug>/` (copy with cp -r into a NEW folder;
  never run rm -rf). It has the Mist engine (`src/core/mist.js`), serif fonts (Latin, Malayalam, Gurmukhi), unicode-safe captions, cover support and a worked example (`src/shots.js`).
- Read `kit/VOICE.md`. If it says PENDING for Malayalam, a Malayalam day becomes an English video (en-US-AndrewNeural).

## 1. Topic (original, checkable, safe)
- Read `kit/posted.json`: never repeat a topic. Look at which earlier posts did best (`stats`), lean that way.
- Trend signals: Google Trends India RSS `https://trends.google.com/trending/rss?geo=IN`, plus WebSearch for what is
  trending in Kerala / India today. Turn a trend into an evergreen "why / what happens if" explainer that can be told as a short
  visual story (body, science, space, nature, animals, everyday objects, history in one idea).
- Avoid: politics, tragedies and deaths, real people's private lives, medical advice or scary health claims,
  anything you cannot verify in two reliable sources. Never copy another creator's script, shots, art or wording.
- Write every fact into script.json `sources`.

## 2. Hook rules (EVERY video, non-negotiable)
The first spoken line decides whether anyone watches. Write 3 candidate hooks, keep the strongest, store it in script.json `hook`.
- Stops the scroll in under 3 seconds (6-12 spoken words): a surprising true claim, a myth being busted, a curiosity gap,
  a challenge, or a number with stakes. Examples of the pattern: "Your stomach growls even when it's full. Here's why." /
  "Everyone is wrong about why you yawn." / "This happens inside you every 90 minutes."
- Never open with "Do you know...", "Today we will talk about...", "Hi friends", a greeting, or a plain topic name.
- It must be TRUE and the video must pay it off (no bait-and-switch: platforms demote it and viewers leave). Last line loops back to the hook.
- The hook words are on screen as the first caption (0.35 s) and are also the cover text.

## 3. Script
- 90-110 spoken words for ~35 s: hook, escalation, a surprise in the middle, a punchy last line that loops to the hook.
- Malayalam: natural spoken Malayalam. English: plain, friendly.
- script.json: `{"voice": "en-US-AndrewNeural" (or the voice named in VOICE.md), "lead":0.4, "outro":0.9, "gap":0.3,
  "music":"tension", "hook":"...", "cover":{"t":1.2,"text":"*WORD WORD|WORD WORD"}, "sources":[...],
  "lines":[{"text":"...", "caps":"*WORD WORD | WORD *WORD"}]}`.
  A line is a cut (1.5-3.5 s). `caps`: `|` = next caption, `*` = the amber word. 1-3 words per caption.

## 4. Build (inside the project folder; older 2D build, on hold: for the 3D look follow `kit/RUNBOOK-3D.md` sections 1-4, for the myth look `kit/RUNBOOK-MYTH.md`)
1. `/home/claude/work/ttsenv/bin/python kit/voice_ml.py .` -> data/narration.wav, lines.json, words.json (word timings).
2. Rewrite `src/shots.js` in the Mist style (see STYLE-MIST.md; the template's `src/shots.js` is the worked example): one shot per line,
   `cut(i)`, `Wd('word', line)` for key moments, K.* components, `cue(t, type)`. Keep key visuals above y 1200.
3. `node tools/capture.mjs check` must print CHECK OK.
4. `node tools/capture.mjs cues` then `python3 tools/mix.py .`
5. `node tools/capture.mjs sheet review/all.jpg 1.5 8` and LOOK at the sheet (Read tool), then full-size frames of anything doubtful
   (`node tools/capture.mjs frames review/f "4.2,9.0"`): captions spelled right and on the word being said, nothing clipped,
   nothing colliding with captions, silhouettes readable. Fix and re-check. Never post a video whose frames you have not looked at.
6. Cover: pick `cover.t` (a striking clean frame in the first 3 s) and the text (the hook, <= 6 words, 2 lines), then
   `node tools/capture.mjs cover renders/<slug>-cover.jpg <t> "*WORD WORD|WORD WORD"` and LOOK at the JPG: text readable, not clipped.
7. `node tools/capture.mjs video renders/<slug>.mp4` (about 2.5 min). The cover is automatically the first 2 frames of the video.
   Then make a share copy under 25 MB: `ffmpeg -y -i renders/<slug>.mp4 -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart renders/<slug>-share.mp4`.
   Post the share copy.

## 5. Host, post, clean up
1. Run `mkdir -p videos` (git drops the empty folder after the files are removed), then copy the share mp4 AND the cover jpg to `videos/` in the repo clone (`<yyyy-mm-dd>-<slug>.mp4`, `<yyyy-mm-dd>-<slug>-cover.jpg`),
   commit, push to main. Raw URL: `https://raw.githubusercontent.com/gokulgs111-byte/banana-ai-media/main/videos/<file>` (check `curl -sSI` = 200).
2. Zapier (load tools with ToolSearch: mcp__Zapier__execute_zapier_write_action, mcp__Zapier__execute_zapier_read_action):
   - Cover on every post: Instagram and Facebook have NO cover parameter in Zapier, they take the thumbnail from the video's first frame,
     which is the cover (step 4.7). YouTube has a `thumbnail` parameter: pass the cover jpg raw URL.
   - Instagram: selected_api `InstagramBusinessCLIAPI`, action `publish_video`, tool_name `instagram_for_business_publish_video`,
     connection_id `028e14df-8e7c-8b26-8d2d-20c2e2e56262`, params `{instagramPageId:"17841468426629096", video:<raw url>, caption}`.
     If it answers "Video is still processing", wait about 2 minutes, confirm with the new_media read action that no new post
     appeared, then call once more.
   - YouTube: `YouTubeV4CLIAPI`, action `upload_video`, tool_name `youtube_upload_video` (default connection),
     params `{video, thumbnail:<cover jpg raw url>, title (hook-led, ends " #shorts"), description (hook line first, ends with hashtags incl. #shorts), tags[5-8],
     category_id:"27", privacy_status:"public", made_for_kids:false, embeddable:true, notify_subscribers:true,
     default_language:"ml"|"en", default_audio_language:"ml"|"en", license:"youtube"}`.
     If the call errors and mentions the thumbnail, FIRST check the channel for a new upload (find_video) so you never upload twice,
     and only if none exists call again without `thumbnail` (custom thumbnails can need a verified channel); say so in the report.
   - Facebook: `FacebookV2CLIAPI`, action `page_video`, tool_name `facebook_pages_create_page_video`,
     connection_id `0295c680-a09d-8f4b-a29a-f912de022aa0`, params `{page:"1494958823696671", title, source:<raw url>, description}`.
   - Captions: first line is the hook, 2-3 short lines, hashtags at the end (5-8). Health-adjacent topics get "general information,
     not medical advice". Do not claim anything the video does not support.
3. When all three accepted the video (or after a failure on one of them, once the others are done), wait about 10 minutes so
   Facebook has pulled the file, then delete the mp4 and the jpg from the repo (`git rm`, commit, push). Leave `kit/` alone.
4. Append the post to `kit/posted.json` (date, lang, topic, hook, ids) and fill `stats` for earlier posts using YouTube
   `find_video`/`get_report` and the Instagram `new_media` read (likes, comments). Commit and push.
5. Report to the user with SendUserMessage: topic, language, the hook line, the three links or ids, anything that failed, anything you
   changed in the pipeline. Short and honest.

## Rules
- One video per run, never more. If QA fails and cannot be fixed, post nothing and say why.
- Every video has a hook (section 2) and a cover (4.6, 4.7). A video without both is not ready.
- Never spend ElevenLabs credits unless `kit/VOICE.md` says the plan allows it, never use copyrighted music, never reproduce someone else's video, art or script.
- If a platform step fails twice, stop retrying that platform, finish the rest, report it.
- Do not promise reach, follower or monetisation numbers in captions or reports.

## Tracks (from 2026-12-10, evening)
Two scheduled tasks now post separate content.
- "Banana AI daily Short (YouTube)" (17:23 IST): YouTube only, English and Malayalam alternately (Malayalam on odd days of the month, English on even days), lanes A and B, 3D look (myth look only if the topic is a devotional or mythology story).
- "Banana AI daily Reel (Instagram + Facebook)" (19:07 IST): Malayalam only, mythology on odd days and small-animal-twist stories on even days; odd (myth) days use the MYTH look (`kit/RUNBOOK-MYTH.md`), even (animal) days the 3D look (`kit/RUNBOOK-3D.md`); ElevenLabs Sandhosh, posted to Instagram and Facebook only.
Section 5 above lists all three platforms: each task does only its own platforms. posted.json entries carry "track": "youtube" or "instagram-facebook" (older entries have none and went to all three). ElevenLabs characters are shared: the YouTube task keeps a reserve of 750 characters per remaining day of the billing month for the Instagram/Facebook task.
