import { Router } from "express";
import { spawn } from "child_process";
import { readFileSync } from "fs";

const router = Router();

function getPulseServer(): string {
  try {
    const val = readFileSync("/tmp/pulse-server", "utf8").trim();
    if (val) return val;
  } catch {
    /* not written yet */
  }
  // Fallback: system PulseAudio socket
  return "unix:/var/run/pulse/native";
}

router.get("/audio", (req, res) => {
  const pulseServer = getPulseServer();

  res.setHeader("Content-Type", "audio/webm;codecs=opus");
  res.setHeader("Cache-Control", "no-cache, no-store");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const env = {
    ...process.env,
    PULSE_SERVER: pulseServer,
    XDG_RUNTIME_DIR: "/tmp/pulse-runtime",
  };

  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-loglevel", "quiet",
      "-f", "pulse",
      "-i", "Firefox.monitor",
      "-acodec", "libopus",
      "-b:a", "96k",
      "-application", "audio",
      "-frame_duration", "20",
      "-vbr", "on",
      "-f", "webm",
      "-cluster_time_limit", "500",
      "pipe:1",
    ],
    { env }
  );

  let headersSent = false;

  ffmpeg.stdout.on("data", (chunk: Buffer) => {
    if (!res.writableEnded) {
      if (!headersSent) {
        headersSent = true;
        res.writeHead(200);
      }
      res.write(chunk);
    }
  });

  ffmpeg.stderr.resume(); // discard stderr

  ffmpeg.on("error", (err) => {
    req.log.warn({ err }, "ffmpeg error");
    if (!res.writableEnded) res.status(503).end();
  });

  ffmpeg.on("close", (code) => {
    if (!res.writableEnded) {
      req.log.warn({ code }, "ffmpeg exited");
      res.end();
    }
  });

  const cleanup = () => {
    try { ffmpeg.kill("SIGTERM"); } catch { /* ignore */ }
  };
  req.on("close", cleanup);
  req.on("aborted", cleanup);
});

export default router;
