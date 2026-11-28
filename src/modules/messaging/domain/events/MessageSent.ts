import { ConversationId } from "../value-objects/ConversationId";
import { MessageId } from "../value-objects/MessageId";
import { DomainEvent } from "./DomainEvent";

export class MessageSent implements DomainEvent {
  constructor(
    readonly conversationId: ConversationId,
    readonly messageId: MessageId,
    readonly occurredAt: Date = new Date(),
  ) {}
}
