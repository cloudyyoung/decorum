import { FullConditionGroup, SingleConditionGroup } from "../condition";
import type { House } from "../house";
import { COLORS, OBJECT_TYPES, STYLES } from "../objects";
import { describeObjects, numberToTimes } from "../text";

/** How evenly the house covers all object types, colors and styles. */
export const containsKinds = (house: House) => {
  const conditions = new FullConditionGroup();
  addObjectTypes(conditions, house);
  addColors(conditions, house);
  addStyles(conditions, house);
  return conditions;
};

const addObjectTypes = (conditions: FullConditionGroup, house: House) => {
  const { min, max } = range(OBJECT_TYPES.map((type) => house.countObjects({ type })));

  const limits = conditions.addGroup(new SingleConditionGroup());
  if (min > 0) limits.add(`The house must contain at least ${min} of each object type.`, 3);
  if (max > 0) limits.add(`The house must contain at most ${max} of each object type.`, 3);

  if (min === max) {
    conditions
      .addGroup(new SingleConditionGroup())
      .add("The house must contain the same number of each object type.", 5)
      .add(`The house must contain exactly ${min} of each object type.`, 3);
  }
};

const addColors = (conditions: FullConditionGroup, house: House) => {
  const { min, max } = range(COLORS.map((color) => house.countObjects({ color })));

  const limits = conditions.addGroup(new SingleConditionGroup());
  if (min > 2) {
    limits.add(`The house must contain at least ${min} ${describeObjects(min)} of each color.`, 3);
  } else if (min > 0) {
    limits.add(`The house must contain each color at least ${numberToTimes(min)}.`, 3);
  }
  if (max > 0) {
    limits.add(`The house must contain at most ${max} ${describeObjects(max)} of each color.`, 3);
  }

  if (min === max) {
    conditions
      .addGroup(new SingleConditionGroup())
      .add("The house must contain the same number of each color.", 4)
      .add(`The house must contain exactly ${min} ${describeObjects(min)} of each color.`, 3);
  }
};

const addStyles = (conditions: FullConditionGroup, house: House) => {
  const { min, max } = range(STYLES.map((style) => house.countObjects({ style })));

  const limits = conditions.addGroup(new SingleConditionGroup());
  if (min > 0) limits.add(`The house must contain at least ${min} of each style.`, 4);
  if (max > 0) limits.add(`The house must contain at most ${max} of each style.`, 4);

  if (min === max) {
    conditions
      .addGroup(new SingleConditionGroup())
      .add("The house must contain the same number of each style.", 5)
      .add(`The house must contain exactly ${min} of each style.`, 4);
  }
};

const range = (counts: number[]) => ({ min: Math.min(...counts), max: Math.max(...counts) });
