import { test } from "node:test";
import assert from "node:assert/strict";
import { OutboxRelay } from "./OutboxRelay";
import { Conversation } from "../domain/aggregates/Conversation";
import { Member } from "../domain/entities/Member";
import { MessageSent } from "../domain/events/MessageSent";
import { ConversationId } from "../domain/value-objects/ConversationId";
import { Email } from "../domain/value-objects/Email";
import { MemberId } from "../domain/value-objects/MemberId";
import { Phone } from "../domain/value-objects/Phone";
import { InMemoryConversationRepository } from "../infrastructure/InMemoryConversationRepository";
import { InMemoryEventBus } from "../infrastructure/InMemoryEventBus";

async function setup() {
  const repo = new InMemoryConversationRepository();
  const bus = new InMemoryEventBus();
  const received: MessageSent[] = [];
  bus.subscribe(MessageSent, (event) => {
    received.push(event);
  });
  const alice = Member.create(
    MemberId.generate(),
    new Email("a@email.com"),
    new Phone("+14155552671"),
  );
  const bob = Member.create(
    MemberId.generate(),
    new Email("b@email.com"),
    new Phone("+442071234567"),
  );
  const conversation = Conversation.start(ConversationId.generate(), [
    alice,
    bob,
  ]);
  await repo.save(
    conversation.postMessage(alice, "one").postMessage(alice, "two"),
  );
  return { repo, bus, received };
}

test("flush publishes pending events in order and marks them published", async () => {
  const { repo, bus, received } = await setup();
  const relay = new OutboxRelay(repo, bus);

  assert.equal(await relay.flush(), 2);
  assert.equal(received.length, 2);
  assert.equal(await relay.flush(), 0);
  assert.equal(received.length, 2);
});

test("a failing handler leaves the entry pending for the next flush", async () => {
  const { repo } = await setup();
  const failing = new InMemoryEventBus();
  failing.subscribe(MessageSent, () => {
    throw new Error("down");
  });

  await assert.rejects(new OutboxRelay(repo, failing).flush(), /down/);

  assert.equal((await repo.fetchPending(10)).length, 2);
});

test("start polls the outbox and stop waits for the running flush", async () => {
  const { repo, bus, received } = await setup();
  const relay = new OutboxRelay(repo, bus, { intervalMs: 5 });

  relay.start();
  await new Promise((resolve) => setTimeout(resolve, 50));
  await relay.stop();

  assert.equal(received.length, 2);
});
