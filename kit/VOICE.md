# Voice status

Updated 2026-12-09 by Claude for Goku.

Malayalam voice: CHOSEN by Goku = ElevenLabs "Sandhosh - Natural Narrative Male", voice_id 9QYngOhb1CDYGQEqW2vL, model eleven_v4.
ElevenLabs plan: FREE as of 2026-12-09 (about 7,300 characters left that month). Goku has not upgraded yet.

Punjabi voice (made for a one-off preview 2026-12-09): ElevenLabs "Diljit - Warm, Soft & Gentle Narrator", voice_id dDXF3rYCcuphWEQ3oGew
(language pa, accent pa-standard), model eleven_v4, 421 characters for a 89-word script. edge-tts has NO Punjabi (pa-IN) voice, only hi-IN and en-IN.
Other Punjabi voices seen in creative_list_voices (languages ["pa"]): Vidya 2XSBLu7rnpd4JxpaawPV (female, upbeat), Sukhraj WzISoHpydvAl7sH7AsCH,
HInd 2 L5fWthkLzye1WXMaGVhY, Jaskirat fBXc7vfuym7wUXyB57Eo (hi-punjabi accent, expressive narrator). Same licence rule below applies: free plan = private preview only.

Licence rule: ElevenLabs says audio made outside a paid plan cannot be used commercially, and that stays true even if the plan is
upgraded later. So audio generated on the free plan must NOT be posted to the channel (it is for private previews only).

Rule for every run:
1. Call mcp__ElevenLabs__account_get_usage (load it with ToolSearch). If `tier` is "free": do NOT post a Malayalam video.
   On a Malayalam day (odd day of month) make the English video instead (edge-tts voice en-US-AndrewNeural), and say so in the report.
2. If `tier` is a paid tier (starter, creator, pro, ...) and the remaining characters cover the script: make the Malayalam narration
   with Sandhosh (below), and post it.

How to make the Sandhosh narration (paid plan only):
- Load mcp__ElevenLabs__creative_generate_speech and mcp__ElevenLabs__creative_get_flow_run_status with ToolSearch.
- ONE call: creative_generate_speech with voice_id 9QYngOhb1CDYGQEqW2vL, model_id eleven_v4, generations_count 1 (the default is 2, which doubles the cost),
  prompt = all script lines joined with single spaces. Never call it a second time to retry.
- Wait about 20 s (a 35 s narration takes about 15 s), then creative_get_flow_run_status with the flow_id and session_ids it returned.
  When all_completed is true, take media[0].url and media[0].words (59 words for a 59-word script, one entry per space-separated word).
- `curl -o narration.mp3 "<media url>"`, save the words array as words.json, then
  `python3 kit/voice_eleven.py . narration.mp3 words.json` (builds data/narration.wav, lines.json, words.json). It stops if the word counts differ.
- Keep the script at 55-65 words (about 35 s, about 500 characters of Malayalam).

2026-12-09 beat-chant video (Malayalam, Sandhosh, 47 words, 278 credits for 24.6 s): ElevenLabs read the chorus lines as spoken rhythm; voice_beat.py moved each chunk onto the beat.
Free-plan audio again: private preview only until the plan is upgraded.
