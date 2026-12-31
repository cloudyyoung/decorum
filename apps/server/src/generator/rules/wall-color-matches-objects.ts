import { FullConditionGroup, SingleConditionGroup } from "../condition";
import { Room, type House, type RoomGroup } from "../house";
import { describeObjects } from "../text";

export const wallColorMatchesObjects = (house: House) => {
  const conditions = new FullConditionGroup();
  for (const room of house.rooms) addWallColorMatches(conditions, room);
  for (const group of house.roomGroups) {
    if (group.hasIdenticalWallColors()) addWallColorMatches(conditions, group);
  }
  return conditions;
};

const addWallColorMatches = (conditions: FullConditionGroup, area: Room | RoomGroup) => {
  const isRoom = area instanceof Room;
  const wallColor = isRoom ? area.wallColor : area.rooms[0].wallColor;
  const s = isRoom ? "" : "s";
  const prefix = `The wall color${s} of the ${area.name} must match the color of`;

  const matching = area.getObjects({ color: wallColor ?? undefined });
  if (matching.length === area.countObjects()) {
    conditions.add(`${prefix} all the objects in the room${s}.`, 4);
  } else if (matching.length > 0) {
    conditions.add(`${prefix} one of the objects in the room${s}.`, 3);
  }

  for (const { type, style } of matching) {
    const group = conditions.addGroup(new SingleConditionGroup());
    // A room group can hold several objects of a type, and this claims all of them match.
    if (area.getObjects({ type }).every((object) => object.color === wallColor)) {
      group.add(`${prefix} the ${describeObjects(2, { type })} in the room${s}.`, 3);
    }
    group.add(`${prefix} one of the ${describeObjects(2, { style })} in the room${s}.`, 4);
  }
};
