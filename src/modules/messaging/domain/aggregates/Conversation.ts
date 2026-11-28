import { Message } from "../entities/Message";
import { Member } from "../entities/Member";
import { ConversationCloseError } from "../errors/ConversationCloseError";
import { NotAMemberError } from "../errors/NotAMemberError";
import { NotEnoughMembersError } from "../errors/NotEnoughMembersError";
import { ConversationClosed } from "../events/ConversationClosed";
import { DomainEvent } from "../events/DomainEvent";
import { MessageSent } from "../events/MessageSent";
import { ConversationId } from "../value-objects/ConversationId";
import { MessageId } from "../value-objects/MessageId";

const MIN_MEMBERS = 2;

export class Conversation {
  private constructor(
    private readonly _id: ConversationId,
    private readonly _members: readonly Member[],
    private readonly _messages: readonly Message[] = [],
    private readonly _closed: boolean = false,
    private readonly _events: readonly DomainEvent[] = [],
  ) {}

  get id(): ConversationId {
    return this._id;
  }

  get members(): readonly Member[] {
    return this._members;
  }

  get messages(): readonly Message[] {
    return this._messages;
  }

  get isClosed(): boolean {
    return this._closed;
  }

  get events(): readonly DomainEvent[] {
    return this._events;
  }

  static start(id: ConversationId, members: readonly Member[]): Conversation {
    if (members.length < MIN_MEMBERS) {
      throw new NotEnoughMembersError(MIN_MEMBERS);
    }
    return new Conversation(id, members);
  }

  static reconstitute(
    id: ConversationId,
    members: readonly Member[],
    messages: readonly Message[],
    closed: boolean,
  ): Conversation {
    return new Conversation(id, members, messages, closed);
  }

  postMessage(sender: Member, content: string): Conversation {
    if (this._closed) {
      throw new ConversationCloseError();
    }
    if (!this._members.some((member) => member.isEqual(sender))) {
      throw new NotAMemberError();
    }

    const messageId = MessageId.generate();
    const message = Message.create(messageId, sender.email, content);

    return new Conversation(
      this._id,
      this._members,
      [...this._messages, message],
      this._closed,
      [...this._events, new MessageSent(this._id, messageId)],
    );
  }

  close(): Conversation {
    if (this._closed) {
      throw new ConversationCloseError();
    }
    return new Conversation(this._id, this._members, this._messages, true, [
      ...this._events,
      new ConversationClosed(this._id),
    ]);
  }

  clearEvents(): Conversation {
    return new Conversation(
      this._id,
      this._members,
      this._messages,
      this._closed,
    );
  }
}
