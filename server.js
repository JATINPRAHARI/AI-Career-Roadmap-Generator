const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;
const PISTON_ENDPOINT = "http://localhost:2000/api/v2/execute";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.post("/api/execute", async (req, res) => {
  try {
    const language = String(req.body?.language || "").trim();
    const code = typeof req.body?.code === "string" ? req.body.code : "";

    if (!language) {
      res.status(400).json({ error: "Missing language." });
      return;
    }

    console.log({ language, code });

    const upstream = await fetch(PISTON_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language,
        version: "*",
        files: [{ name: "main", content: code }],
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
  console.log(`Proxy listening on http://localhost:${PORT}`);
});

