import { InMemoryConversationRepository } from "./InMemoryConversationRepository";
import { runRepositoryContract } from "./conversationRepositoryContract";

runRepositoryContract("InMemoryConversationRepository", async () => {
  const repository = new InMemoryConversationRepository();
  return { repository, outbox: repository };
});
