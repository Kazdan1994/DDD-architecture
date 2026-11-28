import { ConversationId } from "../value-objects/ConversationId";
import { MessageId } from "../value-objects/MessageId";

export class MessageSent {
  constructor(
    readonly conversationId: ConversationId,
    readonly messageId: MessageId,
    readonly occurredAt: Date = new Date(),
  ) {}
}
