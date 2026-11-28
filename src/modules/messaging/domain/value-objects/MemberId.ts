import { randomUUID } from "node:crypto";

export class MemberId {
  constructor(private readonly value: string) {}

  static generate(): MemberId {
    return new MemberId(randomUUID());
  }

  equals(other: MemberId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
