const express = require("express");
const cors = require("cors");

const PORT = Number(process.env.PORT || 3000);
const PISTON_ENDPOINT = process.env.PISTON_ENDPOINT || "http://localhost:2000/api/v2/execute";
const PISTON_BASE_URL = (() => {
  try {
    return new URL(PISTON_ENDPOINT).origin;
  } catch {
    return "http://localhost:2000";
  }
})();
const PISTON_PACKAGES_ENDPOINT = process.env.PISTON_PACKAGES_ENDPOINT || `${PISTON_BASE_URL}/api/v2/packages`;
const AUTO_INSTALL_MISSING_RUNTIMES = String(process.env.AUTO_INSTALL_MISSING_RUNTIMES || "true") !== "false";
const runtimeInstallLocks = new Map();

const EXECUTE_LANGUAGE_NORMALIZATION = {
  js: "javascript",
  node: "javascript",
  "nodejs": "javascript",
  "c++": "cpp",
};

const INSTALL_PACKAGE_LANGUAGE_BY_EXECUTE_LANGUAGE = {
  javascript: "node",
  c: "gcc",
  cpp: "gcc",
};

const app = express();

// Keep CORS enabled for local dev (Expo web runs on a different port).
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    pistonEndpoint: PISTON_ENDPOINT,
    pistonPackagesEndpoint: PISTON_PACKAGES_ENDPOINT,
    autoInstallMissingRuntimes: AUTO_INSTALL_MISSING_RUNTIMES,
  });
});

function normalizeLanguage(language) {
  const lower = String(language || "").trim().toLowerCase();
  return EXECUTE_LANGUAGE_NORMALIZATION[lower] || lower;
}

function getInstallPackageLanguage(executeLanguage) {
  return INSTALL_PACKAGE_LANGUAGE_BY_EXECUTE_LANGUAGE[executeLanguage] || executeLanguage;
}

function isUnknownRuntimeResponse(text) {
  return typeof text === "string" && text.toLowerCase().includes("runtime is unknown");
}

function parseErrorText(text) {
  const raw = String(text || "").trim();
  if (!raw) return "";
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.message === "string") return parsed.message;
  } catch {
    // no-op
  }
  return raw;
}

async function executeOnPiston({ language, version, filename, code, stdin }) {
  const upstream = await fetch(PISTON_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      language,
      version,
      files: [{ name: filename, content: code }],
      stdin,
    }),
  });
  const text = await upstream.text();
  return { upstream, text };
}

async function fetchPackages() {
  const response = await fetch(PISTON_PACKAGES_ENDPOINT);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Failed to list packages (${response.status}): ${parseErrorText(text)}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Piston packages endpoint returned invalid JSON.");
  }
  if (!Array.isArray(parsed)) {
    throw new Error("Piston packages endpoint returned an unexpected payload.");
  }
  return parsed;
}

async function installPackage(language, version) {
  const response = await fetch(PISTON_PACKAGES_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language, version }),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(parseErrorText(text) || `Package install failed (${response.status}).`);
  }
}

function versionComparatorDesc(a, b) {
  return String(b || "").localeCompare(String(a || ""), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

async function ensureRuntimeInstalled(language) {
  if (runtimeInstallLocks.has(language)) {
    return runtimeInstallLocks.get(language);
  }

  const installPromise = (async () => {
    const packages = await fetchPackages();
    const candidates = packages.filter((pkg) => String(pkg?.language || "").trim().toLowerCase() === language);
    if (!candidates.length) {
      return { ok: false, reason: `No installable package found for "${language}".` };
    }

    const alreadyInstalled = candidates.find((pkg) => pkg && pkg.installed === true);
    if (alreadyInstalled) {
      return {
        ok: true,
        installed: false,
        alreadyInstalled: true,
        version: String(alreadyInstalled.language_version || ""),
      };
    }

    const sorted = [...candidates].sort((a, b) =>
      versionComparatorDesc(a?.language_version, b?.language_version)
    );
    const preferred = sorted.slice(0, Math.min(5, sorted.length));
    let lastError = "";
    for (const pkg of preferred) {
      const lang = String(pkg?.language || "").trim();
      const ver = String(pkg?.language_version || "").trim();
      if (!lang || !ver) continue;
      try {
        await installPackage(lang, ver);
        return { ok: true, installed: true, alreadyInstalled: false, version: ver };
      } catch (err) {
        lastError = err?.message ? String(err.message) : String(err);
      }
    }
    return {
      ok: false,
      reason: lastError || `Unable to install runtime for "${language}".`,
    };
  })();

  runtimeInstallLocks.set(language, installPromise);
  try {
    return await installPromise;
  } finally {
    runtimeInstallLocks.delete(language);
  }
}

function sendUpstreamResponse(res, upstream, text) {
  const contentType = upstream.headers.get("content-type") || "application/json";
  res.status(upstream.status);
  res.setHeader("content-type", contentType);
  res.send(text);
}

// Proxy for code execution.
// Accepts: { language, filename, version, code, stdin }
// Calls Piston: POST /api/v2/execute
app.post("/api/execute", async (req, res) => {
  try {
    const languageInput = String(req.body?.language || "").trim();
    const language = normalizeLanguage(languageInput);
    const filename = String(req.body?.filename || "main.txt").trim() || "main.txt";
    const version = String(req.body?.version || "*").trim() || "*";
    const code = typeof req.body?.code === "string" ? req.body.code : "";
    const stdin = typeof req.body?.stdin === "string" ? req.body.stdin : "";

    if (!languageInput) {
      res.status(400).json({ error: "Missing language." });
      return;
    }

    let { upstream, text } = await executeOnPiston({
      language,
      version,
      filename,
      code,
      stdin,
    });

    if (
      AUTO_INSTALL_MISSING_RUNTIMES &&
      upstream.status >= 400 &&
      isUnknownRuntimeResponse(text)
    ) {
      const installLanguage = getInstallPackageLanguage(language);
      const installResult = await ensureRuntimeInstalled(installLanguage);
      if (!installResult.ok) {
        const reason = String(installResult.reason || "Unknown installation error.");
        const dockerHint = reason.includes("ENOTDIR")
          ? "Piston storage looks corrupted. Run: `npm run docker:compiler:down` then `docker compose down -v` then `npm run docker:compiler:up`."
          : "Check Piston logs and package availability.";
        res.status(500).json({
          error: "Runtime missing and auto-install failed.",
          languageRequested: languageInput,
          languageExecute: language,
          languageInstall: installLanguage,
          details: reason,
          hint: dockerHint,
        });
        return;
      }

      ({ upstream, text } = await executeOnPiston({
        language,
        version,
        filename,
        code,
        stdin,
      }));
    }

    sendUpstreamResponse(res, upstream, text);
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
