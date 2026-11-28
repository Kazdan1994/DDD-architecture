import { ConversationId } from "../value-objects/ConversationId";
import { DomainEvent } from "./DomainEvent";

export class ConversationClosed implements DomainEvent {
  constructor(
    readonly conversationId: ConversationId,
    readonly occurredAt: Date = new Date(),
  ) {}
}
