import { Conversation } from "../../../domain/aggregates/Conversation";
import { Member } from "../../../domain/entities/Member";
import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../../domain/value-objects/ConversationId";

export class StartConversation {
  constructor(private readonly conversations: ConversationRepository) {}

  async execute(members: readonly Member[]): Promise<ConversationId> {
    const conversation = Conversation.start(ConversationId.generate(), members);
    await this.conversations.save(conversation);
    return conversation.id;
  }
}
