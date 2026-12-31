import type { ConditionGroup } from "../condition";
import type { House } from "../house";
import { allTheSame } from "./all-the-same";
import { commonFeatures } from "./common-features";
import { containsAll } from "./contains-all";
import { containsKinds } from "./contains-kinds";
import { containsObjects } from "./contains-objects";
import { emptyOrNotEmpty } from "./empty-or-not-empty";
import { emptyRooms } from "./empty-rooms";
import { emptySlots } from "./empty-slots";
import { identicalFeatures } from "./identical-features";
import { notContainUnlessRepeated } from "./not-contain-unless-repeated";
import { wallColorMatchesObjects } from "./wall-color-matches-objects";

/** Describes one aspect of a house as conditions. */
export type Rule = (house: House) => ConditionGroup;

export const RULES: readonly Rule[] = [
  allTheSame,
  commonFeatures,
  containsAll,
  containsKinds,
  containsObjects,
  emptyOrNotEmpty,
  emptySlots,
  identicalFeatures,
  emptyRooms,
  notContainUnlessRepeated,
  wallColorMatchesObjects,
];
