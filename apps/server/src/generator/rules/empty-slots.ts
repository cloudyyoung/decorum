import { SingleConditionGroup } from "../condition";
import type { House } from "../house";
import { QUANTIFIERS } from "../text";

export const emptySlots = (house: House) => {
  const group = new SingleConditionGroup();
  const count = house.countEmptySlots();
  if (count > 0) {
    for (const quantifier of QUANTIFIERS) {
      group.add(`The house must contain ${quantifier} ${count} empty ${count === 1 ? "slot" : "slots"}.`, 2);
    }
  }
  return group;
};
