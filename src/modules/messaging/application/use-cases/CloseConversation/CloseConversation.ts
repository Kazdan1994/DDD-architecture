import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { EventPublisher } from "../../ports/EventPublisher";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";

export class CloseConversation {
  constructor(
    private readonly conversations: ConversationRepository,
    private readonly events: EventPublisher,
  ) {}

  async execute(conversationId: ConversationId): Promise<void> {
    const conversation = await this.conversations.findById(conversationId);
    if (!conversation) {
      throw new ConversationNotFoundError(conversationId.toString());
    }

    const closed = conversation.close();
    await this.conversations.save(closed.clearEvents());
    await this.events.publish(closed.events);
  }
}
