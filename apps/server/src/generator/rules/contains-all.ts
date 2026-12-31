import { FullConditionGroup } from "../condition";
import type { House } from "../house";
import { COLORS, OBJECT_TYPES, objectName, STYLES, type ObjectFilter } from "../objects";
import { describeObjects } from "../text";

/** The house contains every existing object of a type, color or style. */
export const containsAll = (house: House) => {
  const conditions = new FullConditionGroup();
  const countUnique = (filter: ObjectFilter) => new Set(house.getObjects(filter).map(objectName)).size;

  for (const type of OBJECT_TYPES) {
    if (countUnique({ type }) === 4) {
      conditions.add(`The house must contain all 4 ${describeObjects(4, { type })}.`, 4);
    }
  }
  for (const color of COLORS) {
    if (countUnique({ color }) === 3) {
      conditions.add(`The house must contain all 3 ${describeObjects(3, { color })}.`, 4);
    }
  }
  for (const style of STYLES) {
    if (countUnique({ style }) === 3) {
      conditions.add(
        `The house must contain each ${describeObjects(1, { style })} at least once.`,
        4,
      );
    }
  }

  return conditions;
};
