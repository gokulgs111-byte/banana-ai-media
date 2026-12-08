#!/usr/bin/env bash
# Idempotent. Builds the edge-tts venv (Malayalam + English narration with per-word timing).
# Verification stays ON: the sandbox proxy CA is appended to the venv's certifi bundle so aiohttp trusts it.
set -e
W=${W:-/home/claude/work}; mkdir -p "$W"
[ -x "$W/ttsenv/bin/python" ] || python3 -m venv --system-site-packages "$W/ttsenv"
"$W/ttsenv/bin/pip" install -q edge-tts 2>&1 | tail -1 || true
CA=/root/.ccr/ca-bundle.crt
CERT=$("$W/ttsenv/bin/python" -c "import certifi;print(certifi.where())")
if [ -f "$CA" ]; then
  MARK=$(sed -n 2p "$CA")
  grep -qF "$MARK" "$CERT" || cat "$CA" >> "$CERT"
fi
"$W/ttsenv/bin/python" -c "import edge_tts; print('edge-tts ok')"
