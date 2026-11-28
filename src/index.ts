import { Member } from "./modules/messaging/domain/entities/Member";
import { MemberId } from "./modules/messaging/domain/value-objects/MemberId";
import { Email } from "./modules/messaging/domain/value-objects/Email";
import { Phone } from "./modules/messaging/domain/value-objects/Phone";
import { StartConversation } from "./modules/messaging/application/use-cases/StartConversation";
import { PostMessage } from "./modules/messaging/application/use-cases/PostMessage";
import { InMemoryConversationRepository } from "./modules/messaging/infrastructure/InMemoryConversationRepository";

async function main(): Promise<void> {
  const conversations = new InMemoryConversationRepository();
  const startConversation = new StartConversation(conversations);
  const postMessage = new PostMessage(conversations);

  const arthur = Member.create(
    MemberId.generate(),
    new Email("arthur@email.com"),
    new Phone("+14155552671"),
  );
  const jean = Member.create(
    MemberId.generate(),
    new Email("jean@email.com"),
    new Phone("+442071234567"),
  );

  const conversationId = await startConversation.execute([arthur, jean]);
  await postMessage.execute({
    conversationId,
    senderId: arthur.id,
    content: "Hello Jean",
  });

  console.log(await conversations.findById(conversationId));
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
