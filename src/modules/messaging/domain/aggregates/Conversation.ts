import { Message } from "../entities/Message";
import { Member } from "../entities/Member";
import { ConversationId } from "../value-objects/ConversationId";
import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";
import { MessageId } from "../value-objects/MessageId";

class Conversation {
  constructor(
    private readonly id: ConversationId,
    private readonly members: Email[] | Phone[],
    private readonly messages: readonly Message[] = [],
    private closed: boolean = false,
  ) {}

  static start(id: ConversationId, members: Email[] | Phone[]) {
    if (members.length < 2) {
      throw new Error("Il faut au moins deux personnes dans la conversation");
    }
    return new Conversation(id, members);
  }

  postMessage(sender: Email | Phone, content: string) {
    if (this.closed) {
      throw new Error("La conversation est terminée");
    }
    if (!this.members.find((member) => member === sender)) {
      throw new Error("L'expéditeur n'est pas dans la bonne conversation");
    }

    const message = Message.create(MessageId.generate(), sender, content);

    return new Conversation(ConversationId.generate(), this.members, [
      ...this.messages,
      message,
    ]);
  }
}
