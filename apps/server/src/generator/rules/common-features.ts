import { FullConditionGroup } from "../condition";
import { House, type RoomGroup } from "../house";
import { COLORS, OBJECT_TYPES, STYLES, type Color, type ObjectFilter } from "../objects";
import { describeObjects, describeOneObject, numberToTimes } from "../text";

/** Features shared by every room of the house, or by every room of a room group. */
export const commonFeatures = (house: House) => {
  const conditions = new FullConditionGroup();

  for (const group of [house, ...house.roomGroups]) {
    const subject = group instanceof House ? "Each room" : `The ${group.name}`;

    for (const color of COLORS) {
      addCommonObjects(conditions, subject, group, { color });
      addCommonColor(conditions, subject, group, color);
    }
    for (const style of STYLES) addCommonObjects(conditions, subject, group, { style });
    for (const type of OBJECT_TYPES) addCommonObjects(conditions, subject, group, { type });
  }

  return conditions;
};

const addCommonObjects = (
  conditions: FullConditionGroup,
  subject: string,
  group: RoomGroup,
  filter: ObjectFilter,
) => {
  const quantity = group.countCommonObjects(filter);
  if (quantity === 0) return;

  if (quantity === 1 && filter.type) {
    conditions.add(`${subject} must contain ${describeOneObject(filter)}.`, 1);
  } else if (quantity === 3) {
    conditions.add(`${subject} must not contain any empty slots.`, 1);
  } else {
    conditions.add(`${subject} must contain at least ${quantity} ${describeObjects(quantity, filter)}.`, 3);
  }
};

const addCommonColor = (
  conditions: FullConditionGroup,
  subject: string,
  group: RoomGroup,
  color: Color,
) => {
  const quantity = group.countCommonObjects({ color });
  if (quantity === 0) return;

  conditions.add(
    `${subject} must contain ${color} (as objects and/or wall color) at least ${numberToTimes(quantity)}.`,
    quantity === 1 ? 1 : quantity + 1,
  );
};
