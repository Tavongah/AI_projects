# Deploy notes

## Apps

- API: `npm run dev:api` (port 4000)
- Web: `npm run dev:web` (port 5174)

Marketplace admin, marketing, and mobile workspaces were removed.

## Production build

```bash
npm ci
npm run build:api
npm run build --workspace @gigflow/web
```

## Health

- `GET /health`
- `GET /ready`
