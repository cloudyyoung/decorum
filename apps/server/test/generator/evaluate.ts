import type { House, Room, RoomGroup } from "../../src/generator/house";
import {
  COLORS,
  OBJECT_TYPES,
  objectName,
  STYLES,
  type DecorObject,
  type ObjectFilter,
} from "../../src/generator/objects";

type Area = Room | RoomGroup;

const TIMES: Record<string, number> = { once: 1, twice: 2, "three times": 3, "four times": 4, "five times": 5 };
const KINDS: Record<string, ObjectFilter[]> = {
  "object type": OBJECT_TYPES.map((type) => ({ type })),
  color: COLORS.map((color) => ({ color })),
  style: STYLES.map((style) => ({ style })),
};

const OBJECTS = String.raw`((?:(?:red|green|blue|yellow|modern|antique|retro|unusual) )*(?:lamp|curio|wall hanging|object)s?)`;
const QUANTITY = String.raw`(at least|at most|exactly) (\d+)`;
const COUNT = String.raw`(once|twice|three times|four times|five times)`;

/**
 * Reads a condition the way a player would and checks it against a house. It
 * shares no logic with the rules, and throws on a sentence it doesn't know.
 */
export const evaluate = (sentence: string, house: House): boolean => {
  const areas = new Map<string, Area>(
    [house, ...house.rooms, ...house.roomGroups].map((area) => [area.name, area]),
  );
  const area = (name: string): Area => {
    const found = areas.get(name);
    if (!found) throw new Error(`Unknown area "${name}" in: ${sentence}`);
    return found;
  };
  const roomsOf = (value: Area) => ("rooms" in value ? value.rooms : [value]);
  const objectsOf = (value: Area) => roomsOf(value).flatMap((room) => room.getObjects());
  const matching = (value: Area, words: string) => {
    const wanted = COLORS.filter((color) => words.includes(color));
    const style = STYLES.find((name) => words.includes(name));
    const type = OBJECT_TYPES.find((name) => words.includes(name));
    return objectsOf(value).filter(
      (object) =>
        (wanted.length === 0 || wanted.includes(object.color)) &&
        (!style || object.style === style) &&
        (!type || object.type === type),
    );
  };
  const holds = (actual: number, quantifier: string, expected: number) =>
    quantifier === "at least"
      ? actual >= expected
      : quantifier === "at most"
        ? actual <= expected
        : actual === expected;
  const isEmpty = (value: Area) => objectsOf(value).length === 0;
  const same = (values: unknown[]) => new Set(values).size <= 1;
  const countOf = (filter: ObjectFilter) => house.countObjects(filter);

  const patterns: [string, (...groups: string[]) => boolean][] = [
    [`Objects in the (.+) must all have the same color and style\\.`, (a) =>
      same(objectsOf(area(a)).map((o) => `${o.color} ${o.style}`))],
    [`Objects in the (.+) must all have the same (color|style)\\.`, (a, key) =>
      same(objectsOf(area(a)).map((o) => o[key as "color" | "style"]))],
    [`Everything in the (.+) must all have the same color \\(objects and wall color\\)\\.`, (a) =>
      same(roomsOf(area(a)).flatMap((r) => [r.wallColor, ...r.getObjects().map((o) => o.color)]))],

    [`(?:Each room|The (.+)) must not contain any empty slots\\.`, (a) =>
      roomsOf(a ? area(a) : house).every((room) => room.getObjects().length === 3)],
    [`Each room must contain ${QUANTITY} ${OBJECTS}\\.`, (q, n, words) =>
      house.rooms.every((room) => holds(matching(room, words).length, q, Number(n)))],
    [`Each room must contain an? ${OBJECTS}\\.`, (words) =>
      house.rooms.every((room) => matching(room, words).length > 0)],
    [`(?:Each room|The (.+)) must contain (\\w+) \\(as objects and/or wall color\\) at least ${COUNT}\\.`, (a, color, times) =>
      (a ? [area(a)] : house.rooms).every(
        (value) =>
          matching(value, color).length + roomsOf(value).filter((r) => r.wallColor === color).length >=
          TIMES[times],
      )],

    [`The house must contain all (\\d) ${OBJECTS}\\.`, (n, words) =>
      new Set(matching(house, words).map(objectName)).size === Number(n)],
    [`The house must contain each ${OBJECTS} at least once\\.`, (words) =>
      new Set(matching(house, words).map(objectName)).size === 3],
    [`The house must contain the same number of each (object type|color|style)\\.`, (kind) =>
      same(KINDS[kind].map(countOf))],
    [`The house must contain ${QUANTITY} (?:objects? )?of each (object type|color|style)\\.`, (q, n, kind) =>
      KINDS[kind].every((filter) => holds(countOf(filter), q, Number(n)))],
    [`The house must contain each color at least ${COUNT}\\.`, (times) =>
      KINDS.color.every((filter) => countOf(filter) >= TIMES[times])],
    [`The house must contain ${QUANTITY} empty slots?\\.`, (q, n) =>
      holds(12 - objectsOf(house).length, q, Number(n))],
    [`The house must contain ${QUANTITY} empty rooms?\\.`, (q, n) =>
      holds(house.rooms.filter(isEmpty).length, q, Number(n))],
    [`The house must not contain any empty rooms\\.`, () => !house.rooms.some(isEmpty)],
    [`The house must not contain an? ${OBJECTS} unless it contains that specific ${OBJECTS} exactly ${COUNT}\\.`, (words, _, times) => {
      const counts = new Map<string, number>();
      for (const object of matching(house, words)) {
        counts.set(objectName(object), (counts.get(objectName(object)) ?? 0) + 1);
      }
      return [...counts.values()].every((count) => count === TIMES[times]);
    }],

    [`The (.+) must be the only empty room\\.`, (a) =>
      house.rooms.every((room) => isEmpty(room) === (room.name === a))],
    [`The (.+) must (not )?be empty\\.`, (a, not) => isEmpty(area(a)) === !not],
    [`The (.+) and the (.+) features must be identical \\(same objects and wall color\\)\\.`, (a, b) =>
      JSON.stringify(area(a)) === JSON.stringify(area(b))],
    [`At least two rooms in the house must have identical features \\(same objects and wall color\\)\\.`, () =>
      new Set(house.rooms.map((room) => JSON.stringify(room))).size < 4],

    [`The wall colors? of the (.+) must match the color of (all|one of) the (.+) in the rooms?\\.`, (a, which, words) =>
      wallsMatch(area(a), which === "all", words)],
    [`The wall colors? of the (.+) must match the color of the (.+) in the rooms?\\.`, (a, words) =>
      wallsMatch(area(a), true, words)],

    [`The (.+) must contain ${QUANTITY} ${OBJECTS}\\.`, (a, q, n, words) =>
      holds(matching(area(a), words).length, q, Number(n))],
    [`The (.+) must contain an? ${OBJECTS}\\.`, (a, words) => matching(area(a), words).length > 0],
    [`The (.+) must not contain any ${OBJECTS}\\.`, (a, words) => matching(area(a), words).length === 0],
  ];

  const wallsMatch = (value: Area, all: boolean, words: string) => {
    const walls = roomsOf(value).map((room) => room.wallColor);
    const matches = (object: DecorObject) => walls.every((wall) => wall === object.color);
    const objects = matching(value, words);
    return objects.length > 0 && (all ? objects.every(matches) : objects.some(matches));
  };

  for (const [pattern, check] of patterns) {
    const match = new RegExp(`^${pattern}$`).exec(sentence);
    if (match) return check(...match.slice(1));
  }
  throw new Error(`Unknown sentence: ${sentence}`);
};
