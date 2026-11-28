import { CloseConversation } from "./modules/messaging/application/use-cases/CloseConversation";
import { GetConversation } from "./modules/messaging/application/use-cases/GetConversation";
import { ListConversations } from "./modules/messaging/application/use-cases/ListConversations";
import { PostMessage } from "./modules/messaging/application/use-cases/PostMessage";
import { StartConversation } from "./modules/messaging/application/use-cases/StartConversation";
import { MessageSent } from "./modules/messaging/domain/events/MessageSent";
import { Pool } from "pg";
import { ConversationRepository } from "./modules/messaging/domain/repositories/ConversationRepository";
import { migrate } from "./modules/messaging/infrastructure/postgres/migrate";
import { PostgresConversationRepository } from "./modules/messaging/infrastructure/postgres/PostgresConversationRepository";
import { InMemoryConversationRepository } from "./modules/messaging/infrastructure/InMemoryConversationRepository";
import { InMemoryEventBus } from "./modules/messaging/infrastructure/InMemoryEventBus";
import { createHttpServer } from "./modules/messaging/presentation/http/createHttpServer";

const DEFAULT_PORT = 3000;

async function createRepository(): Promise<{
  readonly conversations: ConversationRepository;
  readonly close: () => Promise<void>;
}> {
  const databaseUrl = process.env["DATABASE_URL"];
  if (!databaseUrl) {
    console.log("DATABASE_URL not set: using in-memory storage");
    return {
      conversations: new InMemoryConversationRepository(),
      close: async () => {},
    };
  }
  const pool = new Pool({ connectionString: databaseUrl });
  await migrate(pool);
  return {
    conversations: new PostgresConversationRepository(pool),
    close: () => pool.end(),
  };
}

async function main(): Promise<void> {
  const { conversations, close } = await createRepository();
  const eventBus = new InMemoryEventBus();
  eventBus.subscribe(MessageSent, (event) => {
    console.log("MessageSent", event.messageId.toString());
  });

  const server = createHttpServer({
    startConversation: new StartConversation(conversations),
    postMessage: new PostMessage(conversations, eventBus),
    closeConversation: new CloseConversation(conversations, eventBus),
    getConversation: new GetConversation(conversations),
    listConversations: new ListConversations(conversations),
  });

  const port = Number(process.env["PORT"] ?? DEFAULT_PORT);
  server.listen(port, () => {
    console.log(`Listening on http://localhost:${port}`);
  });

  process.once("SIGTERM", () => {
    server.close(() => void close());
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
