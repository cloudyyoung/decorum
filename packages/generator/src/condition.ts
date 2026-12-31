import type { Random } from "./random";

export interface Condition {
  condition: string;
  difficulty_points: number;
}

type Member = Condition | ConditionGroup;

/**
 * A set of related conditions and/or nested groups. `pick` decides how many of
 * them end up in a scenario, so one feature of the house isn't described
 * several times over. Conditions are identified by their text.
 */
export abstract class ConditionGroup {
  readonly members: Member[] = [];
  private readonly picked = new Set<string>();

  abstract pick(random: Random): Condition[];

  add(condition: string, difficultyPoints: number): this {
    this.members.push({ condition, difficulty_points: difficultyPoints });
    return this;
  }

  addGroup<T extends ConditionGroup>(group: T): T {
    this.members.push(group);
    return group;
  }

  /** Excludes a condition from future picks, wherever it is nested. */
  markAsPicked(condition: Condition): void {
    const isDirectMember = this.members.some(
      (member) => !(member instanceof ConditionGroup) && member.condition === condition.condition,
    );
    if (isDirectMember) {
      this.picked.add(condition.condition);
      return;
    }
    for (const member of this.members) {
      if (member instanceof ConditionGroup) member.markAsPicked(condition);
    }
  }

  isExhausted(): boolean {
    return this.getPickableMembers().length === 0;
  }

  protected getPickableMembers(): Member[] {
    return this.members.filter((member) =>
      member instanceof ConditionGroup ? !member.isExhausted() : !this.picked.has(member.condition),
    );
  }
}

/** Picks one member at random. */
export class SingleConditionGroup extends ConditionGroup {
  pick(random: Random): Condition[] {
    const members = this.getPickableMembers();
    if (members.length === 0) return [];
    return pickMember(random.choice(members), random);
  }
}

/** Picks every member, or a random `maxMembers` of them. */
export class FullConditionGroup extends ConditionGroup {
  constructor(private readonly maxMembers?: number) {
    super();
  }

  pick(random: Random): Condition[] {
    const members = this.getPickableMembers();
    const chosen =
      this.maxMembers === undefined ? members : random.sample(members, this.maxMembers);
    return chosen.flatMap((member) => pickMember(member, random));
  }
}

const pickMember = (member: Member, random: Random): Condition[] =>
  member instanceof ConditionGroup ? member.pick(random) : [member];
