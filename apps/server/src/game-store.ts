import type { Condition, HouseSnapshot } from "@decorum/generator";
import { ObjectId, type Collection } from "mongodb";

export const PLAYER_IDS = ["p1", "p2", "p3", "p4"] as const;
export type PlayerId = (typeof PLAYER_IDS)[number];

/** A document in the `games` collection. Games created by the Python server have the same shape. */
export interface GameDocument {
  num_of_players: number;
  total_difficulty_points: number;
  seed: string;
  starting_house: HouseSnapshot;
  solution_house: HouseSnapshot;
  conditions: Condition[];
  players_conditions: Partial<Record<PlayerId, Condition[]>>;
  created_at: Date;
}

export interface GameStore {
  isValidId(id: string): boolean;
  insert(game: GameDocument): Promise<string>;
  find(id: string): Promise<GameDocument | null>;
}

export const createMongoGameStore = (games: Collection<GameDocument>): GameStore => ({
  isValidId: (id) => ObjectId.isValid(id),
  insert: async (game) => (await games.insertOne(game)).insertedId.toHexString(),
  find: (id) => games.findOne({ _id: new ObjectId(id) }),
});
