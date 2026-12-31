import { FullConditionGroup } from "../condition";
import type { House } from "../house";

export const emptyOrNotEmpty = (house: House) => {
  const conditions = new FullConditionGroup(5);

  for (const room of house.rooms) {
    conditions.add(`The ${room.name} must ${room.countObjects() > 0 ? "not be" : "be"} empty.`, 0);
  }
  for (const group of house.roomGroups) {
    conditions.add(`The ${group.name} must ${group.countObjects() > 0 ? "not be" : "be"} empty.`, 1);
  }

  const emptyRooms = house.getEmptyRooms();
  if (emptyRooms.length === 1) {
    conditions.add(`The ${emptyRooms[0].name} must be the only empty room.`, 2);
  }

  return conditions;
};
