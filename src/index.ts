import { CloseConversation } from "./modules/messaging/application/use-cases/CloseConversation";
import { GetConversation } from "./modules/messaging/application/use-cases/GetConversation";
import { ListConversations } from "./modules/messaging/application/use-cases/ListConversations";
import { PostMessage } from "./modules/messaging/application/use-cases/PostMessage";
import { StartConversation } from "./modules/messaging/application/use-cases/StartConversation";
import { MessageSent } from "./modules/messaging/domain/events/MessageSent";
import { Pool } from "pg";
import { OutboxRelay } from "./modules/messaging/application/OutboxRelay";
import { Outbox } from "./modules/messaging/application/ports/Outbox";
import { PostgresOutbox } from "./modules/messaging/infrastructure/postgres/PostgresOutbox";
import { ConversationRepository } from "./modules/messaging/domain/repositories/ConversationRepository";
import { migrate } from "./modules/messaging/infrastructure/postgres/migrate";
import { PostgresConversationRepository } from "./modules/messaging/infrastructure/postgres/PostgresConversationRepository";
import { InMemoryConversationRepository } from "./modules/messaging/infrastructure/InMemoryConversationRepository";
import { InMemoryEventBus } from "./modules/messaging/infrastructure/InMemoryEventBus";
import { createHttpServer } from "./modules/messaging/presentation/http/createHttpServer";

const DEFAULT_PORT = 3000;

async function createRepository(): Promise<{
  readonly conversations: ConversationRepository;
  readonly outbox: Outbox;
  readonly close: () => Promise<void>;
}> {
  const databaseUrl = process.env["DATABASE_URL"];
  if (!databaseUrl) {
    console.log("DATABASE_URL not set: using in-memory storage");
    const repository = new InMemoryConversationRepository();
    return {
      conversations: repository,
      outbox: repository,
      close: async () => {},
    };
  }
  const pool = new Pool({ connectionString: databaseUrl });
  await migrate(pool);
  return {
    conversations: new PostgresConversationRepository(pool),
    outbox: new PostgresOutbox(pool),
    close: () => pool.end(),
  };
}

async function main(): Promise<void> {
  const { conversations, outbox, close } = await createRepository();
  const eventBus = new InMemoryEventBus();
  eventBus.subscribe(MessageSent, (event) => {
    console.log("MessageSent", event.messageId.toString());
  });

  const relay = new OutboxRelay(outbox, eventBus, {
    onError: (error) => console.error("Outbox relay failed", error),
  });
  relay.start();

  const server = createHttpServer({
    startConversation: new StartConversation(conversations),
    postMessage: new PostMessage(conversations),
    closeConversation: new CloseConversation(conversations),
    getConversation: new GetConversation(conversations),
    listConversations: new ListConversations(conversations),
  });

  const port = Number(process.env["PORT"] ?? DEFAULT_PORT);
  server.listen(port, () => {
    console.log(`Listening on http://localhost:${port}`);
  });

  process.once("SIGTERM", () => {
    server.close(() => {
      void relay.stop().then(close);
    });
  });
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
