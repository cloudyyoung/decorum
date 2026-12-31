import { randomInt } from "node:crypto";
import { generateScenario } from "@decorum/generator";
import { initTRPC, TRPCError } from "@trpc/server";
import { z } from "zod";
import { PLAYER_IDS, type GameDocument, type GameStore } from "./game-store";

export interface Context {
  games: GameStore;
}

const t = initTRPC.context<Context>().create({
  // Unexpected errors can mention internals such as the database host.
  errorFormatter: ({ shape, error }) =>
    error.code === "INTERNAL_SERVER_ERROR" ? { ...shape, message: "Something went wrong" } : shape,
});

/** Loads the game named by the `gameId` input. */
const gameProcedure = t.procedure
  .input(z.object({ gameId: z.string() }))
  .use(async ({ ctx, input, next }) => {
    if (!ctx.games.isValidId(input.gameId)) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid game ID" });
    }
    const game = await ctx.games.find(input.gameId);
    if (!game) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Game not found" });
    }
    return next({ ctx: { game } });
  });

export const appRouter = t.router({
  games: t.router({
    create: t.procedure
      .input(
        z.object({
          num_of_players: z.int().min(2).max(PLAYER_IDS.length),
          total_difficulty_points: z.int().min(4).max(70),
          seed: z.string().max(100).optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const seed = input.seed || randomSeed();
        const scenario = generateScenario({
          numOfPlayers: input.num_of_players,
          totalDifficultyPoints: input.total_difficulty_points,
          seed,
        });

        const game: GameDocument = {
          num_of_players: input.num_of_players,
          total_difficulty_points: input.total_difficulty_points,
          seed,
          starting_house: scenario.startingHouse.toJSON(),
          solution_house: scenario.solutionHouse.toJSON(),
          conditions: scenario.conditions,
          players_conditions: Object.fromEntries(
            scenario.playersConditions.map((conditions, i) => [PLAYER_IDS[i], conditions]),
          ),
          created_at: new Date(),
        };
        return toGameSummary(await ctx.games.insert(game), game);
      }),

    get: gameProcedure.query(({ ctx, input }) => toGameSummary(input.gameId, ctx.game)),

    getPlayer: gameProcedure
      .input(z.object({ playerId: z.enum(PLAYER_IDS) }))
      .query(({ ctx, input }) => {
        const conditions = ctx.game.players_conditions[input.playerId];
        if (!conditions) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Player not found" });
        }
        return { player_id: input.playerId, conditions, house: ctx.game.starting_house };
      }),
  }),
});

export type AppRouter = typeof appRouter;

/** The parts of a game that every player may see. */
const toGameSummary = (id: string, game: GameDocument) => ({
  id,
  num_of_players: game.num_of_players,
  total_difficulty_points: game.total_difficulty_points,
  seed: game.seed,
  created_at: game.created_at,
});

const SEED_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const randomSeed = () =>
  Array.from({ length: 8 }, () => SEED_CHARACTERS[randomInt(SEED_CHARACTERS.length)]).join("");
