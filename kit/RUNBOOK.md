# Banana AI daily Short: runbook

One original ~30-45 s vertical Short per day, alternating Malayalam (odd day of month) and English (even day),
posted to YouTube, the Banana AI Facebook Page and the banana_ai_official Instagram. Everything is code: canvas
drawing, headless Chrome capture, edge-tts narration, numpy sound. No AI images or video, no credits spent.

## 0. Environment (a fresh session may have none of it)
- Need: node 22+, ffmpeg, /usr/bin/google-chrome (or set CHROME=), python3 with numpy + scipy
  (`pip install --break-system-packages numpy scipy` if missing).
- `bash kit/setup_tts.sh` builds /home/claude/work/ttsenv (edge-tts). Re-run it any time; it is idempotent.
- Project = copy of `kit/template` into `/home/claude/work/<yyyy-mm-dd>-<slug>/`.
  The template already has Malayalam fonts, unicode-safe caption matching, a `growl` sound and the full shape kit.

## 1. Topic (original, checkable, safe)
- Read `kit/posted.json`: never repeat a topic. Look at which earlier posts did best (`stats`), lean that way.
- Trend signals: Google Trends India RSS `https://trends.google.com/trending/rss?geo=IN`, plus WebSearch for what is
  trending in Kerala / India today. Turn a trend into an evergreen "why / what happens if" explainer that fits the
  flat 2D style (body, science, space, animals, everyday objects, history in one idea).
- Avoid: politics, tragedies and deaths, real people's private lives, medical advice or scary health claims,
  anything you cannot verify in two reliable sources. Never copy another creator's script, shots or wording.
- Write every fact into script.json `sources`.

## 2. Script
- 90-110 spoken words for ~35 s, hook question first, a surprise in the middle, a punchy last line.
- Malayalam: write natural spoken Malayalam. English: plain, friendly.
- script.json: `{"voice": "ml-IN-MidhunNeural" | "ml-IN-SobhanaNeural" | "en-US-AndrewNeural", "lead":0.4, "outro":0.9, "gap":0.3,
  "music":"bed", "sources":[...], "lines":[{"text":"...", "caps":"*WORD WORD | WORD *WORD"}]}`.
  A line is a cut (1.5-3.5 s). `caps`: `|` = next caption, `*` = the yellow word. 1-3 words per caption.

## 3. Build (inside the project folder)
1. `/home/claude/work/ttsenv/bin/python kit/voice_ml.py .` -> data/narration.wav, lines.json, words.json (word timings).
2. Rewrite `src/shots.js` (the stomach-growl file is the working reference: one shot per line, `cut(i)`, `Wd('word', line)`
   for key moments, K.* components, `cue(t, type)`). Cue types: growl whoosh slide pop plop gulp boing bubbles sizzle
   sparkle thud slam tock zip alarm. Keep on-screen words inside x 100..980; pills with Malayalam use size <= 84.
3. `node tools/capture.mjs check` must print CHECK OK.
4. `node tools/capture.mjs cues` then `python3 tools/mix.py .`
5. `node tools/capture.mjs sheet review/all.jpg 0.5 10` and LOOK at the sheet (Read tool): captions spelled right and on the
   word being said, nothing clipped at the edges, nothing colliding with the caption zone (y 1250-1550), one visual mode per shot.
   Fix and re-check. Never post a video whose frames you have not looked at.
6. `node tools/capture.mjs video renders/<slug>.mp4` (about 1 min). Loudness should be around -13 LUFS.

## 4. Host, post, clean up
1. Copy the mp4 to `videos/<yyyy-mm-dd>-<slug>.mp4` in the repo clone, commit, push to main.
   Raw URL: `https://raw.githubusercontent.com/gokulgs111-byte/banana-ai-media/main/videos/<file>.mp4` (check `curl -sSI` = 200).
2. Zapier (load tools with ToolSearch: mcp__Zapier__execute_zapier_write_action, mcp__Zapier__execute_zapier_read_action):
   - Instagram: selected_api `InstagramBusinessCLIAPI`, action `publish_video`, tool_name `instagram_for_business_publish_video`,
     connection_id `028e14df-8e7c-8b26-8d2d-20c2e2e56262`, params `{instagramPageId:"17841468426629096", video:<raw url>, caption}`.
     If it answers "Video is still processing", wait about 2 minutes, confirm with the new_media read action that no new post
     appeared, then call once more.
   - YouTube: `YouTubeV4CLIAPI`, action `upload_video`, tool_name `youtube_upload_video` (default connection),
     params `{video, title (Malayalam/English title ending " #shorts"), description (ends with hashtags incl. #shorts), tags[5-8],
     category_id:"27", privacy_status:"public", made_for_kids:false, embeddable:true, notify_subscribers:true,
     default_language:"ml"|"en", default_audio_language:"ml"|"en", license:"youtube"}`.
   - Facebook: `FacebookV2CLIAPI`, action `page_video`, tool_name `facebook_pages_create_page_video`,
     connection_id `0295c680-a09d-8f4b-a29a-f912de022aa0`, params `{page:"1494958823696671", title, source:<raw url>, description}`.
   - Captions: first line is the hook, 2-3 short lines, hashtags at the end (5-8). Health-adjacent topics get "general information,
     not medical advice". Do not claim anything the video does not support.
3. When all three accepted the video (or after a failure on one of them, once the others are done), wait about 10 minutes so
   Facebook has pulled the file, then delete it from the repo (`git rm`, commit, push). Leave `kit/` alone.
4. Append the post to `kit/posted.json` (date, lang, topic, ids) and fill `stats` for earlier posts using YouTube
   `find_video`/`get_report` and the Instagram `new_media` read (likes, comments). Commit and push.
5. Report to the user with SendUserMessage: topic, language, the three links or ids, anything that failed, anything you
   changed in the pipeline. Short and honest.

## Rules
- One video per run, never more. If QA fails and cannot be fixed, post nothing and say why.
- Never spend ElevenLabs credits, never use copyrighted music, never reproduce someone else's video or script.
- If a platform step fails twice, stop retrying that platform, finish the rest, report it.
- Do not promise reach, follower or monetisation numbers in captions or reports.
