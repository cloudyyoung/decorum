import { createTRPCClient, httpBatchLink } from "@trpc/client"
import type { inferRouterOutputs } from "@trpc/server"
import type { AppRouter } from "@decorum/server"

// In development, Vite proxies /trpc to the local server.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ""

export const trpc = createTRPCClient<AppRouter>({
  links: [httpBatchLink({ url: `${API_BASE_URL.replace(/\/$/, "")}/trpc` })],
})

type GamesOutputs = inferRouterOutputs<AppRouter>["games"]

export type Game = GamesOutputs["get"]
export type Player = GamesOutputs["getPlayer"]
export type PlayerId = Player["player_id"]
export type Room = Player["house"]["kitchen"]
