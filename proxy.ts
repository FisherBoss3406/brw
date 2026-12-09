import { Router } from "express";

const router = Router();

const STRIP_HEADERS = [
  "x-frame-options",
  "content-security-policy",
  "content-security-policy-report-only",
  "x-content-type-options",
  "strict-transport-security",
  "permissions-policy",
  "cross-origin-embedder-policy",
  "cross-origin-opener-policy",
  "cross-origin-resource-policy",
];

router.get("/proxy", async (req, res) => {
  const targetUrl = req.query.url as string;

  if (!targetUrl) {
    res.status(400).json({ error: "Missing url query parameter" });
    return;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    res.status(400).json({ error: "Invalid URL" });
    return;
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    res.status(400).json({ error: "Only http and https URLs are supported" });
    return;
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Accept-Encoding": "identity",
        "Cache-Control": "no-cache",
        "Upgrade-Insecure-Requests": "1",
      },
      redirect: "follow",
    });

    const contentType = response.headers.get("content-type") ?? "text/html";

    // Forward most response headers, stripping security ones
    for (const [key, value] of response.headers.entries()) {
      const lower = key.toLowerCase();
      if (STRIP_HEADERS.includes(lower)) continue;
      if (lower === "transfer-encoding") continue;
      if (lower === "content-encoding") continue;
      res.setHeader(key, value);
    }

    // Override content type
    res.setHeader("Content-Type", contentType);
    // Allow embedding
    res.setHeader("X-Frame-Options", "ALLOWALL");
    res.setHeader("Access-Control-Allow-Origin", "*");

    // For HTML content, rewrite base URL and inject base tag
    if (contentType.includes("text/html")) {
      const html = await response.text();
      const baseTag = `<base href="${parsedUrl.origin}${parsedUrl.pathname}" />`;
      // Inject base tag right after <head> if present, else prepend
      let modified = html;
      if (/<head[^>]*>/i.test(html)) {
        modified = html.replace(/(<head[^>]*>)/i, `$1${baseTag}`);
      } else {
        modified = baseTag + html;
      }
      res.status(response.status).send(modified);
    } else {
      // Stream binary/other content
      const buffer = await response.arrayBuffer();
      res.status(response.status).send(Buffer.from(buffer));
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(502).send(`
      <!DOCTYPE html>
      <html>
      <head><title>Connection Error</title></head>
      <body style="font-family:sans-serif;padding:40px;background:#1a1a2e;color:#e0e0e0;">
        <h2 style="color:#ff6b6b;">Unable to load page</h2>
        <p>${message}</p>
        <p style="color:#888;">The site may block embedding, require authentication, or be unavailable.</p>
      </body>
      </html>
    `);
  }
});

export default router;
