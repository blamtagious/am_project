# am_project — Connection Check

Minimal Next.js App Router project to verify GitHub → Vercel auto-deployments and serverless API routes.

## Endpoints

- `GET /api/health` — returns service status, server timestamp, Node version, Vercel runtime info, and Git commit metadata.
- `POST /api/echo` — accepts `{ "message": "..." }` and echoes it back with a request ID and timestamp.

## Local Development

```bash
pnpm install
pnpm dev
```
