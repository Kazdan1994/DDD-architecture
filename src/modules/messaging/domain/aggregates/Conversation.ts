import { Message } from "../entities/Message";
import { Member } from "../entities/Member";
import { ConversationId } from "../value-objects/ConversationId";
import { MessageId } from "../value-objects/MessageId";

export class Conversation {
  private constructor(
    private readonly id: ConversationId,
    private readonly members: readonly Member[],
    private readonly messages: readonly Message[] = [],
    private readonly closed: boolean = false,
  ) {}

  static start(id: ConversationId, members: readonly Member[]): Conversation {
    if (members.length < 2) {
      throw new Error("Il faut au moins deux personnes dans la conversation");
    }
    return new Conversation(id, members);
  }

  postMessage(sender: Member, content: string): Conversation {
    if (this.closed) {
      throw new Error("La conversation est terminée");
    }
    if (!this.members.some((member) => member.isEqual(sender))) {
      throw new Error("L'expéditeur n'est pas dans la bonne conversation");
    }

    const message = Message.create(MessageId.generate(), sender.email, content);

    return new Conversation(
      this.id,
      this.members,
      [...this.messages, message],
      this.closed,
    );
  }
}
