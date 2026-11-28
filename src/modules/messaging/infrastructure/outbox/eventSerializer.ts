import { z } from "zod";
import { ConversationClosed } from "../../domain/events/ConversationClosed";
import { DomainEvent } from "../../domain/events/DomainEvent";
import { MessageSent } from "../../domain/events/MessageSent";
import { ConversationId } from "../../domain/value-objects/ConversationId";
import { MessageId } from "../../domain/value-objects/MessageId";

export interface SerializedEvent {
  readonly type: string;
  readonly payload: Record<string, string>;
}

const messageSentPayload = z.object({
  conversationId: z.string(),
  messageId: z.string(),
  occurredAt: z.iso.datetime(),
});

const conversationClosedPayload = z.object({
  conversationId: z.string(),
  occurredAt: z.iso.datetime(),
});

export function serializeEvent(event: DomainEvent): SerializedEvent {
  if (event instanceof MessageSent) {
    return {
      type: "MessageSent",
      payload: {
        conversationId: event.conversationId.toString(),
        messageId: event.messageId.toString(),
        occurredAt: event.occurredAt.toISOString(),
      },
    };
  }
  if (event instanceof ConversationClosed) {
    return {
      type: "ConversationClosed",
      payload: {
        conversationId: event.conversationId.toString(),
        occurredAt: event.occurredAt.toISOString(),
      },
    };
  }
  throw new Error(`Cannot serialize unknown event ${event.constructor.name}`);
}

export function deserializeEvent(type: string, payload: unknown): DomainEvent {
  switch (type) {
    case "MessageSent": {
      const data = messageSentPayload.parse(payload);
      return new MessageSent(
        new ConversationId(data.conversationId),
        new MessageId(data.messageId),
        new Date(data.occurredAt),
      );
    }
    case "ConversationClosed": {
      const data = conversationClosedPayload.parse(payload);
      return new ConversationClosed(
        new ConversationId(data.conversationId),
        new Date(data.occurredAt),
      );
    }
    default:
      throw new Error(`Cannot deserialize unknown event type ${type}`);
  }
}
