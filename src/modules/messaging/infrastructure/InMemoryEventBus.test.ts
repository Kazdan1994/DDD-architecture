import { test } from "node:test";
import assert from "node:assert/strict";
import { InMemoryEventBus } from "./InMemoryEventBus";
import { MessageSent } from "../domain/events/MessageSent";
import { ConversationClosed } from "../domain/events/ConversationClosed";
import { ConversationId } from "../domain/value-objects/ConversationId";
import { MessageId } from "../domain/value-objects/MessageId";

test("bus delivers events only to handlers of the matching type", async () => {
  const bus = new InMemoryEventBus();
  const sent: MessageSent[] = [];
  const closed: ConversationClosed[] = [];
  bus.subscribe(MessageSent, (event) => {
    sent.push(event);
  });
  bus.subscribe(ConversationClosed, (event) => {
    closed.push(event);
  });
  const id = ConversationId.generate();

  await bus.publish([new MessageSent(id, MessageId.generate())]);

  assert.equal(sent.length, 1);
  assert.equal(closed.length, 0);
});

test("bus propagates handler errors to the publisher", async () => {
  const bus = new InMemoryEventBus();
  bus.subscribe(ConversationClosed, () => {
    throw new Error("handler failed");
  });

  await assert.rejects(
    bus.publish([new ConversationClosed(ConversationId.generate())]),
    /handler failed/,
  );
});
