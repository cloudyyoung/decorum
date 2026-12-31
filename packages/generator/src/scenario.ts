import type { Condition } from "./condition";
import { House } from "./house";
import { Random } from "./random";
import { RULES } from "./rules";

export interface ScenarioOptions {
  numOfPlayers: number;
  totalDifficultyPoints: number;
  seed: string;
}

export interface Scenario {
  startingHouse: House;
  solutionHouse: House;
  /** Every candidate condition describing the solution. */
  conditions: Condition[];
  /** The conditions dealt to each player. */
  playersConditions: Condition[][];
}

export const generateScenario = ({
  numOfPlayers,
  totalDifficultyPoints,
  seed,
}: ScenarioOptions): Scenario => {
  const random = new Random(seed);
  const startingHouse = House.random(random);
  const solutionHouse = House.random(random);
  const conditions = generateConditions(solutionHouse, random);

  const pointsPerPlayer = Math.floor(totalDifficultyPoints / numOfPlayers);
  const playersConditions: Condition[][] = [];
  let remaining = conditions.filter(({ difficulty_points }) => difficulty_points > 0);
  for (let player = 0; player < numOfPlayers; player++) {
    // Most conditions are worth 1 or 2 points, so without weighting the harder ones rarely appear.
    const shuffled = random.weightedShuffle(remaining, (condition) => condition.difficulty_points);
    const dealt = pickForPlayer(shuffled, pointsPerPlayer);
    playersConditions.push(dealt);
    remaining = remaining.filter((condition) => !dealt.includes(condition));
  }

  return { startingHouse, solutionHouse, conditions, playersConditions };
};

const generateConditions = (house: House, random: Random): Condition[] => {
  // Different rules can produce the same sentence; keep the first.
  const unique = new Map<string, Condition>();
  for (const rule of RULES) {
    for (const condition of rule(house).pick(random)) {
      if (!unique.has(condition.condition)) unique.set(condition.condition, condition);
    }
  }
  return [...unique.values()];
};

/**
 * Takes conditions in the given order such that their points add up to as close
 * to `budget` as possible without exceeding it. Every condition must be worth at
 * least 1 point.
 */
export const pickForPlayer = (conditions: readonly Condition[], budget: number): Condition[] => {
  // reachable[i][sum]: can conditions i and later add up to exactly `sum`?
  const reachable = Array.from({ length: conditions.length + 1 }, () =>
    new Array<boolean>(budget + 1).fill(false),
  );
  reachable[conditions.length][0] = true;
  for (let i = conditions.length - 1; i >= 0; i--) {
    const points = conditions[i].difficulty_points;
    for (let sum = 0; sum <= budget; sum++) {
      reachable[i][sum] =
        reachable[i + 1][sum] || (sum >= points && reachable[i + 1][sum - points]);
    }
  }

  let left = reachable[0].lastIndexOf(true);
  return conditions.filter(({ difficulty_points: points }, i) => {
    const take = points <= left && reachable[i + 1][left - points];
    if (take) left -= points;
    return take;
  });
};
