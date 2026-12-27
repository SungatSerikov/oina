# Oina server

Oina is an online game store where people can browse, search, add, edit and delete games. This folder holds its REST API, built with Express 5. The server also serves the built React client.

**Team:** Sunggat, Temirlan, Maksat

## Getting started

You need Node.js 22.22 or newer.

Install the dependencies and start the server from the `server` folder:

```bash
cd server
npm ci
npm run dev
```

The API is now available at `http://localhost:3000`. To check it, open `http://localhost:3000/api/health`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the server and restarts it on every save |
| `npm start` | Starts the server without watching for changes |

The server uses port 3000 by default. Set the `PORT` environment variable to use another one.

### Serving the client

The server sends the built client from `client/dist`. That folder is not stored in the repository, so build it once from the root of the project:

```bash
cd client
npm ci
npm run build
```

Then open `http://localhost:3000` to see the store.

## Endpoints

| Method | Path | Request body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | none | 200 | none |
| GET | `/api/games` | none | 200 | none |
| GET | `/api/games/:id` | none | 200 | 400, 404 |
| POST | `/api/games` | `title`, `genre`, `price` | 201 | 400 |
| PUT | `/api/games/:id` | `title`, `genre`, `price` | 200 | 400, 404 |
| DELETE | `/api/games/:id` | none | 204 | 400, 404 |

Any endpoint can also answer 500 if something unexpected goes wrong. Unknown routes answer 404.

**Search.** `GET /api/games?search=ember` returns only the games whose title contains the text. Letter case does not matter.

**Request body.** `POST` and `PUT` expect JSON:

| Field | Type | Rule |
|---|---|---|
| `title` | string | Required, not blank |
| `genre` | string | Required, not blank |
| `price` | number | Required, 0 or more |

`PUT` keeps the fields that are not in the request. The server assigns the `id`, and it cannot be changed.

**Errors.** Every error is JSON with a message:

```json
{ "error": "Game not found" }
```

- 400: the id is not a positive whole number, a field is missing or has the wrong type, or the JSON is broken
- 404: there is no game with this id, or the route does not exist

**Data.** Games are kept in memory, so changes are lost when the server restarts.

## Folder structure

```text
server/
  src/
    app.js          builds the app: middleware, routes and error handlers
    server.js       starts the app on a port
    routes/         connects URLs and methods to controllers
    controllers/    reads the request, calls the model and sends the response
    models/         holds the games array and the functions that work with it
    middleware/     logger, id and game checks, 404 and error handlers
  package.json      scripts and dependencies
```

A request passes through the logger and the JSON parser, then the router, the checks for that route, the controller and the model.

## Example request

```bash
curl http://localhost:3000/api/games/1
```

Response, status 200:

```json
{ "id": 1, "title": "Tulpar", "genre": "Adventure", "price": 14990 }
```
