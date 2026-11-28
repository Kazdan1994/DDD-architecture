import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationView, toConversationView } from "../ConversationView";

export class ListConversations {
  constructor(private readonly conversations: ConversationRepository) {}

  async execute(): Promise<readonly ConversationView[]> {
    const all = await this.conversations.findAll();
    return all.map(toConversationView);
  }
}
