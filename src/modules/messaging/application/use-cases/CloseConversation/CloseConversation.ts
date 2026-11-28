import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";

export class CloseConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  async execute(conversationId: ConversationId): Promise<void> {
    const conversation = await this.conversations.findById(conversationId);
    if (!conversation) {
      throw new ConversationNotFoundError(conversationId.toString());
    }

    await this.conversations.save(conversation.close());
  }
}
