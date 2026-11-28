import { InMemoryConversationRepository } from "./InMemoryConversationRepository";
import { runRepositoryContract } from "./conversationRepositoryContract";

runRepositoryContract(
  "InMemoryConversationRepository",
  async () => new InMemoryConversationRepository(),
);
