import { ObjectId } from "mongodb";
import { beforeEach, expect, test } from "vitest";
import type { GameDocument } from "../src/game-store";
import { appRouter } from "../src/router";

let documents: Map<string, GameDocument>;
let caller: ReturnType<typeof appRouter.createCaller>;

beforeEach(() => {
  documents = new Map();
  caller = appRouter.createCaller({
    games: {
      isValidId: (id) => ObjectId.isValid(id),
      insert: async (game) => {
        const id = new ObjectId().toHexString();
        documents.set(id, game);
        return id;
      },
      find: async (id) => documents.get(id) ?? null,
    },
  });
});

test("creating a game, then fetching it and its players", async () => {
  const game = await caller.games.create({ num_of_players: 3, total_difficulty_points: 30 });
  expect(game.seed).toMatch(/^[A-Z0-9]{8}$/);
  expect(await caller.games.get({ gameId: game.id })).toEqual(game);

  const player = await caller.games.getPlayer({ gameId: game.id, playerId: "p3" });
  const document = documents.get(game.id)!;
  expect(player).toEqual({
    player_id: "p3",
    conditions: document.players_conditions.p3,
    house: document.starting_house,
  });
});

test("a chosen seed is kept and reproduces the game", async () => {
  const input = { num_of_players: 2, total_difficulty_points: 20, seed: "my seed" };
  const first = await caller.games.create(input);
  const second = await caller.games.create(input);

  expect(first.seed).toBe("my seed");
  const { created_at: _a, ...a } = documents.get(first.id)!;
  const { created_at: _b, ...b } = documents.get(second.id)!;
  expect(a).toEqual(b);
});

test("the solution is never sent to players", async () => {
  const game = await caller.games.create({ num_of_players: 2, total_difficulty_points: 20 });
  expect(game).not.toHaveProperty("solution_house");
  expect(await caller.games.getPlayer({ gameId: game.id, playerId: "p1" })).not.toHaveProperty(
    "solution_house",
  );
});

test("missing games and players", async () => {
  await expect(caller.games.get({ gameId: "nope" })).rejects.toThrow("Invalid game ID");
  await expect(caller.games.get({ gameId: new ObjectId().toHexString() })).rejects.toThrow(
    "Game not found",
  );

  const { id } = await caller.games.create({ num_of_players: 2, total_difficulty_points: 20 });
  await expect(caller.games.getPlayer({ gameId: id, playerId: "p3" })).rejects.toThrow(
    "Player not found",
  );
});

test("rejects out-of-range options", async () => {
  await expect(
    caller.games.create({ num_of_players: 5, total_difficulty_points: 20 }),
  ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  expect(documents.size).toBe(0);
});
