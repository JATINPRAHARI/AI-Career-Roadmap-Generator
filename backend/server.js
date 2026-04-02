const express = require("express");
const cors = require("cors");

const PORT = Number(process.env.PORT || 5050);
const PISTON_ENDPOINT = process.env.PISTON_ENDPOINT || "http://192.168.29.83:2000/api/v2/execute";

const app = express();

// Keep CORS enabled for local dev (Expo web runs on a different port).
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Proxy for code execution.
// Accepts: { language, filename, code, stdin }
// Calls Piston: POST /api/v2/execute
app.post("/api/execute", async (req, res) => {
  try {
    const language = String(req.body?.language || "").trim();
    const filename = String(req.body?.filename || "").trim();
    const code = typeof req.body?.code === "string" ? req.body.code : "";
    const stdin = typeof req.body?.stdin === "string" ? req.body.stdin : "";

    if (!language || !filename) {
      res.status(400).json({ error: "Missing language or filename." });
      return;
    }

    const upstream = await fetch(PISTON_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language,
        version: "*",
        files: [{ name: filename, content: code }],
        stdin,
      }),
    });

    const contentType = upstream.headers.get("content-type") || "application/json";
    const text = await upstream.text();

    res.status(upstream.status);
    res.setHeader("content-type", contentType);
    res.send(text);
  } catch (err) {
    const message = err?.message ? String(err.message) : String(err);
    res.status(500).json({ error: "Proxy error.", message });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Compiler proxy listening on http://localhost:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`Proxying to Piston at ${PISTON_ENDPOINT}`);
});
