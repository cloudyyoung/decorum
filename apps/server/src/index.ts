import { createServer } from "node:http";
import { createHTTPHandler } from "@trpc/server/adapters/standalone";
import cors from "cors";
import { MongoClient, ServerApiVersion } from "mongodb";
import { createMongoGameStore } from "./game-store";
import { appRouter } from "./router";

const { MONGO_DB_URI, PORT = "8000" } = process.env;
if (!MONGO_DB_URI) throw new Error("MONGO_DB_URI is not set");

const mongo = new MongoClient(MONGO_DB_URI, { serverApi: ServerApiVersion.v1 });
// A client whose first connection fails never recovers, so exit and let the host restart the server.
await mongo.connect();
const games = createMongoGameStore(mongo.db("decorum").collection("games"));

const handleTrpc = createHTTPHandler({
  basePath: "/trpc/",
  middleware: cors(),
  router: appRouter,
  createContext: () => ({ games }),
  onError: ({ error, path }) => {
    if (error.code === "INTERNAL_SERVER_ERROR") console.error(`Error in ${path}:`, error);
  },
});

const server = createServer((req, res) => {
  if (req.url?.startsWith("/trpc/")) {
    handleTrpc(req, res);
  } else if (req.url === "/") {
    // For the host's health checks.
    res.writeHead(200, { "Content-Type": "application/json" }).end('{"status":"ok"}');
  } else {
    res.writeHead(404).end();
  }
});

server.listen(Number(PORT), () => console.log(`Listening on http://localhost:${PORT}`));

const shutdown = () => {
  server.close(() => void mongo.close());
  server.closeIdleConnections();
};
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
