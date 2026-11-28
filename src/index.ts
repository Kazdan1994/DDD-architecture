import { CloseConversation } from "./modules/messaging/application/use-cases/CloseConversation";
import { GetConversation } from "./modules/messaging/application/use-cases/GetConversation";
import { ListConversations } from "./modules/messaging/application/use-cases/ListConversations";
import { PostMessage } from "./modules/messaging/application/use-cases/PostMessage";
import { StartConversation } from "./modules/messaging/application/use-cases/StartConversation";
import { MessageSent } from "./modules/messaging/domain/events/MessageSent";
import { InMemoryConversationRepository } from "./modules/messaging/infrastructure/InMemoryConversationRepository";
import { InMemoryEventBus } from "./modules/messaging/infrastructure/InMemoryEventBus";
import { createHttpServer } from "./modules/messaging/presentation/http/createHttpServer";

const DEFAULT_PORT = 3000;

function main(): void {
  const conversations = new InMemoryConversationRepository();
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
}

main();
