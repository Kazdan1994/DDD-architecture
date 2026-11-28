import { test } from "node:test";
import assert from "node:assert/strict";
import { deserializeEvent, serializeEvent } from "./eventSerializer";
import { ConversationClosed } from "../../domain/events/ConversationClosed";
import { MessageSent } from "../../domain/events/MessageSent";
import { ConversationId } from "../../domain/value-objects/ConversationId";
import { MessageId } from "../../domain/value-objects/MessageId";

test("MessageSent survives a serialize/deserialize round trip", () => {
  const event = new MessageSent(
    ConversationId.generate(),
    MessageId.generate(),
    new Date("2026-11-28T10:00:00.000Z"),
  );

  const { type, payload } = serializeEvent(event);
  const restored = deserializeEvent(type, JSON.parse(JSON.stringify(payload)));

  assert.ok(restored instanceof MessageSent);
  assert.ok(restored.conversationId.equals(event.conversationId));
  assert.ok(restored.messageId.equals(event.messageId));
  assert.equal(restored.occurredAt.getTime(), event.occurredAt.getTime());
});

test("ConversationClosed survives a round trip", () => {
  const event = new ConversationClosed(ConversationId.generate());

  const { type, payload } = serializeEvent(event);
  const restored = deserializeEvent(type, payload);

  assert.ok(restored instanceof ConversationClosed);
  assert.ok(restored.conversationId.equals(event.conversationId));
});

test("deserialize rejects an unknown type and a malformed payload", () => {
  assert.throws(() => deserializeEvent("Nope", {}), /unknown event type/);
  assert.throws(() => deserializeEvent("MessageSent", { messageId: 1 }));
});
