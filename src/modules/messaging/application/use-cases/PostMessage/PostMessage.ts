import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { MemberId } from "../../../domain/value-objects/MemberId";
import { NotAMemberError } from "../../../domain/errors/NotAMemberError";
import { EventPublisher } from "../../ports/EventPublisher";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";

export interface PostMessageInput {
  readonly conversationId: ConversationId;
  readonly senderId: MemberId;
  readonly content: string;
}

export class PostMessage {
  constructor(
    private readonly conversations: ConversationRepository,
    private readonly events: EventPublisher,
  ) {}

  async execute(input: PostMessageInput): Promise<void> {
    const conversation = await this.conversations.findById(
      input.conversationId,
    );
    if (!conversation) {
      throw new ConversationNotFoundError(input.conversationId.toString());
    }

    const sender = conversation.members.find((member) =>
      member.id.equals(input.senderId),
    );
    if (!sender) {
      throw new NotAMemberError();
    }

    const updated = conversation.postMessage(sender, input.content);
    await this.conversations.save(updated.clearEvents());
    await this.events.publish(updated.events);
  }
}
