# Décorum-Gen

An unofficial web-based scenario generator for the board game Décorum.
Visit: [Décorum-Gen](https://decorum.cloudyyoung.com/)

## Structure

| Path | What it is |
| --- | --- |
| `apps/web` | React web app (Vite, Tailwind) |
| `apps/server` | Node.js API (tRPC, MongoDB) |
| `apps/server/src/generator` | Scenario generator: builds a random house, then describes it as conditions |

The web app calls the server through a typed tRPC client, so changing a procedure in
`apps/server/src/router.ts` shows up as a type error in the web app.

## Development

Requires Node.js 22.9 or later and a MongoDB database.

```sh
npm install
cp apps/server/.env.example apps/server/.env   # then set MONGO_DB_URI
npm run dev
```

The web app runs on http://localhost:5173 and forwards `/trpc` to the server on port 8000.

| Command | |
| --- | --- |
| `npm test` | Run the generator and server tests |
| `npm run typecheck` | Type-check every workspace |
| `npm run build` | Build the server and the web app |
| `npm start` | Run the built server |

## Deployment

Hosted on [Render](https://render.com) from `render.yaml`: `decorum-server` is a web service and
`decorum-web` a static site. Pushing to `main` deploys both. `MONGO_DB_URI` is set in the Render
dashboard.

## Rulebook

https://media.floodgate.games/rule-books/Decorum-Rule-Book.pdf

## Disclaimer

This is not associated with the original board game, Floodgate Games, or any of its affiliates.
Assets from the original game are used for educational purposes only, and all rights are reserved to
the original creators. No commercial use is intended. Please don't sue, and enjoy!
