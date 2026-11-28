import { test } from "node:test";
import assert from "node:assert/strict";
import { GetConversation } from "./GetConversation";
import { ListConversations } from "../ListConversations/ListConversations";
import { PostMessage } from "../PostMessage/PostMessage";
import { StartConversation } from "../StartConversation/StartConversation";
import { InMemoryConversationRepository } from "../../../infrastructure/InMemoryConversationRepository";
import { InMemoryEventBus } from "../../../infrastructure/InMemoryEventBus";
import { ConversationNotFoundError } from "../../errors/ConversationNotFoundError";
import { Member } from "../../../domain/entities/Member";
import { MemberId } from "../../../domain/value-objects/MemberId";
import { ConversationId } from "../../../domain/value-objects/ConversationId";
import { Email } from "../../../domain/value-objects/Email";
import { Phone } from "../../../domain/value-objects/Phone";

const makeMember = (email: string, phone: string) =>
  Member.create(MemberId.generate(), new Email(email), new Phone(phone));

test("GetConversation returns members and messages as a view", async () => {
  const repo = new InMemoryConversationRepository();
  const alice = makeMember("a@email.com", "+14155552671");
  const bob = makeMember("b@email.com", "+442071234567");
  const conversationId = await new StartConversation(repo).execute([
    alice,
    bob,
  ]);
  await new PostMessage(repo, new InMemoryEventBus()).execute({
    conversationId,
    senderId: alice.id,
    content: "hello",
  });

  const view = await new GetConversation(repo).execute(conversationId);

  assert.equal(view.id, conversationId.toString());
  assert.equal(view.closed, false);
  assert.equal(view.members.length, 2);
  assert.deepEqual(
    view.messages.map((message) => [message.from, message.content]),
    [["a@email.com", "hello"]],
  );
});

test("GetConversation rejects an unknown conversation", async () => {
  const repo = new InMemoryConversationRepository();

  await assert.rejects(
    new GetConversation(repo).execute(ConversationId.generate()),
    ConversationNotFoundError,
  );
});

test("ListConversations returns every stored conversation", async () => {
  const repo = new InMemoryConversationRepository();
  const start = new StartConversation(repo);
  const members = [
    makeMember("a@email.com", "+14155552671"),
    makeMember("b@email.com", "+442071234567"),
  ];
  await start.execute(members);
  await start.execute(members);

  const views = await new ListConversations(repo).execute();

  assert.equal(views.length, 2);
});
