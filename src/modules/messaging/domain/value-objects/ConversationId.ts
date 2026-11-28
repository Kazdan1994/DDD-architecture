import { randomUUIDv7 } from "node:crypto";

export class ConversationId {
  constructor(private readonly value: string) {}

  static generate() {
    return new ConversationId(randomUUIDv7());
  }

  equals(other: ConversationId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
