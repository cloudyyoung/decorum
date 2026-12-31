import { SingleConditionGroup } from "../condition";
import type { House } from "../house";

export const identicalFeatures = (house: House) => {
  const group = new SingleConditionGroup();

  house.rooms.forEach((room, i) => {
    for (const other of house.rooms.slice(i + 1)) {
      if (room.hasSameContentsAs(other)) {
        group.add(
          `The ${room.name} and the ${other.name} features must be identical (same objects and wall color).`,
          5,
        );
      }
    }
  });

  if (group.members.length > 0) {
    group.add(
      "The features in any of two rooms in the house must be identical (same objects and wall color).",
      6,
    );
  }
  return group;
};
