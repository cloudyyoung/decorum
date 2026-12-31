import type { ObjectFilter } from "./objects";

export const QUANTIFIERS = ["at least", "at most", "exactly"] as const;

/** Describes the objects matching a filter, e.g. "red retro lamps" or "blue object". */
export const describeObjects = (quantity: number, { color, style, type }: ObjectFilter = {}) => {
  const noun = type ?? "object";
  return [color, style, quantity === 1 ? noun : `${noun}s`].filter(Boolean).join(" ");
};

const TIMES = ["no", "once", "twice", "three times", "four times", "five times"];

export const numberToTimes = (quantity: number) => TIMES[quantity] ?? `${quantity} times`;
