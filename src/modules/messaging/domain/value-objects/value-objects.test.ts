import { test } from "node:test";
import assert from "node:assert/strict";
import { Email } from "./Email";
import { Phone } from "./Phone";
import { MemberId } from "./MemberId";
import { MessageId } from "./MessageId";
import { ConversationId } from "./ConversationId";

test("Email accepts a valid address and compares by value", () => {
  assert.ok(new Email("a@email.com").equals(new Email("a@email.com")));
  assert.ok(!new Email("a@email.com").equals(new Email("b@email.com")));
});

test("Email rejects an invalid address", () => {
  assert.throws(() => new Email("not-an-email"), /email must be valid/);
});

test("Phone accepts E.164 numbers and compares by value", () => {
  assert.ok(new Phone("+14155552671").equals(new Phone("+14155552671")));
  assert.ok(!new Phone("+14155552671").equals(new Phone("+442071234567")));
});

test("Phone rejects a number without country prefix", () => {
  assert.throws(() => new Phone("0612345678"), /phone must be valid/);
});

test("generated ids are unique and equal to themselves", () => {
  const memberId = MemberId.generate();
  assert.ok(memberId.equals(memberId));
  assert.ok(!memberId.equals(MemberId.generate()));

  const messageId = MessageId.generate();
  assert.ok(!messageId.equals(MessageId.generate()));

  const conversationId = ConversationId.generate();
  assert.ok(!conversationId.equals(ConversationId.generate()));
});

test("ids rebuilt from the same string are equal", () => {
  assert.ok(new MemberId("x").equals(new MemberId("x")));
  assert.equal(new ConversationId("c1").toString(), "c1");
});
