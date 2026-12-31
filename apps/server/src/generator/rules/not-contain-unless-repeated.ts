import { FullConditionGroup } from "../condition";
import type { House } from "../house";
import { OBJECTS } from "../objects";
import { describeObjects, describeOneObject, numberToTimes } from "../text";

/** All objects of a type, color or style are copies of one specific object, or there are none. */
export const notContainUnlessRepeated = (house: House) => {
  const conditions = new FullConditionGroup();

  for (const object of OBJECTS) {
    const count = house.countObjects(object);
    if (count === 1 || count > 4) continue;

    for (const filter of [{ type: object.type }, { color: object.color }, { style: object.style }]) {
      if (house.countObjects(filter) !== count) continue;
      conditions.add(
        `The house must not contain ${describeOneObject(filter)} unless it contains that specific ${describeObjects(1, filter)} exactly ${numberToTimes(count || 2)}.`,
        5,
      );
    }
  }

  return conditions;
};
