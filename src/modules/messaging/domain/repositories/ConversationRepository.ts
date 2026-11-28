import { Conversation } from "../aggregates/Conversation";
import { ConversationId } from "../value-objects/ConversationId";

export interface ConversationRepository {
  save(conversation: Conversation): Promise<void>;
  findById(id: ConversationId): Promise<Conversation | null>;
  findAll(): Promise<readonly Conversation[]>;
}
