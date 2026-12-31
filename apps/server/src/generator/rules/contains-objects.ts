import { FullConditionGroup } from "../condition";
import type { House, Room, RoomGroup } from "../house";
import { COLORS, OBJECT_TYPES, STYLES, type ObjectFilter } from "../objects";
import { describeObjects, QUANTIFIERS } from "../text";

const CONDITIONS_PER_AREA = 10;

/** Every way to describe objects by color, style and/or type. */
const FILTERS: readonly ObjectFilter[] = [undefined, ...COLORS].flatMap((color) =>
  [undefined, ...STYLES].flatMap((style) =>
    [undefined, ...OBJECT_TYPES]
      .filter((type) => color || style || type)
      .map((type) => ({ color, style, type })),
  ),
);

/** How many of each kind of object a room or room group contains. */
export const containsObjects = (house: House) => {
  const conditions = new FullConditionGroup();
  for (const area of [...house.rooms, ...house.roomGroups]) {
    const group = conditions.addGroup(new FullConditionGroup(CONDITIONS_PER_AREA));
    for (const filter of FILTERS) addContains(group, area, filter);
  }
  return conditions;
};

const addContains = (group: FullConditionGroup, area: Room | RoomGroup, filter: ObjectFilter) => {
  const quantity = area.countObjects(filter);
  if (quantity === 0) return;

  const objects = describeObjects(quantity, filter);
  const specificity = Object.values(filter).filter(Boolean).length;

  if (specificity === 3) {
    group.add(`The ${area.name} must contain a ${objects}.`, 1);
    return;
  }

  for (const quantifier of QUANTIFIERS) {
    let points: number = specificity;
    if (quantity >= 5 && quantifier === "at least") points += 1;
    if (quantity >= 5 && quantifier === "exactly") points += 2;
    if (quantifier === "exactly") points = Math.max(2, points);
    group.add(`The ${area.name} must contain ${quantifier} ${quantity} ${objects}.`, points);
  }
};
