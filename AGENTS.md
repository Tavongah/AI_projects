# AGENTS.md

## Cursor Cloud specific instructions

This repo is a flat collection of two independent projects (not a workspace monorepo):

1. **AI Business Reply Assistant** (`index.html` + `api/reply.js`) — the runnable web app.
2. **CIFAR-10 Image Classification** (`CIFAR-10 Image Classification.ipynb`) — a self-contained, Colab-oriented notebook.

### AI Business Reply Assistant (primary app)

- Node dependencies (`openai@4.0.0`) are installed by the update script (`npm install`).
- Requires the `OPENAI_API_KEY` environment variable. `.env` only ships a placeholder (`your_key_here`); a real key must be provided as a secret. Core functionality (generating a reply) fails with an OpenAI auth error until a valid key is set.
- `api/reply.js` is a **Vercel-style serverless handler** (`export default async function handler(req, res)` using `req.query` / `res.status().json()`). It is NOT a standalone HTTP server.
- Gotcha: `npm start` (`node api/reply.js`) does NOT start a listening server — it just imports the module and exits. There is no committed local dev server.
- To run/serve locally, use `npx vercel dev` (matches the handler design; requires Vercel auth), or wrap the exported handler in a tiny Node HTTP server that serves `index.html` and routes `GET /api/reply` (parse `req.query` from the URL, shim `res.status().json()`).
- The frontend calls `GET /api/reply?message=...&business=...`; the handler returns `{ reply }` on success or `{ error }` on failure.

### CIFAR-10 notebook

- Not started automatically. Deps are NOT installed by the update script (heavy TensorFlow stack, no `requirements.txt`).
- To run: `pip install tensorflow seaborn scikit-learn pandas matplotlib numpy jupyter`, then open the notebook. Training (3 CNNs) is compute-heavy and downloads CIFAR-10 over the network; GPU is optional.

### Tests / lint / build

- No test suite, linter config, or build step exists in the repo.
