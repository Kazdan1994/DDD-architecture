import { Conversation } from "../domain/aggregates/Conversation";
import { ConversationRepository } from "../domain/repositories/ConversationRepository";
import { ConversationId } from "../domain/value-objects/ConversationId";

export class InMemoryConversationRepository implements ConversationRepository {
  private readonly store = new Map<string, Conversation>();

  async save(conversation: Conversation): Promise<void> {
    this.store.set(conversation.id.toString(), conversation);
  }

  async findById(id: ConversationId): Promise<Conversation | null> {
    return this.store.get(id.toString()) ?? null;
  }

  async findAll(): Promise<readonly Conversation[]> {
    return [...this.store.values()];
  }
}
