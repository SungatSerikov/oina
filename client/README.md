# Oina client

The web page of Oina, a store for computer games. Built with React and Vite. "Oina" is Kazakh for "play".

## Run

Node.js 22.22 or newer.

```
npm ci
npm run dev      # http://localhost:5173, API calls go to http://localhost:3000
npm run build    # ready files in dist/
```

During development start the server too, on port 3000. For the finished version build the client once
and serve `dist/` as static files from the server, so everything runs on one port.

## What is on the pages

| Page | What it does |
| --- | --- |
| Store | featured games, offers, genres, a free game, new games |
| Browse | every game with genre, price, sale and order filters; the filters are in the address |
| Game | pictures, description, system requirements, reviews, buying |
| Cart | an order for several games at once, without real payments |
| Library | the games you own, as boxes on a shelf |
| Wishlist | games you marked with a heart, and the ones you opened recently |
| Studio | everything one studio has published |
| Sign in, profile | account, name, orders |
| Publish a game | the form for a new game and for changing one, with a preview |
| Manage the store | games, genres and studios |

The search button and Ctrl/Cmd + K open the same dialog. The arrow keys change the game on the front
page and the picture in a gallery. The page takes its colour from the game on screen: `--tint` in
`src/styles/base.css` gets the game's `color`, and every surface is calculated from it. The cart, the
wishlist, the theme and an unfinished new game stay in the browser.

## How the client works with an unfinished API

Every screen is already here. A part of the server that does not exist yet answers 404 or 501, and
the page then says "This part is not connected yet" with the address it asked for. Nothing has to be
switched on: as soon as the route answers, the screen works.

Only step 1 below is needed for the store to open. The other steps are independent, except that
orders, the library and reviews need accounts.

`sample-data/` has 14 invented games, 8 genres and 7 studios in the format below. Their pictures are
in `public/games/`, so a server that sends these records shows a full store.

## Rules for every route

- Requests and responses are JSON, except for uploading pictures.
- Every error looks like `{ "error": "text for the user" }`. The page shows that text as it is, so
  write it in English and say what to fix.
- A list may be a plain array or `{ data, page, limit, total }`. The client understands both.
- Creating answers 201 with the new record, changing answers 200 with the changed record, deleting
  answers 204 without a body.
- The form only checks that the required fields are filled in. The server decides what is valid and
  answers 400 when something is not.

## Step 1. Games

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| GET | `/api/games` | 200, list | |
| GET | `/api/games/:id` | 200, game | 400, 404 |
| POST | `/api/games` | 201, new game | 400 |
| PUT | `/api/games/:id` | 200, changed game | 400, 404 |
| DELETE | `/api/games/:id` | 204 | 400, 404 |

Only the first four fields are required. The page leaves out what a game does not have.

| Field | Type | Note |
| --- | --- | --- |
| `id` | number | set by the server |
| `title` | string | |
| `genre` | string | the name of the genre |
| `price` | number | full price in tenge, 0 means free |
| `discount` | number | percent, 0 to 90 |
| `tagline` | string | one line under the title |
| `description` | string | an empty line starts a new paragraph |
| `releaseDate` | string | ISO date |
| `studioId`, `studioName` | number, string | the name is needed to show the link |
| `players` | string | for example `1 to 4 players` |
| `tags` | list of strings | |
| `requirements` | object | `os`, `cpu`, `memory`, `graphics`, `storage`, all strings |
| `color` | string | `#rrggbb`, the colour of the page |
| `cover`, `hero`, `logo` | string | addresses of a 3:4 picture, a 16:9 picture and a title with a clear background |
| `screenshots` | list of strings | addresses of 16:9 pictures |
| `positive`, `reviewCount` | number | percent of people who recommend it, and how many reviews there are |
| `featured` | boolean | shown on the big stage of the front page |

`GET /api/games` can get these query parameters, all optional: `search`, `genre`, `studioId`,
`maxPrice` (compared with the price after the discount, 0 finds free games), `sale=1` (only with a
discount), `sort` (`rating`, `price_asc`, `price_desc`, otherwise newest first), `page`, `limit`.

While the answer is a plain array, the page applies all of them itself except `search`. Once the
answer is `{ data, page, limit, total }`, the server has to apply every one of them.

## Step 2. Genres, studios and the exchange rate

| Method | Path | Body or answer |
| --- | --- | --- |
| GET, POST, PUT, DELETE | `/api/genres`, `/api/genres/:id` | `{ id, name }` |
| GET, POST, PUT, DELETE | `/api/studios`, `/api/studios/:id` | `{ id, name, city, about }` |
| GET | `/api/rates/usd` | `{ rate }`, dollars for one tenge |

- Genres and studios are edited on the "Manage the store" page, linked at the bottom of every page.
- A name that is already taken answers 409, an exchange rate service that is down answers 502. Both
  texts are shown.
- Until there are genres on the server, the page offers eight usual ones.

## Step 3. Accounts

| Method | Path | Body | Answer |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | `name, email, password` | 201, `{ token, user }`, or 409 |
| POST | `/api/auth/login` | `email, password` | 200, `{ token, user }`, or 401 |
| GET | `/api/auth/me` | | 200, user, or 401 without a token |
| PUT | `/api/auth/me` | `name` | 200, user |

- `user` is `{ id, name, email }` and never has the password.
- After signing in every request has the header `Authorization: Bearer <token>`.
- The client asks `GET /api/auth/me` to find out if accounts exist. Until they do, anyone may change
  any game. After that a game with an `ownerId` shows "Edit" and "Delete" only to that person, and a
  game without one shows them to everyone who is signed in. The server should answer 401 to people
  who are not signed in and 403 to people who may not change the game.

## Step 4. Orders and the library

| Method | Path | Body or answer |
| --- | --- | --- |
| POST | `/api/orders` | `gameIds`, a list of ids, answers 201 with the order |
| GET | `/api/orders` | list of `{ id, items: [{ gameId, title, price }], total, createdAt }` |
| GET | `/api/library` | list of games, each with `purchasedAt` |

- The client sends only the ids. The server takes the prices from its own records.
- A game that the person already has answers 409, a game that does not exist answers 404.
- A free game goes to the library through the same `POST /api/orders`.

## Step 5. Reviews

| Method | Path | Body or answer |
| --- | --- | --- |
| GET | `/api/games/:id/reviews` | list of `{ id, userId, userName, recommended, text, createdAt }`, newest first |
| POST | `/api/games/:id/reviews` | `recommended` (true or false) and `text`, answers 201 with the review, or 409 for a second one |
| DELETE | `/api/games/:id/reviews/:reviewId` | 204, only for the author |

## Step 6. Uploading pictures

| Method | Path | Body | Answer |
| --- | --- | --- | --- |
| POST | `/api/games/:id/images` | form data: `cover` and `hero` with one file, `screenshots` with several | 201, the changed game |

The development server passes `/uploads` on to port 3000 too, so an address can be
`/uploads/name.webp`. When pictures are taken away in the form, `PUT /api/games/:id` gets the
`screenshots` that are left, and `cover` or `hero` as `null`.

## Folders

| Path | What is inside |
| --- | --- |
| `src/lib/api.js` | every request to the server |
| `src/lib/storage.js` | what the browser remembers |
| `src/lib/brand.js` | the name of the store |
| `src/lib/gamepad.js` | the 3D gamepad on the sign-in page |
| `src/pages/` | one file for each screen |
| `src/components/` | parts used on several screens |
| `src/styles/` | colours and type, shared parts, the front page, other pages |
| `public/games/`, `public/props/`, `public/models/` | pictures of games, objects for empty screens, the gamepad |

## Built with

React, React Router, Motion, three.js and Vite. The page follows the system's reduced motion setting:
the front page then does not change by itself, and the gamepad stands still.

## Artwork and font licences

All games, studios and reviews are invented.

- The pictures of all the games and the objects in `public/props/` were rendered for this project with
  three.js. The winged horse, the giant and the fox, the sports car, the jellyfish, the diving bell and
  the cathedral are modelled in code. The other characters, houses, trees and things are 3D models by
  [Kay Lousberg](https://kaylousberg.com), released under
  [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): KayKit Furniture Bits, City Builder
  Bits, Space Base Bits, Halloween Bits, Restaurant Bits, Skeletons, Adventurers, Dungeon Remastered
  and Medieval Hexagon Pack.
- The game titles are pictures set in fonts under the SIL Open Font License: Cinzel Decorative,
  Pirata One, Racing Sans One, Amarante, Megrim, Lilita One, New Rocker, Chango, Krona One, Henny
  Penny, Yellowtail, Creepster, Modak and Righteous.
- The gamepad in `public/models/`, the logo and the icons were made for this project.
- [Onest](https://github.com/googlefonts/onest) by the Onest Project Authors, served locally from
  [Fontsource](https://fontsource.org/fonts/onest). The SIL Open Font License 1.1 and the copyright
  notice are in [public/Onest-OFL.txt](public/Onest-OFL.txt) and in the built site.
