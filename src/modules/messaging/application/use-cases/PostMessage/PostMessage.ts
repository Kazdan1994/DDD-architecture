import { ConversationRepository } from "../../../domain/repositories/ConversationRepository";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { MemberId } from "../../../domain/value-objects/MemberId";
import { NotAMemberError } from "../../../domain/errors/NotAMemberError";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";

export interface PostMessageInput {
  readonly conversationId: ConversationId;
  readonly senderId: MemberId;
  readonly content: string;
}

export class PostMessage {
  constructor(private readonly conversations: ConversationRepository) {}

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

    await this.conversations.save(
      conversation.postMessage(sender, input.content),
    );
  }
}
