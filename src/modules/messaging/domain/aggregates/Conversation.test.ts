import { test } from "node:test";
import assert from "node:assert/strict";
import { Conversation } from "./Conversation";
import { Member } from "../entities/Member";
import { MemberId } from "../value-objects/MemberId";
import { ConversationId } from "../value-objects/ConversationId";
import { Email } from "../value-objects/Email";
import { Phone } from "../value-objects/Phone";
import { ConversationClosed } from "../events/ConversationClosed";
import { ConversationCloseError } from "../errors/ConversationCloseError";
import { NotAMemberError } from "../errors/NotAMemberError";
import { NotEnoughMembersError } from "../errors/NotEnoughMembersError";

const makeMember = (email: string, phone: string) =>
  Member.create(MemberId.generate(), new Email(email), new Phone(phone));

const alice = makeMember("a@email.com", "+14155552671");
const bob = makeMember("b@email.com", "+442071234567");

const start = () => Conversation.start(ConversationId.generate(), [alice, bob]);

test("start rejects fewer than two members", () => {
  assert.throws(
    () => Conversation.start(ConversationId.generate(), [alice]),
    NotEnoughMembersError,
  );
});

test("postMessage returns a new conversation and leaves the original untouched", () => {
  const original = start();

  const updated = original.postMessage(alice, "hello");

  assert.equal(original.messages.length, 0);
  assert.equal(updated.messages.length, 1);
  assert.equal(updated.messages[0]?.content, "hello");
  assert.equal(updated.events.length, 1);
});

test("postMessage rejects a sender who is not a member", () => {
  const outsider = makeMember("c@email.com", "+14155550000");

  assert.throws(() => start().postMessage(outsider, "hi"), NotAMemberError);
});

test("close blocks further messages and cannot be repeated", () => {
  const closed = start().close();

  assert.ok(closed.isClosed);
  assert.throws(() => closed.postMessage(alice, "hi"), ConversationCloseError);
  assert.throws(() => closed.close(), ConversationCloseError);
});

test("close records ConversationClosed and clearEvents empties the list", () => {
  const closed = start().postMessage(alice, "hi").close();

  assert.equal(closed.events.length, 2);
  assert.ok(closed.events[1] instanceof ConversationClosed);
  assert.equal(closed.clearEvents().events.length, 0);
  assert.equal(closed.clearEvents().messages.length, 1);
});
