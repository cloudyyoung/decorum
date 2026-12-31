import type { ObjectFilter } from "./objects";

export const QUANTIFIERS = ["at least", "at most", "exactly"] as const;

/** Describes the objects matching a filter, e.g. "red retro lamps" or "blue object". */
export const describeObjects = (quantity: number, { color, style, type }: ObjectFilter = {}) => {
  const noun = type ?? "object";
  return [color, style, quantity === 1 ? noun : `${noun}s`].filter(Boolean).join(" ");
};

/** Describes a single object with its article, e.g. "an antique lamp". */
export const describeOneObject = (filter: ObjectFilter) => {
  const object = describeObjects(1, filter);
  return `${/^[aou]/.test(object) ? "an" : "a"} ${object}`;
};

const TIMES = ["no", "once", "twice", "three times", "four times", "five times"];

export const numberToTimes = (quantity: number) => TIMES[quantity] ?? `${quantity} times`;
