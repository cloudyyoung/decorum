import { expect, test } from "vitest";
import { generateScenario, pickForPlayer } from "../../src/generator/scenario";

const total = (conditions: { difficulty_points: number }[]) =>
  conditions.reduce((sum, { difficulty_points }) => sum + difficulty_points, 0);

test("the same seed produces the same scenario", () => {
  const options = { numOfPlayers: 3, totalDifficultyPoints: 45 };
  const json = (seed: string) => JSON.stringify(generateScenario({ ...options, seed }));
  expect(json("DECORUM")).toBe(json("DECORUM"));
  expect(json("DECORUM")).not.toBe(json("DECORUN"));
});

test("every player count and difficulty the web app offers is dealt fairly", () => {
  for (const numOfPlayers of [2, 3, 4]) {
    for (let totalDifficultyPoints = 4; totalDifficultyPoints <= 70; totalDifficultyPoints++) {
      const { playersConditions } = generateScenario({
        numOfPlayers,
        totalDifficultyPoints,
        seed: `${numOfPlayers}-${totalDifficultyPoints}`,
      });

      const budget = Math.floor(totalDifficultyPoints / numOfPlayers);
      expect(playersConditions.map(total)).toEqual(new Array(numOfPlayers).fill(budget));

      const dealt = playersConditions.flat().map(({ condition }) => condition);
      expect(new Set(dealt).size).toBe(dealt.length);
    }
  }
});

test("pickForPlayer gets as close to the budget as it can", () => {
  const conditions = [5, 4, 4].map((difficulty_points, i) => ({
    condition: `c${i}`,
    difficulty_points,
  }));
  const pick = (budget: number) =>
    pickForPlayer(conditions, budget).map(({ condition }) => condition);

  expect(pick(8)).toEqual(["c1", "c2"]); // Taking the 5 first would leave it stuck at 5.
  expect(pick(7)).toEqual(["c0"]);
  expect(pick(3)).toEqual([]);
  expect(pick(100)).toEqual(["c0", "c1", "c2"]);
});
