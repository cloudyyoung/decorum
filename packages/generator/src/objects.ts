export const COLORS = ["red", "green", "blue", "yellow"] as const;
export const STYLES = ["modern", "antique", "retro", "unusual"] as const;
export const OBJECT_TYPES = ["lamp", "curio", "wall hanging"] as const;

export type Color = (typeof COLORS)[number];
export type Style = (typeof STYLES)[number];
export type ObjectType = (typeof OBJECT_TYPES)[number];

export interface DecorObject {
  readonly type: ObjectType;
  readonly color: Color;
  readonly style: Style;
}

/** Narrows a set of objects. Omitted fields match anything. */
export type ObjectFilter = Partial<DecorObject>;

/** The 12 objects that exist in the board game. */
export const OBJECTS: readonly DecorObject[] = [
  { type: "lamp", color: "blue", style: "modern" },
  { type: "lamp", color: "yellow", style: "antique" },
  { type: "lamp", color: "red", style: "retro" },
  { type: "lamp", color: "green", style: "unusual" },

  { type: "curio", color: "green", style: "modern" },
  { type: "curio", color: "blue", style: "antique" },
  { type: "curio", color: "yellow", style: "retro" },
  { type: "curio", color: "red", style: "unusual" },

  { type: "wall hanging", color: "red", style: "modern" },
  { type: "wall hanging", color: "green", style: "antique" },
  { type: "wall hanging", color: "blue", style: "retro" },
  { type: "wall hanging", color: "yellow", style: "unusual" },
];

export const objectName = ({ color, style, type }: DecorObject) => `${color} ${style} ${type}`;

export const matchesFilter = (object: DecorObject, { type, color, style }: ObjectFilter) =>
  (!type || object.type === type) &&
  (!color || object.color === color) &&
  (!style || object.style === style);
