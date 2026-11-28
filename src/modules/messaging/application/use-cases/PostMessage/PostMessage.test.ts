import { test } from "node:test";
import assert from "node:assert/strict";
import { PostMessage } from "./PostMessage";
import { StartConversation } from "../StartConversation/StartConversation";
import { InMemoryConversationRepository } from "../../../infrastructure/InMemoryConversationRepository";
import { Member } from "../../../domain/entities/Member";
import { MemberId } from "../../../domain/value-objects/MemberId";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { Email } from "../../../domain/value-objects/Email";
import { Phone } from "../../../domain/value-objects/Phone";
import { NotAMemberError } from "../../../domain/errors/NotAMemberError";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";

const makeMember = (email: string, phone: string) =>
  Member.create(MemberId.generate(), new Email(email), new Phone(phone));

async function setup() {
  const repo = new InMemoryConversationRepository();
  const alice = makeMember("a@email.com", "+14155552671");
  const bob = makeMember("b@email.com", "+442071234567");
  const conversationId = await new StartConversation(repo).execute([
    alice,
    bob,
  ]);
  return { repo, alice, conversationId, postMessage: new PostMessage(repo) };
}

test("PostMessage appends a message and records MessageSent", async () => {
  const { repo, alice, conversationId, postMessage } = await setup();

  await postMessage.execute({
    conversationId,
    senderId: alice.id,
    content: "hello",
  });

  const saved = await repo.findById(conversationId);
  assert.equal(saved?.messages.length, 1);
  assert.equal(saved?.events.length, 1);
});

test("PostMessage rejects a sender outside the conversation", async () => {
  const { conversationId, postMessage } = await setup();

  await assert.rejects(
    postMessage.execute({
      conversationId,
      senderId: MemberId.generate(),
      content: "hi",
    }),
    NotAMemberError,
  );
});

test("PostMessage rejects an unknown conversation", async () => {
  const { alice, postMessage } = await setup();

  await assert.rejects(
    postMessage.execute({
      conversationId: ConversationId.generate(),
      senderId: alice.id,
      content: "hi",
    }),
    ConversationNotFoundError,
  );
});
