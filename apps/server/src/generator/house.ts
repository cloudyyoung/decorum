import {
  COLORS,
  matchesFilter,
  objectName,
  OBJECTS,
  type Color,
  type DecorObject,
  type ObjectFilter,
  type ObjectType,
} from "./objects";
import type { Random } from "./random";

export interface RoomContents {
  wallColor: Color | null;
  lamp: DecorObject | null;
  curio: DecorObject | null;
  wallHanging: DecorObject | null;
}

/** JSON form of a room, as stored in the database and sent to the web app. */
export interface RoomSnapshot {
  wall_color: Color | null;
  lamp: string | null;
  curio: string | null;
  wall_hanging: string | null;
}

export interface HouseSnapshot {
  bedroom: RoomSnapshot;
  bathroom: RoomSnapshot;
  living_room: RoomSnapshot;
  kitchen: RoomSnapshot;
}

/** Three object slots plus the wall color. */
const SLOTS_PER_ROOM = 4;

export class Room {
  constructor(
    readonly name: string,
    readonly contents: RoomContents,
  ) {}

  static random(name: string, random: Random): Room {
    // Each object slot has a 1 in 4 chance of being empty.
    const randomObject = (type: ObjectType) =>
      random.int(4) === 0 ? null : random.choice(OBJECTS.filter((object) => object.type === type));

    return new Room(name, {
      wallColor: random.choice(COLORS),
      lamp: randomObject("lamp"),
      curio: randomObject("curio"),
      wallHanging: randomObject("wall hanging"),
    });
  }

  get wallColor() {
    return this.contents.wallColor;
  }

  getObjects(filter: ObjectFilter = {}): DecorObject[] {
    const { lamp, curio, wallHanging } = this.contents;
    return [lamp, curio, wallHanging].filter(
      (object): object is DecorObject => object !== null && matchesFilter(object, filter),
    );
  }

  countObjects(filter?: ObjectFilter): number {
    return this.getObjects(filter).length;
  }

  countEmptySlots(): number {
    return SLOTS_PER_ROOM - this.countObjects() - (this.wallColor ? 1 : 0);
  }

  /** True only when the room has no objects and no wall color. */
  isEmpty(): boolean {
    return this.countEmptySlots() === SLOTS_PER_ROOM;
  }

  hasSameContentsAs(other: Room): boolean {
    const a = this.toJSON();
    const b = other.toJSON();
    return (
      a.wall_color === b.wall_color &&
      a.lamp === b.lamp &&
      a.curio === b.curio &&
      a.wall_hanging === b.wall_hanging
    );
  }

  toJSON(): RoomSnapshot {
    const { wallColor, lamp, curio, wallHanging } = this.contents;
    return {
      wall_color: wallColor,
      lamp: lamp && objectName(lamp),
      curio: curio && objectName(curio),
      wall_hanging: wallHanging && objectName(wallHanging),
    };
  }
}

export class RoomGroup {
  constructor(
    readonly name: string,
    readonly rooms: readonly Room[],
  ) {}

  getObjects(filter?: ObjectFilter): DecorObject[] {
    return this.rooms.flatMap((room) => room.getObjects(filter));
  }

  countObjects(filter?: ObjectFilter): number {
    return this.getObjects(filter).length;
  }

  /** The number of matching objects that every room in the group has at least. */
  countCommonObjects(filter?: ObjectFilter): number {
    return Math.min(...this.rooms.map((room) => room.countObjects(filter)));
  }

  getEmptyRooms(): Room[] {
    return this.rooms.filter((room) => room.isEmpty());
  }

  countEmptySlots(): number {
    return this.rooms.reduce((total, room) => total + room.countEmptySlots(), 0);
  }

  hasIdenticalWallColors(): boolean {
    return new Set(this.rooms.map((room) => room.wallColor)).size === 1;
  }
}

export interface HouseContents {
  bedroom: RoomContents;
  bathroom: RoomContents;
  livingRoom: RoomContents;
  kitchen: RoomContents;
}

export class House extends RoomGroup {
  /** Upstairs, downstairs, both sides and both diagonals. */
  readonly roomGroups: readonly RoomGroup[];

  constructor(
    readonly bedroom: Room,
    readonly bathroom: Room,
    readonly livingRoom: Room,
    readonly kitchen: Room,
  ) {
    super("house", [bedroom, bathroom, livingRoom, kitchen]);
    this.roomGroups = [
      new RoomGroup("upstairs", [bathroom, bedroom]),
      new RoomGroup("downstairs", [livingRoom, kitchen]),
      new RoomGroup("left side", [bathroom, livingRoom]),
      new RoomGroup("right side", [bedroom, kitchen]),
      new RoomGroup("Bathroom and Kitchen", [bathroom, kitchen]),
      new RoomGroup("Bedroom and Living Room", [bedroom, livingRoom]),
    ];
  }

  static from({ bedroom, bathroom, livingRoom, kitchen }: HouseContents): House {
    return new House(
      new Room("Bedroom", bedroom),
      new Room("Bathroom", bathroom),
      new Room("Living Room", livingRoom),
      new Room("Kitchen", kitchen),
    );
  }

  static random(random: Random): House {
    return new House(
      Room.random("Bedroom", random),
      Room.random("Bathroom", random),
      Room.random("Living Room", random),
      Room.random("Kitchen", random),
    );
  }

  toJSON(): HouseSnapshot {
    return {
      bedroom: this.bedroom.toJSON(),
      bathroom: this.bathroom.toJSON(),
      living_room: this.livingRoom.toJSON(),
      kitchen: this.kitchen.toJSON(),
    };
  }
}
