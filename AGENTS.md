# AGENTS.md

## Cursor Cloud specific instructions

This repo (`AI_projects`) contains two unrelated things:

- **AI Business Reply Assistant** (the runnable web app): static `index.html` frontend + a Vercel-style serverless handler in `api/reply.js` that calls OpenAI (`gpt-4o-mini`).
- **CIFAR-10 Image Classification.ipynb**: a standalone offline notebook (TensorFlow/Keras). Not a service; not part of the web app.

### Running the web app (dev)

- Use `npm run dev` (serves on `http://localhost:3000`). This runs `dev-server.js`, a dependency-free local server that serves `index.html` and mounts the `api/reply.js` handler at `/api/reply` on the same origin.
- Do NOT use `npm start` — it runs `node api/reply.js`, which only exports a Vercel handler and exits immediately without serving anything.
- Do NOT use `vercel dev` in cloud/CI: it triggers an interactive device-login flow and hangs. `dev-server.js` exists specifically to avoid that.
- The frontend calls the relative path `/api/reply`, so the API must be served from the same origin as the page (which `dev-server.js` does).

### OpenAI API key

- `api/reply.js` reads `OPENAI_API_KEY` from the environment; `dev-server.js` loads `.env` if present.
- `.env` in the repo contains the placeholder `your_key_here`. Without a real key, `/api/reply` returns a 500 with an OpenAI "Incorrect API key" error — the request still reaches OpenAI, which confirms wiring is correct. A valid `OPENAI_API_KEY` (env var or `.env`) is required to get an actual AI reply.

### Notes

- No database, cache, queue, build step, tests, or linter are configured.
- The CIFAR-10 notebook downloads its dataset (~170 MB) at runtime and needs `tensorflow seaborn scikit-learn pandas matplotlib numpy` (not pinned anywhere in the repo).
