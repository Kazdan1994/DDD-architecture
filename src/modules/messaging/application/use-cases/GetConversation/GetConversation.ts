import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";
import { ConversationView, toConversationView } from "../ConversationView";

export class GetConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  async execute(conversationId: ConversationId): Promise<ConversationView> {
    const conversation = await this.conversations.findById(conversationId);
    if (!conversation) {
      throw new ConversationNotFoundError(conversationId.toString());
    }
    return toConversationView(conversation);
  }
}
