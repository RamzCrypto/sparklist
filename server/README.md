# Sparklist

Sparklist helps people capture, organize and prioritize ideas before they slip away.

**Team**

- Ramazan Bazaraly ([RamzCrypto](https://github.com/RamzCrypto)), leader
- Zhassulan Tolegen ([zhhass](https://github.com/zhhass))

## Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/RamzCrypto/sparklist.git
cd sparklist/server
npm ci
npm run dev
```

Open http://localhost:3000 to use the app. The API is on the same port, under `/api/ideas`.
Set the `PORT` environment variable to use a different port.

Ideas are stored in memory, so changes are lost when the server restarts.

| Script | Description |
| --- | --- |
| `npm run dev` | Start and restart on file changes |
| `npm start` | Start without file watching |

## Endpoints

| Method | Path | Request body | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/ideas` | None | 200, array of ideas | 400, 500 |
| GET | `/api/ideas/:id` | None | 200, one idea | 400, 404, 500 |
| POST | `/api/ideas` | `title` is required, other fields are optional | 201, the new idea | 400, 500 |
| PATCH | `/api/ideas/:id` | At least one field to change | 200, the updated idea | 400, 404, 500 |
| DELETE | `/api/ideas/:id` | None | 204, no body | 400, 404, 500 |

- 400: invalid id, query parameter or request body
- 404: no idea with this id, or unknown URL
- 500: unexpected server error

Every error has the same format: `{ "error": "message" }`.

### Request body fields

Send JSON with the `Content-Type: application/json` header.

| Field | Type | Rules |
| --- | --- | --- |
| `title` | string | Not empty, up to 120 characters |
| `description` | string | Up to 1000 characters |
| `category` | string | Not empty, up to 40 characters, defaults to `personal` |
| `priority` | string | `low`, `medium` (default) or `high` |
| `status` | string | `new` (default), `in-progress` or `done` |

The server sets `id` and `createdAt`. Unknown fields are ignored.

### List filters

Filters for `GET /api/ideas` are optional and can be combined.

| Parameter | Description |
| --- | --- |
| `search` | Text to find in the title or description |
| `category` | Exact category |
| `priority` | `low`, `medium` or `high` |
| `status` | `new`, `in-progress` or `done` |
| `limit` | Maximum number of ideas to return, a positive integer |

## Folder structure

| Folder | Description |
| --- | --- |
| `client/` | Web interface in plain HTML, CSS and JavaScript |
| `server/` | Package files and this guide |
| `server/src/` | App setup (`app.js`) and server start (`server.js`) |
| `server/src/controllers/` | Request validation and responses |
| `server/src/middleware/` | Request logger, id validation and error handling |
| `server/src/models/` | In-memory idea storage |
| `server/src/routes/` | Links between URLs and controllers |
| `server/tools/` | File watcher command used by `npm run dev` |

## Example request

```bash
curl http://localhost:3000/api/ideas/3
```

Response, status 200:

```json
{"id":3,"title":"Learn basic bookbinding","description":"Start with a simple stitched notebook made from leftover paper.","category":"personal","priority":"low","status":"new","createdAt":"2026-12-09T19:05:00.000Z"}
```
