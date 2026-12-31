import { FullConditionGroup, SingleConditionGroup } from "../condition";
import type { House } from "../house";
import { QUANTIFIERS } from "../text";

export const emptyRooms = (house: House) => {
  const count = house.getEmptyRooms().length;
  if (count === 0) {
    return new FullConditionGroup().add("The house must not contain any empty rooms.", 2);
  }

  const group = new SingleConditionGroup();
  for (const quantifier of QUANTIFIERS) {
    group.add(
      `The house must contain ${quantifier} ${count} empty ${count === 1 ? "room" : "rooms"}.`,
      2,
    );
  }
  return group;
};
