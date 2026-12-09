#!/usr/bin/env bash
# Idempotent. Builds the edge-tts venv (Malayalam + English narration with per-word timing).
# Verification stays ON: the sandbox proxy CA is appended to the venv's certifi bundle so aiohttp trusts it.
set -e
W=${W:-/home/claude/work}; mkdir -p "$W"
[ -x "$W/ttsenv/bin/python" ] || python3 -m venv --system-site-packages "$W/ttsenv"
"$W/ttsenv/bin/pip" install -q edge-tts 2>&1 | tail -1 || true
CA=/root/.ccr/ca-bundle.crt
CERT=$("$W/ttsenv/bin/python" -c "import certifi;print(certifi.where())")
# The old check looked for line 2 of the bundle, which is an ordinary root already present in certifi, so the proxy CA was never
# appended and edge-tts failed with "self-signed certificate in certificate chain" (seen 2026-12-09). Use an explicit marker instead.
if [ -f "$CA" ] && ! grep -qF "# banana-proxy-ca" "$CERT"; then
  { echo "# banana-proxy-ca"; cat "$CA"; [ -f /root/.ccr/system-trust.ca.pem ] && cat /root/.ccr/system-trust.ca.pem; } >> "$CERT" || true
fi
"$W/ttsenv/bin/python" -c "import edge_tts; print('edge-tts ok')"
