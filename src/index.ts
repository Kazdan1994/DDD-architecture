import { Email } from "./modules/messaging/domain/value-objects/Email";
import { Phone } from "./modules/messaging/domain/value-objects/Phone";
import { Message } from "./modules/messaging/domain/entities/Message";
import { ConversationId } from "./modules/messaging/domain/value-objects/ConversationId";
import { Conversation } from "./modules/messaging/domain/aggregates/Conversation";
import { Member } from "./modules/messaging/domain/entities/Member";
import { MemberId } from "./modules/messaging/domain/value-objects/MemberId";
import { MessageId } from "./modules/messaging/domain/value-objects/MessageId";

const member1 = Member.create(
  MemberId.generate(),
  new Email("arthur@email.com"),
  new Phone("+14155552671"),
);
const member2 = Member.create(
  MemberId.generate(),
  new Email("jean@email.com"),
  new Phone("+442071234567"),
);

const conversation = Conversation.start(ConversationId.generate(), [
  member1,
  member2,
]);

const message = new Message(
  MessageId.generate(),
  member1.email,
  "Salut les gens",
);

message.content = "salut Math";

const updatedConversation = conversation.postMessage(member1, message.content);

console.log(updatedConversation);
