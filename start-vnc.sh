#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-23976}"
DISPLAY_NUM=99
XDISPLAY=":${DISPLAY_NUM}"
VNC_PORT=5900
NOVNC_SHARE="/nix/store/n7h60i6lqysmya4clas5vghfsjc6sspa-novnc-1.6.0/share/webapps/novnc"
PULSE_RUNTIME="/tmp/pulse-runtime"

exec 9>/tmp/replit-browser-vnc.lock
if ! flock -n 9; then
  echo "[vnc] Another browser session still owns the VNC services."
  exit 1
fi

WEB_DIR="$(mktemp -d /tmp/vnc-web.XXXXXX)"

xdisplay_is_ready() {
  python3 -c 'import socket, sys; s = socket.socket(socket.AF_UNIX); s.settimeout(0.5); s.connect(sys.argv[1]); s.close()' "$1" >/dev/null 2>&1
}

terminate_tree() {
  local pid="$1"
  local child
  while read -r child; do
    if [ -n "$child" ]; then
      terminate_tree "$child"
    fi
  done < <(ps -o pid= --ppid "$pid" 2>/dev/null || true)
  kill -TERM "$pid" 2>/dev/null || true
}

while [ "$DISPLAY_NUM" -lt 200 ]; do
  DISPLAY_LOCK="/tmp/.X${DISPLAY_NUM}-lock"
  DISPLAY_SOCKET="/tmp/.X11-unix/X${DISPLAY_NUM}"
  if [ -e "$DISPLAY_LOCK" ]; then
    lock_pid="$(tr -d '[:space:]' < "$DISPLAY_LOCK" 2>/dev/null || true)"
    if [[ "$lock_pid" =~ ^[0-9]+$ ]] && kill -0 "$lock_pid" 2>/dev/null; then
      DISPLAY_NUM=$((DISPLAY_NUM + 1))
      continue
    fi
    rm -f "$DISPLAY_LOCK"
  fi
  if [ -S "$DISPLAY_SOCKET" ]; then
    if xdisplay_is_ready "$DISPLAY_SOCKET"; then
      DISPLAY_NUM=$((DISPLAY_NUM + 1))
      continue
    fi
    rm -f "$DISPLAY_SOCKET"
  fi
  break
done
if [ "$DISPLAY_NUM" -ge 200 ]; then
  echo "[vnc] No free X display was found."
  exit 1
fi
XDISPLAY=":${DISPLAY_NUM}"

cleanup() {
  local exit_code="${1:-$?}"
  trap - EXIT INT TERM
  echo "[vnc] Shutting down..."
  for pid in "${NOVNC_PID:-}" "${VNC_PID:-}" "${FIREFOX_PID:-}" "${XVFB_PID:-}" "${AUDIO_WATCHDOG_PID:-}"; do
    if [ -n "$pid" ]; then
      terminate_tree "$pid"
    fi
  done
  for pid in "${NOVNC_PID:-}" "${VNC_PID:-}" "${FIREFOX_PID:-}" "${XVFB_PID:-}" "${AUDIO_WATCHDOG_PID:-}"; do
    if [ -n "$pid" ]; then
      wait "$pid" 2>/dev/null || true
    fi
  done
  rm -rf "$WEB_DIR"
  exit "$exit_code"
}
trap 'cleanup $?' EXIT
trap 'cleanup 130' INT
trap 'cleanup 143' TERM

# ── Custom web dir ───────────────────────────────────────────────────────────
cp -r "$NOVNC_SHARE/." "$WEB_DIR/"
chmod -R u+w "$WEB_DIR"
cat > "$WEB_DIR/index.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Firefox</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background: #1C1B22; overflow: hidden; }
    #vnc-frame { position: fixed; inset: 0; width: 100%; height: 100%; border: none; }
    #loading {
      position: fixed; inset: 0; display: flex; flex-direction: column;
      align-items: center; justify-content: center; background: #1C1B22;
      color: #FBFBFE; font-family: system-ui, sans-serif; gap: 16px; z-index: 10;
    }
    #loading svg { animation: spin 1.2s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    #loading p { font-size: 14px; color: rgba(251,251,254,0.55); }
    #audio-btn {
      position: fixed; bottom: 14px; right: 14px; z-index: 100;
      width: 36px; height: 36px; border-radius: 50%;
      background: rgba(28,27,34,0.85); border: 1px solid rgba(255,255,255,0.15);
      color: #FBFBFE; cursor: pointer; display: flex; align-items: center; justify-content: center;
      font-size: 16px; backdrop-filter: blur(6px); transition: background 0.2s;
    }
    #audio-btn:hover { background: rgba(144,96,223,0.5); }
  </style>
</head>
<body>
  <div id="loading">
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <circle cx="20" cy="20" r="16" stroke="rgba(144,96,223,0.2)" stroke-width="4"/>
      <path d="M20 4 A16 16 0 0 1 36 20" stroke="#9060DF" stroke-width="4" stroke-linecap="round"/>
    </svg>
    <p>Starting Firefox...</p>
  </div>

  <iframe
    id="vnc-frame"
    src="vnc.html?autoconnect=true&reconnect=true&reconnect_delay=2000&resize=scale&show_dot=false&path=&view_only=false"
    style="display:none"
    title="Firefox"
  ></iframe>

  <audio id="audio" preload="none"></audio>
  <button id="audio-btn" title="Unmute audio">🔇</button>

  <script>
    const frame = document.getElementById('vnc-frame');
    const loading = document.getElementById('loading');
    const audioEl = document.getElementById('audio');
    const audioBtn = document.getElementById('audio-btn');
    let audioOn = false;

    frame.addEventListener('load', () => {
      loading.style.display = 'none';
      frame.style.display = 'block';
    });
    frame.style.display = 'block';
    setTimeout(() => { loading.style.display = 'none'; }, 6000);

    function startAudio() {
      audioEl.src = '/api/audio?t=' + Date.now();
      audioEl.play().catch(console.warn);
      audioOn = true;
      audioBtn.textContent = '🔊';
      audioBtn.title = 'Mute audio';
    }

    function stopAudio() {
      audioEl.pause();
      audioEl.src = '';
      audioOn = false;
      audioBtn.textContent = '🔇';
      audioBtn.title = 'Unmute audio';
    }

    audioBtn.addEventListener('click', () => {
      if (audioOn) { stopAudio(); } else { startAudio(); }
    });
  </script>
</body>
</html>
EOF

# ── PulseAudio ───────────────────────────────────────────────────────────────
echo "[vnc] Configuring PulseAudio..."

# The system PulseAudio runs at this socket (pre-started by the Replit environment)
PULSE_SOCKET="unix:/var/run/pulse/native"
export PULSE_SERVER="$PULSE_SOCKET"

# Wait for PulseAudio to be reachable (up to 10 s)
PULSE_READY=0
for i in $(seq 1 33); do
  if pactl info &>/dev/null; then PULSE_READY=1; break; fi
  sleep 0.3
done

ensure_firefox_sink() {
  if ! pactl list short sinks 2>/dev/null | grep -q Firefox; then
    pactl load-module module-null-sink \
      sink_name=Firefox \
      sink_properties=device.description=Firefox \
      2>/dev/null || true
    pactl set-default-sink Firefox 2>/dev/null || true
  fi
}

if [ "$PULSE_READY" = "1" ]; then
  ensure_firefox_sink
  echo "[vnc] PulseAudio ready (sink: Firefox)"
  echo "$PULSE_SOCKET" > /tmp/pulse-server
  # Watchdog: re-create the Firefox sink if PulseAudio restarts and loses it
  bash -c 'while true; do sleep 15; pactl list short sinks 2>/dev/null | grep -q Firefox || { pactl load-module module-null-sink sink_name=Firefox sink_properties=device.description=Firefox 2>/dev/null || true; pactl set-default-sink Firefox 2>/dev/null || true; }; done' &
  AUDIO_WATCHDOG_PID=$!
else
  echo "[vnc] WARNING: PulseAudio not reachable — audio disabled"
  echo "" > /tmp/pulse-server
fi

# ── Xvfb ────────────────────────────────────────────────────────────────────
echo "[vnc] Starting Xvfb on ${XDISPLAY} (1280x720)..."
Xvfb "${XDISPLAY}" -screen 0 1280x720x24 -ac +extension GLX +render -noreset &
XVFB_PID=$!

XVFB_READY=0
for i in $(seq 1 30); do
  if kill -0 "$XVFB_PID" 2>/dev/null && xdisplay_is_ready "/tmp/.X11-unix/X${DISPLAY_NUM}"; then
    echo "[vnc] Xvfb ready."
    XVFB_READY=1
    break
  fi
  if ! kill -0 "$XVFB_PID" 2>/dev/null; then
    break
  fi
  sleep 0.3
done
if [ "$XVFB_READY" != "1" ]; then
  echo "[vnc] Xvfb did not become ready on ${XDISPLAY}."
  exit 1
fi

export DISPLAY="${XDISPLAY}"

# ── Firefox ──────────────────────────────────────────────────────────────────
echo "[vnc] Starting Firefox (Private Browsing)..."
export MOZ_CUBEB_BACKEND=pulse
export PULSE_SINK=Firefox
# Use a persistent profile dir so OpenH264 codec survives restarts.
# --private-window still keeps browsing history/cookies session-only.
FIREFOX_PROFILE="/tmp/firefox-profile"
mkdir -p "$FIREFOX_PROFILE"
firefox \
  --no-sandbox \
  --profile "$FIREFOX_PROFILE" \
  --new-instance \
  --private-window \
  about:blank \
  &
FIREFOX_PID=$!

sleep 2

# ── x11vnc ───────────────────────────────────────────────────────────────────
echo "[vnc] Starting x11vnc on port ${VNC_PORT}..."
x11vnc \
  -display "${XDISPLAY}" \
  -nopw \
  -listen localhost \
  -rfbport "${VNC_PORT}" \
  -shared \
  -forever \
  -noxdamage \
  -quiet \
  &
VNC_PID=$!

sleep 1
if ! kill -0 "$VNC_PID" 2>/dev/null; then
  echo "[vnc] x11vnc failed to start on port ${VNC_PORT}."
  exit 1
fi

# ── noVNC ────────────────────────────────────────────────────────────────────
echo "[vnc] noVNC serving on port ${PORT}..."
novnc \
  --listen "0.0.0.0:${PORT}" \
  --vnc "localhost:${VNC_PORT}" \
  --web "${WEB_DIR}" &
NOVNC_PID=$!
wait "$NOVNC_PID"
