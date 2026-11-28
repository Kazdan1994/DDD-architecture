import { Conversation } from "../../domain/aggregates/Conversation";

export interface ConversationView {
  readonly id: string;
  readonly closed: boolean;
  readonly members: readonly {
    readonly id: string;
    readonly email: string;
    readonly phone: string;
  }[];
  readonly messages: readonly {
    readonly id: string;
    readonly from: string;
    readonly content: string;
  }[];
}

export function toConversationView(
  conversation: Conversation,
): ConversationView {
  return {
    id: conversation.id.toString(),
    closed: conversation.isClosed,
    members: conversation.members.map((member) => ({
      id: member.id.toString(),
      email: member.email.value,
      phone: member.phone.value,
    })),
    messages: conversation.messages.map((message) => ({
      id: message.id.toString(),
      from: message.from.value,
      content: message.content,
    })),
  };
}
