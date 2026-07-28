// Minimal local dev server for the AI Business Reply Assistant.
//
// The app is written for Vercel (static `index.html` + a serverless function
// at `api/reply.js`). `vercel dev` requires an interactive cloud login, which
// is not available in headless/CI environments, so this file provides a
// dependency-free equivalent: it serves `index.html` and mounts the existing
// `api/reply.js` handler at `/api/reply` on the same origin, matching Vercel's
// routing. It does not change any application behavior.

import http from "node:http";
import { readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

// Load .env into process.env if present (Node's --env-file errors when the
// file is missing, so we load it here defensively instead).
try {
  await access(path.join(__dirname, ".env"));
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch {
  // No .env file; rely on the ambient environment.
}

const { default: replyHandler } = await import("./api/reply.js");

// Adapt Node's http req/res to the Vercel-style handler interface used by
// api/reply.js (req.query, res.status().json()).
function makeVercelRes(res) {
  return {
    status(code) {
      res.statusCode = code;
      return this;
    },
    json(payload) {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(payload));
      return this;
    },
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/reply") {
    const query = Object.fromEntries(url.searchParams.entries());
    try {
      await replyHandler({ query, method: req.method }, makeVercelRes(res));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  if (url.pathname === "/" || url.pathname === "/index.html") {
    try {
      const html = await readFile(path.join(__dirname, "index.html"));
      res.setHeader("Content-Type", "text/html");
      res.end(html);
    } catch (err) {
      res.statusCode = 500;
      res.end(err.message);
    }
    return;
  }

  res.statusCode = 404;
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`Dev server running at http://localhost:${PORT}`);
});
