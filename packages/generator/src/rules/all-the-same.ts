import { FullConditionGroup, SingleConditionGroup } from "../condition";
import type { House } from "../house";

const allEqual = (values: readonly unknown[]) => new Set(values).size === 1;

export const allTheSame = (house: House) => {
  const conditions = new FullConditionGroup();

  for (const room of house.rooms) {
    const objects = room.getObjects();
    const colors = objects.map((object) => object.color);
    const sameColor = allEqual(colors);
    const sameStyle = allEqual(objects.map((object) => object.style));
    const group = conditions.addGroup(new SingleConditionGroup());

    if (sameColor && sameStyle) {
      group.add(
        `Objects in the ${room.name} must all have the same color and style.`,
        2 + objects.length,
      );
    }
    if (sameColor) {
      group.add(`Objects in the ${room.name} must all have the same color.`, 1 + objects.length);
    }
    if (sameStyle) {
      group.add(`Objects in the ${room.name} must all have the same style.`, 1 + objects.length);
    }
    if (allEqual([...colors, room.wallColor])) {
      group.add(
        `Everything in the ${room.name} must all have the same color (objects and wall color).`,
        1 + objects.length + (room.wallColor ? 1 : 0),
      );
    }
  }

  return conditions;
};
