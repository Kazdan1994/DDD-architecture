import { test } from "node:test";
import assert from "node:assert/strict";
import { Conversation } from "../domain/aggregates/Conversation";
import { Member } from "../domain/entities/Member";
import { ConversationRepository } from "../domain/repositories/ConversationRepository";
import { ConversationId } from "../domain/value-objects/ConversationId";
import { Email } from "../domain/value-objects/Email";
import { MemberId } from "../domain/value-objects/MemberId";
import { Phone } from "../domain/value-objects/Phone";

const makeMember = (email: string, phone: string) =>
  Member.create(MemberId.generate(), new Email(email), new Phone(phone));

const newConversation = () => {
  const alice = makeMember("a@email.com", "+14155552671");
  const bob = makeMember("b@email.com", "+442071234567");
  return {
    alice,
    conversation: Conversation.start(ConversationId.generate(), [alice, bob]),
  };
};

export function runRepositoryContract(
  name: string,
  create: () => Promise<ConversationRepository>,
  options: { readonly skip?: string } = {},
): void {
  const opts = options.skip ? { skip: options.skip } : {};

  test(`${name}: findById returns null for an unknown id`, opts, async () => {
    const repo = await create();
    assert.equal(await repo.findById(ConversationId.generate()), null);
  });

  test(
    `${name}: save then findById round-trips members, messages and state`,
    opts,
    async () => {
      const repo = await create();
      const { alice, conversation } = newConversation();
      const updated = conversation
        .postMessage(alice, "first")
        .postMessage(alice, "second")
        .close()
        .clearEvents();

      await repo.save(updated);
      const found = await repo.findById(updated.id);

      assert.ok(found?.isClosed);
      assert.deepEqual(
        found?.members.map((member) => member.id.toString()),
        updated.members.map((member) => member.id.toString()),
      );
      assert.deepEqual(
        found?.messages.map((message) => message.content),
        ["first", "second"],
      );
      assert.equal(found?.messages[0]?.from.value, "a@email.com");
    },
  );

  test(
    `${name}: saving again appends new messages without duplicating`,
    opts,
    async () => {
      const repo = await create();
      const { alice, conversation } = newConversation();
      const withFirst = conversation.postMessage(alice, "first").clearEvents();
      await repo.save(withFirst);

      await repo.save(withFirst.postMessage(alice, "second").clearEvents());

      const found = await repo.findById(conversation.id);
      assert.deepEqual(
        found?.messages.map((message) => message.content),
        ["first", "second"],
      );
    },
  );

  test(`${name}: findAll includes every saved conversation`, opts, async () => {
    const repo = await create();
    const one = newConversation().conversation;
    const two = newConversation().conversation;
    await repo.save(one);
    await repo.save(two);

    const ids = (await repo.findAll()).map((c) => c.id.toString());

    assert.ok(ids.includes(one.id.toString()));
    assert.ok(ids.includes(two.id.toString()));
  });
}
