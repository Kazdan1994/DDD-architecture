import { test } from "node:test";
import assert from "node:assert/strict";
import { CloseConversation } from "./CloseConversation";
import { StartConversation } from "../StartConversation/StartConversation";
import { InMemoryConversationRepository } from "../../../infrastructure/InMemoryConversationRepository";
import { OutboxRelay } from "../../OutboxRelay";
import { InMemoryEventBus } from "../../../infrastructure/InMemoryEventBus";
import { ConversationClosed } from "../../../domain/events/ConversationClosed";
import { ConversationCloseError } from "../../../domain/errors/ConversationCloseError";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";
import { Member } from "../../../domain/entities/Member";
import { MemberId } from "../../../domain/value-objects/MemberId";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { Email } from "../../../domain/value-objects/Email";
import { Phone } from "../../../domain/value-objects/Phone";

const makeMember = (email: string, phone: string) =>
  Member.create(MemberId.generate(), new Email(email), new Phone(phone));

async function setup() {
  const repo = new InMemoryConversationRepository();
  const bus = new InMemoryEventBus();
  const published: ConversationClosed[] = [];
  bus.subscribe(ConversationClosed, (event) => {
    published.push(event);
  });
  const conversationId = await new StartConversation(repo).execute([
    makeMember("a@email.com", "+14155552671"),
    makeMember("b@email.com", "+442071234567"),
  ]);
  return {
    repo,
    published,
    relay: new OutboxRelay(repo, bus),
    conversationId,
    close: new CloseConversation(repo),
  };
}

test("CloseConversation closes, saves and publishes ConversationClosed", async () => {
  const { repo, published, relay, conversationId, close } = await setup();

  await close.execute(conversationId);
  await relay.flush();

  const saved = await repo.findById(conversationId);
  assert.ok(saved?.isClosed);
  assert.equal(saved?.events.length, 0);
  assert.equal(published.length, 1);
});

test("CloseConversation rejects a conversation already closed", async () => {
  const { conversationId, close } = await setup();
  await close.execute(conversationId);

  await assert.rejects(close.execute(conversationId), ConversationCloseError);
});

test("CloseConversation rejects an unknown conversation", async () => {
  const { close } = await setup();

  await assert.rejects(
    close.execute(ConversationId.generate()),
    ConversationNotFoundError,
  );
});
