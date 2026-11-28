import { randomUUID } from "node:crypto";

export class MessageId {
  constructor(private readonly value: string) {}

  static generate(): MessageId {
    return new MessageId(randomUUID());
  }

  equals(other: MessageId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
