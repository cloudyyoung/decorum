import { expect, test } from "vitest";
import type { ConditionGroup } from "../../src/generator/condition";
import { House, type RoomContents } from "../../src/generator/house";
import { OBJECTS, objectName, type Color } from "../../src/generator/objects";
import { Random } from "../../src/generator/random";
import { RULES } from "../../src/generator/rules";
import { allTheSame } from "../../src/generator/rules/all-the-same";
import { containsObjects } from "../../src/generator/rules/contains-objects";
import { identicalFeatures } from "../../src/generator/rules/identical-features";
import { wallColorMatchesObjects } from "../../src/generator/rules/wall-color-matches-objects";
import { evaluate } from "./evaluate";

const room = (wallColor: Color, ...names: string[]): RoomContents => {
  const find = (type: string) =>
    OBJECTS.find((object) => object.type === type && names.includes(objectName(object))) ?? null;
  return {
    wallColor,
    lamp: find("lamp"),
    curio: find("curio"),
    wallHanging: find("wall hanging"),
  };
};

const flatten = (group: ConditionGroup): Record<string, number> =>
  Object.assign(
    {},
    ...group.members.map((member) =>
      "condition" in member ? { [member.condition]: member.difficulty_points } : flatten(member),
    ),
  );

const house = House.from({
  bedroom: room("red", "red retro lamp", "red unusual curio", "red modern wall hanging"),
  bathroom: room("blue", "blue modern lamp", "green modern curio"),
  livingRoom: room("blue", "blue modern lamp", "green modern curio"),
  kitchen: room("yellow"),
});

test("a room with a single color", () => {
  expect(flatten(allTheSame(house))).toEqual({
    "Objects in the Bedroom must all have the same color.": 4,
    "Everything in the Bedroom must all have the same color (objects and wall color).": 5,
    "Objects in the Bathroom must all have the same style.": 3,
    "Objects in the Living Room must all have the same style.": 3,
  });
});

test("objects in an area", () => {
  const conditions = flatten(containsObjects(house));
  expect(conditions["The left side must contain exactly 4 modern objects."]).toBe(2);
  expect(conditions["The Bathroom must contain at least 1 blue lamp."]).toBe(2);
  expect(conditions["The Bedroom must contain a red retro lamp."]).toBe(1);
  expect(conditions["The Bedroom must not contain any yellow objects."]).toBe(2);
  expect(conditions["The Bedroom must not contain any blue lamps."]).toBe(1);
});

test("only objects that exist in the game are ruled out", () => {
  const conditions = flatten(containsObjects(house));
  expect(conditions).toHaveProperty(["The Kitchen must not contain any red retro lamps."]);
  expect(conditions).not.toHaveProperty(["The Kitchen must not contain any blue retro lamps."]);
});

test("identical rooms", () => {
  expect(Object.values(flatten(identicalFeatures(house)))).toEqual([5, 6]);
});

test("wall colors are only compared across rooms painted the same", () => {
  const conditions = flatten(wallColorMatchesObjects(house));
  expect(conditions).toHaveProperty([
    "The wall colors of the left side must match the color of one of the objects in the rooms.",
  ]);
  expect(Object.keys(conditions).filter((text) => text.includes("upstairs"))).toEqual([]);
});

test("a wall color only matches a type of object when all of them match", () => {
  const conditions = flatten(
    wallColorMatchesObjects(
      House.from({
        bedroom: room("blue", "red retro lamp", "blue antique curio"),
        bathroom: room("blue", "blue modern lamp", "blue antique curio"),
        livingRoom: room("green"),
        kitchen: room("yellow"),
      }),
    ),
  );
  const claim = (type: string) =>
    `The wall colors of the upstairs must match the color of the ${type}s in the rooms.`;
  expect(conditions).not.toHaveProperty([claim("lamp")]);
  expect(conditions).toHaveProperty([claim("curio")]);
});

test("every condition is true of the house it describes", () => {
  const houses = Array.from({ length: 50 }, (_, i) => House.random(new Random(`house ${i}`)));
  const wrong = [house, ...houses].flatMap((house) =>
    RULES.flatMap((rule) => Object.keys(flatten(rule(house)))).filter(
      (condition) => !evaluate(condition, house),
    ),
  );
  expect(wrong).toEqual([]);
});

test("every condition is worth a whole number of points", () => {
  for (const rule of RULES) {
    for (const points of Object.values(flatten(rule(house)))) {
      expect(Number.isInteger(points) && points >= 0).toBe(true);
    }
  }
});
