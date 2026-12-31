import { expect, test } from "vitest";
import { FullConditionGroup, SingleConditionGroup } from "../../src/generator/condition";
import { Random } from "../../src/generator/random";

const random = new Random("test");
const texts = (group: FullConditionGroup | SingleConditionGroup) =>
  group.pick(random).map(({ condition }) => condition);

test("a full group containing a single group", () => {
  const full = new FullConditionGroup().add("full1", 2).add("full2", 2);
  full.addGroup(new SingleConditionGroup()).add("single1", 2).add("single2", 2).add("single3", 2);

  const picked = texts(full);
  expect(picked).toHaveLength(3);
  expect(picked.slice(0, 2)).toEqual(["full1", "full2"]);
  expect(picked[2]).toMatch(/^single/);
});

test("a full group containing a single group of full groups", () => {
  const full = new FullConditionGroup();
  const single = full.addGroup(new SingleConditionGroup());
  for (const n of [1, 2, 3]) {
    single.addGroup(new FullConditionGroup()).add(`full${n}-a`, 2).add(`full${n}-b`, 2);
  }

  const [a, b] = texts(full);
  expect(a.slice(0, 5)).toBe(b.slice(0, 5));
  expect([a.slice(-1), b.slice(-1)]).toEqual(["a", "b"]);
});

test.each([
  ["single", () => new SingleConditionGroup()],
  ["limited full", () => new FullConditionGroup(1)],
])("a %s group is exhausted once every condition is marked as picked", (_, create) => {
  const group = create().add("one", 2).add("two", 2);
  const seen: string[] = [];

  for (let i = 0; i < 2; i++) {
    expect(group.isExhausted()).toBe(false);
    const picked = group.pick(random);
    expect(picked).toHaveLength(1);
    seen.push(picked[0].condition);
    group.markAsPicked(picked[0]);
  }

  expect(seen.sort()).toEqual(["one", "two"]);
  expect(group.isExhausted()).toBe(true);
  expect(group.pick(random)).toEqual([]);
});

test("marking a nested condition as picked", () => {
  const full = new FullConditionGroup().add("outer", 1);
  full.addGroup(new FullConditionGroup()).add("inner", 1);

  full.markAsPicked({ condition: "inner", difficulty_points: 1 });
  expect(texts(full)).toEqual(["outer"]);
});
