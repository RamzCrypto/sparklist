# Sparklist Server

Express 5 API that stores ideas in memory and serves the files in `client/`.

## Getting started

Requires Node.js 18 or newer.

```bash
cd server
npm install
npm run dev
```

The server runs at http://localhost:3000. Set `PORT` to use a different port.
Data resets on every restart.

| Script | Description |
| --- | --- |
| `npm run dev` | Start and restart on file changes |
| `npm start` | Start without file watching |

## Idea resource

Base path: `/api/ideas`

| Field | Type | Notes |
| --- | --- | --- |
| `id` | number | Set by the model |
| `title` | string | |
| `description` | string | |
| `category` | string | Defaults to `personal` |
| `priority` | string | `low`, `medium` (default) or `high` |
| `status` | string | `new` (default), `in-progress` or `done` |
| `createdAt` | string | ISO 8601 date, set by the model |

Errors are returned as `{ "error": "message" }`.
